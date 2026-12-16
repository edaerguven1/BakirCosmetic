/**
 * Bakır Cosmetic - Homepage Hero Slider
 * Dynamic slides for Olaplex, Igora, and Blondme with smooth transitions, progress indicators, and auto-play.
 */
document.addEventListener('DOMContentLoaded', () => {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot');
    const prevBtn = document.querySelector('.hero-arrow.prev-slide');
    const nextBtn = document.querySelector('.hero-arrow.next-slide');

    if (slides.length === 0) return;

    let currentSlide = 0;
    let autoPlayInterval = null;
    const slideDuration = 6000; // 6 seconds per slide
    let isTransitioning = false;

    const mobileMedia = window.matchMedia('(max-width: 768px)');

    function ensureSlideBackground(slide, force = false) {
        const background = slide?.querySelector('.hero-slide-bg');
        if (!background) return;

        const source = mobileMedia.matches
            ? background.dataset.mobileBg
            : background.dataset.bg;

        if (!source || (!force && background.dataset.loadedSource === source)) return;

        background.style.backgroundImage = `url('${source}')`;
        background.dataset.loadedSource = source;
    }

    function showSlide(index) {
        const targetIndex = (index + slides.length) % slides.length;
        ensureSlideBackground(slides[targetIndex]);
        if (targetIndex === currentSlide && slides[currentSlide].classList.contains('active')) return;
        
        // Remove active from all
        slides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (dots[i]) {
                dots[i].classList.remove('active');
            }
        });

        currentSlide = targetIndex;

        // Activate current
        slides[currentSlide].classList.add('active');
        if (dots[currentSlide]) {
            dots[currentSlide].classList.add('active');
        }

        // Prepare the next visual after the active slide is visible, without
        // forcing every campaign image into the first page load.
        window.setTimeout(() => {
            ensureSlideBackground(slides[(currentSlide + 1) % slides.length]);
        }, slideDuration - 1400);
    }

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    function startAutoPlay() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (autoPlayInterval) clearInterval(autoPlayInterval);
        autoPlayInterval = setInterval(nextSlide, slideDuration);
    }

    function stopAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
    }

    // Event listeners for controls
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            startAutoPlay();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            startAutoPlay();
        });
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showSlide(index);
            startAutoPlay();
        });
    });

    // Native-feeling horizontal swipe without changing the desktop controls.
    const heroSliderContainer = document.querySelector('.hero-slider-container');
    let touchStartX = 0;
    let touchStartY = 0;

    heroSliderContainer?.addEventListener('touchstart', (event) => {
        const touch = event.changedTouches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        stopAutoPlay();
    }, { passive: true });

    heroSliderContainer?.addEventListener('touchend', (event) => {
        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - touchStartX;
        const deltaY = touch.clientY - touchStartY;

        if (mobileMedia.matches && Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX < 0) nextSlide();
            else prevSlide();
        }

        startAutoPlay();
    }, { passive: true });

    // Pause auto-play when user hovers over controls or dots
    if (heroSliderContainer) {
        const controls = heroSliderContainer.querySelectorAll('.hero-slider-arrows, .hero-slider-nav, .btn');
        controls.forEach(ctrl => {
            ctrl.addEventListener('mouseenter', stopAutoPlay);
            ctrl.addEventListener('mouseleave', startAutoPlay);
        });
    }

    // Initialize first slide and start auto-play
    ensureSlideBackground(slides[0]);
    window.setTimeout(() => ensureSlideBackground(slides[1]), slideDuration - 1400);
    showSlide(0);
    startAutoPlay();

    mobileMedia.addEventListener('change', () => {
        slides.forEach((slide) => {
            const background = slide.querySelector('.hero-slide-bg');
            if (!background) return;
            background.style.removeProperty('background-image');
            delete background.dataset.loadedSource;
        });
        ensureSlideBackground(slides[currentSlide], true);
        window.setTimeout(
            () => ensureSlideBackground(slides[(currentSlide + 1) % slides.length]),
            slideDuration - 1400
        );
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopAutoPlay();
        else startAutoPlay();
    });
});
