/**
 * Bakır Cosmetic — responsive Studio project gallery.
 * Desktop keeps the animated corridor; phones use a swipeable coverflow.
 * Crossing 768px rebuilds the gallery in place without a page reload.
 */
(function () {
    'use strict';

    const rails = document.getElementById('imageStreamRails');
    if (!rails) return;

    const section = rails.closest('.image-stream-section');
    const scene = rails.parentElement;
    const mobileMedia = window.matchMedia('(max-width: 768px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const images = [
        'assets/images/salon1.webp',
        'assets/images/salon2.webp',
        'assets/images/salon3.jpg',
        'assets/images/salon4.webp',
        'assets/images/studio-projects/studio-project-05.jpg?v=2',
        'assets/images/studio-projects/studio-project-06.jpg',
        'assets/images/studio-projects/studio-project-07.jpg',
        'assets/images/studio-projects/studio-project-08.jpg',
        'assets/images/studio-projects/studio-project-09.jpg',
        'assets/images/studio-projects/studio-project-10.jpg',
        'assets/images/studio-projects/studio-project-11.jpg'
    ];
    const projectNames = [
        'Modern salon iç mekân projesi',
        'Premium kuaför salonu tasarımı',
        'Aydınlık salon mimarisi',
        'Çağdaş güzellik stüdyosu',
        'Kristal avizeli aydınlık güzellik salonu',
        'Beton dokulu modern kuaför salonu',
        'Ahşap detaylı sıcak erkek bakım salonu',
        'Tuğla duvarlı endüstriyel berber salonu',
        'Yeşil koltuklu premium güzellik salonu',
        'Gün ışığı alan ferah kuaför salonu',
        'Doğal taş ve nötr tonlarda lüks bakım salonu'
    ];
    const path = {
        perspective: 30,
        cardWidth: 18,
        cardHeight: 25,
        cardRadius: 0.4,
        birthHeight: 2.6,
        exitHeight: 46,
        railBirth: -11,
        railExit: 44,
        fan: 3.3,
        turnBirth: 6,
        turnExit: 28,
        stops: 24
    };

    let cleanupMode = function () {};
    let rebuildFrame = 0;

    function resetGallery() {
        cleanupMode();
        cleanupMode = function () {};
        rails.replaceChildren();
        rails.className = 'image-stream-rails';
        rails.removeAttribute('style');
        section.classList.remove('is-mobile-coverflow');
        scene.style.removeProperty('perspective');
        scene.style.removeProperty('perspective-origin');
        section.querySelectorAll('style[data-image-stream-keyframes]').forEach((style) => style.remove());
    }

    function createImage(imageIndex, alt, eager) {
        const image = document.createElement('img');
        image.src = images[imageIndex];
        image.alt = alt;
        image.loading = eager ? 'eager' : 'lazy';
        image.decoding = 'async';
        image.draggable = false;
        return image;
    }

    function buildMobileCoverflow() {
        section.classList.add('is-mobile-coverflow');
        rails.classList.add('mobile-coverflow-track');

        const mobileItems = [images.length - 1, ...images.map((_, index) => index), 0];
        const fragment = document.createDocumentFragment();

        mobileItems.forEach((imageIndex, position) => {
            const card = document.createElement('figure');
            const isClone = position === 0 || position === mobileItems.length - 1;
            card.className = 'image-stream-card image-stream-coverflow-card';
            card.dataset.projectIndex = String(imageIndex);
            if (isClone) card.dataset.clone = 'true';
            card.appendChild(createImage(imageIndex, isClone ? '' : projectNames[imageIndex], position <= 2));
            fragment.appendChild(card);
        });

        rails.appendChild(fragment);
        const cards = Array.from(rails.querySelectorAll('.image-stream-coverflow-card'));
        let animationFrame = 0;
        let settleTimer = 0;

        function centeredScrollLeft(card) {
            return card.offsetLeft - (rails.clientWidth - card.clientWidth) / 2;
        }

        function updateCoverflow() {
            animationFrame = 0;
            const trackCenter = rails.scrollLeft + rails.clientWidth / 2;
            let nearest = cards[1];
            let nearestDistance = Infinity;

            cards.forEach((card) => {
                const cardCenter = card.offsetLeft + card.clientWidth / 2;
                const distance = (cardCenter - trackCenter) / card.clientWidth;
                const absolute = Math.min(Math.abs(distance), 1.5);

                if (Math.abs(cardCenter - trackCenter) < nearestDistance) {
                    nearestDistance = Math.abs(cardCenter - trackCenter);
                    nearest = card;
                }

                card.style.transform = reducedMotion.matches
                    ? 'none'
                    : `perspective(900px) rotateY(${distance * -9}deg) translateZ(${-absolute * 18}px) scale(${1 - absolute * 0.045})`;
                card.style.opacity = String(1 - absolute * 0.28);
                card.style.zIndex = String(10 - Math.round(absolute * 4));
            });

            cards.forEach((card) => card.classList.toggle('is-active', card === nearest));
        }

        function queueUpdate() {
            if (!animationFrame) animationFrame = window.requestAnimationFrame(updateCoverflow);
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(() => {
                const active = rails.querySelector('.is-active');
                if (active === cards[0]) {
                    rails.scrollTo({ left: centeredScrollLeft(cards[cards.length - 2]), behavior: 'auto' });
                } else if (active === cards[cards.length - 1]) {
                    rails.scrollTo({ left: centeredScrollLeft(cards[1]), behavior: 'auto' });
                }
                updateCoverflow();
            }, 150);
        }

        rails.addEventListener('scroll', queueUpdate, { passive: true });
        window.addEventListener('resize', queueUpdate, { passive: true });
        reducedMotion.addEventListener('change', queueUpdate);

        window.requestAnimationFrame(() => {
            rails.scrollLeft = centeredScrollLeft(cards[1]);
            updateCoverflow();
        });

        return function cleanupMobile() {
            window.cancelAnimationFrame(animationFrame);
            window.clearTimeout(settleTimer);
            rails.removeEventListener('scroll', queueUpdate);
            window.removeEventListener('resize', queueUpdate);
            reducedMotion.removeEventListener('change', queueUpdate);
        };
    }

    function buildKeyframes(direction, name) {
        const steps = [];
        for (let step = 0; step <= path.stops; step += 1) {
            const progress = step / path.stops;
            const scale = (path.birthHeight / path.cardHeight)
                * Math.pow(path.exitHeight / path.birthHeight, progress);
            const z = path.perspective * (1 - 1 / scale);
            const rail = path.railExit
                - (path.railExit - path.railBirth) * Math.pow(1 - progress, path.fan);
            const turn = path.turnBirth + (path.turnExit - path.turnBirth) * progress;
            steps.push(
                `${(progress * 100).toFixed(2)}%{transform:translate3d(${(direction * rail).toFixed(2)}cqw,0,${z.toFixed(2)}cqw) rotateY(${(-direction * turn).toFixed(2)}deg)}`
            );
        }
        return `@keyframes ${name}{${steps.join('')}}`;
    }

    function buildDesktopCorridor() {
        const cardsPerRail = images.length;
        const speed = 18;
        const axis = 55;
        const instance = Math.random().toString(36).slice(2, 9);
        const animations = [
            { direction: 1, name: `image-stream-right-${instance}` },
            { direction: -1, name: `image-stream-left-${instance}` }
        ];
        const animationStyle = document.createElement('style');
        animationStyle.dataset.imageStreamKeyframes = 'true';
        animationStyle.textContent = animations
            .map((animation) => buildKeyframes(animation.direction, animation.name))
            .join('');
        section.appendChild(animationStyle);

        const fragment = document.createDocumentFragment();
        animations.forEach((animation) => {
            for (let index = 0; index < cardsPerRail; index += 1) {
                const card = document.createElement('div');
                card.className = 'image-stream-card';
                card.style.cssText = [
                    `width:${path.cardWidth}cqw`,
                    `height:${path.cardHeight}cqw`,
                    `margin-left:${-path.cardWidth / 2}cqw`,
                    `margin-top:${-path.cardHeight / 2}cqw`,
                    `border-radius:${path.cardRadius}cqw`,
                    `animation:${animation.name} ${speed}s linear infinite`,
                    `animation-delay:${-(index * speed) / cardsPerRail}s`
                ].join(';');
                card.appendChild(createImage(index % images.length, '', false));
                fragment.appendChild(card);
            }
        });

        rails.style.transformStyle = 'preserve-3d';
        scene.style.perspective = `${path.perspective}cqw`;
        scene.style.perspectiveOrigin = `50% ${axis}%`;
        rails.appendChild(fragment);

        return function cleanupDesktop() {
            animationStyle.remove();
        };
    }

    function rebuildGallery() {
        window.cancelAnimationFrame(rebuildFrame);
        rebuildFrame = window.requestAnimationFrame(() => {
            resetGallery();
            cleanupMode = mobileMedia.matches ? buildMobileCoverflow() : buildDesktopCorridor();
        });
    }

    let galleryReady = false;

    function activateGallery() {
        if (galleryReady) return;
        galleryReady = true;
        rebuildGallery();
    }

    mobileMedia.addEventListener('change', () => {
        if (galleryReady) rebuildGallery();
    });

    if ('IntersectionObserver' in window) {
        const galleryObserver = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            galleryObserver.disconnect();
            activateGallery();
        }, { rootMargin: '500px 0px' });
        galleryObserver.observe(section);
    } else {
        activateGallery();
    }
}());
