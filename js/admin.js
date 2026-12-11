let draftQuestionCount = 0;

(function initAdminPage() {
  const session = getCurrentSession();
  if (!session) {
    window.location.href = "index.html";
    return;
  }

  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  const adminUser = users.find(
    (u) => u.id === session.id && u.role === "admin" && u.active !== false
  );

  if (!adminUser) {
    window.location.href = "dashboard.html";
    return;
  }

  document.getElementById("adminInfoBadge").textContent =
    `الأدمن: ${adminUser.name} (${adminUser.phone})`;

  populateSubjectSelects();
  addQuestionDraft();
  renderStudentsTable();
  renderAdminVideosTable();
  renderAdminExamsTable();
  renderAdminResultsTable();
})();

function populateSubjectSelects() {
  const selects = ["videoSubject", "examSubjectInput"];
  selects.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = PLATFORM_CONFIG.subjects
      .map((subj) => `<option value="${escapeHtml(subj)}">${escapeHtml(subj)}</option>`)
      .join("");
  });
}

function switchAdminTab(tabName) {
  const sections = {
    students: document.getElementById("tabStudents"),
    videos: document.getElementById("tabVideos"),
    exams: document.getElementById("tabExams"),
    results: document.getElementById("tabResults")
  };

  const buttons = {
    students: document.getElementById("btnTabStudents"),
    videos: document.getElementById("btnTabVideos"),
    exams: document.getElementById("btnTabExams"),
    results: document.getElementById("btnTabResults")
  };

  Object.keys(sections).forEach((key) => {
    if (sections[key]) sections[key].style.display = key === tabName ? "block" : "none";
    if (buttons[key]) {
      buttons[key].className =
        key === tabName ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
    }
  });

  if (tabName === "students") renderStudentsTable();
  if (tabName === "videos") renderAdminVideosTable();
  if (tabName === "exams") renderAdminExamsTable();
  if (tabName === "results") renderAdminResultsTable();
}

