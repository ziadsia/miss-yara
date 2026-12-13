const app = {
  state: {
    currentUser: null,
    currentView: 'auth',
    authMode: 'login',
    authError: '',
    isSyncing: false,
    selectedSubject: 'all',
    studentTab: 'videos',
    activeVideoId: null,
    videoFallbackToIframe: false,
    activeExamId: null,
    reviewResultId: null,
    examState: {
      answers: {},
      timeLeft: 0,
      timerInterval: null,
      lastResult: null
    },
    users: [],
    videos: [],
    exams: [],
    results: [],
    adminTab: 'manage',
    resultsSubjectFilter: 'all',
    draftQuestions: [],
    htmlExamSource: '',
    editingVideoId: null,
    editingExamId: null,
    editExamQuestions: [],
    studentSearchQuery: '',
    studentStatusFilter: 'all',
    selectedStudentIdForDrawer: null,
    editingStudentPasswordId: null
  },

  views: {
    auth: () => StudentViews.auth(),
    dashboard: () => StudentViews.dashboard(),
    review: () => StudentViews.review(),
    video: () => StudentViews.video(),
    exam: () => StudentViews.exam(),
    admin: () => AdminViews.admin()
  },

  async init() {
    try {
      this.loadFromStorage();
      this.seedIfEmpty();
      this.restoreSession();
      if (!Array.isArray(this.state.draftQuestions) || this.state.draftQuestions.length === 0) {
        this.state.draftQuestions = [{ q: '', options: ['', '', '', ''], correctIndex: 0, explanation: '', imageUrl: '' }];
      }
    } catch (err) {
      console.error('Init error:', err);
      this.state.currentView = 'auth';
    }
    this.render();
    await this.syncFromCloud(false);
  },

  async syncFromCloud(showNotification = true) {
    this.state.isSyncing = true;
    this.renderNavbar();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${API_URL}?t=${Date.now()}`, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch { data = null; }
        if (data && data.ok) {
          if (Array.isArray(data.users) && data.users.length > 0) this.state.users = data.users;
          if (Array.isArray(data.videos)) this.state.videos = data.videos;
          if (Array.isArray(data.exams)) this.state.exams = data.exams;
          if (Array.isArray(data.results)) this.state.results = data.results;
          this.saveToStorage();
          if (showNotification) Utils.toast('تم تحديث البيانات من السحابة', 'success');
        }
      }
    } catch {
      if (showNotification) Utils.toast('تعذر الاتصال بالسحابة حالياً، يتم عرض البيانات المحلية', 'warning');
    } finally {
      this.state.isSyncing = false;
      this.render();
    }
  },

  async pushAdminStateToCloud() {
    const adminPassword = localStorage.getItem(STORAGE_KEYS.ADMIN_PASS) || sessionStorage.getItem(STORAGE_KEYS.ADMIN_PASS) || '';
    if (!adminPassword) {
      Utils.toast('يرجى إعادة تسجيل الدخول كأدمن للمزامنة السحابية', 'warning');
      return false;
    }
    const res = await callApiPost({
      action: 'admin_save',
      adminPassword,
      users: this.state.users,
      videos: this.state.videos,
      exams: this.state.exams,
      results: this.state.results
    });
    if (!res || !res.ok) {
      Utils.toast('تم الحفظ محلياً، لكن تعذر الرفع إلى Google Sheets', 'warning');
      return false;
    }
    return true;
  },

  loadFromStorage() {
    const read = (key, fallback) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };
    this.state.users = read(STORAGE_KEYS.USERS, []);
    this.state.videos = read(STORAGE_KEYS.VIDEOS, []);
    this.state.exams = read(STORAGE_KEYS.EXAMS, []);
    this.state.results = read(STORAGE_KEYS.RESULTS, []);
  },

  saveToStorage() {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(this.state.users));
    localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(this.state.videos));
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(this.state.exams));
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(this.state.results));
  },

  seedIfEmpty() {
    if (!Array.isArray(this.state.users) || this.state.users.length === 0) {
      this.state.users = [
        {
          id: 'std-101',
          name: 'أحمد محمود حسن',
          phone: '01012345678',
          password: '123',
          role: 'student',
          status: 'active',
          gradeLevel: 'تالتة إعدادي',
          adminNote: ''
        }
      ];
      this.saveToStorage();
    }
  },

  restoreSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (!raw) return;
      const sess = JSON.parse(raw);

      if (sess.id === DEFAULT_ADMIN.id) {
        this.state.currentUser = { ...DEFAULT_ADMIN };
        this.state.currentView = 'admin';
        return;
      }

      const found = this.state.users.find(
        (u) => u.id === sess.id && u.status !== 'suspended'
      );
      if (found) {
        this.state.currentUser = found;
        this.state.currentView = found.role === 'admin' ? 'admin' : 'dashboard';
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  goHome() {
    this.clearExamTimer();
    if (!this.state.currentUser) {
      this.state.currentView = 'auth';
    } else if (this.state.currentUser.role === 'admin') {
      this.state.currentView = 'admin';
      this.state.adminTab = 'manage';
    } else {
      this.state.currentView = 'dashboard';
    }
    this.render();
  },

  navigate(view, params = {}) {
    if (view !== 'exam') this.clearExamTimer();
    if (params.videoId) {
      this.state.activeVideoId = params.videoId;
      this.state.videoFallbackToIframe = false;
    }
    if (params.examId) this.state.activeExamId = params.examId;
    if (params.resultId) this.state.reviewResultId = params.resultId;
    this.state.currentView = view;
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  hasStudentTakenExam(examId) {
    const user = this.state.currentUser;
    if (!user || user.role === 'admin') return false;
    return this.state.results.some((r) => r.userId === user.id && r.examId === examId);
  },

  getStudentExamResult(examId) {
    const user = this.state.currentUser;
    if (!user) return null;
    return this.state.results.find((r) => r.userId === user.id && r.examId === examId) || null;
  },

  openStudentReview(resultId) {
    const user = this.state.currentUser;
    if (!user) return;
    const found = this.state.results.find((r) => r.id === resultId && r.userId === user.id);
    if (!found) {
      Utils.toast('تعذر العثور على ورقة مراجعة هذا الامتحان', 'warning');
      return;
    }
    this.state.reviewResultId = found.id;
    this.state.currentView = 'review';
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  triggerVideoFallback() {
    if (!this.state.videoFallbackToIframe) {
      this.state.videoFallbackToIframe = true;
      this.render();
    }
  },

  setAuthMode(mode) {
    this.state.authMode = mode;
    this.state.authError = '';
    this.render();
  },

  async handleLogin(e) {
    e.preventDefault();
    const phone = Utils.normalizePhone(document.getElementById('loginPhone')?.value || '');
    const password = document.getElementById('loginPassword')?.value || '';

    if (!Utils.isValidPhone(phone)) {
      this.state.authError = 'يرجى إدخال رقم هاتف مصري صحيح مكون من 11 رقماً.';
      this.render();
      return;
    }

    if (phone === Utils.normalizePhone(DEFAULT_ADMIN.phone)) {
      const res = await callApiPost({ action: 'auth', phone, password });
      if (!res || res.ok !== true) {
        this.state.authError = 'رقم الهاتف أو كلمة المرور غير صحيحة.';
        this.render();
        return;
      }
      const adminUser = { ...DEFAULT_ADMIN, status: 'active' };
      localStorage.setItem(STORAGE_KEYS.ADMIN_PASS, password);
      this.state.authError = '';
      this.state.currentUser = adminUser;
      this.state.selectedStudentIdForDrawer = null;
      this.state.editingStudentPasswordId = null;
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({ id: adminUser.id }));
      this.state.currentView = 'admin';
      Utils.toast(`أهلاً بك يا ${adminUser.name}`, 'success');
      this.render();
      await this.syncFromCloud(false);
      return;
    }

    await this.syncFromCloud(false);
    const user = this.state.users.find(
      (u) => Utils.normalizePhone(u.phone) === phone && u.password === password
    );

    if (!user) {
      this.state.authError = 'رقم الهاتف أو كلمة المرور غير صحيحة.';
      this.render();
      return;
    }

    if (user.status === 'suspended') {
      this.state.authError = 'هذا الحساب موقوف مؤقتاً من إدارة المنصة.';
      this.render();
      return;
    }

    this.state.authError = '';
    this.state.currentUser = user;
    this.state.selectedStudentIdForDrawer = null;
    this.state.editingStudentPasswordId = null;
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({ id: user.id }));
    this.state.currentView = user.role === 'admin' ? 'admin' : 'dashboard';
    Utils.toast(`أهلاً بك يا ${user.name}`, 'success');
    this.render();
  },

  async handleRegister(e) {
    e.preventDefault();
    const name = (document.getElementById('regName')?.value || '').trim();
    const phone = Utils.normalizePhone(document.getElementById('regPhone')?.value || '');
    const gradeLevel = (document.getElementById('regGrade')?.value || '').trim();
    const password = document.getElementById('regPassword')?.value || '';

    if (name.length < 3) {
      this.state.authError = 'يرجى كتابة الاسم الكامل للطالب بشكل صحيح.';
      this.render();
      return;
    }

    if (!Utils.isValidPhone(phone)) {
      this.state.authError = 'رقم الهاتف غير صحيح. يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015 ومكون من 11 رقماً.';
      this.render();
      return;
    }

    if (!gradeLevel) {
      this.state.authError = 'يرجى اختيار الصف الدراسي.';
      this.render();
      return;
    }

    if (password.length < 4) {
      this.state.authError = 'كلمة المرور يجب ألا تقل عن 4 أحرف أو أرقام.';
      this.render();
      return;
    }

    await this.syncFromCloud(false);
    if (this.state.users.some((u) => Utils.normalizePhone(u.phone) === phone)) {
      this.state.authError = 'رقم الهاتف مسجل بالفعل على المنصة.';
      this.render();
      return;
    }

    const newStudent = {
      id: 'std-' + Date.now(),
      name,
      phone,
      password,
      role: 'student',
      status: 'active',
      gradeLevel,
      adminNote: ''
    };

    this.state.users.push(newStudent);
    this.saveToStorage();
    await callApiPost({ action: 'sync_public', newStudent }, true);

    this.state.authError = '';
    this.state.currentUser = newStudent;
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({ id: newStudent.id }));
    this.state.currentView = 'dashboard';
    Utils.toast('تم إنشاء حسابك بنجاح', 'success');
    this.render();
  },

  logout() {
    this.clearExamTimer();
    this.state.currentUser = null;
    this.state.currentView = 'auth';
    this.state.authError = '';
    this.state.reviewResultId = null;
    localStorage.removeItem(STORAGE_KEYS.ADMIN_PASS);
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_PASS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    this.render();
  },

  setStudentTab(tab) {
    this.state.studentTab = tab;
    this.render();
  },

  setSubjectFilter(subId) {
    this.state.selectedSubject = subId;
    this.render();
  },

  startExam(examId) {
    if (this.hasStudentTakenExam(examId)) {
      Utils.toast('لقد أديت هذا الامتحان مسبقاً ولا يمكن إعادته، يمكنك مراجعة أخطائك من سجل الدرجات.', 'warning');
      const existing = this.getStudentExamResult(examId);
      if (existing) this.openStudentReview(existing.id);
      return;
    }

    const exam = this.state.exams.find((e) => e.id === examId);
    if (!exam || !Array.isArray(exam.questions) || exam.questions.length === 0) {
      Utils.toast('هذا الامتحان غير متاح حالياً', 'warning');
      return;
    }

    this.clearExamTimer();
    this.state.activeExamId = exam.id;
    this.state.examState = {
      answers: {},
      timeLeft: Math.max(1, Number(exam.durationMinutes) || 15) * 60,
      timerInterval: null,
      lastResult: null
    };
    this.state.currentView = 'exam';
    this.render();

    this.state.examState.timerInterval = setInterval(() => {
      this.state.examState.timeLeft -= 1;
      const timerEl = document.getElementById('examTimerDisplay');
      if (timerEl) {
        const m = Math.floor(Math.max(0, this.state.examState.timeLeft) / 60);
        const s = Math.max(0, this.state.examState.timeLeft) % 60;
        timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      if (this.state.examState.timeLeft <= 0) {
        this.submitExam(true);
      }
    }, 1000);
  },

  clearExamTimer() {
    if (this.state.examState && this.state.examState.timerInterval) {
      clearInterval(this.state.examState.timerInterval);
      this.state.examState.timerInterval = null;
    }
  },

  selectAnswer(qIndex, optIndex) {
    this.state.examState.answers[qIndex] = optIndex;
  },

  async submitExam(autoSubmitted = false) {
    const exam = this.state.exams.find((e) => e.id === this.state.activeExamId);
    const user = this.state.currentUser;
    if (!exam || !user) return;
    if (this.state.examState.lastResult) return;

    if (this.hasStudentTakenExam(exam.id)) {
      Utils.toast('تم تسجيل محاولتك لهذا الامتحان مسبقاً ولا يمكن إعادة تسليمه.', 'warning');
      return;
    }

    if (!autoSubmitted && !confirm('هل أنت متأكد من تسليم الامتحان الآن؟ لن تتمكن من إعادة الامتحان بعد التسليم.')) return;

    this.clearExamTimer();

    let score = 0;
    const total = exam.questions.length;
    const details = exam.questions.map((q, idx) => {
      const chosenIndex = this.state.examState.answers[idx];
      const isAnswered = chosenIndex !== undefined && chosenIndex !== null;
      const isCorrect = isAnswered && Number(chosenIndex) === Number(q.correctIndex);
      if (isCorrect) score += 1;
      return {
        q: q.q,
        options: q.options,
        chosenIndex: isAnswered ? Number(chosenIndex) : -1,
        correctIndex: Number(q.correctIndex),
        isCorrect,
        explanation: q.explanation || ''
      };
    });

    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const record = {
      id: 'res-' + Date.now(),
      userId: user.id,
      userName: user.name,
      userPhone: user.phone,
      gradeLevel: user.gradeLevel || '',
      examId: exam.id,
      examTitle: exam.title,
      subjectId: exam.subjectId,
      score,
      total,
      percentage,
      date: new Date().toLocaleDateString('ar-EG'),
      adminNote: '',
      details
    };

    this.state.results.unshift(record);
    this.saveToStorage();
    this.state.examState.lastResult = { ...record, autoSubmitted };
    this.render();
    await callApiPost({ action: 'sync_public', newResult: record }, true);
  },

  setAdminTab(tab) {
    this.state.adminTab = tab;
    this.render();
  },

  setResultsFilter(subjectId) {
    this.state.resultsSubjectFilter = subjectId;
    this.render();
  },

  exportResultsCSV() {
    const filtered = this.state.resultsSubjectFilter === 'all'
      ? this.state.results
      : this.state.results.filter((r) => r.subjectId === this.state.resultsSubjectFilter);

    if (!filtered || filtered.length === 0) {
      Utils.toast('لا توجد نتائج لتصديرها', 'warning');
      return;
    }

    const headers = ['اسم الطالب', 'رقم الهاتف', 'الصف الدراسي', 'المادة', 'الامتحان', 'الدرجة', 'الدرجة الكلية', 'النسبة المئوية', 'التاريخ', 'ملاحظات'];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = filtered.map((r) => [
      r.userName,
      r.userPhone || '',
      r.gradeLevel || '',
      Utils.getSubject(r.subjectId).name,
      r.examTitle,
      r.score,
      r.total,
      `${r.percentage}%`,
      r.date,
      r.adminNote || ''
    ]);

    const csvContent = '\uFEFF' + [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `results_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    Utils.toast('تم تصدير ملف النتائج بنجاح', 'success');
  },

  async addVideo(e) {
    e.preventDefault();
    const title = (document.getElementById('vidTitle')?.value || '').trim();
    const subjectId = document.getElementById('vidSubject')?.value || 'arabic';
    const category = document.getElementById('vidCategory')?.value || 'مراجعة نهائية';
    const rawUrl = (document.getElementById('vidUrl')?.value || '').trim();
    const description = (document.getElementById('vidDesc')?.value || '').trim();

    if (!Utils.isValidVideoUrl(rawUrl)) {
      Utils.toast('يرجى إدخال رابط فيديو صحيح يبدأ بـ http:// أو https://', 'error');
      return;
    }

    const youtubeId = Utils.extractYouTubeId(rawUrl);

    this.state.videos.unshift({
      id: 'vid-' + Date.now(),
      title,
      subjectId,
      category,
      videoUrl: rawUrl,
      youtubeId,
      description,
      createdAt: new Date().toISOString().slice(0, 10)
    });
    this.saveToStorage();
    const synced = await this.pushAdminStateToCloud();
    if (synced) Utils.toast('تم نشر الفيديو وحفظه في السحابة لجميع الطلاب', 'success');
    this.state.adminTab = 'manage';
    this.render();
  },

  startEditVideo(videoId) {
    this.state.editingVideoId = videoId;
    this.state.editingExamId = null;
    this.render();
  },

  cancelEditVideo() {
    this.state.editingVideoId = null;
    this.render();
  },

  async saveEditedVideo(e, videoId) {
    e.preventDefault();
    const title = (document.getElementById(`editVidTitle_${videoId}`)?.value || '').trim();
    const subjectId = document.getElementById(`editVidSubject_${videoId}`)?.value || 'arabic';
    const category = document.getElementById(`editVidCategory_${videoId}`)?.value || 'مراجعة نهائية';
    const rawUrl = (document.getElementById(`editVidUrl_${videoId}`)?.value || '').trim();
    const description = (document.getElementById(`editVidDesc_${videoId}`)?.value || '').trim();

    if (!Utils.isValidVideoUrl(rawUrl)) {
      Utils.toast('يرجى إدخال رابط فيديو صحيح يبدأ بـ http:// أو https://', 'error');
      return;
    }

    const idx = this.state.videos.findIndex((v) => v.id === videoId);
    if (idx === -1) return;

    this.state.videos[idx] = {
      ...this.state.videos[idx],
      title,
      subjectId,
      category,
      videoUrl: rawUrl,
      youtubeId: Utils.extractYouTubeId(rawUrl),
      description
    };
    this.state.editingVideoId = null;
    this.saveToStorage();
    const synced = await this.pushAdminStateToCloud();
    if (synced) Utils.toast('تم حفظ تعديلات الفيديو في السحابة', 'success');
    this.render();
  },

  async deleteVideo(videoId) {
    if (!confirm('هل تريد حذف هذا الفيديو؟')) return;
    this.state.videos = this.state.videos.filter((v) => v.id !== videoId);
    if (this.state.editingVideoId === videoId) this.state.editingVideoId = null;
    this.saveToStorage();
    await this.pushAdminStateToCloud();
    Utils.toast('تم حذف الفيديو', 'info');
    this.render();
  },

  syncDraftsFromDOM() {
    const qEls = document.querySelectorAll('[data-draft-q]');
    if (!qEls.length) return;
    this.state.draftQuestions = Array.from(qEls).map((el) => ({
      q: el.querySelector('.draft-q-text')?.value || '',
      options: Array.from(el.querySelectorAll('.draft-opt')).map((i) => i.value || ''),
      correctIndex: Number(el.querySelector('.draft-correct')?.value) || 0,
      explanation: el.querySelector('.draft-explanation')?.value || '',
      imageUrl: el.dataset.imageUrl || ''
    }));
  },

  importQuestionsFromHTML() {
    const textarea = document.getElementById('examHtmlSource');
    const htmlCode = textarea ? textarea.value : this.state.htmlExamSource;
    this.state.htmlExamSource = htmlCode;

    const parsed = Utils.parseQuestionsFromHTML(htmlCode);
    if (!parsed.length) {
      Utils.toast('لم يتم العثور على أسئلة واضحة في كود HTML. تأكد من وجود نص السؤال والاختيارات.', 'warning');
      return;
    }

    this.syncDraftsFromDOM();
    const hasOnlyEmptyDraft =
      this.state.draftQuestions.length === 1 &&
      !this.state.draftQuestions[0].q.trim() &&
      this.state.draftQuestions[0].options.every((o) => !o.trim());

    this.state.draftQuestions = hasOnlyEmptyDraft
      ? parsed
      : [...this.state.draftQuestions, ...parsed];

    Utils.toast(`تم استخراج ${parsed.length} سؤال من كود HTML وإضافتها للمحرر`, 'success');
    this.render();
  },

  async importExamFile(file) {
    if (!file) return;
    const maxArchiveBytes = 12 * 1024 * 1024;
    if (file.size > maxArchiveBytes) {
      Utils.toast('حجم الملف أكبر من 12 ميجابايت. قلل حجم الصور ثم حاول مرة أخرى.', 'warning');
      return;
    }
    const extension = (file.name.split('.').pop() || '').toLowerCase();
    let html = '';
    let imageMap = new Map();
    try {
      if (extension === 'html' || extension === 'htm') {
        html = await file.text();
      } else if (extension === 'zip') {
        if (!window.JSZip) throw new Error('تعذر تحميل مكتبة قراءة ZIP. تحقق من الاتصال بالإنترنت ثم أعد المحاولة.');
        const archive = await JSZip.loadAsync(file, { checkCRC32: true });
        const htmlFiles = Object.values(archive.files).filter((entry) => !entry.dir && /\.html?$/i.test(entry.name));
        if (!htmlFiles.length) throw new Error('ملف ZIP لا يحتوي على ملف HTML.');
        const selected = htmlFiles.find((entry) => /(^|\/)index\.html?$/i.test(entry.name)) || htmlFiles[0];
        html = await selected.async('string');
        const htmlDir = selected.name.includes('/') ? selected.name.slice(0, selected.name.lastIndexOf('/') + 1) : '';
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const images = Array.from(doc.querySelectorAll('img[src]'));
        let totalImageBytes = 0;
        for (const img of images) {
          const src = (img.getAttribute('src') || '').trim();
          if (!src || /^(?:https?:|data:|blob:|\/\/)/i.test(src)) continue;
          const normalized = src.replace(/\\/g, '/').split('/').reduce((parts, part) => {
            if (!part || part === '.') return parts;
            if (part === '..') parts.pop(); else parts.push(part);
            return parts;
          }, []).join('/');
          const candidates = [htmlDir + normalized, normalized];
          const entry = candidates.map((name) => archive.file(name)).find(Boolean);
          if (!entry || !/\.(png|jpe?g|gif|webp)$/i.test(entry.name)) continue;
          const bytes = await entry.async('uint8array');
          totalImageBytes += bytes.byteLength;
          if (totalImageBytes > 10 * 1024) throw new Error('إجمالي الصور داخل ZIP أكبر من 10 كيلوبايت. النظام الحالي يخزن بيانات الامتحان في خلية Google Sheets واحدة؛ الصور الكبيرة تحتاج تخزيناً منفصلاً على Google Drive.');
          let binary = '';
          for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
          const mime = ({ png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' })[(entry.name.split('.').pop() || '').toLowerCase()];
          img.setAttribute('src', `data:${mime};base64,${btoa(binary)}`);
        }
        html = '<!doctype html>' + doc.documentElement.outerHTML;
      } else {
        throw new Error('الصيغ المدعومة هي HTML أو ZIP فقط.');
      }
      if (html.length > 2 * 1024 * 1024) throw new Error('ملف HTML أكبر من 2 ميجابايت.');
      this.state.htmlExamSource = html;
      const textarea = document.getElementById('examHtmlSource');
      if (textarea) textarea.value = html;
      const parsed = Utils.parseQuestionsFromHTML(html);
      if (!parsed.length) throw new Error('لم نعثر على أسئلة قابلة للاستيراد. استخدم قالب منصة التفوق الموجود في ملف التعليمات.');
      this.syncDraftsFromDOM();
      const empty = this.state.draftQuestions.length === 1 && !this.state.draftQuestions[0].q.trim() && this.state.draftQuestions[0].options.every((v) => !v.trim());
      this.state.draftQuestions = empty ? parsed : [...this.state.draftQuestions, ...parsed];
      Utils.toast(`تم استيراد ${parsed.length} سؤال من ${file.name}`, 'success');
      this.render();
    } catch (error) {
      console.error('Exam import error:', error);
      Utils.toast(error.message || 'تعذر استيراد الملف.', 'error');
    }
  },

  publishExam(examId) {
    const exam = this.state.exams.find((item) => item.id === examId);
    if (!exam) return;
    exam.status = 'published';
    this.saveToStorage();
    this.pushAdminStateToCloud().then((ok) => Utils.toast(ok ? 'تم نشر الامتحان للطلاب' : 'تم تحديث الحالة محلياً؛ تعذرت المزامنة السحابية', ok ? 'success' : 'warning'));
    this.render();
  },

  clearHtmlSource() {
    this.state.htmlExamSource = '';
    const el = document.getElementById('examHtmlSource');
    if (el) el.value = '';
  },

  addDraftQuestion(shouldRender = true) {
    this.syncDraftsFromDOM();
    this.state.draftQuestions.push({
      q: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
      imageUrl: ''
    });
    if (shouldRender) this.render();
  },

  removeDraftQuestion(index) {
    this.syncDraftsFromDOM();
    if (this.state.draftQuestions.length <= 1) {
      Utils.toast('يجب أن يحتوي الامتحان على سؤال واحد على الأقل', 'warning');
      return;
    }
    this.state.draftQuestions.splice(index, 1);
    this.render();
  },

  async saveExam(e) {
    e.preventDefault();
    const title = (document.getElementById('examTitle')?.value || '').trim();
    const subjectId = document.getElementById('examSubject')?.value || 'arabic';
    const description = (document.getElementById('examDesc')?.value || '').trim();
    const durationMinutes = Math.max(1, Number(document.getElementById('examDuration')?.value) || 20);

    const qEls = document.querySelectorAll('[data-draft-q]');
    const questions = [];

    qEls.forEach((el) => {
      const qText = (el.querySelector('.draft-q-text')?.value || '').trim();
      const opts = Array.from(el.querySelectorAll('.draft-opt')).map((i) => i.value.trim());
      const correctIndex = Number(el.querySelector('.draft-correct')?.value) || 0;
      const explanation = (el.querySelector('.draft-explanation')?.value || '').trim();
      if (qText && opts.every(Boolean)) {
        questions.push({ q: qText, options: opts, correctIndex, explanation, imageUrl: el.dataset.imageUrl || '' });
      }
    });

    if (questions.length === 0) {
      Utils.toast('يرجى إكمال بيانات سؤال واحد على الأقل مع جميع الاختيارات', 'error');
      return;
    }

    // Apps Script currently stores each exam JSON in one Google Sheets cell (50k character limit).
    const estimatedExamSize = JSON.stringify({ title, subjectId, description, durationMinutes, questions, status: 'draft' }).length;
    if (estimatedExamSize > 45000) {
      Utils.toast('حجم الامتحان أكبر من الحد الآمن للتخزين الحالي. قلل النصوص أو الصور، أو نحتاج أولاً لنقل المرفقات إلى Google Drive.', 'warning');
      return;
    }

    this.state.exams.unshift({
      id: 'exam-' + Date.now(),
      title,
      subjectId,
      description,
      durationMinutes,
      questions,
      status: 'draft',
      importedAt: new Date().toISOString()
    });
    this.saveToStorage();
    const synced = await this.pushAdminStateToCloud();
    this.state.draftQuestions = [{ q: '', options: ['', '', '', ''], correctIndex: 0, explanation: '', imageUrl: '' }];
    this.state.htmlExamSource = '';
    if (synced) Utils.toast('تم حفظ الامتحان كمسودة. راجعه ثم انشره للطلاب.', 'success');
    this.state.adminTab = 'manage';
    this.render();
  },

  startEditExam(examId) {
    const exam = this.state.exams.find((ex) => ex.id === examId);
    if (!exam) return;
    this.state.editingExamId = examId;
    this.state.editingVideoId = null;
    this.state.editExamQuestions = exam.questions.map((q) => ({
      q: q.q || '',
      options: [...(q.options || ['', '', '', ''])],
      correctIndex: Number(q.correctIndex) || 0,
      explanation: q.explanation || '',
      imageUrl: q.imageUrl || ''
    }));
    if (this.state.editExamQuestions.length === 0) {
      this.state.editExamQuestions = [{ q: '', options: ['', '', '', ''], correctIndex: 0, explanation: '', imageUrl: '' }];
    }
    this.render();
  },

  cancelEditExam() {
    this.state.editingExamId = null;
    this.state.editExamQuestions = [];
    this.render();
  },

  syncEditExamQuestionsFromDOM() {
    const qEls = document.querySelectorAll('[data-edit-q]');
    if (!qEls.length) return;
    this.state.editExamQuestions = Array.from(qEls).map((el) => ({
      q: el.querySelector('.edit-q-text')?.value || '',
      options: Array.from(el.querySelectorAll('.edit-opt')).map((i) => i.value || ''),
      correctIndex: Number(el.querySelector('.edit-correct')?.value) || 0,
      explanation: el.querySelector('.edit-explanation')?.value || '',
      imageUrl: el.dataset.imageUrl || ''
    }));
  },

  addEditExamQuestion() {
    this.syncEditExamQuestionsFromDOM();
    this.state.editExamQuestions.push({
      q: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
      imageUrl: ''
    });
    this.render();
  },

  removeEditExamQuestion(index) {
    this.syncEditExamQuestionsFromDOM();
    if (this.state.editExamQuestions.length <= 1) {
      Utils.toast('يجب أن يحتوي الامتحان على سؤال واحد على الأقل', 'warning');
      return;
    }
    this.state.editExamQuestions.splice(index, 1);
    this.render();
  },

  async saveEditedExam(e, examId) {
    e.preventDefault();
    const title = (document.getElementById(`editExamTitle_${examId}`)?.value || '').trim();
    const subjectId = document.getElementById(`editExamSubject_${examId}`)?.value || 'arabic';
    const description = (document.getElementById(`editExamDesc_${examId}`)?.value || '').trim();
    const durationMinutes = Math.max(1, Number(document.getElementById(`editExamDuration_${examId}`)?.value) || 20);

    const qEls = document.querySelectorAll('[data-edit-q]');
    const questions = [];

    qEls.forEach((el) => {
      const qText = (el.querySelector('.edit-q-text')?.value || '').trim();
      const opts = Array.from(el.querySelectorAll('.edit-opt')).map((i) => i.value.trim());
      const correctIndex = Number(el.querySelector('.edit-correct')?.value) || 0;
      const explanation = (el.querySelector('.edit-explanation')?.value || '').trim();
      if (qText && opts.every(Boolean)) {
        questions.push({ q: qText, options: opts, correctIndex, explanation, imageUrl: el.dataset.imageUrl || '' });
      }
    });

    if (questions.length === 0) {
      Utils.toast('يرجى إكمال بيانات سؤال واحد على الأقل مع جميع الاختيارات', 'error');
      return;
    }

    const idx = this.state.exams.findIndex((ex) => ex.id === examId);
    if (idx === -1) return;

    this.state.exams[idx] = {
      ...this.state.exams[idx],
      title,
      subjectId,
      description,
      durationMinutes,
      questions
    };
    this.state.editingExamId = null;
    this.state.editExamQuestions = [];
    this.saveToStorage();
    const synced = await this.pushAdminStateToCloud();
    if (synced) Utils.toast('تم حفظ تعديلات الامتحان في السحابة', 'success');
    this.render();
  },

  async deleteExam(examId) {
    if (!confirm('هل تريد حذف هذا الامتحان؟')) return;
    this.state.exams = this.state.exams.filter((ex) => ex.id !== examId);
    if (this.state.editingExamId === examId) {
      this.state.editingExamId = null;
      this.state.editExamQuestions = [];
    }
    this.saveToStorage();
    await this.pushAdminStateToCloud();
    Utils.toast('تم حذف الامتحان', 'info');
    this.render();
  },

  async toggleStudentStatus(studentId) {
    const st = this.state.users.find((u) => u.id === studentId);
    if (!st) return;
    st.status = st.status === 'suspended' ? 'active' : 'suspended';
    this.saveToStorage();
    await this.pushAdminStateToCloud();
    Utils.toast(st.status === 'suspended' ? 'تم إيقاف حساب الطالب' : 'تم تفعيل حساب الطالب', 'info');
    this.render();
  },

  async deleteStudent(studentId) {
    if (!confirm('هل أنت متأكد من حذف حساب الطالب نهائياً؟')) return;
    this.state.users = this.state.users.filter((u) => u.id !== studentId);
    if (this.state.selectedStudentIdForDrawer === studentId) {
      this.state.selectedStudentIdForDrawer = null;
    }
    this.saveToStorage();
    await this.pushAdminStateToCloud();
    Utils.toast('تم حذف حساب الطالب', 'info');
    this.render();
  },

  openStudentDrawer(studentId) {
    this.state.selectedStudentIdForDrawer =
      this.state.selectedStudentIdForDrawer === studentId ? null : studentId;
    this.state.editingStudentPasswordId = null;
    this.render();
  },

  startEditStudentPassword(studentId) {
    this.state.editingStudentPasswordId = studentId;
    this.render();
  },

  async saveStudentPassword(studentId) {
    const input = document.getElementById(`newPass_${studentId}`);
    const val = (input?.value || '').trim();
    if (val.length < 4) {
      Utils.toast('كلمة المرور يجب ألا تقل عن 4 أحرف أو أرقام', 'warning');
      return;
    }
    const st = this.state.users.find((u) => u.id === studentId);
    if (!st) return;
    st.password = val;
    this.state.editingStudentPasswordId = null;
    this.saveToStorage();
    await this.pushAdminStateToCloud();
    Utils.toast('تم تحديث كلمة مرور الطالب', 'success');
    this.render();
  },

  async saveStudentNote(studentId) {
    const input = document.getElementById(`note_${studentId}`);
    const st = this.state.users.find((u) => u.id === studentId);
    if (!st || !input) return;
    st.adminNote = input.value.trim();
    this.saveToStorage();
    await this.pushAdminStateToCloud();
    Utils.toast('تم حفظ الملاحظة', 'success');
  },

  renderExamPaperHTML(r) {
    if (!Array.isArray(r.details) || r.details.length === 0) {
      return `<p class="text-[11px] text-slate-400 mt-1.5">تم تسجيل هذه النتيجة قبل تفعيل حفظ تفاصيل الأسئلة.</p>`;
    }
    return `
      <div class="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5">
        ${r.details.map((d, i) => `
          <div class="p-2.5 rounded-lg ${d.isCorrect ? 'bg-emerald-50/70 border border-emerald-200' : 'bg-rose-50/70 border border-rose-200'}">
            <div class="font-bold text-slate-800 text-xs">س${i + 1}: ${Utils.escape(d.q)}</div>
            <div class="mt-1 text-[11px]">
              <span>إجابة الطالب: </span>
              <strong class="${d.isCorrect ? 'text-emerald-700' : 'text-rose-700'}">
                ${d.chosenIndex >= 0 ? Utils.escape((d.options && d.options[d.chosenIndex]) || '-') : 'لم يجب'}
              </strong>
            </div>
            ${!d.isCorrect ? `
              <div class="text-[11px] text-emerald-700 mt-0.5">
                <span>الإجابة الصحيحة: </span>
                <strong>${Utils.escape((d.options && d.options[d.correctIndex]) || '-')}</strong>
              </div>
              ${d.explanation ? `
                <div class="text-[11px] text-amber-800 mt-0.5">
                  <span>التفسير: </span>${Utils.escape(d.explanation)}
                </div>
              ` : ''}
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  },

  renderSubjectFilterBar(selectedId, handlerName) {
    return `
      <div class="flex flex-wrap gap-2 mb-6">
        <button type="button" onclick="${handlerName}('all')"
          class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${selectedId === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}">
          كل المواد (7)
        </button>
        ${SUBJECTS.map((s) => `
          <button type="button" onclick="${handlerName}('${s.id}')"
            class="px-3.5 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 ${selectedId === s.id ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}">
            <i class="fa-solid ${s.icon}"></i>
            ${Utils.escape(s.name)}
          </button>
        `).join('')}
      </div>
    `;
  },

  renderNavbar() {
    const badge = document.getElementById('navBadge');
    const actions = document.getElementById('navActions');
    const user = this.state.currentUser;

    if (!user) {
      badge.textContent = this.state.isSyncing ? 'جاري المزامنة...' : '7 مواد دراسية';
      actions.innerHTML = '';
      return;
    }

    badge.textContent = user.role === 'admin' ? 'لوحة الإدارة' : 'لوحة الطالب';
    actions.innerHTML = `
      <button type="button" onclick="app.syncFromCloud(true)" title="تحديث البيانات"
        class="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition flex items-center gap-1">
        <i class="fa-solid fa-rotate ${this.state.isSyncing ? 'animate-spin' : ''}"></i>
        <span class="hidden md:inline">تحديث</span>
      </button>
      <div class="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl">
        <i class="fa-solid fa-user-circle text-indigo-600 text-sm"></i>
        <span>${Utils.escape(user.name)}</span>
        <span class="text-slate-400" dir="ltr">${Utils.escape(user.phone)}</span>
      </div>
      ${(this.state.currentView === 'exam' || this.state.currentView === 'review') ? `
        <button type="button" onclick="app.navigate('dashboard')" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">
          الرئيسية
        </button>
      ` : ''}
      <button type="button" onclick="app.logout()" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 transition flex items-center gap-1.5">
        <i class="fa-solid fa-right-from-bracket"></i>
        خروج
      </button>
    `;
  },

  render() {
    const root = document.getElementById('appRoot');
    if (!root) return;
    try {
      this.renderNavbar();
      const viewFn = this.views[this.state.currentView] || this.views.auth;
      root.innerHTML = viewFn();
    } catch (err) {
      console.error('Render error:', err);
      root.innerHTML = `
        <div class="max-w-xl mx-auto my-12 p-6 bg-white rounded-2xl border border-rose-200 text-center">
          <p class="text-sm font-bold text-rose-700 mb-3">حدث خطأ أثناء عرض الصفحة</p>
          <button type="button" onclick="location.reload()" class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">إعادة تحميل الصفحة</button>
        </div>`;
    }
  }
};

window.addEventListener('DOMContentLoaded', () => app.init());
