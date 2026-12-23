/* Портфолио Сергея Антипова — интерактив без внешних зависимостей */

document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initMobileMenu();
    initReveal();
    initActiveNav();
    initCopyButtons();
    initPrint();
    initImageFallback();
    initGallery();
    initAwards();
    initBlobParallax();
    initBuddy();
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

/* Галерея: лайтбокс для кнопок .gallery-item[data-full] (подключается, когда в галерее есть фото) */
function initGallery() {
    const dialog = document.getElementById("gallery-lightbox");
    const items = [...document.querySelectorAll(".gallery-item[data-full]")];
    if (!dialog || !items.length) return;

    const img = dialog.querySelector(".gallery-lightbox__img");
    const caption = dialog.querySelector(".gallery-lightbox__caption");
    const count = dialog.querySelector(".gallery-lightbox__count");
    const closeBtn = dialog.querySelector(".gallery-lightbox__close");
    const prevBtn = dialog.querySelector(".gallery-lightbox__nav--prev");
    const nextBtn = dialog.querySelector(".gallery-lightbox__nav--next");
    const multi = items.length > 1;
    let index = 0;

    const render = (nextIndex) => {
        index = (nextIndex + items.length) % items.length;
        const item = items[index];
        const thumb = item.querySelector("img");
        const text = item.getAttribute("data-caption") || "";
        img.src = item.getAttribute("data-full") || "";
        img.alt = thumb ? thumb.alt : text;
        caption.textContent = text;
        count.textContent = multi ? `${index + 1} / ${items.length}` : "";
        if (prevBtn) prevBtn.hidden = !multi;
        if (nextBtn) nextBtn.hidden = !multi;
    };

    const openAt = (i) => {
        render(i);
        if (typeof dialog.showModal === "function") {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
            document.body.classList.add("is-locked");
        }
    };

    const close = () => {
        if (typeof dialog.close === "function" && dialog.open) {
            dialog.close();
        } else {
            dialog.removeAttribute("open");
            document.body.classList.remove("is-locked");
        }
    };

    items.forEach((item, i) => {
        item.addEventListener("click", () => openAt(i));
    });

    dialog.addEventListener("close", () => document.body.classList.remove("is-locked"));

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) close();
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    if (prevBtn) prevBtn.addEventListener("click", () => render(index - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => render(index + 1));

    dialog.addEventListener("keydown", (event) => {
        if (!multi) return;
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            render(index - 1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            render(index + 1);
        }
    });
}

/* Достижения: карточки категорий и кнопка открывают общий список наград */
function initAwards() {
    const dialog = document.getElementById("awards-modal");
    if (!dialog) return;

    const openers = [...document.querySelectorAll("[data-awards-open]")];
    const closeBtn = dialog.querySelector(".awards-modal__close");
    const body = dialog.querySelector(".awards-modal__body");
    if (!openers.length) return;

    const open = (group) => {
        if (typeof dialog.showModal === "function") {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
            document.body.classList.add("is-locked");
        }
        if (!body) return;
        body.scrollTop = 0;
        const target = group && group !== "all"
            ? dialog.querySelector(`[data-awards-group="${group}"]`)
            : null;
        if (target) {
            requestAnimationFrame(() => {
                body.scrollTop = Math.max(0, target.offsetTop - 16);
            });
        }
    };

    const close = () => {
        if (typeof dialog.close === "function" && dialog.open) {
            dialog.close();
        } else {
            dialog.removeAttribute("open");
            document.body.classList.remove("is-locked");
        }
    };

    openers.forEach((opener) => {
        opener.addEventListener("click", () => open(opener.dataset.awardsOpen));
    });

    dialog.addEventListener("close", () => {
        document.body.classList.remove("is-locked");
    });

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) close();
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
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

