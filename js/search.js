
"use strict";

// یکسان‌سازی متن فارسی و اعداد
function normalizeSearchText(text) {
    return String(text)
        .toLowerCase()
        .replace(/[يى]/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/[۰-۹]/g, digit => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
        .replace(/[٠-٩]/g, digit => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
        .replace(/[\u064B-\u065F\u0670]/g, "")
        .replace(/‌/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

// راه‌اندازی جست‌وجو و فیلتر محصولات
document.addEventListener("DOMContentLoaded", () => {

    // دریافت عناصر صفحه
    const searchInput = document.getElementById("product-search");
    const searchForm = document.getElementById("search-form");

    const categoryFilter = document.getElementById("category-filter");
    const brandFilter = document.getElementById("brand-filter");
    const sortFilter = document.getElementById("sort-filter");

    const productsGrid = document.querySelector(".products-grid");

    if (!productsGrid) return;

    // ذخیره ترتیب اولیه محصولات
    const productCards = Array.from(
        productsGrid.querySelectorAll(".product-card")
    );

    if (productCards.length === 0) return;

    // پیام نبود محصول
    const noResults = document.createElement("p");

    noResults.className = "no-search-results";
    noResults.textContent = "محصولی با این مشخصات پیدا نشد.";
    noResults.style.display = "none";

    productsGrid.after(noResults);

    // دریافت اطلاعات محصول
    function getProductInfo(card) {

        const title =
            card.querySelector(".product-title")?.textContent || "";

        const brand =
            card.querySelector(".product-brand")?.textContent || "";

        const category = card.dataset.category || "";

        const price = Number(
            card.querySelector(".add-to-cart-btn")
                ?.dataset.productPrice || 0
        );

        return {
            title,
            brand,
            category,
            price
        };
    }

    // فیلتر، جست‌وجو و مرتب‌سازی
    function updateProducts() {

        const searchValue = normalizeSearchText(
            searchInput?.value || ""
        );

        const selectedCategory = categoryFilter?.value || "all";

        const selectedBrand = normalizeSearchText(
            brandFilter?.value || "all"
        );

        const sortValue = sortFilter?.value || "default";

        let visibleCount = 0;

        // بررسی شرایط نمایش هر محصول
        productCards.forEach(card => {

            const product = getProductInfo(card);

            const productText = normalizeSearchText(
                `${product.title} ${product.brand}`
            );

            const matchesSearch =
                productText.includes(searchValue);

            const matchesCategory =
                selectedCategory === "all" ||
                product.category === selectedCategory;

            const matchesBrand =
                selectedBrand === "all" ||
                normalizeSearchText(product.brand) === selectedBrand;

            const isVisible =
                matchesSearch &&
                matchesCategory &&
                matchesBrand;

            card.style.display = isVisible ? "" : "none";

            if (isVisible) {
                visibleCount++;
            }
        });

        // مرتب‌سازی محصولات
        const sortedCards = [...productCards];

        if (sortValue === "price-low") {

            sortedCards.sort((a, b) => {
                return getProductInfo(a).price -
                    getProductInfo(b).price;
            });

        } else if (sortValue === "price-high") {

            sortedCards.sort((a, b) => {
                return getProductInfo(b).price -
                    getProductInfo(a).price;
            });

        } else if (sortValue === "name") {

            sortedCards.sort((a, b) => {
                return normalizeSearchText(
                    getProductInfo(a).title
                ).localeCompare(
                    normalizeSearchText(
                        getProductInfo(b).title
                    ),
                    "fa"
                );
            });
        }

        // بازگرداندن ترتیب محصولات به حالت اولیه
        // در صورت انتخاب مرتب‌سازی پیش‌فرض
        sortedCards.forEach(card => {
            productsGrid.appendChild(card);
        });

        // نمایش پیام در صورت نبود محصول
        noResults.style.display =
            visibleCount === 0 ? "block" : "none";
    }

    // جست‌وجوی زنده
    if (searchInput) {
        searchInput.addEventListener("input", updateProducts);
    }

    // دکمه جست‌وجو
    if (searchForm) {
        searchForm.addEventListener("submit", event => {
            event.preventDefault();
            updateProducts();
        });
    }

    // فیلتر دسته‌بندی
    if (categoryFilter) {
        categoryFilter.addEventListener("change", updateProducts);
    }

    // فیلتر برند
    if (brandFilter) {
        brandFilter.addEventListener("change", updateProducts);
    }

    // مرتب‌سازی
    if (sortFilter) {
        sortFilter.addEventListener("change", updateProducts);
    }

    // اجرای اولیه
    updateProducts();

});
