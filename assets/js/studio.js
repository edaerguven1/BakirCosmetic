(() => {
    'use strict';

    const body = document.body;
    if (!body.classList.contains('studio-page')) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    body.classList.add('js-studio-ready');

    const revealNodes = [...document.querySelectorAll('[data-studio-reveal]')];
    if ('IntersectionObserver' in window && !reducedMotion) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.14, rootMargin: '0px 0px -7% 0px' });
        revealNodes.forEach((node) => revealObserver.observe(node));
    } else {
        revealNodes.forEach((node) => node.classList.add('is-visible'));
    }

    const hero = document.querySelector('.studio-hero');
    const heroFrames = [...document.querySelectorAll('.studio-hero-frame')];
    let heroIndex = 0;
    let heroTimer = null;

    const showHeroFrame = (index) => {
        heroIndex = (index + heroFrames.length) % heroFrames.length;
        heroFrames.forEach((frame, frameIndex) => frame.classList.toggle('is-active', frameIndex === heroIndex));
    };

    const startHero = () => {
        if (reducedMotion || heroFrames.length < 2 || heroTimer) return;
        heroTimer = window.setInterval(() => showHeroFrame(heroIndex + 1), 5600);
    };
    const stopHero = () => {
        if (!heroTimer) return;
        window.clearInterval(heroTimer);
        heroTimer = null;
    };
    startHero();
    document.addEventListener('visibilitychange', () => document.hidden ? stopHero() : startHero());

    if (hero && !reducedMotion) {
        let scrollTicking = false;
        const updateHeroParallax = () => {
            const shift = Math.min(window.scrollY * (window.innerWidth < 769 ? 0.035 : 0.065), 90);
            hero.style.setProperty('--hero-shift', `${shift}px`);
            scrollTicking = false;
        };
        window.addEventListener('scroll', () => {
            if (scrollTicking) return;
            scrollTicking = true;
            window.requestAnimationFrame(updateHeroParallax);
        }, { passive: true });
    }

    const projectStage = document.querySelector('.studio-project-stage');
    const projectSlides = [...document.querySelectorAll('.studio-project-slide')];
    const projectPrev = document.querySelector('.studio-project-prev');
    const projectNext = document.querySelector('.studio-project-next');
    const projectTitle = document.getElementById('project-title');
    const projectType = document.getElementById('project-type');
    const projectCounter = document.getElementById('project-counter');
    let projectIndex = 0;

    const padNumber = (number) => String(number).padStart(2, '0');
    const showProject = (index) => {
        if (!projectSlides.length) return;
        projectIndex = (index + projectSlides.length) % projectSlides.length;
        projectSlides.forEach((slide, slideIndex) => {
            const active = slideIndex === projectIndex;
            slide.classList.toggle('is-active', active);
            slide.setAttribute('aria-hidden', String(!active));
        });
        const activeSlide = projectSlides[projectIndex];
        if (projectTitle) projectTitle.textContent = activeSlide.dataset.projectTitle || '';
        if (projectType) projectType.textContent = activeSlide.dataset.projectType || '';
        if (projectCounter) projectCounter.textContent = `${padNumber(projectIndex + 1)} / ${padNumber(projectSlides.length)}`;
    };

    projectPrev?.addEventListener('click', () => showProject(projectIndex - 1));
    projectNext?.addEventListener('click', () => showProject(projectIndex + 1));
    projectStage?.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); showProject(projectIndex - 1); }
        if (event.key === 'ArrowRight') { event.preventDefault(); showProject(projectIndex + 1); }
    });

    let stageTouchX = 0;
    projectStage?.addEventListener('touchstart', (event) => { stageTouchX = event.changedTouches[0].clientX; }, { passive: true });
    projectStage?.addEventListener('touchend', (event) => {
        const distance = event.changedTouches[0].clientX - stageTouchX;
        if (Math.abs(distance) < 45) return;
        showProject(projectIndex + (distance < 0 ? 1 : -1));
    }, { passive: true });
    showProject(0);

    const journeySteps = [...document.querySelectorAll('.studio-journey-step')];
    const journeyImages = [...document.querySelectorAll('.studio-journey-visual > img')];
    const journeyVisual = document.querySelector('.studio-journey-visual');
    const showJourneyStep = (index) => {
        journeySteps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex === index));
        journeyImages.forEach((image, imageIndex) => image.classList.toggle('is-active', imageIndex === index));
        journeyVisual?.style.setProperty('--journey-progress', `${((index + 1) / Math.max(1, journeySteps.length)) * 100}%`);
    };
    journeySteps.forEach((step, index) => {
        step.addEventListener('focus', () => showJourneyStep(index));
        step.addEventListener('mouseenter', () => showJourneyStep(index));
    });
    if ('IntersectionObserver' in window && journeySteps.length) {
        const journeyObserver = new IntersectionObserver((entries) => {
            const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (visible) showJourneyStep(Number(visible.target.dataset.step));
        }, { threshold: [0.35, 0.55, 0.75], rootMargin: '-18% 0px -35% 0px' });
        journeySteps.forEach((step) => journeyObserver.observe(step));
    }
    showJourneyStep(0);

    const gallery = document.getElementById('studio-gallery');
    const galleryImage = document.getElementById('studio-gallery-image');
    const galleryCounter = document.getElementById('studio-gallery-counter');
    const galleryOpen = document.querySelector('.studio-project-expand');
    const galleryClose = document.querySelector('.studio-gallery-close');
    const galleryScrim = document.querySelector('.studio-gallery-scrim');
    const galleryPrev = document.querySelector('.studio-gallery-prev');
    const galleryNext = document.querySelector('.studio-gallery-next');
    let galleryIndex = 0;
    let galleryReturnFocus = null;

    const updateGallery = (index) => {
        galleryIndex = (index + projectSlides.length) % projectSlides.length;
        const sourceImage = projectSlides[galleryIndex]?.querySelector('img');
        if (!sourceImage || !galleryImage) return;
        galleryImage.src = sourceImage.currentSrc || sourceImage.src;
        galleryImage.alt = sourceImage.alt;
        if (galleryCounter) galleryCounter.textContent = `${padNumber(galleryIndex + 1)} / ${padNumber(projectSlides.length)}`;
    };
    const closeGallery = () => {
        if (!gallery || gallery.hidden) return;
        gallery.hidden = true;
        body.classList.remove('studio-gallery-open');
        galleryReturnFocus?.focus();
    };
    const openGallery = () => {
        if (!gallery || !projectSlides.length) return;
        galleryReturnFocus = document.activeElement;
        updateGallery(projectIndex);
        gallery.hidden = false;
        body.classList.add('studio-gallery-open');
        galleryClose?.focus();
    };

    galleryOpen?.addEventListener('click', openGallery);
    galleryClose?.addEventListener('click', closeGallery);
    galleryScrim?.addEventListener('click', closeGallery);
    galleryPrev?.addEventListener('click', () => updateGallery(galleryIndex - 1));
    galleryNext?.addEventListener('click', () => updateGallery(galleryIndex + 1));
    document.addEventListener('keydown', (event) => {
        if (!gallery || gallery.hidden) return;
        if (event.key === 'Escape') closeGallery();
        if (event.key === 'ArrowLeft') updateGallery(galleryIndex - 1);
        if (event.key === 'ArrowRight') updateGallery(galleryIndex + 1);
        if (event.key === 'Tab') {
            const focusable = [...gallery.querySelectorAll('button:not([disabled])')];
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    });

    let galleryTouchX = 0;
    gallery?.addEventListener('touchstart', (event) => { galleryTouchX = event.changedTouches[0].clientX; }, { passive: true });
    gallery?.addEventListener('touchend', (event) => {
        const distance = event.changedTouches[0].clientX - galleryTouchX;
        if (Math.abs(distance) < 45) return;
        updateGallery(galleryIndex + (distance < 0 ? 1 : -1));
    }, { passive: true });
})();
