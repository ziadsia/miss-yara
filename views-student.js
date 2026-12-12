const StudentViews = {
  auth() {
    const isLogin = app.state.authMode === 'login';
    return `
    <div class="flex-grow flex items-center justify-center px-4 py-10 fade-in">
      <div class="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8">
        <div class="text-center mb-6">
          <div class="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
            <i class="fa-solid fa-graduation-cap text-2xl"></i>
          </div>
          <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900">أهلاً بك في منصة التفوق</h1>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">سجل دخولك برقم الهاتف أو أنشئ حساب طالب جديد</p>
        </div>

        <div class="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl mb-6">
          <button type="button" onclick="app.setAuthMode('login')"
            class="py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
            تسجيل الدخول
          </button>
          <button type="button" onclick="app.setAuthMode('register')"
            class="py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${!isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
            حساب طالب جديد
          </button>
        </div>

        ${app.state.authError ? `
          <div class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
            <i class="fa-solid fa-circle-exclamation"></i>
            <span>${Utils.escape(app.state.authError)}</span>
          </div>
        ` : ''}

        ${isLogin ? `
          <form onsubmit="app.handleLogin(event)" class="space-y-4">
            <div>
              <label for="loginPhone" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">رقم الهاتف</label>
              <input type="tel" id="loginPhone" required dir="ltr" placeholder="01xxxxxxxxx"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-left font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
            </div>
            <div>
              <label for="loginPassword" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">كلمة المرور</label>
              <input type="password" id="loginPassword" required placeholder="أدخل كلمة المرور"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
            </div>
            <button type="submit" class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition">
              دخول إلى المنصة
            </button>
          </form>
        ` : `
          <form onsubmit="app.handleRegister(event)" class="space-y-4">
            <div>
              <label for="regName" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">الاسم الكامل للطالب</label>
              <input type="text" id="regName" required placeholder="مثال: أحمد محمود حسن"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
            </div>
            <div>
              <label for="regPhone" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">رقم الهاتف</label>
              <input type="tel" id="regPhone" required dir="ltr" placeholder="01xxxxxxxxx"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-left font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
              <p class="text-[11px] text-slate-400 mt-1">رقم موبايل مصري مكون من 11 رقم (010 / 011 / 012 / 015)</p>
            </div>
            <div>
              <label for="regGrade" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">الصف الدراسي</label>
              <select id="regGrade" required
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white">
                <option value="">اختر الصف الدراسي</option>
                <option value="أولى إعدادي">أولى إعدادي</option>
                <option value="تانية إعدادي">تانية إعدادي</option>
                <option value="تالتة إعدادي">تالتة إعدادي</option>
              </select>
            </div>
            <div>
              <label for="regPassword" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">كلمة المرور</label>
              <input type="password" id="regPassword" required minlength="4" placeholder="4 أحرف أو أرقام على الأقل"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
            </div>
            <button type="submit" class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition">
              إنشاء حساب الطالب برقم الهاتف
            </button>
          </form>
        `}
      </div>
    </div>`;
  },

  dashboard() {
    const user = app.state.currentUser;
    const tab = app.state.studentTab || 'videos';
    const subFilter = app.state.selectedSubject || 'all';

    const filteredVideos = subFilter === 'all'
      ? app.state.videos
      : app.state.videos.filter((v) => v.subjectId === subFilter);

    const filteredExams = subFilter === 'all'
      ? app.state.exams
      : app.state.exams.filter((e) => e.subjectId === subFilter);

    const myResults = app.state.results.filter((r) => r.userId === user.id);

    return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full fade-in">
      <div class="bg-gradient-to-l from-indigo-600 via-indigo-700 to-violet-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span class="inline-block text-xs font-bold bg-white/20 px-3 py-1 rounded-full mb-2">
            لوحة الطالب${user.gradeLevel ? ` • ${Utils.escape(user.gradeLevel)}` : ''}
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold">أهلاً بك، ${Utils.escape(user.name)}</h1>
          <p class="text-indigo-100 text-xs sm:text-sm mt-1">شاهد المراجعات وحل النماذج الشاملة في جميع المواد الدراسية</p>
        </div>
        <div class="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/15">
          <div class="text-center px-2">
            <div class="text-xl font-extrabold">${myResults.length}</div>
            <div class="text-[11px] text-indigo-100">امتحانات محلولة</div>
          </div>
          <div class="h-8 border-r border-white/20"></div>
          <div class="text-center px-2">
            <div class="text-xl font-extrabold">${app.state.videos.length}</div>
            <div class="text-[11px] text-indigo-100">فيديوهات مراجعة</div>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 mb-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <button type="button" onclick="app.setStudentTab('videos')"
          class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${tab === 'videos' ? 'bg-rose-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}">
          <i class="fa-solid fa-circle-play"></i>
          الفيديوهات والمراجعات (${app.state.videos.length})
        </button>
        <button type="button" onclick="app.setStudentTab('exams')"
          class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${tab === 'exams' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}">
          <i class="fa-solid fa-file-signature"></i>
          الامتحانات والنماذج الشاملة (${app.state.exams.length})
        </button>
        <button type="button" onclick="app.setStudentTab('results')"
          class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${tab === 'results' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}">
          <i class="fa-solid fa-award"></i>
          درجاتي ومراجعة الأخطاء (${myResults.length})
        </button>
      </div>

      ${tab !== 'results' ? app.renderSubjectFilterBar(subFilter, 'app.setSubjectFilter') : ''}

      ${tab === 'videos' ? `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${filteredVideos.length === 0 ? `
            <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400">
              لا توجد فيديوهات أو مراجعات متاحة لهذه المادة حالياً.
            </div>
          ` : filteredVideos.map((v) => `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col">
              <div class="relative aspect-video bg-slate-900 cursor-pointer group" onclick="app.navigate('video', { videoId: '${Utils.escape(v.id)}' })">
                <img src="${Utils.getVideoThumbnail(v)}" alt="${Utils.escape(v.title)}"
                  onerror="this.src='https://placehold.co/640x360/0f172a/ffffff?text=Video'"
                  class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <div class="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition flex items-center justify-center">
                  <div class="w-14 h-14 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                    <i class="fa-solid fa-play text-xl mr-0.5"></i>
                  </div>
                </div>
              </div>
              <div class="p-5 flex-grow flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-2">
                    ${Utils.getSubjectBadgeHTML(v.subjectId)}
                    <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">${Utils.escape(v.category)}</span>
                  </div>
                  <h3 class="font-extrabold text-slate-900 text-base mb-1.5 line-clamp-1">${Utils.escape(v.title)}</h3>
                  <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed">${Utils.escape(v.description || '')}</p>
                </div>
                <button type="button" onclick="app.navigate('video', { videoId: '${Utils.escape(v.id)}' })"
                  class="mt-4 w-full py-2.5 bg-slate-900 hover:bg-indigo-600 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2">
                  <i class="fa-solid fa-circle-play"></i>
                  مشاهدة الفيديو الآن
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${tab === 'exams' ? `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${filteredExams.length === 0 ? `
            <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400">
              لا توجد امتحانات أو نماذج شاملة متاحة لهذه المادة حالياً.
            </div>
          ` : filteredExams.map((ex) => {
            const prevRes = myResults.find((r) => r.examId === ex.id);
            return `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-6 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                  ${Utils.getSubjectBadgeHTML(ex.subjectId)}
                  ${prevRes ? `<span class="text-xs font-extrabold px-2.5 py-0.5 rounded-full ${prevRes.percentage >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">تم الحل • ${prevRes.percentage}%</span>` : ''}
                </div>
                <h3 class="font-extrabold text-slate-900 text-base mb-2">${Utils.escape(ex.title)}</h3>
                <p class="text-xs text-slate-500 mb-4 leading-relaxed">${Utils.escape(ex.description || 'نموذج اختبار شامل على المنهج.')}</p>
                <div class="flex items-center gap-4 text-xs font-bold text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 mb-4">
                  <span><i class="fa-regular fa-clock text-indigo-600 ml-1"></i>${ex.durationMinutes} دقيقة</span>
                  <span><i class="fa-solid fa-list-ol text-indigo-600 ml-1"></i>${ex.questions.length} أسئلة</span>
                </div>
              </div>
              ${prevRes ? `
                <div class="space-y-2">
                  <button type="button" onclick="app.openStudentReview('${Utils.escape(prevRes.id)}')"
                    class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm transition shadow-sm flex items-center justify-center gap-2">
                    <i class="fa-solid fa-magnifying-glass-chart"></i>
                    مراجعة إجاباتي وأخطائي
                  </button>
                  <div class="w-full py-2 bg-slate-100 text-slate-500 font-bold rounded-xl text-xs text-center border border-slate-200">
                    تم أداء الامتحان (غير قابل للإعادة)
                  </div>
                </div>
              ` : `
                <button type="button" onclick="app.startExam('${Utils.escape(ex.id)}')"
                  class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm transition shadow-sm flex items-center justify-center gap-2">
                  <i class="fa-solid fa-play"></i>
                  بدء الامتحان الآن
                </button>
              `}
            </div>`;
          }).join('')}
        </div>
      ` : ''}

      ${tab === 'results' ? `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="p-5 border-b border-slate-100">
            <h3 class="font-extrabold text-base text-slate-900">سجل درجاتي ومراجعة الأخطاء</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-right border-collapse">
              <thead>
                <tr class="bg-slate-50 text-slate-600 text-xs font-bold border-b border-slate-200">
                  <th class="py-3.5 px-4">المادة</th>
                  <th class="py-3.5 px-4">الامتحان</th>
                  <th class="py-3.5 px-4">الدرجة</th>
                  <th class="py-3.5 px-4">النسبة</th>
                  <th class="py-3.5 px-4">التاريخ</th>
                  <th class="py-3.5 px-4">مراجعة الحل</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-sm">
                ${myResults.length === 0 ? `
                  <tr><td colspan="6" class="py-8 text-center text-slate-400">لم تقم بأداء أي امتحان بعد.</td></tr>
                ` : myResults.map((r) => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3.5 px-4">${Utils.getSubjectBadgeHTML(r.subjectId)}</td>
                    <td class="py-3.5 px-4 font-bold text-slate-800">${Utils.escape(r.examTitle)}</td>
                    <td class="py-3.5 px-4 font-bold">${r.score} / ${r.total}</td>
                    <td class="py-3.5 px-4">
                      <span class="px-2.5 py-1 rounded-full text-xs font-bold ${r.percentage >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${r.percentage}%</span>
                    </td>
                    <td class="py-3.5 px-4 text-xs text-slate-400">${Utils.escape(r.date)}</td>
                    <td class="py-3.5 px-4">
                      <button type="button" onclick="app.openStudentReview('${Utils.escape(r.id)}')"
                        class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-eye"></i>
                        مراجعة الأخطاء
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    </div>`;
  },

  review() {
    const user = app.state.currentUser;
    const resRecord = app.state.results.find(
      (r) => r.id === app.state.reviewResultId && (!user || r.userId === user.id)
    );

    if (!resRecord) {
      return `<div class="max-w-4xl mx-auto p-8 text-center">
        <p class="text-slate-500 mb-4">لا توجد ورقة مراجعة متاحة لهذه المحاولة.</p>
        <button type="button" onclick="app.navigate('dashboard')" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold">العودة للوحة الطالب</button>
      </div>`;
    }

    const parentExam = app.state.exams.find((ex) => ex.id === resRecord.examId);
    const hasDetails = Array.isArray(resRecord.details) && resRecord.details.length > 0;
    const wrongCount = hasDetails ? resRecord.details.filter((d) => !d.isCorrect).length : 0;

    return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full fade-in">
      <button type="button" onclick="app.navigate('dashboard')" class="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-indigo-600 transition">
        <i class="fa-solid fa-arrow-right"></i>
        العودة إلى لوحة الطالب
      </button>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            ${Utils.getSubjectBadgeHTML(resRecord.subjectId)}
            <h1 class="text-xl font-extrabold text-slate-900 mt-1.5">مراجعة امتحان: ${Utils.escape(resRecord.examTitle)}</h1>
            <p class="text-xs text-slate-500 mt-1">تاريخ الأداء: ${Utils.escape(resRecord.date)} • إعادة الامتحان غير متاحة بعد التسليم</p>
          </div>
          <div class="text-left bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl">
            <div class="text-2xl font-extrabold ${resRecord.percentage >= 50 ? 'text-emerald-700' : 'text-rose-700'}">${resRecord.percentage}%</div>
            <div class="text-xs font-bold text-slate-600">الدرجة: ${resRecord.score} من ${resRecord.total}</div>
            ${hasDetails ? `<div class="text-[11px] font-bold text-rose-600 mt-0.5">عدد الأخطاء: ${wrongCount}</div>` : ''}
          </div>
        </div>
      </div>

      ${!hasDetails ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
          تفاصيل الأسئلة غير متوفرة لهذه المحاولة القديمة.
        </div>
      ` : `
        <div class="space-y-4">
          ${resRecord.details.map((d, idx) => {
            const qMeta = parentExam?.questions?.[idx];
            const explanationText = (d.explanation || qMeta?.explanation || '').trim();
            const imageUrl = (d.imageUrl || qMeta?.imageUrl || '').trim();
            const shapeSvg = (d.shapeSvg || qMeta?.shapeSvg || '').trim();
            return `
            <div class="bg-white rounded-2xl border p-5 shadow-sm ${d.isCorrect ? 'border-emerald-200' : 'border-rose-200'}">
              <div class="flex items-start justify-between gap-3 mb-3">
                <h3 class="font-bold text-slate-900 text-sm sm:text-base">${Utils.formatRichText(d.q, 'س' + (idx + 1) + ': ')}</h3>
                <span class="shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-full ${d.isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
                  ${d.isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                </span>
              </div>

              ${!d.isCorrect && (imageUrl || shapeSvg) ? `
                <div class="mb-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                  ${imageUrl ? `<img src="${Utils.escape(imageUrl)}" alt="شكل توضيحي" class="max-h-56 rounded-lg object-contain" />` : shapeSvg}
                </div>
              ` : ''}

              <div class="space-y-2">
                ${(d.options || []).map((opt, oIdx) => {
                  const isChosen = Number(d.chosenIndex) === oIdx;
                  const isRight = Number(d.correctIndex) === oIdx;
                  let boxClass = 'border-slate-200 bg-slate-50/50 text-slate-700';
                  let tagHTML = '';

                  if (isRight) {
                    boxClass = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-bold';
                    tagHTML = `<span class="text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">الإجابة الصحيحة</span>`;
                  } else if (isChosen && !isRight) {
                    boxClass = 'border-rose-400 bg-rose-50 text-rose-900 font-bold';
                    tagHTML = `<span class="text-[11px] font-extrabold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">اختيارك (خطأ)</span>`;
                  }

                  return `
                    <div class="flex items-center justify-between gap-2 p-3 rounded-xl border text-xs sm:text-sm ${boxClass}">
                      <span>${Utils.formatRichText(opt)}</span>
                      ${tagHTML}
                    </div>
                  `;
                }).join('')}
              </div>

              ${d.chosenIndex < 0 ? `
                <p class="text-xs font-bold text-rose-600 mt-2">لم تقم باختيار إجابة لهذا السؤال.</p>
              ` : ''}

              ${!d.isCorrect && explanationText ? `
                <div class="mt-3.5 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 border-r-4 border-r-amber-500 text-xs sm:text-sm text-amber-950 leading-relaxed">
                  <div class="font-extrabold text-amber-800 mb-1 flex items-center gap-1.5">
                    <i class="fa-solid fa-lightbulb text-amber-500"></i>
                    <span>تفسير الإجابة الصحيحة:</span>
                  </div>
                  <div>${Utils.formatRichText(explanationText)}</div>
                </div>
              ` : ''}
            </div>
          `;
          }).join('')}
        </div>
      `}
    </div>`;
  },

  video() {
    const video = app.state.videos.find((v) => v.id === app.state.activeVideoId);
    if (!video) {
      return `<div class="max-w-4xl mx-auto p-8 text-center">
        <p class="text-slate-500 mb-4">الفيديو غير موجود.</p>
        <button type="button" onclick="app.navigate('dashboard')" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold">العودة للرئيسية</button>
      </div>`;
    }

    const rawUrl = video.videoUrl || (video.youtubeId ? `https://www.youtube.com/watch?v=${video.youtubeId}` : '');
    const ytId = video.youtubeId || Utils.extractYouTubeId(rawUrl);
    const useVideoTag = !ytId && !app.state.videoFallbackToIframe && Utils.isLikelyDirectMedia(rawUrl);

    let playerHTML = '';
    if (ytId) {
      playerHTML = `<iframe class="w-full h-full"
        src="https://www.youtube.com/embed/${Utils.escape(ytId)}?rel=0"
        title="${Utils.escape(video.title)}" frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen></iframe>`;
    } else if (useVideoTag) {
      playerHTML = `<video class="w-full h-full" controls playsinline preload="metadata" onerror="app.triggerVideoFallback()">
        <source src="${Utils.escape(rawUrl)}" type="video/mp4" />
        <source src="${Utils.escape(rawUrl)}" />
      </video>`;
    } else {
      playerHTML = `<iframe class="w-full h-full"
        src="${Utils.escape(rawUrl)}"
        title="${Utils.escape(video.title)}" frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowfullscreen></iframe>`;
    }

    return `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full fade-in">
      <button type="button" onclick="app.navigate('dashboard')" class="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-indigo-600 transition">
        <i class="fa-solid fa-arrow-right"></i>
        العودة إلى القائمة
      </button>

      <div class="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
        <div class="aspect-video bg-black">
          ${playerHTML}
        </div>
        <div class="p-6 sm:p-8">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="flex flex-wrap items-center gap-2">
              ${Utils.getSubjectBadgeHTML(video.subjectId)}
              <span class="text-xs font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">${Utils.escape(video.category)}</span>
              <span class="text-xs text-slate-400"><i class="fa-regular fa-calendar ml-1"></i>${Utils.escape(video.createdAt)}</span>
            </div>
            ${rawUrl ? `
              <a href="${Utils.escape(rawUrl)}" target="_blank" rel="noopener noreferrer"
                class="px-3 py-1.5 rounded-xl bg-indigo-50 text-xs font-bold text-indigo-600 hover:bg-indigo-100 transition inline-flex items-center gap-1.5">
                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                فتح الفيديو في نافذة جديدة
              </a>
            ` : ''}
          </div>
          <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3">${Utils.escape(video.title)}</h1>
          <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">${Utils.escape(video.description || 'لا يوجد وصف إضافي لهذا الفيديو.')}</p>
        </div>
      </div>
    </div>`;
  },

  exam() {
    const exam = app.state.exams.find((e) => e.id === app.state.activeExamId);
    if (!exam) {
      return `<div class="max-w-3xl mx-auto p-8 text-center">
        <p class="text-slate-500 mb-4">الامتحان غير متوفر.</p>
        <button type="button" onclick="app.navigate('dashboard')" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold">العودة للوحة الطالب</button>
      </div>`;
    }

    const lastRes = app.state.examState.lastResult;
    const m = Math.floor(Math.max(0, app.state.examState.timeLeft) / 60);
    const s = Math.max(0, app.state.examState.timeLeft) % 60;
    const passageText = (exam.passage || '').trim();

    return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full fade-in">
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          ${Utils.getSubjectBadgeHTML(exam.subjectId)}
          <h1 class="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">${Utils.escape(exam.title)}</h1>
        </div>
        ${!lastRes ? `
          <div class="flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200 px-4 py-2 rounded-xl font-mono font-extrabold text-base">
            <i class="fa-regular fa-clock"></i>
            <span id="examTimerDisplay">${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}</span>
          </div>
        ` : ''}
      </div>

      ${lastRes ? `
        <div class="bg-white rounded-3xl border border-slate-200 shadow-md p-8 text-center">
          <span class="inline-block text-xs font-bold px-3 py-1 rounded-full mb-3 ${lastRes.percentage >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
            ${lastRes.autoSubmitted ? 'تم التسليم تلقائياً لانتهاء الوقت' : lastRes.percentage >= 50 ? 'ناجح' : 'يحتاج مراجعة'}
          </span>
          <div class="text-4xl font-extrabold text-slate-900 mb-2">${lastRes.percentage}%</div>
          <p class="text-sm text-slate-600 mb-6">درجتك: ${lastRes.score} من ${lastRes.total} • لا يمكن إعادة هذا الامتحان</p>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <button type="button" onclick="app.openStudentReview('${Utils.escape(lastRes.id)}')" class="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition inline-flex items-center gap-2">
              <i class="fa-solid fa-magnifying-glass-chart"></i>
              مراجعة إجاباتي وأخطائي وتفسيرها
            </button>
            <button type="button" onclick="app.navigate('dashboard')" class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition">
              العودة إلى لوحة الطالب
            </button>
          </div>
        </div>
      ` : `
        ${passageText ? `
          <div class="mb-6 bg-amber-50/50 rounded-2xl border border-amber-200 shadow-sm p-5 sm:p-6">
            <div class="text-xs font-extrabold text-amber-800 mb-2 flex items-center gap-1.5">
              <i class="fa-solid fa-book-open"></i>
              <span>القطعة / الفقرة</span>
            </div>
            <div class="text-sm sm:text-base text-slate-900 leading-loose whitespace-pre-line">
              ${Utils.formatRichText(passageText)}
            </div>
          </div>
        ` : ''}

        <div class="space-y-4">
          ${exam.questions.map((q, qIdx) => {
            const imgSrc = (q.imageUrl || '').trim();
            const svgSrc = (q.shapeSvg || '').trim();
            return `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 class="font-bold text-slate-900 text-sm sm:text-base mb-3 leading-relaxed">${Utils.formatRichText(q.q, 'س' + (qIdx + 1) + ': ')}</h3>

              ${(imgSrc || svgSrc) ? `
                <div class="mb-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                  ${imgSrc ? `<img src="${Utils.escape(imgSrc)}" alt="رسم توضيحي للسؤال" class="max-h-60 rounded-lg object-contain" />` : svgSrc}
                </div>
              ` : ''}

              <div class="space-y-2">
                ${q.options.map((opt, oIdx) => `
                  <label class="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 cursor-pointer transition text-sm">
                    <input type="radio" name="q_${qIdx}" value="${oIdx}" onchange="app.selectAnswer(${qIdx}, ${oIdx})" class="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>${Utils.formatRichText(opt)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `;
          }).join('')}
        </div>

        <div class="mt-6 text-center">
          <button type="button" onclick="app.submitExam(false)" class="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl shadow-md transition">
            تسليم الامتحان وعرض النتيجة
          </button>
        </div>
      `}
    </div>`;
  }
};const StudentViews = {
  auth() {
    const isLogin = app.state.authMode === 'login';
    return `
    <div class="flex-grow flex items-center justify-center px-4 py-10 fade-in">
      <div class="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8">
        <div class="text-center mb-6">
          <div class="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
            <i class="fa-solid fa-graduation-cap text-2xl"></i>
          </div>
          <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900">أهلاً بك في منصة التفوق</h1>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">سجل دخولك برقم الهاتف أو أنشئ حساب طالب جديد</p>
        </div>

        <div class="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl mb-6">
          <button type="button" onclick="app.setAuthMode('login')"
            class="py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
            تسجيل الدخول
          </button>
          <button type="button" onclick="app.setAuthMode('register')"
            class="py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${!isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
            حساب طالب جديد
          </button>
        </div>

        ${app.state.authError ? `
          <div class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
            <i class="fa-solid fa-circle-exclamation"></i>
            <span>${Utils.escape(app.state.authError)}</span>
          </div>
        ` : ''}

        ${isLogin ? `
          <form onsubmit="app.handleLogin(event)" class="space-y-4">
            <div>
              <label for="loginPhone" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">رقم الهاتف</label>
              <input type="tel" id="loginPhone" required dir="ltr" placeholder="01xxxxxxxxx"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-left font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
            </div>
            <div>
              <label for="loginPassword" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">كلمة المرور</label>
              <input type="password" id="loginPassword" required placeholder="أدخل كلمة المرور"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
            </div>
            <button type="submit" class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition">
              دخول إلى المنصة
            </button>
          </form>
        ` : `
          <form onsubmit="app.handleRegister(event)" class="space-y-4">
            <div>
              <label for="regName" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">الاسم الكامل للطالب</label>
              <input type="text" id="regName" required placeholder="مثال: أحمد محمود حسن"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
            </div>
            <div>
              <label for="regPhone" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">رقم الهاتف</label>
              <input type="tel" id="regPhone" required dir="ltr" placeholder="01xxxxxxxxx"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-left font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
              <p class="text-[11px] text-slate-400 mt-1">رقم موبايل مصري مكون من 11 رقم (010 / 011 / 012 / 015)</p>
            </div>
            <div>
              <label for="regGrade" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">الصف الدراسي</label>
              <select id="regGrade" required
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white">
                <option value="">اختر الصف الدراسي</option>
                <option value="أولى إعدادي">أولى إعدادي</option>
                <option value="تانية إعدادي">تانية إعدادي</option>
                <option value="تالتة إعدادي">تالتة إعدادي</option>
              </select>
            </div>
            <div>
              <label for="regPassword" class="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">كلمة المرور</label>
              <input type="password" id="regPassword" required minlength="4" placeholder="4 أحرف أو أرقام على الأقل"
                class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white" />
            </div>
            <button type="submit" class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition">
              إنشاء حساب الطالب برقم الهاتف
            </button>
          </form>
        `}
      </div>
    </div>`;
  },

  dashboard() {
    const user = app.state.currentUser;
    const tab = app.state.studentTab || 'videos';
    const subFilter = app.state.selectedSubject || 'all';

    const filteredVideos = subFilter === 'all'
      ? app.state.videos
      : app.state.videos.filter((v) => v.subjectId === subFilter);

    const filteredExams = subFilter === 'all'
      ? app.state.exams
      : app.state.exams.filter((e) => e.subjectId === subFilter);

    const myResults = app.state.results.filter((r) => r.userId === user.id);

    return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full fade-in">
      <div class="bg-gradient-to-l from-indigo-600 via-indigo-700 to-violet-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span class="inline-block text-xs font-bold bg-white/20 px-3 py-1 rounded-full mb-2">
            لوحة الطالب${user.gradeLevel ? ` • ${Utils.escape(user.gradeLevel)}` : ''}
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold">أهلاً بك، ${Utils.escape(user.name)}</h1>
          <p class="text-indigo-100 text-xs sm:text-sm mt-1">شاهد المراجعات وحل النماذج الشاملة في جميع المواد الدراسية</p>
        </div>
        <div class="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/15">
          <div class="text-center px-2">
            <div class="text-xl font-extrabold">${myResults.length}</div>
            <div class="text-[11px] text-indigo-100">امتحانات محلولة</div>
          </div>
          <div class="h-8 border-r border-white/20"></div>
          <div class="text-center px-2">
            <div class="text-xl font-extrabold">${app.state.videos.length}</div>
            <div class="text-[11px] text-indigo-100">فيديوهات مراجعة</div>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 mb-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <button type="button" onclick="app.setStudentTab('videos')"
          class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${tab === 'videos' ? 'bg-rose-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}">
          <i class="fa-solid fa-circle-play"></i>
          الفيديوهات والمراجعات (${app.state.videos.length})
        </button>
        <button type="button" onclick="app.setStudentTab('exams')"
          class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${tab === 'exams' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}">
          <i class="fa-solid fa-file-signature"></i>
          الامتحانات والنماذج الشاملة (${app.state.exams.length})
        </button>
        <button type="button" onclick="app.setStudentTab('results')"
          class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${tab === 'results' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}">
          <i class="fa-solid fa-award"></i>
          درجاتي ومراجعة الأخطاء (${myResults.length})
        </button>
      </div>

      ${tab !== 'results' ? app.renderSubjectFilterBar(subFilter, 'app.setSubjectFilter') : ''}

      ${tab === 'videos' ? `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${filteredVideos.length === 0 ? `
            <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400">
              لا توجد فيديوهات أو مراجعات متاحة لهذه المادة حالياً.
            </div>
          ` : filteredVideos.map((v) => `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col">
              <div class="relative aspect-video bg-slate-900 cursor-pointer group" onclick="app.navigate('video', { videoId: '${Utils.escape(v.id)}' })">
                <img src="${Utils.getVideoThumbnail(v)}" alt="${Utils.escape(v.title)}"
                  onerror="this.src='https://placehold.co/640x360/0f172a/ffffff?text=Video'"
                  class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <div class="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition flex items-center justify-center">
                  <div class="w-14 h-14 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                    <i class="fa-solid fa-play text-xl mr-0.5"></i>
                  </div>
                </div>
              </div>
              <div class="p-5 flex-grow flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-2">
                    ${Utils.getSubjectBadgeHTML(v.subjectId)}
                    <span class="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">${Utils.escape(v.category)}</span>
                  </div>
                  <h3 class="font-extrabold text-slate-900 text-base mb-1.5 line-clamp-1">${Utils.escape(v.title)}</h3>
                  <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed">${Utils.escape(v.description || '')}</p>
                </div>
                <button type="button" onclick="app.navigate('video', { videoId: '${Utils.escape(v.id)}' })"
                  class="mt-4 w-full py-2.5 bg-slate-900 hover:bg-indigo-600 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2">
                  <i class="fa-solid fa-circle-play"></i>
                  مشاهدة الفيديو الآن
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${tab === 'exams' ? `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${filteredExams.length === 0 ? `
            <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400">
              لا توجد امتحانات أو نماذج شاملة متاحة لهذه المادة حالياً.
            </div>
          ` : filteredExams.map((ex) => {
            const prevRes = myResults.find((r) => r.examId === ex.id);
            return `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-6 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                  ${Utils.getSubjectBadgeHTML(ex.subjectId)}
                  ${prevRes ? `<span class="text-xs font-extrabold px-2.5 py-0.5 rounded-full ${prevRes.percentage >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">تم الحل • ${prevRes.percentage}%</span>` : ''}
                </div>
                <h3 class="font-extrabold text-slate-900 text-base mb-2">${Utils.escape(ex.title)}</h3>
                <p class="text-xs text-slate-500 mb-4 leading-relaxed">${Utils.escape(ex.description || 'نموذج اختبار شامل على المنهج.')}</p>
                <div class="flex items-center gap-4 text-xs font-bold text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 mb-4">
                  <span><i class="fa-regular fa-clock text-indigo-600 ml-1"></i>${ex.durationMinutes} دقيقة</span>
                  <span><i class="fa-solid fa-list-ol text-indigo-600 ml-1"></i>${ex.questions.length} أسئلة</span>
                </div>
              </div>
              ${prevRes ? `
                <div class="space-y-2">
                  <button type="button" onclick="app.openStudentReview('${Utils.escape(prevRes.id)}')"
                    class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm transition shadow-sm flex items-center justify-center gap-2">
                    <i class="fa-solid fa-magnifying-glass-chart"></i>
                    مراجعة إجاباتي وأخطائي
                  </button>
                  <div class="w-full py-2 bg-slate-100 text-slate-500 font-bold rounded-xl text-xs text-center border border-slate-200">
                    تم أداء الامتحان (غير قابل للإعادة)
                  </div>
                </div>
              ` : `
                <button type="button" onclick="app.startExam('${Utils.escape(ex.id)}')"
                  class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm transition shadow-sm flex items-center justify-center gap-2">
                  <i class="fa-solid fa-play"></i>
                  بدء الامتحان الآن
                </button>
              `}
            </div>`;
          }).join('')}
        </div>
      ` : ''}

      ${tab === 'results' ? `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="p-5 border-b border-slate-100">
            <h3 class="font-extrabold text-base text-slate-900">سجل درجاتي ومراجعة الأخطاء</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-right border-collapse">
              <thead>
                <tr class="bg-slate-50 text-slate-600 text-xs font-bold border-b border-slate-200">
                  <th class="py-3.5 px-4">المادة</th>
                  <th class="py-3.5 px-4">الامتحان</th>
                  <th class="py-3.5 px-4">الدرجة</th>
                  <th class="py-3.5 px-4">النسبة</th>
                  <th class="py-3.5 px-4">التاريخ</th>
                  <th class="py-3.5 px-4">مراجعة الحل</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-sm">
                ${myResults.length === 0 ? `
                  <tr><td colspan="6" class="py-8 text-center text-slate-400">لم تقم بأداء أي امتحان بعد.</td></tr>
                ` : myResults.map((r) => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3.5 px-4">${Utils.getSubjectBadgeHTML(r.subjectId)}</td>
                    <td class="py-3.5 px-4 font-bold text-slate-800">${Utils.escape(r.examTitle)}</td>
                    <td class="py-3.5 px-4 font-bold">${r.score} / ${r.total}</td>
                    <td class="py-3.5 px-4">
                      <span class="px-2.5 py-1 rounded-full text-xs font-bold ${r.percentage >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${r.percentage}%</span>
                    </td>
                    <td class="py-3.5 px-4 text-xs text-slate-400">${Utils.escape(r.date)}</td>
                    <td class="py-3.5 px-4">
                      <button type="button" onclick="app.openStudentReview('${Utils.escape(r.id)}')"
                        class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-eye"></i>
                        مراجعة الأخطاء
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    </div>`;
  },

  review() {
    const user = app.state.currentUser;
    const resRecord = app.state.results.find(
      (r) => r.id === app.state.reviewResultId && (!user || r.userId === user.id)
    );

    if (!resRecord) {
      return `<div class="max-w-4xl mx-auto p-8 text-center">
        <p class="text-slate-500 mb-4">لا توجد ورقة مراجعة متاحة لهذه المحاولة.</p>
        <button type="button" onclick="app.navigate('dashboard')" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold">العودة للوحة الطالب</button>
      </div>`;
    }

    const parentExam = app.state.exams.find((ex) => ex.id === resRecord.examId);
    const hasDetails = Array.isArray(resRecord.details) && resRecord.details.length > 0;
    const wrongCount = hasDetails ? resRecord.details.filter((d) => !d.isCorrect).length : 0;

    return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full fade-in">
      <button type="button" onclick="app.navigate('dashboard')" class="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-indigo-600 transition">
        <i class="fa-solid fa-arrow-right"></i>
        العودة إلى لوحة الطالب
      </button>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            ${Utils.getSubjectBadgeHTML(resRecord.subjectId)}
            <h1 class="text-xl font-extrabold text-slate-900 mt-1.5">مراجعة امتحان: ${Utils.escape(resRecord.examTitle)}</h1>
            <p class="text-xs text-slate-500 mt-1">تاريخ الأداء: ${Utils.escape(resRecord.date)} • إعادة الامتحان غير متاحة بعد التسليم</p>
          </div>
          <div class="text-left bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl">
            <div class="text-2xl font-extrabold ${resRecord.percentage >= 50 ? 'text-emerald-700' : 'text-rose-700'}">${resRecord.percentage}%</div>
            <div class="text-xs font-bold text-slate-600">الدرجة: ${resRecord.score} من ${resRecord.total}</div>
            ${hasDetails ? `<div class="text-[11px] font-bold text-rose-600 mt-0.5">عدد الأخطاء: ${wrongCount}</div>` : ''}
          </div>
        </div>
      </div>

      ${!hasDetails ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
          تفاصيل الأسئلة غير متوفرة لهذه المحاولة القديمة.
        </div>
      ` : `
        <div class="space-y-4">
          ${resRecord.details.map((d, idx) => {
            const qMeta = parentExam?.questions?.[idx];
            const explanationText = (d.explanation || qMeta?.explanation || '').trim();
            const imageUrl = (d.imageUrl || qMeta?.imageUrl || '').trim();
            const shapeSvg = (d.shapeSvg || qMeta?.shapeSvg || '').trim();
            return `
            <div class="bg-white rounded-2xl border p-5 shadow-sm ${d.isCorrect ? 'border-emerald-200' : 'border-rose-200'}">
              <div class="flex items-start justify-between gap-3 mb-3">
                <h3 class="font-bold text-slate-900 text-sm sm:text-base">${Utils.formatRichText(d.q, 'س' + (idx + 1) + ': ')}</h3>
                <span class="shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-full ${d.isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
                  ${d.isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                </span>
              </div>

              ${!d.isCorrect && (imageUrl || shapeSvg) ? `
                <div class="mb-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                  ${imageUrl ? `<img src="${Utils.escape(imageUrl)}" alt="شكل توضيحي" class="max-h-56 rounded-lg object-contain" />` : shapeSvg}
                </div>
              ` : ''}

              <div class="space-y-2">
                ${(d.options || []).map((opt, oIdx) => {
                  const isChosen = Number(d.chosenIndex) === oIdx;
                  const isRight = Number(d.correctIndex) === oIdx;
                  let boxClass = 'border-slate-200 bg-slate-50/50 text-slate-700';
                  let tagHTML = '';

                  if (isRight) {
                    boxClass = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-bold';
                    tagHTML = `<span class="text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">الإجابة الصحيحة</span>`;
                  } else if (isChosen && !isRight) {
                    boxClass = 'border-rose-400 bg-rose-50 text-rose-900 font-bold';
                    tagHTML = `<span class="text-[11px] font-extrabold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">اختيارك (خطأ)</span>`;
                  }

                  return `
                    <div class="flex items-center justify-between gap-2 p-3 rounded-xl border text-xs sm:text-sm ${boxClass}">
                      <span>${Utils.formatRichText(opt)}</span>
                      ${tagHTML}
                    </div>
                  `;
                }).join('')}
              </div>

              ${d.chosenIndex < 0 ? `
                <p class="text-xs font-bold text-rose-600 mt-2">لم تقم باختيار إجابة لهذا السؤال.</p>
              ` : ''}

              ${!d.isCorrect && explanationText ? `
                <div class="mt-3.5 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 border-r-4 border-r-amber-500 text-xs sm:text-sm text-amber-950 leading-relaxed">
                  <div class="font-extrabold text-amber-800 mb-1 flex items-center gap-1.5">
                    <i class="fa-solid fa-lightbulb text-amber-500"></i>
                    <span>تفسير الإجابة الصحيحة:</span>
                  </div>
                  <div>${Utils.formatRichText(explanationText)}</div>
                </div>
              ` : ''}
            </div>
          `;
          }).join('')}
        </div>
      `}
    </div>`;
  },

  video() {
    const video = app.state.videos.find((v) => v.id === app.state.activeVideoId);
    if (!video) {
      return `<div class="max-w-4xl mx-auto p-8 text-center">
        <p class="text-slate-500 mb-4">الفيديو غير موجود.</p>
        <button type="button" onclick="app.navigate('dashboard')" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold">العودة للرئيسية</button>
      </div>`;
    }

    const rawUrl = video.videoUrl || (video.youtubeId ? `https://www.youtube.com/watch?v=${video.youtubeId}` : '');
    const ytId = video.youtubeId || Utils.extractYouTubeId(rawUrl);
    const useVideoTag = !ytId && !app.state.videoFallbackToIframe && Utils.isLikelyDirectMedia(rawUrl);

    let playerHTML = '';
    if (ytId) {
      playerHTML = `<iframe class="w-full h-full"
        src="https://www.youtube.com/embed/${Utils.escape(ytId)}?rel=0"
        title="${Utils.escape(video.title)}" frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen></iframe>`;
    } else if (useVideoTag) {
      playerHTML = `<video class="w-full h-full" controls playsinline preload="metadata" onerror="app.triggerVideoFallback()">
        <source src="${Utils.escape(rawUrl)}" type="video/mp4" />
        <source src="${Utils.escape(rawUrl)}" />
      </video>`;
    } else {
      playerHTML = `<iframe class="w-full h-full"
        src="${Utils.escape(rawUrl)}"
        title="${Utils.escape(video.title)}" frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowfullscreen></iframe>`;
    }

    return `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full fade-in">
      <button type="button" onclick="app.navigate('dashboard')" class="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-indigo-600 transition">
        <i class="fa-solid fa-arrow-right"></i>
        العودة إلى القائمة
      </button>

      <div class="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
        <div class="aspect-video bg-black">
          ${playerHTML}
        </div>
        <div class="p-6 sm:p-8">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="flex flex-wrap items-center gap-2">
              ${Utils.getSubjectBadgeHTML(video.subjectId)}
              <span class="text-xs font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">${Utils.escape(video.category)}</span>
              <span class="text-xs text-slate-400"><i class="fa-regular fa-calendar ml-1"></i>${Utils.escape(video.createdAt)}</span>
            </div>
            ${rawUrl ? `
              <a href="${Utils.escape(rawUrl)}" target="_blank" rel="noopener noreferrer"
                class="px-3 py-1.5 rounded-xl bg-indigo-50 text-xs font-bold text-indigo-600 hover:bg-indigo-100 transition inline-flex items-center gap-1.5">
                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                فتح الفيديو في نافذة جديدة
              </a>
            ` : ''}
          </div>
          <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3">${Utils.escape(video.title)}</h1>
          <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">${Utils.escape(video.description || 'لا يوجد وصف إضافي لهذا الفيديو.')}</p>
        </div>
      </div>
    </div>`;
  },

  exam() {
    const exam = app.state.exams.find((e) => e.id === app.state.activeExamId);
    if (!exam) {
      return `<div class="max-w-3xl mx-auto p-8 text-center">
        <p class="text-slate-500 mb-4">الامتحان غير متوفر.</p>
        <button type="button" onclick="app.navigate('dashboard')" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold">العودة للوحة الطالب</button>
      </div>`;
    }

    const lastRes = app.state.examState.lastResult;
    const m = Math.floor(Math.max(0, app.state.examState.timeLeft) / 60);
    const s = Math.max(0, app.state.examState.timeLeft) % 60;
    const passageText = (exam.passage || '').trim();

    return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full fade-in">
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          ${Utils.getSubjectBadgeHTML(exam.subjectId)}
          <h1 class="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">${Utils.escape(exam.title)}</h1>
        </div>
        ${!lastRes ? `
          <div class="flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200 px-4 py-2 rounded-xl font-mono font-extrabold text-base">
            <i class="fa-regular fa-clock"></i>
            <span id="examTimerDisplay">${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}</span>
          </div>
        ` : ''}
      </div>

      ${lastRes ? `
        <div class="bg-white rounded-3xl border border-slate-200 shadow-md p-8 text-center">
          <span class="inline-block text-xs font-bold px-3 py-1 rounded-full mb-3 ${lastRes.percentage >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
            ${lastRes.autoSubmitted ? 'تم التسليم تلقائياً لانتهاء الوقت' : lastRes.percentage >= 50 ? 'ناجح' : 'يحتاج مراجعة'}
          </span>
          <div class="text-4xl font-extrabold text-slate-900 mb-2">${lastRes.percentage}%</div>
          <p class="text-sm text-slate-600 mb-6">درجتك: ${lastRes.score} من ${lastRes.total} • لا يمكن إعادة هذا الامتحان</p>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <button type="button" onclick="app.openStudentReview('${Utils.escape(lastRes.id)}')" class="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition inline-flex items-center gap-2">
              <i class="fa-solid fa-magnifying-glass-chart"></i>
              مراجعة إجاباتي وأخطائي وتفسيرها
            </button>
            <button type="button" onclick="app.navigate('dashboard')" class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition">
              العودة إلى لوحة الطالب
            </button>
          </div>
        </div>
      ` : `
        ${passageText ? `
          <div class="mb-6 bg-amber-50/50 rounded-2xl border border-amber-200 shadow-sm p-5 sm:p-6">
            <div class="text-xs font-extrabold text-amber-800 mb-2 flex items-center gap-1.5">
              <i class="fa-solid fa-book-open"></i>
              <span>القطعة / الفقرة</span>
            </div>
            <div class="text-sm sm:text-base text-slate-900 leading-loose whitespace-pre-line">
              ${Utils.formatRichText(passageText)}
            </div>
          </div>
        ` : ''}

        <div class="space-y-4">
          ${exam.questions.map((q, qIdx) => {
            const imgSrc = (q.imageUrl || '').trim();
            const svgSrc = (q.shapeSvg || '').trim();
            return `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 class="font-bold text-slate-900 text-sm sm:text-base mb-3 leading-relaxed">${Utils.formatRichText(q.q, 'س' + (qIdx + 1) + ': ')}</h3>

              ${(imgSrc || svgSrc) ? `
                <div class="mb-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                  ${imgSrc ? `<img src="${Utils.escape(imgSrc)}" alt="رسم توضيحي للسؤال" class="max-h-60 rounded-lg object-contain" />` : svgSrc}
                </div>
              ` : ''}

              <div class="space-y-2">
                ${q.options.map((opt, oIdx) => `
                  <label class="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 cursor-pointer transition text-sm">
                    <input type="radio" name="q_${qIdx}" value="${oIdx}" onchange="app.selectAnswer(${qIdx}, ${oIdx})" class="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>${Utils.formatRichText(opt)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `;
          }).join('')}
        </div>

        <div class="mt-6 text-center">
          <button type="button" onclick="app.submitExam(false)" class="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl shadow-md transition">
            تسليم الامتحان وعرض النتيجة
          </button>
        </div>
      `}
    </div>`;
  }
};
