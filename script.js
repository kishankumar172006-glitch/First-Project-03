/**
 * Kishan Kumar Singh — Portfolio V3
 * Interactive Engine powered by Motion (motion@12) & Anime.js (animejs@4)
 *
 * Architecture:
 * - Anime.js v4 owns: Hero entrance timeline, SVG path drawing (createDrawable),
 *   F1 Tire Strategy curve & metric transitions, Education spine trace, and Skill SVG icons.
 * - Motion owns: Top scroll progress bar (scroll), photo parallax (scroll),
 *   viewport card reveals (inView), and tactile spring gestures (hover, press).
 */

const COMPOUND_DATA = {
    soft: {
        color: "#E10600",
        bandBg: "rgba(225, 6, 0, 0.13)",
        labelColor: "#FF6B6B",
        bandX: 150,
        bandWidth: 76,
        labelX: 188,
        cliffCx: 205,
        cliffCy: 96,
        path: "M40 28 C110 34, 175 68, 235 132 C280 164, 345 170, 440 173",
        grip: "98%",
        stint: "14–18 Laps",
        call: "Aggressive Undercut"
    },
    medium: {
        color: "#EAB308",
        bandBg: "rgba(234, 179, 8, 0.14)",
        labelColor: "#FACC15",
        bandX: 230,
        bandWidth: 88,
        labelX: 274,
        cliffCx: 288,
        cliffCy: 102,
        path: "M40 38 C140 44, 235 66, 305 112 C355 142, 400 156, 440 164",
        grip: "89%",
        stint: "24–30 Laps",
        call: "Flexible Pit Window"
    },
    hard: {
        color: "#38BDF8",
        bandBg: "rgba(56, 189, 248, 0.14)",
        labelColor: "#38BDF8",
        bandX: 306,
        bandWidth: 92,
        labelX: 352,
        cliffCx: 368,
        cliffCy: 108,
        path: "M40 50 C160 56, 285 72, 375 110 C406 123, 426 132, 440 140",
        grip: "81%",
        stint: "35–42 Laps",
        call: "Long Overcut Stint"
    }
};

let animeApi = null;
let motionApi = null;

/* --------------------------------------------------------------------------
   1. Theme Persistence & Toggle (Carbon Dark <-> Aero Light)
   -------------------------------------------------------------------------- */
function setupThemeToggle() {
    const html = document.documentElement;
    const toggleBtn = document.getElementById("themeToggle");
    const labelEl = toggleBtn?.querySelector(".theme-toggle-label");

    const saved = localStorage.getItem("kks_portfolio_theme");
    const initialTheme = saved === "light" || saved === "dark" ? saved : "dark";
    applyTheme(initialTheme);

    toggleBtn?.addEventListener("click", () => {
        const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem("kks_portfolio_theme", next);

        if (motionApi) {
            motionApi.animate(
                toggleBtn,
                { scale: [0.92, 1] },
                { type: "spring", stiffness: 400, damping: 18 }
            );
        }
    });

    function applyTheme(theme) {
        html.setAttribute("data-theme", theme);
        if (labelEl) {
            labelEl.textContent = theme === "dark" ? "Light" : "Dark";
        }
    }
}

/* --------------------------------------------------------------------------
   2. Mobile Navigation Drawer & Scroll-Spy Active Nav
   -------------------------------------------------------------------------- */
