(function () {
    "use strict";

    const section = document.querySelector("#cosmetic-rituals.ritual-showcase");
    if (!section) return;

    const stage = section.querySelector(".ritual-stage");
    const backgrounds = Array.from(section.querySelectorAll(".ritual-background"));
    const stories = Array.from(section.querySelectorAll(".ritual-story"));
    const current = section.querySelector(".ritual-progress-current");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let activeIndex = -1;
    let frame = 0;

    function setActive(index) {
        if (index === activeIndex) return;
        activeIndex = index;

        backgrounds.forEach((background, itemIndex) => {
            background.classList.toggle("is-active", itemIndex === index);
        });

        stories.forEach((story, itemIndex) => {
            const isActive = itemIndex === index;
            story.classList.toggle("is-active", isActive);
            story.setAttribute("aria-hidden", String(!isActive));
            story.querySelectorAll("a, button").forEach((control) => {
                control.tabIndex = isActive ? 0 : -1;
            });
        });

        if (current) current.textContent = String(index + 1).padStart(2, "0");
    }

    function render(progress) {
        const index = Math.min(stories.length - 1, Math.floor(progress * stories.length));

        setActive(index);
        stage.style.setProperty("--ritual-progress", String(0.3333 + progress * 0.6667));
    }

    function update() {
        frame = 0;
        const rect = section.getBoundingClientRect();
        const headerHeight = Number.parseFloat(
            window.getComputedStyle(document.documentElement).getPropertyValue("--site-header-height")
        ) || 68;
        const distance = Math.max(section.offsetHeight - stage.offsetHeight, 1);
        const isFixed = rect.top <= headerHeight && rect.bottom >= window.innerHeight;
        const isPast = rect.bottom < window.innerHeight;

        section.classList.toggle("is-stage-fixed", isFixed);
        section.classList.toggle("is-stage-past", isPast);
        render(Math.min(1, Math.max(0, (headerHeight - rect.top) / distance)));
    }

    function requestUpdate() {
        if (frame) return;
        frame = window.requestAnimationFrame(update);
    }

    setActive(0);
    render(0);

    if (reducedMotion.matches) {
        section.classList.add("is-reduced-motion");
        return;
    }

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    window.addEventListener("orientationchange", requestUpdate, { passive: true });

    if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(requestUpdate);
        observer.observe(section);
    }
})();
