(function () {
    'use strict';

    const section = document.querySelector('.brand-manifesto');
    if (!section) return;

    const words = Array.from(section.querySelectorAll('.manifesto-word'));
    const description = section.querySelector('.manifesto-description');
    const values = Array.from(section.querySelectorAll('.manifesto-values li'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (reducedMotion.matches || !window.gsap || !window.ScrollTrigger) {
        section.classList.add('is-manifesto-visible');
        return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    gsap.set(words, { opacity: 0.14, y: '0.18em' });
    gsap.set([description, ...values], { opacity: 0, y: 22 });

    const timeline = gsap.timeline({
        scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            end: 'bottom 48%',
            scrub: 0.45,
            invalidateOnRefresh: true
        }
    });

    timeline
        .to(words, {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.13,
            ease: 'none'
        })
        .to(description, { opacity: 1, y: 0, duration: 0.32, ease: 'none' }, '-=0.18')
        .to(values, { opacity: 1, y: 0, duration: 0.34, stagger: 0.1, ease: 'none' }, '-=0.1');
}());