function setupNavigation() {
    const menuToggle = document.getElementById("menuToggle");
    const drawer = document.getElementById("mobileDrawer");
    const mobileLinks = drawer?.querySelectorAll(".mobile-nav-link") ?? [];

    menuToggle?.addEventListener("click", () => {
        const expanded = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!expanded));
        if (drawer) {
            drawer.hidden = expanded;
            if (!expanded && motionApi) {
                motionApi.animate(
                    drawer,
                    { opacity: [0, 1], y: [-8, 0] },
                    { duration: 0.25, ease: "easeOut" }
                );
            }
        }
    });

    mobileLinks.forEach((link) => {
        link.addEventListener("click", () => {
            menuToggle?.setAttribute("aria-expanded", "false");
            if (drawer) drawer.hidden = true;
        });
    });

    // Scroll-spy for desktop pill nav
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
    const sectionEls = navLinks
        .map((link) => document.getElementById(link.dataset.section))
        .filter(Boolean);

    if (!sectionEls.length || !("IntersectionObserver" in window)) return;

    const updateTopClear = () => {
        if (window.scrollY < 160) {
            navLinks.forEach((link) => link.classList.remove("active"));
        }
    };
    window.addEventListener("scroll", updateTopClear, { passive: true });
    updateTopClear();

    const spy = new IntersectionObserver(
        (entries) => {
            if (window.scrollY < 160) return;
            const visible = entries
                .filter((e) => e.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

            if (visible.length > 0) {
                const activeId = visible[0].target.id;
                navLinks.forEach((link) => {
                    link.classList.toggle("active", link.dataset.section === activeId);
                });
            }
        },
        { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sectionEls.forEach((section) => spy.observe(section));
}

/* --------------------------------------------------------------------------
   3. Interactive F1 Tire Degradation Visualizer (Anime.js Enhanced)
   -------------------------------------------------------------------------- */
function setupF1TelemetryLab() {
    const buttons = document.querySelectorAll(".compound-btn[data-compound]");
    const curvePath = document.getElementById("tireCurvePath");
    const pitRect = document.getElementById("pitWindowRect");
    const pitLabel = document.getElementById("pitWindowLabel");
    const cliffMarker = document.getElementById("cliffMarker");
    const metricGrip = document.getElementById("metricGrip");
    const metricStint = document.getElementById("metricStint");
    const metricCall = document.getElementById("metricCall");

    if (!buttons.length || !curvePath) return;

    function selectCompound(key, animateChart = true) {
        const spec = COMPOUND_DATA[key];
        if (!spec) return;

        buttons.forEach((btn) => {
            const isActive = btn.dataset.compound === key;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-selected", String(isActive));
        });

        curvePath.setAttribute("d", spec.path);
        curvePath.setAttribute("stroke", spec.color);
        pitRect?.setAttribute("stroke", spec.color);
        cliffMarker?.setAttribute("fill", spec.color);
        pitLabel?.setAttribute("fill", spec.labelColor);

        if (metricGrip) metricGrip.textContent = spec.grip;
        if (metricStint) metricStint.textContent = spec.stint;
        if (metricCall) metricCall.textContent = spec.call;

        if (animateChart && animeApi) {
            const { animate, svg } = animeApi;

            animate(svg.createDrawable(curvePath), {
                draw: ["0 0", "0 1"],
                duration: 780,
                ease: "outExpo"
            });

            if (pitRect) {
                animate(pitRect, {
                    translateX: spec.bandX - 150,
                    width: spec.bandWidth,
                    fill: spec.bandBg,
                    duration: 500,
                    ease: "outQuad"
                });
            }

            if (pitLabel) {
                animate(pitLabel, {
                    translateX: spec.labelX - 188,
                    duration: 500,
                    ease: "outQuad"
                });
            }

            if (cliffMarker) {
                animate(cliffMarker, {
                    cx: spec.cliffCx,
                    cy: spec.cliffCy,
                    scale: [0.4, 1.2, 1],
                    duration: 600,
                    ease: "outBack"
                });
            }

            animate(".lab-metric .metric-val", {
                opacity: [0.35, 1],
                y: [6, 0],
                duration: 380,
                delay: animeApi.stagger(55),
                ease: "outQuad"
            });
        } else {
            pitRect?.setAttribute("x", String(spec.bandX));
            pitRect?.setAttribute("width", String(spec.bandWidth));
            pitRect?.setAttribute("fill", spec.bandBg);
            pitLabel?.setAttribute("x", String(spec.labelX));
            cliffMarker?.setAttribute("cx", String(spec.cliffCx));
            cliffMarker?.setAttribute("cy", String(spec.cliffCy));
        }
    }

    buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
            selectCompound(btn.dataset.compound, true);
        });
    });

    // Expose initial draw trigger for when the section scrolls into view
    return () => selectCompound("soft", true);
}

/* --------------------------------------------------------------------------
   4. Skills Filter Matrix
   -------------------------------------------------------------------------- */
function setupSkillFilters() {
    const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
    const cards = Array.from(document.querySelectorAll(".skill-card[data-category]"));

    if (!filterBtns.length || !cards.length) return;

    filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filter = btn.dataset.filter;
            filterBtns.forEach((b) => b.classList.toggle("active", b === btn));

            const visibleCards = [];
            cards.forEach((card) => {
                const match = filter === "all" || card.dataset.category === filter;
                card.hidden = !match;
                if (match) visibleCards.push(card);
            });

            if (motionApi && visibleCards.length) {
                motionApi.animate(
                    visibleCards,
                    { opacity: [0, 1], y: [14, 0], scale: [0.97, 1] },
                    {
                        delay: motionApi.stagger(0.05),
                        type: "spring",
                        stiffness: 300,
                        damping: 25
                    }
                );
            }
        });
    });
}

