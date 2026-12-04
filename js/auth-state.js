
"use strict";

(function () {

    const profileLink = document.getElementById("user-profile-link");
    const profileText = document.getElementById("user-profile-text");

    if (!profileLink || !profileText) return;

    // دریافت اطلاعات نشست کاربر
    
function getCurrentUser() {
    function parseUser(storage) {
        try {
            const userData = storage.getItem("currentUser");

            if (!userData) return null;

            const user = JSON.parse(userData);

            if (
                !user ||
                typeof user !== "object" ||
                !user.id ||
                !user.name ||
                !user.phone
            ) {
                return null;
            }

            return user;
        } catch {
            return null;
        }
    }

    return (
        parseUser(sessionStorage) ||
        parseUser(localStorage)
    );
}

    const currentUser = getCurrentUser();

    // اگر کاربر وارد شده باشد
    if (currentUser && currentUser.name) {

        profileText.textContent = `سلام، ${currentUser.name} | خروج`;

        profileLink.href = "#";
        profileLink.title = "برای خروج از حساب کلیک کنید";

        profileLink.addEventListener("click", function (event) {
            event.preventDefault();

            const confirmed = confirm("آیا می‌خواهید از حساب کاربری خارج شوید؟");

            if (!confirmed) return;

            localStorage.removeItem("currentUser");
            sessionStorage.removeItem("currentUser");

            window.location.reload();
        });
    }

})();
