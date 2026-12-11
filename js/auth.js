(function redirectIfAuthenticated() {
  const session = getCurrentSession();
  if (!session) return;
  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  const currentUser = users.find((u) => u.id === session.id && u.active !== false);
  if (currentUser) {
    window.location.href = currentUser.role === "admin" ? "admin.html" : "dashboard.html";
  } else {
    clearCurrentSession();
  }
})();

function switchAuthMode(mode) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");

  hideAlert();

  if (mode === "login") {
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
  } else {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
  }
}

function showAlert(message, type = "error") {
  const box = document.getElementById("authAlert");
  box.textContent = message;
  box.className = `alert show alert-${type}`;
}

function hideAlert() {
  const box = document.getElementById("authAlert");
  if (!box) return;
  box.textContent = "";
  box.className = "alert";
}

function handleLogin(event) {
  event.preventDefault();
  hideAlert();

  const rawPhone = document.getElementById("loginPhone").value;
  const password = document.getElementById("loginPassword").value;
  const phone = normalizePhone(rawPhone);

  if (!isValidEgyptianPhone(phone)) {
    showAlert("يرجى إدخال رقم تليفون صحيح مكون من 11 رقماً.");
    return;
  }

  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  const matchedUser = users.find(
    (u) => normalizePhone(u.phone) === phone && u.password === password
  );

  if (!matchedUser) {
    showAlert("رقم التليفون أو كلمة المرور غير صحيحة.");
    return;
  }

  if (matchedUser.active === false) {
    showAlert("هذا الحساب موقوف مؤقتاً من إدارة المنصة.");
    return;
  }

  setCurrentSession(matchedUser);
  window.location.href = matchedUser.role === "admin" ? "admin.html" : "dashboard.html";
}

function handleRegister(event) {
  event.preventDefault();
  hideAlert();

  const name = document.getElementById("regName").value.trim();
  const phone = normalizePhone(document.getElementById("regPhone").value);
  const gradeLevel = document.getElementById("regGrade").value.trim();
  const password = document.getElementById("regPassword").value;

  if (name.length < 3) {
    showAlert("يرجى كتابة الاسم الكامل بشكل صحيح.");
    return;
  }

  if (!isValidEgyptianPhone(phone)) {
    showAlert("رقم التليفون غير صحيح. يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015 ومكون من 11 رقماً.");
    return;
  }

  if (password.length < 4) {
    showAlert("كلمة المرور يجب ألا تقل عن 4 أحرف أو أرقام.");
    return;
  }

  const users = getStorageData(PLATFORM_CONFIG.storageKeys.users, []);
  const phoneExists = users.some((u) => normalizePhone(u.phone) === phone);

  if (phoneExists) {
    showAlert("رقم التليفون مسجل بالفعل على المنصة.");
    return;
  }

  const newStudent = {
    id: "std-" + Date.now(),
    name,
    phone,
    password,
    role: "student",
    active: true,
    gradeLevel,
    note: ""
  };

  users.push(newStudent);
  setStorageData(PLATFORM_CONFIG.storageKeys.users, users);
  setCurrentSession(newStudent);

  window.location.href = "dashboard.html";
}

function logoutUser() {
  clearCurrentSession();
  window.location.href = "index.html";
}
