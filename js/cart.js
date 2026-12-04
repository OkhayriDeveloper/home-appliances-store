
"use strict";

// کدهای تخفیف مجاز
const discountCodes = {
    OFF10: 10,
    OFF20: 20,
    WELCOME: 5
};

// دریافت اطلاعات سبد خرید
function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem("cart"));

        if (!Array.isArray(cart)) return [];

        return cart.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.brand === "string" &&
            Number.isSafeInteger(item.price) &&
            item.price > 0 &&
            typeof item.image === "string" &&
            Number.isSafeInteger(item.quantity) &&
            item.quantity >= 1 &&
            item.quantity <= 999
        ).map(item => {
            // سازگاری با محصولات قدیمی
            const originalPrice =
                Number.isSafeInteger(item.originalPrice) &&
                item.originalPrice >= item.price
                    ? item.originalPrice
                    : item.price;

            const discountPercent =
                Number.isInteger(item.discountPercent) &&
                item.discountPercent >= 0 &&
                item.discountPercent <= 100
                    ? item.discountPercent
                    : 0;

            return {
                ...item,
                originalPrice,
                discountPercent
            };
        });
    } catch {
        return [];
    }
}

// ذخیره اطلاعات سبد خرید
function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

// تبدیل اعداد به فارسی
function formatPrice(price) {
    return Number(price).toLocaleString("fa-IR");
}

// شمارنده سبد خرید
function updateCartCount() {
    const cart = getCart();

    const count = cart.reduce((total, item) => {
        return total + item.quantity;
    }, 0);

    const element = document.getElementById("cart-count");

    if (element) {
        element.textContent = `${formatPrice(count)} آیتم`;
    }
}

// دریافت کد تخفیف
function getAppliedCoupon() {
    const coupon = localStorage.getItem("appliedCoupon") || "";

    return discountCodes[coupon] ? coupon : "";
}

// نمایش پیام تخفیف
function showCouponMessage(message, success) {
    const element = document.getElementById("coupon-message");

    if (!element) return;

    element.textContent = message;
    element.className = success
        ? "coupon-message success"
        : "coupon-message error";
}

// حذف تخفیف
function removeCoupon() {
    localStorage.removeItem("appliedCoupon");

    showCouponMessage("کد تخفیف حذف شد.", true);

    renderCart();
}

// اعمال تخفیف
function applyCoupon() {
    const input = document.getElementById("coupon-input");

    if (!input) return;

    const cart = getCart();

    if (cart.length === 0) {
        showCouponMessage("سبد خرید شما خالی است.", false);
        return;
    }

    const code = input.value.trim().toUpperCase();

    if (!code) {
        showCouponMessage("لطفاً کد تخفیف را وارد کنید.", false);
        return;
    }

    if (!discountCodes[code]) {
        showCouponMessage("کد تخفیف معتبر نیست.", false);
        return;
    }

    localStorage.setItem("appliedCoupon", code);

    renderCart();

    showCouponMessage(
        `کد تخفیف با موفقیت اعمال شد (${discountCodes[code]}٪).`,
        true
    );
}

// افزودن محصول به سبد خرید
function addToCart(button) {
    const id = button.dataset.productId;
    const name = button.dataset.productName;
    const brand = button.dataset.productBrand;

    const price = Number(button.dataset.productPrice);
    const originalPrice = Number(button.dataset.originalPrice);
    const discountPercent = Number(button.dataset.discountPercent);

    const image = button.dataset.productImage;

    const expectedPrice = Math.round(
        originalPrice * (100 - discountPercent) / 100
    );

    if (
        !id ||
        !name ||
        !brand ||
        !image ||
        !Number.isSafeInteger(price) ||
        price <= 0 ||
        !Number.isSafeInteger(originalPrice) ||
        originalPrice <= 0 ||
        !Number.isInteger(discountPercent) ||
        discountPercent < 0 ||
        discountPercent > 100 ||
        price !== expectedPrice ||
        !/^https?:\/\//i.test(image) &&
        !/^(?!\/|\\)(?!.*(?:^|\/)\.\.(?:\/|$))[a-zA-Z0-9_\-\u0600-\u06FF./]+$/.test(image)
    ) {
        alert("اطلاعات محصول معتبر نیست.");
        return;
    }

    const cart = getCart();
    const existing = cart.find(item => item.id === id);

    if (existing) {
        if (existing.quantity >= 999) {
            alert("حداکثر تعداد مجاز این محصول ۹۹۹ عدد است.");
            return;
        }

        existing.price = price;
        existing.originalPrice = originalPrice;
        existing.discountPercent = discountPercent;
        existing.quantity++;
    } else {
        cart.push({
            id,
            name,
            brand,
            price,
            originalPrice,
            discountPercent,
            image,
            quantity: 1
        });
    }

    saveCart(cart);
    updateCartCount();

    alert("محصول به سبد خرید اضافه شد.");
}