/* ==================== إدارة الطلاب ==================== */
function renderStudentsTable() {
  const tbody = document.getElementById("studentsTableBody");
  if (!tbody) return;

  const query = (document.getElementById("studentSearchInput")?.value || "")
    .trim()
    .toLowerCase();
  const statusFilter = document.getElementById("studentStatusFilter")?.value || "ALL";

  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []).filter(
    (u) => u.role === "student"
  );
  const attempts = getStorageData(PLATFORM_CONFIG.storageKeys.attempts, []);

  const filtered = users.filter((st) => {
    const isActive = st.active !== false;
    if (statusFilter === "ACTIVE" && !isActive) return false;
    if (statusFilter === "BLOCKED" && isActive) return false;

    if (!query) return true;
    return (
      String(st.name || "").toLowerCase().includes(query) ||
      String(st.phone || "").toLowerCase().includes(query) ||
      String(st.gradeLevel || "").toLowerCase().includes(query)
    );
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--muted);">لا يوجد طلاب مطابقون للبحث.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((st) => {
      const stAttempts = attempts.filter(
        (a) =>
          a.studentId === st.id ||
          normalizePhone(a.studentPhone) === normalizePhone(st.phone)
      );
      const count = stAttempts.length;
      const avg =
        count > 0
          ? Math.round(stAttempts.reduce((sum, a) => sum + Number(a.score || 0), 0) / count)
          : 0;
      const isActive = st.active !== false;

      return `
        <tr>
          <td><strong>${escapeHtml(st.name)}</strong></td>
          <td style="direction: ltr; text-align: right; font-family: monospace;">${escapeHtml(st.phone)}</td>
          <td>${escapeHtml(st.gradeLevel || "-")}</td>
          <td>${count}</td>
          <td>${count > 0 ? avg + "%" : "-"}</td>
          <td>
            <span class="badge ${isActive ? "badge-success" : "badge-danger"}">
              ${isActive ? "نشط" : "موقوف"}
            </span>
          </td>
          <td style="display: flex; gap: 6px; flex-wrap: wrap;">
            <button type="button" class="btn btn-outline btn-sm" onclick="inspectStudent('${escapeHtml(st.id)}')">
              التفاصيل
            </button>
            <button
              type="button"
              class="btn ${isActive ? "btn-outline" : "btn-success"} btn-sm"
              onclick="toggleStudentStatus('${escapeHtml(st.id)}')"
            >
              ${isActive ? "إيقاف" : "تفعيل"}
            </button>
            <button type="button" class="btn btn-danger btn-sm" onclick="deleteStudent('${escapeHtml(st.id)}')">
              حذف
            </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function toggleStudentStatus(studentId) {
  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  const idx = users.findIndex((u) => u.id === studentId);
  if (idx === -1) return;

  users[idx].active = users[idx].active === false ? true : false;
  setStorageData(PLATFORM_CONFIG.storageKeys.users, users);
  renderStudentsTable();
}

function deleteStudent(studentId) {
  if (!confirm("هل أنت متأكد من حذف حساب هذا الطالب نهائياً؟")) return;
  let users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  users = users.filter((u) => u.id !== studentId);
  setStorageData(PLATFORM_CONFIG.storageKeys.users, users);

  const panel = document.getElementById("studentDetailPanel");
  if (panel) panel.style.display = "none";

  renderStudentsTable();
}

function inspectStudent(studentId) {
  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  const st = users.find((u) => u.id === studentId);
  if (!st) return;

  const attempts = getStorageData(PLATFORM_CONFIG.storageKeys.attempts, []).filter(
    (a) =>
      a.studentId === st.id ||
      normalizePhone(a.studentPhone) === normalizePhone(st.phone)
  );

  const panel = document.getElementById("studentDetailPanel");
  panel.style.display = "block";
  panel.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 12px;">
      <h3 style="font-size: 1.05rem;">ملف الطالب: ${escapeHtml(st.name)} (${escapeHtml(st.phone)})</h3>
      <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('studentDetailPanel').style.display='none'">
        إخفاء التفاصيل
      </button>
    </div>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px;">
      <input type="text" id="newStudentPasswordInput" class="form-control" style="width: 220px;" placeholder="كلمة مرور جديدة..." />
      <button type="button" class="btn btn-primary btn-sm" onclick="updateStudentPassword('${escapeHtml(st.id)}')">
        تحديث كلمة المرور
      </button>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>الامتحان</th>
            <th>المادة</th>
            <th>الدرجة</th>
            <th>الحالة</th>
            <th>التاريخ</th>
          </tr>
        </thead>
        <tbody>
          ${
            attempts.length === 0
              ? `<tr><td colspan="5" style="text-align: center; color: var(--muted);">لا توجد محاولات امتحانات مسجلة لهذا الطالب.</td></tr>`
              : attempts
                  .map(
                    (a) => `
                    <tr>
                      <td>${escapeHtml(a.examTitle)}</td>
                      <td>${escapeHtml(a.subject)}</td>
                      <td><strong>${a.score}%</strong> (${a.correctCount}/${a.totalQuestions})</td>
                      <td>
                        <span class="badge ${a.passed ? "badge-success" : "badge-danger"}">
                          ${a.passed ? "ناجح" : "يحتاج مراجعة"}
                        </span>
                      </td>
                      <td>${new Date(a.submittedAt).toLocaleDateString("ar-EG")}</td>
                    </tr>
                  `
                  )
                  .join("")
          }
        </tbody>
      </table>
    </div>
  `;
}

function updateStudentPassword(studentId) {
  const input = document.getElementById("newStudentPasswordInput");
  const newPass = (input?.value || "").trim();
  if (newPass.length < 4) {
    alert("كلمة المرور الجديدة يجب ألا تقل عن 4 أحرف أو أرقام.");
    return;
  }

  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  const idx = users.findIndex((u) => u.id === studentId);
  if (idx === -1) return;

  users[idx].password = newPass;
  setStorageData(PLATFORM_CONFIG.storageKeys.users, users);
  input.value = "";
  alert("تم تحديث كلمة مرور الطالب بنجاح.");
}

