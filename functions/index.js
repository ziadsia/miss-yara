
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const {
  getFirestore,
  FieldValue
} = require("firebase-admin/firestore");

initializeApp();

const db = getFirestore();

exports.submitExam = onCall(
  {
    region: "us-central1",
    enforceAppCheck: false
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "يجب تسجيل الدخول أولاً."
      );
    }

    const uid = request.auth.uid;
    const { examId, answers } = request.data || {};

    if (
      typeof examId !== "string" ||
      !Array.isArray(answers)
    ) {
      throw new HttpsError(
        "invalid-argument",
        "بيانات الامتحان غير صحيحة."
      );
    }

    if (answers.length > 200) {
      throw new HttpsError(
        "invalid-argument",
        "عدد الإجابات أكبر من المسموح."
      );
    }

    const examRef = db.collection("exams").doc(examId);
    const keyRef = db.collection("examKeys").doc(examId);

    const [examSnap, keySnap] = await Promise.all([
      examRef.get(),
      keyRef.get()
    ]);

    if (!examSnap.exists || !keySnap.exists) {
      throw new HttpsError(
        "not-found",
        "الامتحان غير موجود."
      );
    }

    const exam = examSnap.data();
    const keyData = keySnap.data();

    if (exam.status !== "published") {
      throw new HttpsError(
        "failed-precondition",
        "هذا الامتحان غير متاح حالياً."
      );
    }

    const questions = Array.isArray(exam.questions)
      ? exam.questions
      : [];

    const answerKey = Array.isArray(keyData.answers)
      ? keyData.answers
      : [];

    if (questions.length === 0 || questions.length !== answerKey.length) {
      throw new HttpsError(
        "failed-precondition",
        "بيانات تصحيح الامتحان غير مكتملة."
      );
    }

    if (answers.length !== questions.length) {
      throw new HttpsError(
        "invalid-argument",
        "يجب إرسال إجابة لكل أسئلة الامتحان."
      );
    }

    const resultRef = db
      .collection("results")
      .doc(`${uid}_${examId}`);

    const existingResult = await resultRef.get();

    if (existingResult.exists) {
      throw new HttpsError(
        "already-exists",
        "تم تسليم هذا الامتحان من قبل."
      );
    }

    let score = 0;

    const review = questions.map((question, index) => {
      const submitted = answers[index];
      const correct = answerKey[index].correctAnswer;

      const isCorrect = String(submitted) === String(correct);

      if (isCorrect) score++;

      return {
        questionId: question.id,
        question: question.text,
        submittedAnswer: submitted ?? null,
        correctAnswer: correct,
        explanation: answerKey[index].explanation || "",
        isCorrect
      };
    });

    const result = {
      studentId: uid,
      examId,
      examTitle: exam.title || "امتحان",
      grade: exam.grade || "",
      subject: exam.subject || "",
      score,
      total: questions.length,
      percentage: Math.round(
        (score / questions.length) * 100
      ),
      review,
      submittedAt: FieldValue.serverTimestamp()
    };

    await resultRef.create(result);

    await db.collection("adminNotifications").add({
      type: "exam_submission",
      studentId: uid,
      examId,
      resultId: resultRef.id,
      read: false,
      createdAt: FieldValue.serverTimestamp()
    });

    return {
      success: true,
      score,
      total: questions.length,
      percentage: result.percentage,
      review
    };
  }
);