// ساخت عنصر HTML امن برای نمایش محصول
function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

// نمایش محصولات
function renderCart() {
    const cartItems = document.getElementById("cart-items");

    if (!cartItems) return;

    const cart = getCart();

    cartItems.replaceChildren();

    if (cart.length === 0) {
        const empty = createElement("div", "empty-cart");

        empty.append(
            createElement("h3", "", "سبد خرید شما خالی است!"),
            createElement("p", "", "برای مشاهده محصولات به فروشگاه مراجعه کنید.")
        );

        const link = createElement("a", "", "بازگشت به فروشگاه");
        link.href = "index.html";

        empty.append(link);
        cartItems.append(empty);

        localStorage.removeItem("appliedCoupon");
    } else {
        cart.forEach(item => {
            const card = createElement("div", "cart-item");
            card.dataset.id = item.id;

            // تصویر محصول
            const imageBox = createElement("div", "item-img-box");
            const image = createElement("img", "item-img");

            image.src = item.image;
            image.alt = item.name;
            image.loading = "lazy";

            imageBox.append(image);

            // مشخصات محصول
            const details = createElement("div", "item-details");

            details.append(
                createElement("h3", "item-title", item.name),
                createElement("span", "item-meta", `برند: ${item.brand}`)
            );

            // کنترل تعداد
            const quantityBox = createElement("div", "item-quantity");

            const minus = createElement("button", "qty-btn minus", "-");
            minus.type = "button";
            minus.dataset.action = "minus";
            minus.dataset.id = item.id;

            const input = createElement("input", "qty-input");
            input.type = "number";
            input.min = "1";
            input.max = "999";
            input.value = item.quantity;
            input.dataset.id = item.id;

            const plus = createElement("button", "qty-btn plus", "+");
            plus.type = "button";
            plus.dataset.action = "plus";
            plus.dataset.id = item.id;

            quantityBox.append(minus, input, plus);

            // محاسبه قیمت‌ها
            const oldTotal = item.originalPrice * item.quantity;
            const finalTotal = item.price * item.quantity;

            const priceBox = createElement("div", "item-price");

            // قیمت اصلی
            const oldPrice = createElement(
                "span",
                "item-old-price",
                `${formatPrice(oldTotal)} تومان`
            );

            // درصد تخفیف
            const discountLabel = createElement(
                "span",
                "item-discount",
                `${formatPrice(item.discountPercent)}٪ تخفیف`
            );

            // قیمت نهایی
            const finalPrice = createElement(
                "span",
                "item-final-price",
                `${formatPrice(finalTotal)} تومان`
            );

            priceBox.append(
                oldPrice,
                discountLabel,
                finalPrice
            );

            // دکمه حذف
            const remove = createElement("button", "remove-item-btn", "×");
            remove.type = "button";
            remove.dataset.action = "remove";
            remove.dataset.id = item.id;
            remove.title = "حذف از سبد";

            card.append(
                imageBox,
                details,
                quantityBox,
                priceBox,
                remove
            );

            cartItems.append(card);
        });
    }

    updateSummary(cart);
    updateCartCount();
}

// ایجاد ردیف تخفیف کد خرید
function ensureCouponSummaryRow() {
    let couponRow = document.getElementById("summary-coupon-row");

    if (couponRow) return couponRow;

    const discountElement = document.getElementById("summary-discount");

    if (!discountElement) return null;

    const productDiscountRow = discountElement.closest(".summary-row");

    if (!productDiscountRow) return null;

    couponRow = createElement("div", "summary-row discount");
    couponRow.id = "summary-coupon-row";

    couponRow.append(
        createElement("span", "", "تخفیف کد خرید"),
        createElement("span", "", "۰ تومان")
    );

    productDiscountRow.insertAdjacentElement("afterend", couponRow);

    return couponRow;
}

