const STORAGE_KEYS = {
  USERS: 'tafawuq_users_phone_v1',
  VIDEOS: 'tafawuq_videos_v2',
  EXAMS: 'tafawuq_exams_v2',
  RESULTS: 'tafawuq_results_phone_v1',
  CURRENT_USER: 'tafawuq_session_phone_v1',
  ADMIN_PASS: 'tafawuq_admin_session_pass_v1'
};

const SUBJECTS = [
  { id: 'arabic', name: 'اللغة العربية', icon: 'fa-book-open', color: 'emerald' },
  { id: 'science_ar', name: 'العلوم', icon: 'fa-flask', color: 'cyan' },
  { id: 'social', name: 'الدراسات الاجتماعية', icon: 'fa-earth-africa', color: 'amber' },
  { id: 'english', name: 'اللغة الإنجليزية', icon: 'fa-language', color: 'indigo' },
  { id: 'math_ar', name: 'الرياضيات', icon: 'fa-calculator', color: 'blue' },
  { id: 'math_en', name: 'Math', icon: 'fa-square-root-variable', color: 'violet' },
  { id: 'science_en', name: 'Science', icon: 'fa-atom', color: 'teal' }
];

const API_URL = 'https://script.google.com/macros/s/AKfycbzCwSwMZBhkwxZJ2tu_tWRjlvXapNMLaT4GOfICiAfMFMpF7HYFn4afGzSgWXQ2idTNmg/exec';

const DEFAULT_ADMIN = {
  id: 'admin-owner',
  name: 'مدير المنصة',
  phone: '01000000000',
  role: 'admin',
  status: 'active',
  gradeLevel: 'الإدارة'
};

async function callApiPost(payload, fireAndForget = false) {
  try {
    if (fireAndForget) {
      await fetch(API_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      return { ok: true };
    }
    const res = await fetch(API_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return { ok: false };
    return await res.json();
  } catch {
    return { ok: false };
  }
}
