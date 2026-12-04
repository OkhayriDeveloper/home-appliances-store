
"use strict";

(function () {

    // دریافت اطلاعات کاربران
    function getUsers() {
        try {
            const users = JSON.parse(localStorage.getItem("users"));
            return Array.isArray(users) ? users : [];
        } catch {
            return [];
        }
    }

    // ذخیره اطلاعات کاربران
    function saveUsers(users) {
        localStorage.setItem("users", JSON.stringify(users));
    }

    // تبدیل اعداد فارسی و عربی به انگلیسی
    function normalizeDigits(value) {
        return String(value)
            .replace(/[۰-۹]/g, digit =>
                String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
            )
            .replace(/[٠-٩]/g, digit =>
                String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
            );
    }

    // نمایش پیام
    function showMessage(elementId, message, type) {
        const element = document.getElementById(elementId);

        element.textContent = message;
        element.className = `auth-message ${type}`;
    }

    // پاک کردن خطای فیلد
    function clearFieldError(input) {
        input.classList.remove("invalid");
    }

    // نمایش خطای فیلد
    function setFieldError(input, messageId, message) {
        input.classList.add("invalid");
        showMessage(messageId, message, "error");
        input.focus();
    }

    // دریافت فرم‌ها
    const registerForm = document.getElementById("register-form");
    const loginForm = document.getElementById("login-form");

    const registerName = document.getElementById("reg-name");
    const registerPhone = document.getElementById("reg-phone");
    const registerPassword = document.getElementById("reg-password");

    const loginPhone = document.getElementById("login-email");
    const loginPassword = document.getElementById("login-password");

    // پاک شدن خطای فیلد هنگام تایپ
    [
        registerName,
        registerPhone,
        registerPassword,
        loginPhone,
        loginPassword
    ].forEach(input => {
        input.addEventListener("input", function () {
            clearFieldError(input);
        });
    });

    // اعتبارسنجی نام
    function validateName(name) {
        return name.length >= 3;
    }

    // اعتبارسنجی شماره موبایل
    function validatePhone(phone) {
        return /^09\d{9}$/.test(normalizeDigits(phone));
    }

    // اعتبارسنجی رمز عبور
    function validatePassword(password) {
        return password.length >= 8;
    }

    // ثبت‌نام
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = registerName.value.trim();
        const phone = normalizeDigits(registerPhone.value.trim());
        const password = registerPassword.value;

        if (!validateName(name)) {
            setFieldError(
                registerName,
                "register-message",
                "نام و نام خانوادگی باید حداقل ۳ کاراکتر داشته باشد."
            );
            return;
        }

        if (!validatePhone(phone)) {
            setFieldError(
                registerPhone,
                "register-message",
                "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود."
            );
            return;
        }

        if (!validatePassword(password)) {
            setFieldError(
                registerPassword,
                "register-message",
                "رمز عبور باید حداقل ۸ کاراکتر داشته باشد."
            );
            return;
        }

        const users = getUsers();

        const existingUser = users.find(user => user.phone === phone);

        if (existingUser) {
            setFieldError(
                registerPhone,
                "register-message",
                "این شماره موبایل قبلاً ثبت‌نام کرده است."
            );
            return;
        }

        const newUser = {
            id: Date.now().toString(),
            name,
            phone,
            password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);

        showMessage(
            "register-message",
            "ثبت‌نام با موفقیت انجام شد. اکنون وارد حساب خود شوید.",
            "success"
        );

        registerForm.reset();

        loginPhone.value = phone;

        document.getElementById("toggle-login").click();
    });

    // ورود
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const phone = normalizeDigits(loginPhone.value.trim());
        const password = loginPassword.value;

        if (!validatePhone(phone)) {
            setFieldError(
                loginPhone,
                "login-message",
                "شماره موبایل معتبر نیست."
            );
            return;
        }

        if (!validatePassword(password)) {
            setFieldError(
                loginPassword,
                "login-message",
                "رمز عبور باید حداقل ۸ کاراکتر داشته باشد."
            );
            return;
        }

        const users = getUsers();

        const user = users.find(item =>
            item.phone === phone && item.password === password
        );

        if (!user) {
            setFieldError(
                loginPassword,
                "login-message",
                "شماره موبایل یا رمز عبور اشتباه است."
            );
            return;
        }

        const session = {
            id: user.id,
            name: user.name,
            phone: user.phone
        };

        const rememberMe =
            document.getElementById("remember-me").checked;

        if (rememberMe) {
            localStorage.setItem(
                "currentUser",
                JSON.stringify(session)
            );

            sessionStorage.removeItem("currentUser");
        } else {
            sessionStorage.setItem(
                "currentUser",
                JSON.stringify(session)
            );

            localStorage.removeItem("currentUser");
        }

        showMessage(
            "login-message",
            `خوش آمدید ${user.name}! ورود موفقیت‌آمیز بود.`,
            "success"
        );

        loginForm.reset();

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1200);
    });

})();