// محاسبه خلاصه فاکتور
function updateSummary(cart) {
    const count = cart.reduce((total, item) => {
        return total + item.quantity;
    }, 0);

    // مجموع قیمت اصلی محصولات
    const subtotal = cart.reduce((total, item) => {
        return total + item.originalPrice * item.quantity;
    }, 0);

    // تخفیف اختصاصی محصولات
    const productDiscount = cart.reduce((total, item) => {
        return total + (item.originalPrice - item.price) * item.quantity;
    }, 0);

    // مبلغ پس از تخفیف محصولات
    const afterProductDiscount = subtotal - productDiscount;

    // تخفیف کد خرید
    const coupon = getAppliedCoupon();
    const percent = discountCodes[coupon] || 0;

    const couponDiscount = Math.floor(
        afterProductDiscount * percent / 100
    );

    // مجموع تخفیف‌ها
    const totalDiscount = productDiscount + couponDiscount;

    // مبلغ نهایی
    const total = subtotal - totalDiscount;

    const countElement = document.getElementById("summary-count");
    const subtotalElement = document.getElementById("summary-subtotal");
    const discountElement = document.getElementById("summary-discount");
    const totalElement = document.getElementById("summary-total");

    if (countElement) {
        countElement.textContent = formatPrice(count);
    }

    if (subtotalElement) {
        subtotalElement.textContent = `${formatPrice(subtotal)} تومان`;
    }

    // نمایش تخفیف اختصاصی محصولات
    if (discountElement) {
        discountElement.textContent =
            `${formatPrice(productDiscount)} تومان`;
    }

    // نمایش تخفیف کد خرید
    const couponRow = ensureCouponSummaryRow();

    if (couponRow) {
        couponRow.children[1].textContent =
            `${formatPrice(couponDiscount)} تومان`;
    }

    if (totalElement) {
        totalElement.textContent = `${formatPrice(total)} تومان`;
    }

    // وضعیت ورودی کد تخفیف
    const input = document.getElementById("coupon-input");
    const button = document.getElementById("coupon-btn");

    if (input) {
        input.disabled = Boolean(coupon);
        input.value = coupon;
    }

    if (button) {
        button.textContent = coupon ? "حذف تخفیف" : "اعمال";

        button.dataset.action = coupon
            ? "remove-coupon"
            : "apply-coupon";
    }
}

// مدیریت کلیک روی محصولات
function handleCartActions(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const cart = getCart();
    const product = cart.find(item => item.id === id);

    if (!product) return;

    if (action === "plus") {
        if (product.quantity >= 999) return;
        product.quantity++;
    }

    if (action === "minus") {
        product.quantity = Math.max(1, product.quantity - 1);
    }

    if (action === "remove") {
        saveCart(cart.filter(item => item.id !== id));
        renderCart();
        return;
    }

    saveCart(cart);
    renderCart();
}

// تغییر دستی تعداد
function handleQuantityChange(event) {
    if (!event.target.matches(".qty-input")) return;

    const id = event.target.dataset.id;

    const quantity = Math.min(
        999,
        Math.max(1, Math.floor(Number(event.target.value) || 1))
    );

    const cart = getCart();
    const product = cart.find(item => item.id === id);

    if (!product) return;

    product.quantity = quantity;

    saveCart(cart);
    renderCart();
}

// راه‌اندازی برنامه
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".add-to-cart-btn").forEach(button => {
        button.addEventListener("click", () => {
            addToCart(button);
        });
    });

    const cartItems = document.getElementById("cart-items");

    if (cartItems) {
        cartItems.addEventListener("click", handleCartActions);
        cartItems.addEventListener("change", handleQuantityChange);
    }

    const couponButton = document.getElementById("coupon-btn");

    if (couponButton) {
        couponButton.addEventListener("click", () => {
            if (couponButton.dataset.action === "remove-coupon") {
                removeCoupon();
            } else {
                applyCoupon();
            }
        });
    }

    updateCartCount();
    renderCart();
});
