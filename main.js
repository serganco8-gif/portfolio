/* Портфолио Сергея Антипова — интерактив без внешних зависимостей */

document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initMobileMenu();
    initReveal();
    initActiveNav();
    initCopyButtons();
    initPrint();
    initImageFallback();
    initBlobParallax();
});

/* Шапка: тень при прокрутке */
function initHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", update, { passive: true });
    update();
}

/* Мобильное меню-оверлей */
function initMobileMenu() {
    const toggle = document.querySelector(".menu-toggle");
    const menu = document.querySelector(".mobile-menu");
    if (!toggle || !menu) return;

    const setOpen = (open) => {
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
        menu.classList.toggle("is-open", open);
        menu.setAttribute("aria-hidden", String(!open));
        document.body.classList.toggle("is-locked", open);
    };

    toggle.addEventListener("click", () => {
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("is-open")) {
            setOpen(false);
            toggle.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 1024 && menu.classList.contains("is-open")) setOpen(false);
    });

    setOpen(false);
}

/* Плавное появление блоков при прокрутке */
function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
        elements.forEach((el) => el.classList.add("is-visible"));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    elements.forEach((el) => observer.observe(el));
}

/* Подсветка активного пункта меню (по позиции прокрутки) */
function initActiveNav() {
    const links = [...document.querySelectorAll(".site-nav a[href^='#']")];
    if (!links.length) return;

    const sections = links
        .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
        .filter((item) => item.section);

    if (!sections.length) return;

    let frame = 0;
    const update = () => {
        frame = 0;
        const probe = window.scrollY + window.innerHeight * 0.38;
        let current = sections[0].section.id;
        sections.forEach((item) => {
            if (item.section.offsetTop <= probe) current = item.section.id;
        });
        // у самого низа всегда активен последний раздел
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
            current = sections[sections.length - 1].section.id;
        }
        sections.forEach(({ link, section }) => {
            const active = section.id === current;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        });
    };

    const requestUpdate = () => {
        if (frame) return;
        frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();
}

/* Копирование контактов */
function initCopyButtons() {
    const buttons = document.querySelectorAll("[data-copy]");
    if (!buttons.length) return;

    let toast = document.querySelector(".toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        toast.innerHTML = '<span class="toast__mark">✓</span><span class="toast__text"></span>';
        document.body.appendChild(toast);
    }

    const textEl = toast.querySelector(".toast__text");
    let hideTimer = 0;

    const showToast = (message) => {
        textEl.textContent = message;
        toast.classList.remove("is-visible");
        // перезапуск анимации
        void toast.offsetWidth;
        toast.classList.add("is-visible");
        window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
    };

    const copyText = async (text) => {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (error) {
                /* переходим к запасному способу */
            }
        }

        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-1000px";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        let ok = false;
        try {
            ok = document.execCommand("copy");
        } catch (error) {
            ok = false;
        }
        area.remove();
        return ok;
    };

    buttons.forEach((button) => {
        button.addEventListener("click", async () => {
            const value = button.getAttribute("data-copy") || "";
            const ok = await copyText(value);
            const label = button.getAttribute("data-copy-label") || "Скопировано";
            showToast(ok ? `${label}: ${value}` : "Не удалось скопировать — выделите текст вручную");
        });
    });
}

/* Печать / сохранение резюме в PDF */
function initPrint() {
    document.querySelectorAll("[data-print]").forEach((button) => {
        button.addEventListener("click", () => window.print());
    });
}

/* Запасное изображение, если фото ещё не добавлено; если photo.jpg появился — подставляем его */
function initImageFallback() {
    document.querySelectorAll("img[data-fallback]").forEach((img) => {
        const fallback = img.getAttribute("data-fallback");
        const applyFallback = () => {
            if (fallback && img.getAttribute("src") !== fallback) img.src = fallback;
        };
        img.addEventListener("error", applyFallback);
        // если ошибка произошла до загрузки скрипта
        if (img.complete && img.naturalWidth === 0) applyFallback();
    });

    document.querySelectorAll("img[data-photo]").forEach((img) => {
        const photo = img.getAttribute("data-photo");
        if (!photo) return;
        const probe = new Image();
        probe.addEventListener("load", () => {
            if (probe.naturalWidth > 0) img.src = photo;
        });
        probe.src = photo;
    });
}

/* Лёгкий параллакс декоративных пятен в hero */
function initBlobParallax() {
    const hero = document.querySelector(".hero");
    const blobs = [...document.querySelectorAll(".hero .blob")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!hero || !blobs.length || reduce || window.matchMedia("(pointer: coarse)").matches) return;

    let frame = 0;
    let targetX = 0;
    let targetY = 0;

    hero.addEventListener("pointermove", (event) => {
        const rect = hero.getBoundingClientRect();
        targetX = (event.clientX - rect.left) / rect.width - .5;
        targetY = (event.clientY - rect.top) / rect.height - .5;

        if (frame) return;
        frame = window.requestAnimationFrame(() => {
            blobs.forEach((blob, index) => {
                const depth = (index + 1) * 9;
                blob.style.translate = `${(-targetX * depth).toFixed(1)}px ${(-targetY * depth).toFixed(1)}px`;
            });
            frame = 0;
        });
    });

    hero.addEventListener("pointerleave", () => {
        blobs.forEach((blob) => { blob.style.translate = "0px 0px"; });
    });
}
