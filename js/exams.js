let activeExam = null;
let currentStudent = null;
let remainingSeconds = 0;
let timerInterval = null;
let submitted = false;

(function initExamPage() {
  const session = getCurrentSession();
  if (!session) {
    window.location.href = "index.html";
    return;
  }

  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  const user = users.find((u) => u.id === session.id && u.active !== false);
  if (!user) {
    clearCurrentSession();
    window.location.href = "index.html";
    return;
  }

  if (user.role === "admin") {
    window.location.href = "admin.html";
    return;
  }

  currentStudent = user;

  const params = new URLSearchParams(window.location.search);
  const examId = params.get("id");
  const exams = getStorageData(PLATFORM_CONFIG.storageKeys.exams, []);
  activeExam = exams.find((e) => e.id === examId) || exams[0];

  if (!activeExam || !Array.isArray(activeExam.questions) || activeExam.questions.length === 0) {
    document.getElementById("examTitle").textContent = "الامتحان غير متوفر";
    document.getElementById("examQuestionsContainer").innerHTML =
      `<p style="color: var(--muted);">لم يتم العثور على أسئلة لهذا الامتحان.</p>`;
    document.getElementById("examSubmitBar").style.display = "none";
    return;
  }

  document.getElementById("examSubjectBadge").textContent = activeExam.subject;
  document.getElementById("examTitle").textContent = activeExam.title;

  renderExamQuestions(activeExam.questions);
  startExamTimer(activeExam.durationMinutes || 15);
})();

function renderExamQuestions(questions) {
  const container = document.getElementById("examQuestionsContainer");
  container.innerHTML = questions
    .map(
      (item, qIdx) => `
      <div class="question-card">
        <div class="question-title">س${qIdx + 1}: ${item.q}</div>
        ${item.options
          .map(
            (opt, oIdx) => `
            <label class="option-item">
              <input type="radio" name="q_${qIdx}" value="${oIdx}" />
              <span>${opt}</span>
            </label>
          `
          )
          .join("")}
      </div>
    `
    )
    .join("");
}

function startExamTimer(minutes) {
  remainingSeconds = Math.max(1, Number(minutes) || 15) * 60;
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    if (submitted) {
      clearInterval(timerInterval);
      return;
    }
    remainingSeconds -= 1;
    updateTimerDisplay();

    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      submitExam(true);
    }
  }, 1000);
}

function updateTimerDisplay() {
  const timerEl = document.getElementById("examTimer");
  if (!timerEl) return;
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  timerEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  if (remainingSeconds <= 60) {
    timerEl.classList.add("danger");
  }
}

function submitExam(isAutoSubmit = false) {
  if (submitted || !activeExam) return;

  if (!isAutoSubmit) {
    const confirmed = confirm("هل أنت متأكد من تسليم الامتحان الآن؟");
    if (!confirmed) return;
  }

  submitted = true;
  clearInterval(timerInterval);

  const questions = activeExam.questions || [];
  let correctCount = 0;

  questions.forEach((item, qIdx) => {
    const selected = document.querySelector(`input[name="q_${qIdx}"]:checked`);
    if (selected && Number(selected.value) === Number(item.correctIndex)) {
      correctCount += 1;
    }
  });

  const totalQuestions = questions.length;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passThreshold = Number(activeExam.passScore ?? 50);
  const passed = score >= passThreshold;

  const attempts = getStorageData(PLATFORM_CONFIG.storageKeys.attempts, []);
  attempts.push({
    id: "att-" + Date.now(),
    studentId: currentStudent.id,
    studentName: currentStudent.name,
    studentPhone: currentStudent.phone,
    examId: activeExam.id,
    examTitle: activeExam.title,
    subject: activeExam.subject,
    score,
    correctCount,
    totalQuestions,
    passed,
    submittedAt: new Date().toISOString()
  });
  setStorageData(PLATFORM_CONFIG.storageKeys.attempts, attempts);

  document.getElementById("examQuestionsContainer").style.display = "none";
  document.getElementById("examSubmitBar").style.display = "none";

  const resultCard = document.getElementById("examResultCard");
  resultCard.style.display = "block";
  resultCard.innerHTML = `
    <div class="result-box">
      <span class="badge ${passed ? "badge-success" : "badge-danger"}" style="margin-bottom: 10px;">
        ${isAutoSubmit ? "تم التسليم تلقائياً لانتهاء الوقت" : passed ? "ناجح" : "يحتاج مراجعة"}
      </span>
      <h2 style="font-size: 1.6rem; margin-bottom: 8px;">نتيجتك: ${score}%</h2>
      <p style="color: var(--muted); margin-bottom: 18px;">
        أجبت بشكل صحيح على ${correctCount} من أصل ${totalQuestions} سؤال.
      </p>
      <a href="dashboard.html" class="btn btn-primary">العودة إلى لوحة الطالب</a>
    </div>
  `;
}
