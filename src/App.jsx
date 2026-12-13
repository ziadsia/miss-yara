import React, { useState } from "react";
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Trophy,
  FolderOpen,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ChevronLeft,
  PlayCircle,
  Clock,
  Users,
  Star,
  CalendarDays,
  LogIn,
  Sparkles,
  BookMarked,
  FileText
} from "lucide-react";

import { grades, subjects } from "./catalog.js";

const menuItems = [
  { title: "الرئيسية", icon: LayoutDashboard },
  { title: "المواد الدراسية", icon: BookOpen },
  { title: "الامتحانات", icon: ClipboardList },
  { title: "نتائجي ومراجعاتي", icon: Trophy },
  { title: "المكتبة التعليمية", icon: FolderOpen }
];

export default function App() {
  const [activePage, setActivePage] = useState("الرئيسية");
  const [selectedGrade, setSelectedGrade] = useState("الصف الثالث الإعدادي");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");

  const goTo = (page) => {
    setActivePage(page);
    setMobileMenu(false);
  };

  const currentSubjects = subjects.filter(subject =>
    subject.includes(search)
  );

  return (
    <div className="app" dir="rtl">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={30} />
          </div>
          <div>
            <h2>منصة التفوق</h2>
            <span>طريقك نحو النجاح</span>
          </div>
          <button className="close-menu" onClick={() => setMobileMenu(false)}>
            <X />
          </button>
        </div>

        <div className="student-mini">
          <div className="student-avatar">ط</div>
          <div>
            <strong>الطالب</strong>
            <span>مرحباً بك في المنصة</span>
          </div>
        </div>

        <p className="menu-label">القائمة الرئيسية</p>

        <nav>
          {menuItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                className={`nav-item ${activePage === item.title ? "active" : ""}`}
                onClick={() => goTo(item.title)}
              >
                <Icon size={19} />
                <span>{item.title}</span>
                <ChevronLeft size={16} className="nav-arrow" />
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <Sparkles size={23} />
            <strong>استمر في التفوق!</strong>
            <p>كل يوم تتعلم فيه هو خطوة نحو النجاح.</p>
          </div>
          <button className="nav-item" onClick={() => goTo("الإعدادات")}>
            <Settings size={19} />
            <span>الإعدادات</span>
          </button>
        </div>
      </aside>

      {mobileMenu && (
        <div className="overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
          >
            <Menu />
          </button>

          <div className="welcome">
            <h3>أهلاً بك في منصة التفوق 👋</h3>
            <p>ابدأ رحلتك التعليمية وحقق أهدافك.</p>
          </div>

          <div className="top-actions">
            <label className="search-box">
              <Search size={18} />
              <input
                placeholder="ابحث عن مادة أو درس..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>
            <button className="notification">
              <Bell size={20} />
              <i />
            </button>
            <div className="top-avatar">ط</div>
          </div>
        </header>

        <section className="content">
          {activePage === "الرئيسية" && (
            <>
              <div className="hero">
                <div className="hero-content">
                  <span className="hero-tag">
                    <Sparkles size={15} /> مستقبلك يبدأ من هنا
                  </span>
                  <h1>تعلم بذكاء،<br />وتفوق بلا حدود!</h1>
                  <p>
                    كل ما تحتاجه للنجاح في مكان واحد.
                    دروس وامتحانات ومراجعات تساعدك على تحقيق أفضل النتائج.
                  </p>
                  <button
                    className="hero-button"
                    onClick={() => goTo("المواد الدراسية")}
                  >
                    ابدأ التعلم الآن <ChevronLeft size={19} />
                  </button>
                </div>
                <div className="hero-art">
                  <div className="art-circle">
                    <GraduationCap size={105} />
                  </div>
                  <div className="floating-note note-one">
                    <Star size={17} /> التفوق هدفنا
                  </div>
                  <div className="floating-note note-two">
                    <BookOpen size={17} /> تعلم كل يوم
                  </div>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <h2>لوحة التعلم الخاصة بك</h2>
                  <p>تابع رحلتك التعليمية من هنا</p>
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple"><BookOpen /></div>
                  <span>المواد الدراسية</span>
                  <strong>09</strong>
                  <small>مواد متاحة</small>
                </div>
                <div className="stat-card">
                  <div className="stat-icon orange"><ClipboardList /></div>
                  <span>الامتحانات</span>
                  <strong>00</strong>
                  <small>امتحانات مكتملة</small>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green"><Trophy /></div>
                  <span>متوسط الدرجات</span>
                  <strong>--</strong>
                  <small>ابدأ أول امتحان</small>
                </div>
                <div className="stat-card">
                  <div className="stat-icon blue"><Clock /></div>
                  <span>وقت التعلم</span>
                  <strong>00</strong>
                  <small>ساعة تعلم</small>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <h2>اختر صفك الدراسي</h2>
                  <p>حدد الصف لعرض المحتوى المناسب لك</p>
                </div>
              </div>

              <div className="grade-selector">
                <select
                  value={selectedGrade}
                  onChange={e => setSelectedGrade(e.target.value)}
                >
                  {grades.flatMap(group =>
                    group.items.map(grade => (
                      <option key={grade}>{grade}</option>
                    ))
                  )}
                </select>
                <span>الصف الحالي</span>
              </div>

              <div className="section-heading">
                <div>
                  <h2>المواد الدراسية</h2>
                  <p>اختر المادة وابدأ المذاكرة</p>
                </div>
                <button className="text-button" onClick={() => goTo("المواد الدراسية")}>
                  عرض الكل <ChevronLeft size={16} />
                </button>
              </div>

              <div className="subjects-grid">
                {subjects.slice(0, 6).map((subject, index) => (
                  <button
                    className="subject-card"
                    key={subject}
                    onClick={() => goTo("المواد الدراسية")}
                  >
                    <div className={`subject-icon subject-${index}`}>
                      <BookMarked size={25} />
                    </div>
                    <strong>{subject}</strong>
                    <span>دروس ومراجعات وتمارين</span>
                    <ChevronLeft size={18} className="subject-arrow" />
                  </button>
                ))}
              </div>

              <div className="section-heading">
                <div>
                  <h2>ابدأ رحلتك بالامتحانات</h2>
                  <p>اختبر معلوماتك وتابع مستواك</p>
                </div>
              </div>

              <div className="exam-banner">
                <div>
                  <ClipboardList size={35} />
                  <h3>هل أنت مستعد للتحدي؟</h3>
                  <p>اختبر معلوماتك وراجع إجاباتك بعد التسليم.</p>
                </div>
                <button onClick={() => goTo("الامتحانات")}>
                  تصفح الامتحانات <ChevronLeft size={18} />
                </button>
              </div>
            </>
          )}

          {activePage === "المواد الدراسية" && (
            <>
              <PageTitle title="المواد الدراسية" description={`المحتوى التعليمي الخاص بـ ${selectedGrade}`} />
              <div className="subjects-grid">
                {currentSubjects.map((subject, index) => (
                  <button className="subject-card" key={subject}>
                    <div className={`subject-icon subject-${index % 6}`}>
                      <BookOpen size={25} />
                    </div>
                    <strong>{subject}</strong>
                    <span>دروس وشرح ومراجعات</span>
                    <ChevronLeft className="subject-arrow" />
                  </button>
                ))}
              </div>
            </>
          )}

          {activePage === "الامتحانات" && (
            <>
              <PageTitle title="الامتحانات الإلكترونية" description="اختبر مستواك وتابع تقدمك الدراسي" />
              <div className="empty-state">
                <ClipboardList size={55} />
                <h3>لا توجد امتحانات متاحة حالياً</h3>
                <p>ستظهر الامتحانات هنا بمجرد إضافتها من الإدارة.</p>
              </div>
            </>
          )}

          {activePage === "نتائجي ومراجعاتي" && (
            <>
              <PageTitle title="نتائجي ومراجعاتي" description="كل نتائجك وإجاباتك السابقة في مكان واحد" />
              <div className="empty-state">
                <Trophy size={55} />
                <h3>ابدأ أول امتحان لك</h3>
                <p>بعد تسليم الامتحان ستجد درجتك والإجابات الصحيحة هنا.</p>
              </div>
            </>
          )}

          {activePage === "المكتبة التعليمية" && (
            <>
              <PageTitle title="المكتبة التعليمية" description="ملفات ومذكرات وفيديوهات تعليمية" />
              <div className="empty-state">
                <FolderOpen size={55} />
                <h3>المكتبة جاهزة لاستقبال المحتوى</h3>
                <p>سيتم عرض الملفات التي تضيفها الإدارة هنا.</p>
              </div>
            </>
          )}

          {activePage === "الإعدادات" && (
            <>
              <PageTitle title="الإعدادات" description="إعدادات حسابك وبياناتك" />
              <div className="empty-state">
                <Settings size={55} />
                <h3>إعدادات الحساب</h3>
                <p>سيتم تفعيل إعدادات الحساب بعد ربط نظام تسجيل الدخول.</p>
              </div>
            </>
          )}

          <footer className="footer">
            <GraduationCap size={20} />
            <span>منصة التفوق التعليمية © 2026</span>
            <span>معاً نحو مستقبل أفضل</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

function PageTitle({ title, description }) {
  return (
    <div className="page-title">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