/* Чиби-персонаж: взгляд за курсором, мурлыканье и сердечки */
function initBuddy() {
    const buddy = document.querySelector(".buddy");
    if (!buddy) return;

    const stage = buddy.querySelector(".buddy__stage");
    const bubble = buddy.querySelector(".buddy__bubble");
    const heartsBox = buddy.querySelector(".buddy__hearts");
    const soundBtn = buddy.querySelector(".buddy__sound");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* --- Глаза следят за курсором --- */
    if (stage) {
        let targetX = 0;
        let targetY = 0;
        let curX = 0;
        let curY = 0;
        let frame = 0;

        const applyLook = () => {
            stage.style.setProperty("--look-x", curX.toFixed(3));
            stage.style.setProperty("--look-y", curY.toFixed(3));
        };

        const step = () => {
            frame = 0;
            curX += (targetX - curX) * 0.2;
            curY += (targetY - curY) * 0.2;
            if (Math.abs(targetX - curX) < 0.004) curX = targetX;
            if (Math.abs(targetY - curY) < 0.004) curY = targetY;
            applyLook();
            if (curX !== targetX || curY !== targetY) frame = window.requestAnimationFrame(step);
        };

        const kick = () => {
            if (!frame) frame = window.requestAnimationFrame(step);
        };

        const lookAt = (clientX, clientY) => {
            const rect = stage.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height * 0.42;
            const dx = clientX - cx;
            const dy = clientY - cy;
            const dist = Math.hypot(dx, dy);
            if (!dist) {
                targetX = 0;
                targetY = 0;
                kick();
                return;
            }
            const reach = Math.min(1, dist / 420);
            targetX = (dx / dist) * reach;
            targetY = (dy / dist) * reach;
            kick();
        };

        const resetLook = () => {
            targetX = 0;
            targetY = 0;
            kick();
        };

        window.addEventListener("pointermove", (event) => {
            if (event.pointerType === "touch") return;
            lookAt(event.clientX, event.clientY);
        }, { passive: true });
        window.addEventListener("pointerdown", (event) => {
            if (event.pointerType === "touch") lookAt(event.clientX, event.clientY);
        }, { passive: true });
        document.documentElement.addEventListener("mouseleave", resetLook);
        window.addEventListener("blur", resetLook);
    }

    /* --- Моргание: изредка закрывает глаза; при мурлыканье они закрыты (CSS) --- */
    let blinkTimer = 0;
    let blinkOpenTimer = 0;
    let secondBlinkTimer = 0;

    const closeLids = (ms) => {
        buddy.classList.add("is-blinking");
        window.clearTimeout(blinkOpenTimer);
        blinkOpenTimer = window.setTimeout(() => buddy.classList.remove("is-blinking"), ms);
    };

    const blink = () => {
        if (document.hidden || buddy.classList.contains("is-purring")) return;
        closeLids(140);
        if (Math.random() < 0.22) {
            window.clearTimeout(secondBlinkTimer);
            secondBlinkTimer = window.setTimeout(() => {
                if (document.hidden || buddy.classList.contains("is-purring")) return;
                closeLids(130);
            }, 300);
        }
    };

    const scheduleBlink = () => {
        window.clearTimeout(blinkTimer);
        blinkTimer = window.setTimeout(() => {
            blink();
            scheduleBlink();
        }, 2400 + Math.random() * 3800);
    };
    scheduleBlink();

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            window.clearTimeout(blinkOpenTimer);
            window.clearTimeout(secondBlinkTimer);
            buddy.classList.remove("is-blinking");
        }
    });

    /* --- Звук: мурлыканье синтезируется через Web Audio, без внешних файлов --- */
    let audioCtx = null;
    let soundOn = true;
    try {
        soundOn = window.localStorage.getItem("buddy-sound") !== "off";
    } catch (error) {
        soundOn = true;
    }

    const syncSound = () => {
        buddy.classList.toggle("is-muted", !soundOn);
        if (soundBtn) {
            soundBtn.setAttribute("aria-pressed", String(soundOn));
            soundBtn.setAttribute("aria-label", soundOn ? "Выключить звук" : "Включить звук");
            soundBtn.title = soundOn ? "Звук мурлыканья включён" : "Звук мурлыканья выключен";
        }
    };
    syncSound();

    let lastPurrAt = 0;
    const playPurr = () => {
        if (!soundOn) return;
        const nowMs = performance.now();
        if (nowMs - lastPurrAt < 220) return;
        lastPurrAt = nowMs;

        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtx) audioCtx = new AudioCtor();
        if (audioCtx.state === "suspended") audioCtx.resume();

        const sr = audioCtx.sampleRate;
        const dur = 1.35;
        const len = Math.floor(sr * dur);
        const buf = audioCtx.createBuffer(1, len, sr);
        const data = buf.getChannelData(0);

        let brown = 0;
        let lp = 0;
        let lp2 = 0;
        for (let i = 0; i < len; i++) {
            const t = i / sr;
            let env;
            if (t < 0.12) env = t / 0.12;
            else if (t < dur - 0.38) env = 1;
            else env = Math.max(0, (dur - t) / 0.38);
            env = env * env * (3 - 2 * env);

            brown = (brown + 0.02 * (Math.random() * 2 - 1)) / 1.02;

            const rate = 24 + Math.sin(t * 2 * Math.PI * 0.9) * 1.4;
            const pulse = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * rate * t), 1.7);

            const body = brown * 5.5
                + Math.sin(2 * Math.PI * 58 * t) * 0.5
                + Math.sin(2 * Math.PI * 116 * t + 0.5) * 0.16;
            lp += 0.12 * (body - lp);
            lp2 += 0.3 * (lp - lp2);

            data[i] = lp2 * (0.22 + 0.78 * pulse) * env;
        }

        let peak = 0;
        for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(data[i]));
        if (peak > 0) {
            for (let i = 0; i < len; i++) data[i] = (data[i] / peak) * 0.8;
        }

        // Короткое «мрр» в начале
        const chirpLen = Math.floor(sr * 0.2);
        let phase = 0;
        for (let i = 0; i < chirpLen && i < len; i++) {
            const t = i / sr;
            const p = t / 0.2;
            const freq = 380 + 260 * Math.sin(Math.PI * Math.min(1, p * 1.15)) + 18 * Math.sin(2 * Math.PI * 22 * t);
            const cenv = Math.pow(Math.sin(Math.PI * p), 1.4) * 0.22;
            phase += (2 * Math.PI * freq) / sr;
            data[i] = Math.max(-1, Math.min(1, data[i] * (0.55 + 0.45 * p) + Math.sin(phase) * cenv));
        }

        try {
            const src = audioCtx.createBufferSource();
            src.buffer = buf;
            const gain = audioCtx.createGain();
            gain.gain.value = Math.pow(10, -8 / 20);
            src.connect(gain);
            gain.connect(audioCtx.destination);
            src.start();
        } catch (error) {
            /* звук не критичен для работы сайта */
        }
    };

    if (soundBtn) {
        soundBtn.addEventListener("click", () => {
            soundOn = !soundOn;
            try {
                window.localStorage.setItem("buddy-sound", soundOn ? "on" : "off");
            } catch (error) {
                /* localStorage может быть недоступен */
            }
            syncSound();
            if (soundOn) playPurr();
        });
    }

    /* --- Сердечки --- */
    const HEART_COLORS = ["#e17967", "#52b6bc", "#e9c24b", "#f08fa8", "#7aa7d9"];
    const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20.8c-.4 0-.8-.1-1.1-.4C7.3 17.2 2 13.2 2 8.2 2 5.3 4.2 3 7 3c1.9 0 3.6.9 5 2.7C13.4 3.9 15.1 3 17 3c2.8 0 5 2.3 5 5.2 0 5-5.3 9-8.9 12.2-.3.3-.7.4-1.1.4z"/></svg>';

    const spawnHearts = () => {
        if (!heartsBox) return;
        const count = 6 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
            const heart = document.createElement("span");
            heart.className = "buddy__heart";
            heart.style.setProperty("--hx", (26 + Math.random() * 48).toFixed(1) + "%");
            heart.style.setProperty("--hy", (12 + Math.random() * 22).toFixed(1) + "%");
            heart.style.setProperty("--hs", (10 + Math.random() * 9).toFixed(1) + "px");
            heart.style.setProperty("--hc", HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]);
            heart.style.setProperty("--hdx", (Math.random() * 84 - 42).toFixed(0) + "px");
            heart.style.setProperty("--hdy", (-(66 + Math.random() * 46)).toFixed(0) + "px");
            heart.style.setProperty("--hr", (Math.random() * 40 - 20).toFixed(0) + "deg");
            heart.style.setProperty("--hsc", (0.9 + Math.random() * 0.45).toFixed(2));
            heart.style.setProperty("--hd", (1.25 + Math.random() * 0.55).toFixed(2) + "s");
            heart.style.setProperty("--hdl", (Math.random() * 0.22).toFixed(2) + "s");
            heart.innerHTML = HEART_SVG;
            heartsBox.appendChild(heart);
            heart.addEventListener("animationend", () => heart.remove(), { once: true });
            window.setTimeout(() => heart.remove(), 2600);
        }
    };

    /* --- Клик: мурлыканье, сердечки и облачко --- */
    let bubbleTimer = 0;
    let hintTimer = 0;
    let hintShown = false;

    const hideHint = () => {
        buddy.classList.remove("is-hinting");
        window.clearTimeout(hintTimer);
    };

    if (window.matchMedia("(min-width: 761px)").matches) {
        window.setTimeout(() => {
            if (hintShown || !bubble) return;
            hintShown = true;
            bubble.textContent = "Мур? Нажми на меня ♪";
            buddy.classList.add("is-hinting");
            hintTimer = window.setTimeout(hideHint, 5200);
        }, 1800);
    }

    if (stage) {
        stage.addEventListener("click", () => {
            hintShown = true;
            hideHint();
            if (bubble) bubble.textContent = "мур-мур ♪";

            buddy.classList.remove("is-purring");
            void stage.offsetWidth;
            buddy.classList.add("is-purring");

            window.clearTimeout(bubbleTimer);
            bubbleTimer = window.setTimeout(() => buddy.classList.remove("is-purring"), 1500);

            playPurr();
            if (!reduceMotion) spawnHearts();
        });
    }
}