/* ==================== الفيديوهات والمراجعات ==================== */
function handleAddVideo(event) {
  event.preventDefault();
  const title = document.getElementById("videoTitle").value.trim();
  const subject = document.getElementById("videoSubject").value;
  const youtubeUrl = document.getElementById("videoYoutubeUrl").value.trim();
  const notes = document.getElementById("videoNotes").value.trim();

  if (!extractYouTubeId(youtubeUrl)) {
    alert("يرجى إدخال رابط يوتيوب صحيح.");
    return;
  }

  const videos = getStorageData(PLATFORM_CONFIG.storageKeys.videos, []);
  videos.push({
    id: "vid-" + Date.now(),
    title,
    subject,
    youtubeUrl,
    notes,
    createdAt: new Date().toISOString().slice(0, 10)
  });

  setStorageData(PLATFORM_CONFIG.storageKeys.videos, videos);
  document.getElementById("addVideoForm").reset();
  renderAdminVideosTable();
  alert("تم إضافة الفيديو بنجاح.");
}

function renderAdminVideosTable() {
  const tbody = document.getElementById("adminVideosBody");
  if (!tbody) return;
  const videos = getStorageData(PLATFORM_CONFIG.storageKeys.videos, []);

  if (videos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--muted);">لا توجد فيديوهات مضافة.</td></tr>`;
    return;
  }

  tbody.innerHTML = videos
    .map(
      (v) => `
      <tr>
        <td>${escapeHtml(v.title)}</td>
        <td>${escapeHtml(v.subject)}</td>
        <td>${escapeHtml(v.createdAt || "-")}</td>
        <td>
          <button type="button" class="btn btn-danger btn-sm" onclick="deleteVideo('${escapeHtml(v.id)}')">
            حذف
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function deleteVideo(videoId) {
  if (!confirm("هل تريد حذف هذا الفيديو؟")) return;
  let videos = getStorageData(PLATFORM_CONFIG.storageKeys.videos, []);
  videos = videos.filter((v) => v.id !== videoId);
  setStorageData(PLATFORM_CONFIG.storageKeys.videos, videos);
  renderAdminVideosTable();
}

/* ==================== إنشاء الامتحانات ==================== */
function addQuestionDraft() {
  draftQuestionCount += 1;
  const idx = draftQuestionCount;
  const container = document.getElementById("questionDraftsContainer");
  if (!container) return;

  const div = document.createElement("div");
  div.className = "card";
  div.style.background = "var(--surface-alt)";
  div.style.boxShadow = "none";
  div.dataset.qDraft = String(idx);
  div.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
      <strong>سؤال رقم ${container.children.length + 1}</strong>
      <button type="button" class="btn btn-danger btn-sm" onclick="this.parentElement.parentElement.remove()">إزالة</button>
    </div>
    <div class="form-group">
      <input type="text" class="form-control q-text" placeholder="نص السؤال..." required />
    </div>
    <div class="grid-cards">
      <input type="text" class="form-control q-opt" placeholder="الاختيار الأول" required />
      <input type="text" class="form-control q-opt" placeholder="الاختيار الثاني" required />
      <input type="text" class="form-control q-opt" placeholder="الاختيار الثالث" required />
      <input type="text" class="form-control q-opt" placeholder="الاختيار الرابع" required />
    </div>
    <div class="form-group" style="margin-top: 10px; margin-bottom: 0;">
      <label>الإجابة الصحيحة</label>
      <select class="form-control q-correct">
        <option value="0">الاختيار الأول</option>
        <option value="1">الاختيار الثاني</option>
        <option value="2">الاختيار الثالث</option>
        <option value="3">الاختيار الرابع</option>
      </select>
    </div>
  `;
  container.appendChild(div);
}

