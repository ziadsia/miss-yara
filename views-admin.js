const AdminViews = {
  admin() {
    const tab = app.state.adminTab || 'manage';
    const students = app.state.users.filter((u) => u.role === 'student');

    const filteredStudents = students.filter((st) => {
      if (app.state.studentStatusFilter === 'active' && st.status === 'suspended') return false;
      if (app.state.studentStatusFilter === 'suspended' && st.status !== 'suspended') return false;
      const q = (app.state.studentSearchQuery || '').trim().toLowerCase();
      if (!q) return true;
      return (
        String(st.name || '').toLowerCase().includes(q) ||
        String(st.phone || '').toLowerCase().includes(q) ||
        String(st.gradeLevel || '').toLowerCase().includes(q)
      );
    });

    const filteredResults = app.state.resultsSubjectFilter === 'all'
      ? app.state.results
      : app.state.results.filter((r) => r.subjectId === app.state.resultsSubjectFilter);

    const drawerStudent = app.state.selectedStudentIdForDrawer
      ? students.find((s) => s.id === app.state.selectedStudentIdForDrawer)
      : null;

    const editingVideo = app.state.editingVideoId
      ? app.state.videos.find((v) => v.id === app.state.editingVideoId)
      : null;

    const editingExam = app.state.editingExamId
      ? app.state.exams.find((ex) => ex.id === app.state.editingExamId)
      : null;

    return `
    <div class="admin-shell max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full fade-in">
      <section class="admin-welcome">
        <div class="admin-welcome-copy">
          <span class="admin-eyebrow"><i class="fa-solid fa-sparkles"></i> مساحة إدارة المنصة</span>
          <h1>أهلاً بكِ في لوحة التحكم</h1>
          <p>كل أدوات إدارة المحتوى والطلاب والنتائج في مكان واحد.</p>
        </div>
        <div class="admin-mini-stats">
          <div><strong>${students.length}</strong><span>طالب مسجل</span></div>
          <div><strong>${app.state.videos.length}</strong><span>فيديو ومراجعة</span></div>
          <div><strong>${app.state.exams.length}</strong><span>امتحان</span></div>
        </div>
      </section>
      <div class="admin-tabs flex flex-wrap gap-2 mb-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <button type="button" onclick="app.setAdminTab('manage')"
          class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${tab === 'manage' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}">
          إدارة المحتوى (${app.state.videos.length + app.state.exams.length})
        </button>
        <button type="button" onclick="app.setAdminTab('students')"
          class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${tab === 'students' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}">
          الطلاب (${students.length})
        </button>
        <button type="button" onclick="app.setAdminTab('add-video')"
          class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${tab === 'add-video' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}">
          + إضافة فيديو
        </button>
        <button type="button" onclick="app.setAdminTab('add-exam')"
          class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${tab === 'add-exam' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}">
          + إنشاء امتحان
        </button>
        <button type="button" onclick="app.setAdminTab('results')"
          class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${tab === 'results' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}">
          النتائج (${app.state.results.length})
        </button>
        <button type="button" onclick="app.setAdminTab('staff')"
          class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${tab === 'staff' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}">
          بيانات الإدارة
        </button>
      </div>

      ${tab === 'manage' ? `
        ${editingVideo ? `
          <div class="mb-6 bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 fade-in">
            <div class="flex items-center justify-between gap-2 mb-4">
              <h2 class="font-extrabold text-base text-slate-900">تعديل الفيديو: ${Utils.escape(editingVideo.title)}</h2>
              <button type="button" onclick="app.cancelEditVideo()" class="text-xs font-bold text-slate-500 hover:text-slate-800">إلغاء</button>
            </div>
            <form onsubmit="app.saveEditedVideo(event, '${Utils.escape(editingVideo.id)}')" class="space-y-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">عنوان الفيديو</label>
                <input type="text" id="editVidTitle_${Utils.escape(editingVideo.id)}" value="${Utils.escape(editingVideo.title)}" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">المادة</label>
                  <select id="editVidSubject_${Utils.escape(editingVideo.id)}" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold">
                    ${SUBJECTS.map((s) => `<option value="${s.id}" ${editingVideo.subjectId === s.id ? 'selected' : ''}>${Utils.escape(s.name)}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">التصنيف</label>
                  <select id="editVidCategory_${Utils.escape(editingVideo.id)}" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold">
                    <option value="مراجعة نهائية" ${editingVideo.category === 'مراجعة نهائية' ? 'selected' : ''}>مراجعة نهائية</option>
                    <option value="حل نماذج" ${editingVideo.category === 'حل نماذج' ? 'selected' : ''}>حل نماذج</option>
                    <option value="شرح درس" ${editingVideo.category === 'شرح درس' ? 'selected' : ''}>شرح درس</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">رابط الفيديو</label>
                <input type="url" id="editVidUrl_${Utils.escape(editingVideo.id)}" value="${Utils.escape(editingVideo.videoUrl || (editingVideo.youtubeId ? `https://www.youtube.com/watch?v=${editingVideo.youtubeId}` : ''))}" required dir="ltr" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">وصف مختصر</label>
                <textarea id="editVidDesc_${Utils.escape(editingVideo.id)}" rows="2" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm">${Utils.escape(editingVideo.description || '')}</textarea>
              </div>
              <div class="flex gap-2">
                <button type="submit" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm">حفظ التعديلات</button>
                <button type="button" onclick="app.cancelEditVideo()" class="px-4 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs sm:text-sm">إلغاء</button>
              </div>
            </form>
          </div>
        ` : ''}

        ${editingExam ? `
          <div class="mb-6 bg-white rounded-2xl border-2 border-emerald-200 shadow-sm p-6 fade-in">
            <div class="flex items-center justify-between gap-2 mb-4">
              <h2 class="font-extrabold text-base text-slate-900">تعديل الامتحان: ${Utils.escape(editingExam.title)}</h2>
              <button type="button" onclick="app.cancelEditExam()" class="text-xs font-bold text-slate-500 hover:text-slate-800">إلغاء</button>
            </div>
            <form onsubmit="app.saveEditedExam(event, '${Utils.escape(editingExam.id)}')" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">عنوان الامتحان</label>
                  <input type="text" id="editExamTitle_${Utils.escape(editingExam.id)}" value="${Utils.escape(editingExam.title)}" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">المادة</label>
                  <select id="editExamSubject_${Utils.escape(editingExam.id)}" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold">
                    ${SUBJECTS.map((s) => `<option value="${s.id}" ${editingExam.subjectId === s.id ? 'selected' : ''}>${Utils.escape(s.name)}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">المدة (بالدقائق)</label>
                  <input type="number" id="editExamDuration_${Utils.escape(editingExam.id)}" value="${Number(editingExam.durationMinutes) || 20}" min="1" max="300" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">وصف الامتحان</label>
                <input type="text" id="editExamDesc_${Utils.escape(editingExam.id)}" value="${Utils.escape(editingExam.description || '')}" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>

              <div class="space-y-3">
                ${app.state.editExamQuestions.map((dq, idx) => `
                  <div data-edit-q="${idx}" data-image-url="${Utils.escape(dq.imageUrl || '')}" class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-extrabold text-slate-700">سؤال ${idx + 1}</span>
                      <button type="button" onclick="app.removeEditExamQuestion(${idx})" class="text-xs font-bold text-rose-600">إزالة</button>
                    </div>
                    ${dq.imageUrl ? `<img src="${Utils.escape(dq.imageUrl)}" alt="صورة السؤال" class="max-h-32 rounded-lg border border-slate-200 bg-white p-1 object-contain" />` : ''}
                    <input type="text" value="${Utils.escape(dq.q)}" placeholder="نص السؤال" required class="edit-q-text w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      ${[0, 1, 2, 3].map((oIdx) => `
                        <input type="text" value="${Utils.escape(dq.options[oIdx] || '')}" placeholder="الاختيار ${oIdx + 1}" required class="edit-opt px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                      `).join('')}
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                      <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">الإجابة الصحيحة</label>
                        <select class="edit-correct w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold">
                          <option value="0" ${dq.correctIndex === 0 ? 'selected' : ''}>الاختيار 1</option>
                          <option value="1" ${dq.correctIndex === 1 ? 'selected' : ''}>الاختيار 2</option>
                          <option value="2" ${dq.correctIndex === 2 ? 'selected' : ''}>الاختيار 3</option>
                          <option value="3" ${dq.correctIndex === 3 ? 'selected' : ''}>الاختيار 4</option>
                        </select>
                      </div>
                      <div class="sm:col-span-2">
                        <label class="block text-xs font-bold text-amber-700 mb-1">تفسير الإجابة (يظهر للطالب عند الخطأ - اختياري)</label>
                        <input type="text" value="${Utils.escape(dq.explanation || '')}" placeholder="اكتب سبب صحة الإجابة أو شرح الخطأ..." class="edit-explanation w-full px-3.5 py-2 bg-amber-50/40 border border-amber-200 rounded-xl text-xs sm:text-sm" />
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>

              <div class="flex flex-wrap gap-2">
                <button type="button" onclick="app.addEditExamQuestion()" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs sm:text-sm">+ إضافة سؤال</button>
                <button type="submit" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm">حفظ التعديلات</button>
                <button type="button" onclick="app.cancelEditExam()" class="px-4 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs sm:text-sm">إلغاء</button>
              </div>
            </form>
          </div>
        ` : ''}

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h2 class="font-extrabold text-base text-slate-900 mb-4">الفيديوهات والمراجعات (${app.state.videos.length})</h2>
            <div class="space-y-3">
              ${app.state.videos.length === 0 ? `<p class="text-xs text-slate-400">لا توجد فيديوهات.</p>` : app.state.videos.map((v) => `
                <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <div class="text-sm font-bold text-slate-800">${Utils.escape(v.title)}</div>
                    <div class="mt-1">${Utils.getSubjectBadgeHTML(v.subjectId)}</div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="app.startEditVideo('${Utils.escape(v.id)}')" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">تعديل</button>
                    <button type="button" onclick="app.deleteVideo('${Utils.escape(v.id)}')" class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold">حذف</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h2 class="font-extrabold text-base text-slate-900 mb-4">الامتحانات والنماذج (${app.state.exams.length})</h2>
            <div class="space-y-3">
              ${app.state.exams.length === 0 ? `<p class="text-xs text-slate-400">لا توجد امتحانات.</p>` : app.state.exams.map((ex) => `
                <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <div class="text-sm font-bold text-slate-800">${Utils.escape(ex.title)}</div>
                    <div class="mt-1 flex flex-wrap items-center gap-2">${Utils.getSubjectBadgeHTML(ex.subjectId)} <span class="text-xs text-slate-500">${ex.questions.length} أسئلة</span><span class="rounded-full px-2 py-0.5 text-[10px] font-extrabold ${ex.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${ex.status === 'published' ? 'منشور' : 'مسودة'}</span></div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    ${ex.status !== 'published' ? `<button type="button" onclick="app.publishExam('${Utils.escape(ex.id)}')" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">نشر</button>` : ''}
                    <button type="button" onclick="app.startEditExam('${Utils.escape(ex.id)}')" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">تعديل</button>
                    <button type="button" onclick="app.deleteExam('${Utils.escape(ex.id)}')" class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold">حذف</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : ''}

      ${tab === 'students' ? `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 class="font-extrabold text-base text-slate-900">إدارة حسابات الطلاب</h2>
            <div class="flex flex-wrap gap-2">
              <input type="text" value="${Utils.escape(app.state.studentSearchQuery)}"
                oninput="app.state.studentSearchQuery = this.value; app.render();"
                placeholder="بحث بالاسم أو الهاتف أو الصف..."
                class="px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs w-56" />
              <select onchange="app.state.studentStatusFilter = this.value; app.render();"
                class="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold">
                <option value="all" ${app.state.studentStatusFilter === 'all' ? 'selected' : ''}>كل الحسابات</option>
                <option value="active" ${app.state.studentStatusFilter === 'active' ? 'selected' : ''}>نشط</option>
                <option value="suspended" ${app.state.studentStatusFilter === 'suspended' ? 'selected' : ''}>موقوف</option>
              </select>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-right border-collapse">
              <thead>
                <tr class="bg-slate-50 text-slate-600 text-xs font-bold border-b border-slate-200">
                  <th class="py-3 px-3">الطالب</th>
                  <th class="py-3 px-3">رقم الهاتف</th>
                  <th class="py-3 px-3">الصف الدراسي</th>
                  <th class="py-3 px-3">الحالة</th>
                  <th class="py-3 px-3">إجراءات</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs sm:text-sm">
                ${filteredStudents.length === 0 ? `
                  <tr><td colspan="5" class="py-6 text-center text-slate-400">لا يوجد طلاب مطابقون.</td></tr>
                ` : filteredStudents.map((st) => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3 px-3 font-bold text-slate-900">${Utils.escape(st.name)}</td>
                    <td class="py-3 px-3 font-mono" dir="ltr">${Utils.escape(st.phone)}</td>
                    <td class="py-3 px-3">${Utils.escape(st.gradeLevel || '-')}</td>
                    <td class="py-3 px-3">
                      <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${st.status === 'suspended' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
                        ${st.status === 'suspended' ? 'موقوف' : 'نشط'}
                      </span>
                    </td>
                    <td class="py-3 px-3 flex flex-wrap gap-1.5">
                      <button type="button" onclick="app.openStudentDrawer('${Utils.escape(st.id)}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">ملف الطالب</button>
                      <button type="button" onclick="app.toggleStudentStatus('${Utils.escape(st.id)}')" class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                        ${st.status === 'suspended' ? 'تفعيل' : 'إيقاف'}
                      </button>
                      <button type="button" onclick="app.deleteStudent('${Utils.escape(st.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold">حذف</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          ${drawerStudent ? `
            <div class="mt-6 p-5 rounded-2xl bg-slate-50 border border-slate-200 fade-in">
              <div class="flex items-center justify-between gap-2 mb-4">
                <h3 class="font-extrabold text-sm sm:text-base text-slate-900">
                  ملف الطالب: ${Utils.escape(drawerStudent.name)} (${Utils.escape(drawerStudent.phone)})
                </h3>
                <button type="button" onclick="app.openStudentDrawer('${Utils.escape(drawerStudent.id)}')" class="text-xs font-bold text-slate-500 hover:text-slate-800">إغلاق</button>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">تغيير كلمة المرور</label>
                  ${app.state.editingStudentPasswordId === drawerStudent.id ? `
                    <div class="flex gap-2">
                      <input type="text" id="newPass_${Utils.escape(drawerStudent.id)}" placeholder="كلمة مرور جديدة" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs flex-grow" />
                      <button type="button" onclick="app.saveStudentPassword('${Utils.escape(drawerStudent.id)}')" class="px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">حفظ</button>
                    </div>
                  ` : `
                    <button type="button" onclick="app.startEditStudentPassword('${Utils.escape(drawerStudent.id)}')" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-700">تعديل كلمة المرور</button>
                  `}
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">ملاحظة إدارية</label>
                  <div class="flex gap-2">
                    <input type="text" id="note_${Utils.escape(drawerStudent.id)}" value="${Utils.escape(drawerStudent.adminNote || '')}" placeholder="ملاحظة..." class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs flex-grow" />
                    <button type="button" onclick="app.saveStudentNote('${Utils.escape(drawerStudent.id)}')" class="px-3 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold">حفظ</button>
                  </div>
                </div>
              </div>

              <h4 class="text-xs font-extrabold text-slate-700 mb-2">سجل امتحانات الطالب وورقة الحل</h4>
              <div class="space-y-2.5">
                ${app.state.results.filter((r) => r.userId === drawerStudent.id).length === 0
                  ? `<p class="text-xs text-slate-400">لا توجد امتحانات محلولة لهذا الطالب.</p>`
                  : app.state.results.filter((r) => r.userId === drawerStudent.id).map((r) => `
                    <div class="text-xs bg-white p-3 rounded-xl border border-slate-200">
                      <div class="flex items-center justify-between">
                        <span class="font-bold">${Utils.escape(r.examTitle)} (${Utils.escape(Utils.getSubject(r.subjectId).name)})</span>
                        <span class="font-extrabold text-indigo-600">${r.percentage}% (${r.score}/${r.total})</span>
                      </div>
                      ${app.renderExamPaperHTML(r)}
                    </div>
                  `).join('')
                }
              </div>
            </div>
          ` : ''}
        </div>
      ` : ''}

      ${tab === 'add-video' ? `
        <div class="max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 class="font-extrabold text-lg text-slate-900 mb-4">إضافة فيديو مراجعة أو حل نموذج</h2>
          <form onsubmit="app.addVideo(event)" class="space-y-4">
            <div>
              <label for="vidTitle" class="block text-xs font-bold text-slate-700 mb-1">عنوان الفيديو</label>
              <input type="text" id="vidTitle" required placeholder="مثال: مراجعة ليلة الامتحان" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="vidSubject" class="block text-xs font-bold text-slate-700 mb-1">المادة</label>
                <select id="vidSubject" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold">
                  ${SUBJECTS.map((s) => `<option value="${s.id}">${Utils.escape(s.name)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label for="vidCategory" class="block text-xs font-bold text-slate-700 mb-1">التصنيف</label>
                <select id="vidCategory" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold">
                  <option value="مراجعة نهائية">مراجعة نهائية</option>
                  <option value="حل نماذج">حل نماذج</option>
                  <option value="شرح درس">شرح درس</option>
                </select>
              </div>
            </div>
            <div>
              <label for="vidUrl" class="block text-xs font-bold text-slate-700 mb-1">رابط الفيديو (يوتيوب أو رابط مباشر أو منصة)</label>
              <input type="url" id="vidUrl" required placeholder="https://www.youtube.com/watch?v=... أو https://..." class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" dir="ltr" />
            </div>
            <div>
              <label for="vidDesc" class="block text-xs font-bold text-slate-700 mb-1">وصف مختصر</label>
              <textarea id="vidDesc" rows="3" placeholder="تفاصيل المراجعة أو النموذج..." class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"></textarea>
            </div>
            <button type="submit" class="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-sm transition">
              نشر الفيديو
            </button>
          </form>
        </div>
      ` : ''}

      ${tab === 'add-exam' ? `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 class="font-extrabold text-lg text-slate-900 mb-4">إنشاء امتحان أو نموذج شامل</h2>

          <div class="import-dropzone mb-5 rounded-2xl border-2 border-dashed border-indigo-300 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-5 sm:p-7 text-center transition">
            <div class="mx-auto mb-3 h-14 w-14 rounded-2xl bg-indigo-600 text-white grid place-items-center shadow-lg float-soft"><i class="fa-solid fa-file-arrow-up text-2xl"></i></div>
            <h3 class="font-extrabold text-slate-900">ارفع امتحانك الجاهز</h3>
            <p class="mt-1 text-xs text-slate-600">اختر ملف HTML أو ZIP يحتوي على ملف HTML والصور التابعة له.</p>
            <label class="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-700">
              <i class="fa-solid fa-cloud-arrow-up"></i> اختيار ملف الامتحان
              <input type="file" accept=".html,.htm,.zip,text/html,application/zip" class="sr-only" onchange="app.importExamFile(this.files && this.files[0]); this.value='';" />
            </label>
            <div class="mt-3 flex flex-wrap justify-center gap-2 text-[10px] font-bold text-slate-500"><span class="rounded-full bg-white px-3 py-1">HTML</span><span class="rounded-full bg-white px-3 py-1">ZIP + صور</span><span class="rounded-full bg-white px-3 py-1">مراجعة قبل النشر</span></div>
          </div>

          <div class="mb-6 p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-extrabold text-slate-900">استيراد الأسئلة من كود HTML</h3>
                <p class="text-[11px] text-slate-600 mt-0.5">الصق كود HTML يحتوي على الأسئلة والاختيارات (ويدعم خاصية <code dir="ltr" class="bg-white px-1 rounded">data-explanation="..."</code> لتفسير الخطأ تلقائياً)</p>
              </div>
              <button type="button" onclick="app.clearHtmlSource()" class="text-xs font-bold text-slate-500 hover:text-slate-800">مسح الكود</button>
            </div>
            <textarea id="examHtmlSource" rows="5" dir="ltr"
              oninput="app.state.htmlExamSource = this.value;"
              placeholder="<div class=&quot;question&quot; data-explanation=&quot;سبب صحة الإجابة هنا&quot;>&#10;  <h3>ما هي عاصمة مصر؟</h3>&#10;  <label data-correct=&quot;true&quot;><input type=&quot;radio&quot; name=&quot;q1&quot;> القاهرة</label>&#10;  <label><input type=&quot;radio&quot; name=&quot;q1&quot;> الإسكندرية</label>&#10;</div>"
              class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-mono text-left focus:outline-none focus:ring-2 focus:ring-indigo-500">${Utils.escape(app.state.htmlExamSource)}</textarea>
            <button type="button" onclick="app.importQuestionsFromHTML()"
              class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-2 transition">
              <i class="fa-solid fa-code"></i>
              استخراج الأسئلة إلى المحرر
            </button>
          </div>

          <form onsubmit="app.saveExam(event)" class="space-y-5">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label for="examTitle" class="block text-xs font-bold text-slate-700 mb-1">عنوان الامتحان</label>
                <input type="text" id="examTitle" required placeholder="مثال: اختبار شامل الوحدة الأولى" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label for="examSubject" class="block text-xs font-bold text-slate-700 mb-1">المادة</label>
                <select id="examSubject" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold">
                  ${SUBJECTS.map((s) => `<option value="${s.id}">${Utils.escape(s.name)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label for="examDuration" class="block text-xs font-bold text-slate-700 mb-1">المدة (بالدقائق)</label>
                <input type="number" id="examDuration" value="20" min="1" max="300" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>
            </div>
            <div>
              <label for="examDesc" class="block text-xs font-bold text-slate-700 mb-1">وصف الامتحان</label>
              <input type="text" id="examDesc" placeholder="وصف مختصر للنموذج" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
            </div>

            <div class="space-y-4">
              ${app.state.draftQuestions.map((dq, idx) => `
                <div data-draft-q="${idx}" data-image-url="${Utils.escape(dq.imageUrl || '')}" class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold text-slate-700">سؤال ${idx + 1}</span>
                    <button type="button" onclick="app.removeDraftQuestion(${idx})" class="text-xs font-bold text-rose-600">إزالة</button>
                  </div>
                  ${dq.imageUrl ? `<img src="${Utils.escape(dq.imageUrl)}" alt="صورة السؤال" class="max-h-32 rounded-lg border border-slate-200 bg-white p-1 object-contain" />` : ''}
                  <input type="text" value="${Utils.escape(dq.q)}" placeholder="نص السؤال" required class="draft-q-text w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    ${[0, 1, 2, 3].map((oIdx) => `
                      <input type="text" value="${Utils.escape(dq.options[oIdx] || '')}" placeholder="الاختيار ${oIdx + 1}" required class="draft-opt px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                    `).join('')}
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                    <div>
                      <label class="block text-xs font-bold text-slate-600 mb-1">الإجابة الصحيحة</label>
                      <select class="draft-correct w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold">
                        <option value="0" ${dq.correctIndex === 0 ? 'selected' : ''}>الاختيار 1</option>
                        <option value="1" ${dq.correctIndex === 1 ? 'selected' : ''}>الاختيار 2</option>
                        <option value="2" ${dq.correctIndex === 2 ? 'selected' : ''}>الاختيار 3</option>
                        <option value="3" ${dq.correctIndex === 3 ? 'selected' : ''}>الاختيار 4</option>
                      </select>
                    </div>
                    <div class="sm:col-span-2">
                      <label class="block text-xs font-bold text-amber-700 mb-1">تفسير الإجابة (يظهر للطالب عند الخطأ - اختياري)</label>
                      <input type="text" value="${Utils.escape(dq.explanation || '')}" placeholder="اكتب سبب صحة الإجابة أو شرح الخطأ..." class="draft-explanation w-full px-3.5 py-2 bg-amber-50/40 border border-amber-200 rounded-xl text-xs sm:text-sm" />
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="flex flex-wrap gap-3">
              <button type="button" onclick="app.addDraftQuestion(true)" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs sm:text-sm">
                + إضافة سؤال
              </button>
              <button type="submit" class="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm">
                حفظ ونشر الامتحان
              </button>
            </div>
          </form>
        </div>
      ` : ''}

      ${tab === 'results' ? `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="font-extrabold text-base text-slate-900">نتائج الطلاب</h2>
              <select onchange="app.setResultsFilter(this.value)" class="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold">
                <option value="all" ${app.state.resultsSubjectFilter === 'all' ? 'selected' : ''}>كل المواد</option>
                ${SUBJECTS.map((s) => `<option value="${s.id}" ${app.state.resultsSubjectFilter === s.id ? 'selected' : ''}>${Utils.escape(s.name)}</option>`).join('')}
              </select>
            </div>
            <button type="button" onclick="app.exportResultsCSV()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5">
              <i class="fa-solid fa-file-excel"></i>
              تصدير Excel (CSV)
            </button>
          </div>

          <div class="space-y-3">
            ${filteredResults.length === 0 ? `
              <div class="py-8 text-center text-xs sm:text-sm text-slate-400 bg-slate-50 rounded-2xl border border-slate-100">
                لا توجد نتائج مسجلة.
              </div>
            ` : filteredResults.map((r) => {
              const hasDetails = Array.isArray(r.details) && r.details.length > 0;
              const wrongCount = hasDetails ? r.details.filter((d) => !d.isCorrect).length : 0;
              return `
                <details class="group rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition overflow-hidden">
                  <summary class="list-none cursor-pointer p-4 flex flex-wrap items-center justify-between gap-3">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-extrabold text-sm text-slate-900">${Utils.escape(r.userName)}</span>
                        <span class="font-mono text-xs text-slate-500" dir="ltr">${Utils.escape(r.userPhone || '-')}</span>
                        ${r.gradeLevel ? `<span class="text-[11px] font-bold bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full">${Utils.escape(r.gradeLevel)}</span>` : ''}
                        ${Utils.getSubjectBadgeHTML(r.subjectId)}
                      </div>
                      <div class="text-xs font-bold text-slate-700">
                        الامتحان: <span class="text-slate-900">${Utils.escape(r.examTitle)}</span>
                        <span class="text-slate-400 font-normal mx-1">•</span>
                        <span class="text-xs text-slate-400 font-normal">${Utils.escape(r.date)}</span>
                      </div>
                    </div>

                    <div class="flex items-center gap-3">
                      ${hasDetails ? `<span class="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full">أخطاء: ${wrongCount}</span>` : ''}
                      <span class="px-3 py-1 rounded-full text-xs font-extrabold ${r.percentage >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
                        ${r.percentage}% (${r.score}/${r.total})
                      </span>
                      <span class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-indigo-700 inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-clipboard-list"></i>
                        <span>عرض إجابات الطالب</span>
                      </span>
                    </div>
                  </summary>

                  <div class="px-4 pb-4 pt-1 bg-white border-t border-slate-200">
                    <div class="text-xs font-extrabold text-slate-800 pt-2">
                      ورقة إجابات الطالب (${Utils.escape(r.userName)}) — ${Utils.escape(r.examTitle)}
                    </div>
                    ${app.renderExamPaperHTML(r)}
                  </div>
                </details>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${tab === 'staff' ? `
        <div class="max-w-xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 class="font-extrabold text-base text-slate-900 mb-3">بيانات حساب الإدارة</h2>
          <p class="text-xs text-slate-500 leading-relaxed">
            يتم التحقق من بيانات دخول الأدمن (<span class="font-mono" dir="ltr">01000000000</span>) ومزامنة الامتحانات والفيديوهات والنتائج وورقة حل الطلاب عبر Google Apps Script و Google Sheets.
          </p>
        </div>
      ` : ''}
    </div>`;
  }
};
