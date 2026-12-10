(function () {
    'use strict';

    const page = document.querySelector('.contact-page');
    if (!page) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    page.classList.add('contact-motion-ready');

    const revealNodes = [...document.querySelectorAll('[data-contact-reveal], [data-contact-image]')];
    const staggerGroups = [...document.querySelectorAll('[data-contact-stagger]')];

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealNodes.forEach((node) => node.classList.add('is-visible'));
        staggerGroups.forEach((group) => [...group.children].forEach((child) => child.classList.add('is-visible')));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -7%' });

        revealNodes.forEach((node) => revealObserver.observe(node));

        const staggerObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                [...entry.target.children].forEach((child, index) => {
                    child.style.transitionDelay = `${Math.min(index * 85, 340)}ms`;
                    child.classList.add('is-visible');
                });
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -5%' });

        staggerGroups.forEach((group) => staggerObserver.observe(group));
    }

    const mapShell = document.querySelector('.contact-map-shell');
    const mapButton = document.querySelector('[data-map-load]');
    const mapFrame = document.querySelector('[data-map-frame]');

    if (mapShell && mapButton && mapFrame) {
        mapButton.addEventListener('click', () => {
            if (mapFrame.src) return;
            const source = mapFrame.dataset.src;
            if (!source) return;

            mapButton.disabled = true;
            mapButton.textContent = 'Harita yükleniyor…';
            mapFrame.addEventListener('load', () => {
                mapShell.classList.add('is-loaded');
                mapFrame.tabIndex = 0;
            }, { once: true });
            mapFrame.src = source;
        });
    }
})();