/* --------------------------------------------------------------------------
   5. Contact Form Validation & Transmission Feedback
   -------------------------------------------------------------------------- */
function setupContactForm() {
    const form = document.getElementById("contactForm");
    const feedback = document.getElementById("formFeedback");
    if (!form || !feedback) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = form.name.value.trim();
        const email = form.email.value.trim();
        const phone = form.phone.value.trim();
        const topic = form.topic.value;
        const message = form.message.value.trim();

        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!name || !emailOk || !message) {
            showFeedback(
                "Please enter your name, a valid email address, and a message before transmitting.",
                false
            );
            return;
        }

        const formattedText = [
            `To: Kishan Kumar Singh`,
            `From: ${name} <${email}>`,
            phone ? `Phone: ${phone}` : null,
            `Topic: ${topic}`,
            `---`,
            message
        ]
            .filter(Boolean)
            .join("\n");

        showFeedback(
            `Message validated for <strong>${escapeHtml(name)}</strong> (${escapeHtml(topic)}). Because this portfolio is hosted statically, you can copy your formatted note below.`,
            true,
            formattedText
        );
        form.reset();
    });

    function showFeedback(htmlMessage, isSuccess, copyPayload = "") {
        feedback.hidden = false;
        feedback.className = `form-feedback ${isSuccess ? "is-success" : "is-error"}`;
        feedback.innerHTML = `<p style="margin:0;">${htmlMessage}</p>`;

        if (isSuccess && copyPayload) {
            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "copy-msg-btn";
            copyBtn.textContent = "Copy Formatted Message";
            copyBtn.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(copyPayload);
                    copyBtn.textContent = "Copied to Clipboard ✓";
                } catch {
                    copyBtn.textContent = "Clipboard Unavailable";
                }
            });
            feedback.appendChild(copyBtn);
        }

        if (motionApi) {
            motionApi.animate(
                feedback,
                { opacity: [0, 1], y: [10, 0] },
                { type: "spring", stiffness: 280, damping: 22 }
            );
        }
    }
}

function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[ch]));
}

/* --------------------------------------------------------------------------
   6. Motion.js & Anime.js Orchestration (Progressive Enhancement)
   -------------------------------------------------------------------------- */
async function initAnimationEngines(triggerInitialF1Draw) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
        document.querySelector(".skills-grid")?.classList.add("meters-visible");
        return;
    }

    try {
        const [motionMod, animeMod] = await Promise.all([
            import("https://cdn.jsdelivr.net/npm/motion@12/+esm"),
            import("https://cdn.jsdelivr.net/npm/animejs@4/+esm")
        ]);

        motionApi = motionMod;
        animeApi = animeMod;
        window.__animBooted = true;

        // Mark animation readiness only after both engines load cleanly
        document.documentElement.classList.add("anim-ready");

        runAnimeHeroSequence();
        runMotionScrollAndGestures();
        runSectionSpecificChoreography(triggerInitialF1Draw);
    } catch (err) {
        // Graceful degradation: all sections remain cleanly visible without anim-ready
        console.warn("Animation libraries loaded in fallback mode:", err);
        document.querySelector(".skills-grid")?.classList.add("meters-visible");
    }
}

function runAnimeHeroSequence() {
    const { createTimeline, animate, stagger, svg } = animeApi;

    const tl = createTimeline({
        defaults: { ease: "outExpo" }
    });

    tl.add(".hero-frame", {
        opacity: [0, 1],
        y: [20, 0],
        scale: [0.97, 1],
        duration: 580
    })
        .add(
            ".title-reveal",
            {
                opacity: [0, 1],
                y: ["105%", "0%"],
                duration: 640,
                delay: stagger(90)
            },
            80
        )
        .add(
            ".hero-anim-item",
            {
                opacity: [0, 1],
                y: [18, 0],
                duration: 520,
                delay: stagger(75)
            },
            180
        )
        .add(
            svg.createDrawable(".circuit-draw"),
            {
                draw: ["0 0", "0 1"],
                duration: 860,
                delay: stagger(90),
                ease: "inOutQuad"
            },
            200
        )
        .add(
            ".circuit-node",
            {
                scale: [0, 1.25, 1],
                opacity: [0, 1],
                duration: 380,
                delay: stagger(65)
            },
            680
        );

    // Subtle ambient pulse on circuit telemetry nodes
    animate(".circuit-node", {
        opacity: [1, 0.45, 1],
        duration: 2400,
        delay: stagger(320),
        loop: true,
        ease: "inOutSine"
    });
}