function handleCreateExam(event) {
  event.preventDefault();
  const title = document.getElementById("examTitleInput").value.trim();
  const subject = document.getElementById("examSubjectInput").value;
  const durationMinutes = Math.max(
    1,
    Number(document.getElementById("examDurationInput").value) || 20
  );

  const cards = Array.from(
    document.querySelectorAll("#questionDraftsContainer [data-q-draft]")
  );

  if (cards.length === 0) {
    alert("أضف سؤالاً واحداً على الأقل لإنشاء الامتحان.");
    return;
  }

  const questions = cards.map((card) => {
    const q = card.querySelector(".q-text").value.trim();
    const options = Array.from(card.querySelectorAll(".q-opt")).map((inp) =>
      inp.value.trim()
    );
    const correctIndex = Number(card.querySelector(".q-correct").value) || 0;
    return { q, options, correctIndex };
  });

  const exams = getStorageData(PLATFORM_CONFIG.storageKeys.exams, []);
  exams.push({
    id: "exam-" + Date.now(),
    title,
    subject,
    durationMinutes,
    passScore: 50,
    questions
  });

  setStorageData(PLATFORM_CONFIG.storageKeys.exams, exams);
  document.getElementById("createExamForm").reset();
  document.getElementById("questionDraftsContainer").innerHTML = "";
  addQuestionDraft();
  renderAdminExamsTable();
  alert("تم نشر الامتحان بنجاح.");
}

function renderAdminExamsTable() {
  const tbody = document.getElementById("adminExamsBody");
  if (!tbody) return;
  const exams = getStorageData(PLATFORM_CONFIG.storageKeys.exams, []);

  if (exams.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--muted);">لا توجد امتحانات منشورة.</td></tr>`;
    return;
  }

  tbody.innerHTML = exams
    .map(
      (ex) => `
      <tr>
        <td>${escapeHtml(ex.title)}</td>
        <td>${escapeHtml(ex.subject)}</td>
        <td>${ex.questions ? ex.questions.length : 0}</td>
        <td>${ex.durationMinutes || 15} دقيقة</td>
        <td>
          <button type="button" class="btn btn-danger btn-sm" onclick="deleteExam('${escapeHtml(ex.id)}')">
            حذف
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function deleteExam(examId) {
  if (!confirm("هل تريد حذف هذا الامتحان؟")) return;
  let exams = getStorageData(PLATFORM_CONFIG.storageKeys.exams, []);
  exams = exams.filter((e) => e.id !== examId);
  setStorageData(PLATFORM_CONFIG.storageKeys.exams, exams);
  renderAdminExamsTable();
}

/* ==================== النتائج وتصدير Excel ==================== */
function renderAdminResultsTable() {
  const tbody = document.getElementById("adminResultsBody");
  if (!tbody) return;
  const attempts = getStorageData(PLATFORM_CONFIG.storageKeys.attempts, []);

  if (attempts.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--muted);">لا توجد نتائج مسجلة حتى الآن.</td></tr>`;
    return;
  }

  tbody.innerHTML = attempts
    .slice()
    .reverse()
    .map(
      (a) => `
      <tr>
        <td>${escapeHtml(a.studentName)}</td>
        <td style="direction: ltr; text-align: right; font-family: monospace;">${escapeHtml(a.studentPhone)}</td>
        <td>${escapeHtml(a.examTitle)}</td>
        <td>${escapeHtml(a.subject)}</td>
        <td><strong>${a.score}%</strong> (${a.correctCount}/${a.totalQuestions})</td>
        <td>
          <span class="badge ${a.passed ? "badge-success" : "badge-danger"}">
            ${a.passed ? "ناجح" : "يحتاج مراجعة"}
          </span>
        </td>
        <td>${new Date(a.submittedAt).toLocaleDateString("ar-EG")}</td>
      </tr>
    `
    )
    .join("");
}

function exportResultsToExcel() {
  const attempts = getStorageData(PLATFORM_CONFIG.storageKeys.attempts, []);
  if (attempts.length === 0) {
    alert("لا توجد نتائج لتصديرها.");
    return;
  }

  const headers = [
    "اسم الطالب",
    "رقم التليفون",
    "الامتحان",
    "المادة",
    "الدرجة (%)",
    "الإجابات الصحيحة",
    "إجمالي الأسئلة",
    "الحالة",
    "التاريخ"
  ];

  const rows = attempts.map((a) => [
    a.studentName,
    a.studentPhone,
    a.examTitle,
    a.subject,
    a.score,
    a.correctCount,
    a.totalQuestions,
    a.passed ? "ناجح" : "يحتاج مراجعة",
    new Date(a.submittedAt).toLocaleDateString("ar-EG")
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `exam-results-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
