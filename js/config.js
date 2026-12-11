const PLATFORM_CONFIG = {
  platformName: "منصة التفوق التعليمية",
  subjects: [
    "اللغة العربية",
    "العلوم",
    "الدراسات الاجتماعية",
    "اللغة الإنجليزية",
    "الرياضيات",
    "Math",
    "Science"
  ],
  // حساب الأدمن الأساسي (يمكنك تغيير بياناته هنا قبل الرفع)
  defaultAdmin: {
    id: "admin-main",
    name: "مدير المنصة",
    phone: "01000000000",
    password: "admin123",
    role: "admin",
    active: true
  },
  storageKeys: {
    users: "edu_plat_users_v1",
    session: "edu_plat_session_v1",
    videos: "edu_plat_videos_v1",
    exams: "edu_plat_exams_v1",
    attempts: "edu_plat_attempts_v1"
  }
};

// توحيد صيغة رقم الهاتف (تحويل الأرقام العربية وإزالة المسافات وتوحيد الصيغة المحلية المصرية 01xxxxxxxxx)
function normalizePhone(rawPhone) {
  if (!rawPhone) return "";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  let cleaned = String(rawPhone)
    .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)))
    .replace(/[^\d+]/g, "");

  if (cleaned.startsWith("+20")) {
    cleaned = "0" + cleaned.slice(3);
  } else if (cleaned.startsWith("0020")) {
    cleaned = "0" + cleaned.slice(4);
  } else if (cleaned.startsWith("20") && cleaned.length === 12) {
    cleaned = "0" + cleaned.slice(2);
  }
  return cleaned;
}

function isValidEgyptianPhone(phone) {
  const norm = normalizePhone(phone);
  return /^01[0125]\d{8}$/.test(norm);
}

function getStorageData(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error("Storage read error:", key, e);
    return fallback;
  }
}

function setStorageData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Storage write error:", key, e);
  }
}

function seedInitialData() {
  const usersKey = PLATFORM_CONFIG.storageKeys.users;
  let users = getStorageData(usersKey, null);

  if (!Array.isArray(users) || users.length === 0) {
    users = [
      { ...PLATFORM_CONFIG.defaultAdmin },
      {
        id: "std-101",
        name: "أحمد محمود حسن",
        phone: "01012345678",
        password: "123",
        role: "student",
        active: true,
        gradeLevel: "الشهادة الإعدادية",
        note: "طالب منتظم"
      },
      {
        id: "std-102",
        name: "سارة علي محمد",
        phone: "01198765432",
        password: "123",
        role: "student",
        active: true,
        gradeLevel: "الصف الأول الثانوي",
        note: ""
      }
    ];
    setStorageData(usersKey, users);
  } else {
    const hasAdmin = users.some((u) => u.role === "admin");
    if (!hasAdmin) {
      users.unshift({ ...PLATFORM_CONFIG.defaultAdmin });
      setStorageData(usersKey, users);
    }
  }

  const videosKey = PLATFORM_CONFIG.storageKeys.videos;
  if (!localStorage.getItem(videosKey)) {
    setStorageData(videosKey, [
      {
        id: "vid-1",
        title: "مراجعة نهائية شاملة - النحو والأساليب",
        subject: "اللغة العربية",
        youtubeUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
        notes: "مراجعة مركزة لأهم القواعد والأنماط الامتحانية على المنهج.",
        createdAt: new Date().toISOString().slice(0, 10)
      },
      {
        id: "vid-2",
        title: "Final Revision - Algebra & Equations",
        subject: "Math",
        youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        notes: "Solving comprehensive past papers and tricky questions.",
        createdAt: new Date().toISOString().slice(0, 10)
      }
    ]);
  }

  const examsKey = PLATFORM_CONFIG.storageKeys.exams;
  if (!localStorage.getItem(examsKey)) {
    setStorageData(examsKey, [
      {
        id: "exam-1",
        title: "نموذج امتحان شامل - العلوم",
        subject: "العلوم",
        durationMinutes: 15,
        passScore: 50,
        questions: [
          {
            q: "وحدة قياس القوة في النظام الدولي هي:",
            options: ["الجول", "النيوتن", "الأوم", "الفولت"],
            correctIndex: 1
          },
          {
            q: "أي مما يلي يُعد من مصادر الطاقة المتجددة؟",
            options: ["الفحم", "البترول", "الطاقة الشمسية", "الغاز الطبيعي"],
            correctIndex: 2
          }
        ]
      }
    ]);
  }

  const attemptsKey = PLATFORM_CONFIG.storageKeys.attempts;
  if (!localStorage.getItem(attemptsKey)) {
    setStorageData(attemptsKey, [
      {
        id: "att-1",
        studentId: "std-101",
        studentName: "أحمد محمود حسن",
        studentPhone: "01012345678",
        examId: "exam-1",
        examTitle: "نموذج امتحان شامل - العلوم",
        subject: "العلوم",
        score: 100,
        correctCount: 2,
        totalQuestions: 2,
        passed: true,
        submittedAt: new Date().toISOString()
      }
    ]);
  }
}

function getCurrentSession() {
  return getStorageData(PLATFORM_CONFIG.storageKeys.session, null);
}

function setCurrentSession(user) {
  setStorageData(PLATFORM_CONFIG.storageKeys.session, {
    id: user.id,
    name: user.name,
    phone: user.phone,
    role: user.role,
    loginAt: new Date().toISOString()
  });
}

function clearCurrentSession() {
  localStorage.removeItem(PLATFORM_CONFIG.storageKeys.session);
}

seedInitialData();