function runMotionScrollAndGestures() {
    const { animate, scroll, inView, hover, press } = motionApi;

    // 1. Top Scroll Progress Rail scrubbed 1:1 with page scroll
    scroll(animate(".scroll-progress", { scaleX: [0, 1] }, { ease: "linear" }));

    // 2. Subtle Scroll-Linked Depth Parallax on About Workspace Photo
    const aboutStage = document.querySelector('[data-parallax="about"] .stage-img');
    if (aboutStage) {
        scroll(
            animate(aboutStage, { y: [-12, 12] }, { ease: "linear" }),
            {
                target: aboutStage,
                offset: ["start end", "end start"]
            }
        );
    }

    // 3. Spring Reveals for Section Headers and Bento Cards (one-shot)
    document.querySelectorAll(".reveal-item").forEach((el) => {
        let revealed = false;
        inView(
            el,
            (target) => {
                if (revealed) return;
                revealed = true;
                animate(
                    target,
                    { opacity: [0, 1], y: [26, 0] },
                    { type: "spring", stiffness: 250, damping: 26 }
                );
            },
            { amount: 0.14 }
        );
    });

    // 4. Tactile Hover & Press Physics via Motion gestures
    hover(".magnetic-btn, .social-tile, .skill-card", (element) => {
        animate(
            element,
            { y: -3 },
            { type: "spring", stiffness: 380, damping: 24 }
        );
        return () => {
            animate(
                element,
                { y: 0 },
                { type: "spring", stiffness: 380, damping: 24 }
            );
        };
    });

    press(".magnetic-btn, .compound-btn, .filter-btn, .theme-toggle", (element) => {
        animate(element, { scale: 0.96 }, { duration: 0.12 });
        return () => {
            animate(
                element,
                { scale: 1 },
                { type: "spring", stiffness: 450, damping: 20 }
            );
        };
    });
}

function runSectionSpecificChoreography(triggerInitialF1Draw) {
    const { inView } = motionApi;
    const { animate, stagger, svg } = animeApi;

    // Draw F1 Tire Chart when Interests Lab enters viewport
    const labEl = document.querySelector(".telemetry-lab");
    if (labEl && triggerInitialF1Draw) {
        let labDrawn = false;
        inView(
            labEl,
            () => {
                if (labDrawn) return;
                labDrawn = true;
                triggerInitialF1Draw();
            },
            { amount: 0.25 }
        );
    }

    // Draw Education Spine SVG when Education Timeline enters viewport
    const timelineEl = document.querySelector(".timeline-shell");
    if (timelineEl) {
        let spineDrawn = false;
        inView(
            timelineEl,
            () => {
                if (spineDrawn) return;
                spineDrawn = true;
                animate(svg.createDrawable(".timeline-spine-draw"), {
                    draw: ["0 0", "0 1"],
                    duration: 1100,
                    ease: "outExpo"
                });
            },
            { amount: 0.2 }
        );
    }

    // Draw bespoke Skill SVG glyphs + fill skill meters when Skills Grid enters viewport
    const skillsGrid = document.querySelector(".skills-grid");
    if (skillsGrid) {
        let skillsDrawn = false;
        inView(
            skillsGrid,
            () => {
                if (skillsDrawn) return;
                skillsDrawn = true;
                skillsGrid.classList.add("meters-visible");
                animate(svg.createDrawable(".skill-draw"), {
                    draw: ["0 0", "0 1"],
                    duration: 560,
                    delay: stagger(18),
                    ease: "outQuad"
                });
            },
            { amount: 0.2 }
        );
    }

    // Re-draw a single skill SVG stroke cleanly on hover
    document.querySelectorAll(".skill-card").forEach((card) => {
        card.addEventListener("mouseenter", () => {
            const draws = card.querySelectorAll(".skill-draw");
            if (!draws.length) return;
            animate(svg.createDrawable(draws), {
                draw: ["0 0", "0 1"],
                duration: 620,
                delay: stagger(40),
                ease: "outQuad"
            });
        });
    });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    setupThemeToggle();
    setupNavigation();
    const triggerInitialF1Draw = setupF1TelemetryLab();
    setupSkillFilters();
    setupContactForm();
    initAnimationEngines(triggerInitialF1Draw);
});
