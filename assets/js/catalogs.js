(function () {
    'use strict';

    const CATALOGS = [
        {
            id: 'general',
            slug: 'genel-urun-katalogu',
            title: 'Genel Ürün Kataloğu',
            brand: 'Al-Dimed',
            category: 'Profesyonel Cihazlar',
            year: null,
            pdf: 'assets/catalogs/final katalog v2_compressed.pdf',
            cover: 'assets/catalogs/covers/bakir-genel-2025.jpg',
            coverWidth: 1200,
            coverHeight: 1697,
            size: '6.2 MB',
            pages: 32,
            featured: true
        },
        {
            id: 'morfose',
            slug: 'morfose-urun-katalogu',
            title: 'Morfose Ürün Kataloğu',
            brand: 'Morfose',
            category: 'Saç Bakımı',
            year: null,
            pdf: 'assets/catalogs/Morfose_Catalog.pdf',
            cover: 'assets/catalogs/covers/morfose.jpg',
            coverWidth: 1200,
            coverHeight: 1200,
            size: '24.3 MB',
            pages: 143,
            featured: true
        },
        {
            id: 'gold-blocker',
            slug: 'gold-blocker-urun-katalogu',
            title: 'Gold Blocker Ürün Kataloğu',
            brand: 'Gold Blocker',
            category: 'Cilt Bakımı',
            year: null,
            pdf: 'assets/catalogs/goldblocker.pdf',
            cover: 'assets/catalogs/covers/gold-blocker.jpg',
            coverWidth: 1200,
            coverHeight: 1697,
            size: '37.1 MB',
            pages: 25,
            featured: true
        },
        {
            id: 'igora',
            slug: 'igora-royal-katalogu',
            title: 'Igora Royal Kataloğu',
            brand: 'Schwarzkopf Professional',
            category: 'Saç Renklendirme',
            year: null,
            pdf: 'assets/catalogs/igoraKatalog.pdf',
            cover: 'assets/catalogs/covers/igora.jpg',
            coverWidth: 1200,
            coverHeight: 319,
            size: '3.3 MB',
            pages: 2,
            featured: false
        }
    ];

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
    const grid = $('#catalog-grid');
    const emptyState = $('#catalog-empty');
    const discovery = $('#catalog-discovery');
    const search = $('#catalog-search');
    const filterList = $('#catalog-filters');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileQuery = window.matchMedia('(max-width: 768px)');
    let activeCategory = 'Tümü';

    if (!grid) return;

    const escapeHtml = (value = '') => String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    function publicationTemplate(catalog, index) {
        const landscape = catalog.coverWidth / catalog.coverHeight > 1.35;
        const year = catalog.year ? `<span>${escapeHtml(catalog.year)}</span>` : '';
        return `
            <article class="catalog-publication${landscape ? ' is-landscape' : ''}" data-catalog-id="${escapeHtml(catalog.id)}">
                <button class="publication-cover-button" type="button" data-open-catalog="${escapeHtml(catalog.id)}" aria-label="${escapeHtml(catalog.title)} kataloğunu incele">
                    <span class="publication-cover" style="aspect-ratio:${catalog.coverWidth}/${catalog.coverHeight}">
                        <img src="${escapeHtml(catalog.cover)}" alt="${escapeHtml(catalog.title)} orijinal PDF kapağı" width="${catalog.coverWidth}" height="${catalog.coverHeight}" ${index < 3 ? 'loading="eager"' : 'loading="lazy"'} decoding="async">
                        <span class="publication-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
                    </span>
                </button>
                <div class="publication-copy">
                    <span class="publication-brand">${escapeHtml(catalog.brand)}</span>
                    <h3>${escapeHtml(catalog.title)}</h3>
                    <p class="publication-meta">${year}<span>${escapeHtml(catalog.size)}</span><span>${catalog.pages} sayfa</span></p>
                    <div class="publication-actions">
                        <button type="button" data-open-catalog="${escapeHtml(catalog.id)}">Kataloğu incele ↗</button>
                        <a href="${escapeHtml(catalog.pdf)}" download>PDF indir ↓</a>
                    </div>
                </div>
            </article>`;
    }

    function visibleCatalogs() {
        const term = (search?.value || '').trim().toLocaleLowerCase('tr-TR');
        return CATALOGS.filter((catalog) => {
            const inCategory = activeCategory === 'Tümü' || catalog.category === activeCategory;
            const haystack = `${catalog.title} ${catalog.brand} ${catalog.category}`.toLocaleLowerCase('tr-TR');
            return inCategory && (!term || haystack.includes(term));
        });
    }

    let publicationObserver = null;

    function renderArchive() {
        const items = visibleCatalogs();
        grid.innerHTML = items.map((catalog) => publicationTemplate(catalog, CATALOGS.indexOf(catalog))).join('');
        emptyState.hidden = items.length !== 0;
        publicationObserver?.disconnect();
        const publications = $$('.catalog-publication', grid);
        if (reducedMotion || !('IntersectionObserver' in window)) {
            publications.forEach((item) => item.classList.add('is-visible'));
            return;
        }
        publicationObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.08, rootMargin: '0px 0px 80px' });
        publications.forEach((item, index) => {
            item.style.transitionDelay = `${Math.min(index * 90, 270)}ms`;
            publicationObserver.observe(item);
        });
    }

    function setupDiscovery() {
        const categories = [...new Set(CATALOGS.map((catalog) => catalog.category))];
        if (CATALOGS.length < 6) {
            discovery.hidden = true;
            return;
        }
        discovery.hidden = false;
        filterList.innerHTML = ['Tümü', ...categories].map((category) =>
            `<button type="button" data-category="${escapeHtml(category)}" class="${category === 'Tümü' ? 'is-active' : ''}">${escapeHtml(category)}</button>`
        ).join('');
        search.addEventListener('input', renderArchive);
        filterList.addEventListener('click', (event) => {
            const button = event.target.closest('button[data-category]');
            if (!button) return;
            activeCategory = button.dataset.category;
            $$('button', filterList).forEach((item) => item.classList.toggle('is-active', item === button));
            renderArchive();
        });
    }

    setupDiscovery();
    renderArchive();

    /* Reader state */
    const reader = $('#catalog-reader');
    const panel = $('.reader-panel', reader);
    const viewport = $('#reader-viewport');
    const spread = $('#reader-spread');
    const leftFigure = $('#reader-left-page');
    const rightFigure = $('#reader-right-page');
    const leftCanvas = $('#reader-canvas-left');
    const rightCanvas = $('#reader-canvas-right');
    const leftNumber = $('#reader-left-number');
    const rightNumber = $('#reader-right-number');
    const loading = $('#reader-loading');
    const errorBox = $('#reader-error');
    const readerTitle = $('#reader-title');
    const readerBrand = $('#reader-brand');
    const downloadLink = $('#reader-download');
    const fallbackLink = $('#reader-fallback');
    const pageInput = $('#reader-page-input');
    const pageTotal = $('#reader-page-total');
    const prevButton = $('#reader-prev');
    const nextButton = $('#reader-next');
    const prevEdge = $('#reader-prev-edge');
    const nextEdge = $('#reader-next-edge');
    const zoomOut = $('#reader-zoom-out');
    const zoomIn = $('#reader-zoom-in');
    const zoomReset = $('#reader-zoom-reset');
    const zoomValue = $('#reader-zoom-value');
    const fullscreenButton = $('#reader-fullscreen');
    const thumbsToggle = $('#reader-thumbs-toggle');
    const thumbnails = $('#reader-thumbnails');

    const state = {
        catalog: null,
        pdf: null,
        loadingTask: null,
        renderTasks: [],
        page: 1,
        zoom: 1,
        open: false,
        lastFocus: null,
        savedScroll: 0,
        pushedHistory: false,
        thumbObserver: null,
        renderToken: 0,
        touchStart: null,
        pinchStart: null,
        pinchZoom: 1,
        mobileMode: null
    };

    if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdfjs/pdf.worker.min.js?v=3.11.174';
    }

    function isMobileReader() {
        return mobileQuery.matches;
    }

    function catalogById(id) {
        return CATALOGS.find((catalog) => catalog.id === id);
    }

    function cancelRenderTasks() {
        state.renderTasks.forEach((task) => {
            try { task.cancel(); } catch (_) { /* already complete */ }
        });
        state.renderTasks = [];
    }

    function clearCanvas(canvas) {
        const context = canvas.getContext('2d');
        context.clearRect(0, 0, canvas.width, canvas.height);
        canvas.width = 1;
        canvas.height = 1;
        canvas.style.width = '1px';
        canvas.style.height = '1px';
    }

    async function renderPdfPage(pageNumber, canvas, figure, caption, token) {
        if (!pageNumber || pageNumber > state.pdf.numPages) {
            figure.hidden = true;
            clearCanvas(canvas);
            caption.textContent = '';
            return;
        }
        figure.hidden = false;
        const page = await state.pdf.getPage(pageNumber);
        if (token !== state.renderToken) return;
        const base = page.getViewport({ scale: 1 });
        const workspaceWidth = Math.max(viewport.clientWidth, 320);
        const workspaceHeight = Math.max(viewport.clientHeight, 320);
        const maxWidth = isMobileReader() ? workspaceWidth - 84 : (workspaceWidth - 240) / 2;
        const maxHeight = workspaceHeight - (isMobileReader() ? 34 : 70);
        const fitScale = Math.min(maxWidth / base.width, maxHeight / base.height);
        const cssScale = Math.max(.1, fitScale * state.zoom);
        const pixelRatio = Math.min(window.devicePixelRatio || 1, state.zoom > 1.5 ? 1.5 : 2);
        const renderViewport = page.getViewport({ scale: cssScale * pixelRatio });
        const cssWidth = Math.floor(base.width * cssScale);
        const cssHeight = Math.floor(base.height * cssScale);
        canvas.width = Math.max(1, Math.floor(renderViewport.width));
        canvas.height = Math.max(1, Math.floor(renderViewport.height));
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;
        const task = page.render({ canvasContext: canvas.getContext('2d', { alpha: false }), viewport: renderViewport });
        state.renderTasks.push(task);
        try {
            await task.promise;
            caption.textContent = String(pageNumber).padStart(2, '0');
        } catch (error) {
            if (error?.name !== 'RenderingCancelledException') throw error;
        }
    }

    function spreadPages() {
        if (isMobileReader() || state.page === 1) return [null, state.page];
        const left = state.page % 2 === 0 ? state.page : state.page - 1;
        return [left, left + 1 <= state.pdf.numPages ? left + 1 : null];
    }

    async function renderCurrent(direction = '') {
        if (!state.pdf) return;
        cancelRenderTasks();
        const token = ++state.renderToken;
        const [leftPage, rightPage] = spreadPages();
        spread.classList.toggle('is-cover', !isMobileReader() && state.page === 1);
        spread.classList.toggle('is-single', isMobileReader());
        spread.classList.remove('is-turning-next', 'is-turning-prev');
        if (direction && !reducedMotion) {
            void spread.offsetWidth;
            spread.classList.add(direction === 'next' ? 'is-turning-next' : 'is-turning-prev');
        }
        try {
            await Promise.all([
                renderPdfPage(leftPage, leftCanvas, leftFigure, leftNumber, token),
                renderPdfPage(rightPage, rightCanvas, rightFigure, rightNumber, token)
            ]);
            if (token !== state.renderToken) return;
            loading.hidden = true;
            errorBox.hidden = true;
            pageInput.value = state.page;
            pageInput.max = state.pdf.numPages;
            pageTotal.textContent = state.pdf.numPages;
            zoomValue.textContent = `${Math.round(state.zoom * 100)}%`;
            prevButton.disabled = state.page <= 1;
            prevEdge.disabled = state.page <= 1;
            nextButton.disabled = state.page >= state.pdf.numPages;
            nextEdge.disabled = state.page >= state.pdf.numPages;
            updateActiveThumbnail();
            localStorage.setItem(`catalog-page:${state.catalog.id}`, String(state.page));
        } catch (error) {
            if (error?.name === 'RenderingCancelledException') return;
            showReaderError(error);
        }
    }

    function nextPage() {
        if (!state.pdf || state.page >= state.pdf.numPages) return;
        state.page = isMobileReader() || state.page === 1 ? state.page + 1 : Math.min(state.pdf.numPages, state.page + 2);
        renderCurrent('next');
    }

    function previousPage() {
        if (!state.pdf || state.page <= 1) return;
        state.page = isMobileReader() || state.page <= 2 ? state.page - 1 : Math.max(1, state.page - 2);
        renderCurrent('prev');
    }

    function goToPage(pageNumber) {
        if (!state.pdf) return;
        const target = Math.max(1, Math.min(state.pdf.numPages, Number(pageNumber) || 1));
        const direction = target >= state.page ? 'next' : 'prev';
        state.page = target;
        renderCurrent(direction);
    }

    function showReaderError(error) {
        console.error('Katalog okuyucu hatası:', error);
        loading.hidden = true;
        errorBox.hidden = false;
    }

    function buildThumbnails() {
        state.thumbObserver?.disconnect();
        thumbnails.innerHTML = '';
        if (!state.pdf) return;
        const fragment = document.createDocumentFragment();
        for (let page = 1; page <= state.pdf.numPages; page += 1) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'reader-thumb';
            button.dataset.page = String(page);
            button.setAttribute('aria-label', `${page}. sayfaya git`);
            button.innerHTML = `<canvas width="72" height="96" aria-hidden="true"></canvas><span>${String(page).padStart(2, '0')}</span>`;
            fragment.appendChild(button);
        }
        thumbnails.appendChild(fragment);
        if (!('IntersectionObserver' in window)) return;
        state.thumbObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                renderThumbnail(entry.target).finally(() => observer.unobserve(entry.target));
            });
        }, { root: thumbnails, rootMargin: '120px' });
        $$('.reader-thumb', thumbnails).forEach((button) => state.thumbObserver.observe(button));
    }

    async function renderThumbnail(button) {
        if (!state.pdf || button.dataset.rendered) return;
        button.dataset.rendered = 'true';
        const page = await state.pdf.getPage(Number(button.dataset.page));
        const base = page.getViewport({ scale: 1 });
        const scale = Math.min(78 / base.width, 104 / base.height);
        const thumbViewport = page.getViewport({ scale });
        const canvas = $('canvas', button);
        canvas.width = Math.max(1, Math.floor(thumbViewport.width));
        canvas.height = Math.max(1, Math.floor(thumbViewport.height));
        await page.render({ canvasContext: canvas.getContext('2d', { alpha: false }), viewport: thumbViewport }).promise;
    }

    function updateActiveThumbnail() {
        const active = $$('.reader-thumb', thumbnails);
        active.forEach((button) => button.classList.toggle('is-active', Number(button.dataset.page) === state.page));
        if (thumbnails.classList.contains('is-open')) {
            $(`.reader-thumb[data-page="${state.page}"]`, thumbnails)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
        }
    }

    async function openReader(catalog, trigger) {
        if (!catalog || !window.pdfjsLib) {
            window.open(catalog?.pdf || '#', '_blank', 'noopener');
            return;
        }
        if (state.open) cleanupReader();
        state.catalog = catalog;
        state.open = true;
        state.lastFocus = trigger || document.activeElement;
        state.savedScroll = window.scrollY;
        state.mobileMode = isMobileReader();
        state.zoom = state.mobileMode ? 1.5 : 1.12;
        state.page = Math.max(1, Math.min(catalog.pages, Number(localStorage.getItem(`catalog-page:${catalog.id}`)) || 1));
        readerTitle.textContent = catalog.title;
        readerBrand.textContent = catalog.brand.toLocaleUpperCase('tr-TR');
        downloadLink.href = catalog.pdf;
        downloadLink.download = '';
        fallbackLink.href = catalog.pdf;
        pageTotal.textContent = catalog.pages;
        loading.hidden = false;
        errorBox.hidden = true;
        reader.hidden = false;
        document.body.classList.add('catalog-reader-open');
        document.querySelector('.floating-contact')?.setAttribute('aria-hidden', 'true');
        panel.focus({ preventScroll: true });
        if (!history.state?.catalogReader) {
            history.pushState({ catalogReader: true, id: catalog.id }, '', `${location.pathname}${location.search}#catalog=${catalog.slug}`);
            state.pushedHistory = true;
        }
        try {
            state.loadingTask = window.pdfjsLib.getDocument({
                url: encodeURI(catalog.pdf),
                disableRange: false,
                disableStream: false,
                disableAutoFetch: true,
                // PDF.js 3.x enables dynamic font evaluation by default. Keeping it
                // disabled closes CVE-2024-4367 without changing catalogue rendering.
                isEvalSupported: false,
                // Defence in depth for current/future PDF.js builds: catalogues never
                // need embedded PDF JavaScript to run in the site's origin.
                enableScripting: false
            });
            state.pdf = await state.loadingTask.promise;
            catalog.pages = state.pdf.numPages;
            buildThumbnails();
            await renderCurrent();
        } catch (error) {
            showReaderError(error);
        }
    }

    function requestCloseReader() {
        if (state.pushedHistory && history.state?.catalogReader) {
            history.back();
        } else {
            cleanupReader();
        }
    }

    function cleanupReader() {
        if (!state.open) return;
        cancelRenderTasks();
        state.loadingTask?.destroy?.();
        state.pdf?.destroy?.();
        state.thumbObserver?.disconnect();
        state.loadingTask = null;
        state.pdf = null;
        state.open = false;
        state.pushedHistory = false;
        state.renderToken += 1;
        thumbnails.innerHTML = '';
        thumbnails.classList.remove('is-open');
        thumbnails.setAttribute('aria-hidden', 'true');
        thumbsToggle.setAttribute('aria-expanded', 'false');
        reader.hidden = true;
        document.body.classList.remove('catalog-reader-open');
        const floating = document.querySelector('.floating-contact');
        if (floating) floating.removeAttribute('aria-hidden');
        window.scrollTo({ top: state.savedScroll, behavior: 'instant' });
        state.lastFocus?.focus?.({ preventScroll: true });
        state.catalog = null;
    }

    document.addEventListener('click', (event) => {
        const opener = event.target.closest('[data-open-catalog]');
        if (opener) {
            event.preventDefault();
            openReader(catalogById(opener.dataset.openCatalog), opener);
            return;
        }
        if (event.target.closest('[data-reader-close]')) requestCloseReader();
    });

    [prevButton, prevEdge].forEach((button) => button.addEventListener('click', previousPage));
    [nextButton, nextEdge].forEach((button) => button.addEventListener('click', nextPage));
    pageInput.addEventListener('change', () => goToPage(pageInput.value));
    pageInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            goToPage(pageInput.value);
        }
    });

    function setZoom(value) {
        state.zoom = Math.max(.75, Math.min(3, value));
        renderCurrent();
    }
    zoomIn.addEventListener('click', () => setZoom(state.zoom + .25));
    zoomOut.addEventListener('click', () => setZoom(state.zoom - .25));
    zoomReset.addEventListener('click', () => setZoom(1));

    thumbsToggle.addEventListener('click', () => {
        const open = !thumbnails.classList.contains('is-open');
        thumbnails.classList.toggle('is-open', open);
        thumbnails.setAttribute('aria-hidden', String(!open));
        thumbsToggle.setAttribute('aria-expanded', String(open));
        if (open) updateActiveThumbnail();
    });

    thumbnails.addEventListener('click', (event) => {
        const button = event.target.closest('.reader-thumb');
        if (button) goToPage(button.dataset.page);
    });

    fullscreenButton.addEventListener('click', async () => {
        try {
            if (!document.fullscreenElement) await panel.requestFullscreen?.();
            else await document.exitFullscreen?.();
        } catch (_) { /* viewport reader remains usable */ }
    });

    document.addEventListener('keydown', (event) => {
        if (!state.open) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            requestCloseReader();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            nextPage();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            previousPage();
        } else if (event.key === '+' || event.key === '=') {
            event.preventDefault();
            setZoom(state.zoom + .25);
        } else if (event.key === '-') {
            event.preventDefault();
            setZoom(state.zoom - .25);
        } else if (event.key === '0') {
            event.preventDefault();
            setZoom(1);
        } else if (event.key === 'Tab') {
            const focusable = $$('a[href],button:not(:disabled),input:not(:disabled),[tabindex]:not([tabindex="-1"])', panel)
                .filter((element) => element.offsetParent !== null);
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    window.addEventListener('popstate', () => {
        if (state.open) cleanupReader();
    });

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
            if (state.open && state.pdf) {
                const mobileNow = isMobileReader();
                if (mobileNow !== state.mobileMode) {
                    state.mobileMode = mobileNow;
                    state.zoom = mobileNow ? 1.5 : 1.12;
                }
                renderCurrent();
            }
        }, 180);
    });

    function touchDistance(touches) {
        return Math.hypot(touches[1].clientX - touches[0].clientX, touches[1].clientY - touches[0].clientY);
    }

    viewport.addEventListener('touchstart', (event) => {
        if (event.touches.length === 2) {
            state.pinchStart = touchDistance(event.touches);
            state.pinchZoom = state.zoom;
            state.touchStart = null;
        } else if (event.touches.length === 1 && state.zoom <= 1.05) {
            state.touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }
    }, { passive: true });

    let pinchTimer = 0;
    viewport.addEventListener('touchmove', (event) => {
        if (event.touches.length !== 2 || !state.pinchStart) return;
        event.preventDefault();
        const ratio = touchDistance(event.touches) / state.pinchStart;
        state.zoom = Math.max(.75, Math.min(3, state.pinchZoom * ratio));
        zoomValue.textContent = `${Math.round(state.zoom * 100)}%`;
        window.clearTimeout(pinchTimer);
        pinchTimer = window.setTimeout(() => renderCurrent(), 100);
    }, { passive: false });

    viewport.addEventListener('touchend', (event) => {
        if (event.touches.length < 2) state.pinchStart = null;
        if (!state.touchStart || state.zoom > 1.05 || event.changedTouches.length !== 1) {
            state.touchStart = null;
            return;
        }
        const dx = event.changedTouches[0].clientX - state.touchStart.x;
        const dy = event.changedTouches[0].clientY - state.touchStart.y;
        state.touchStart = null;
        if (Math.abs(dx) < 55 || Math.abs(dy) > 70) return;
        if (dx < 0) nextPage();
        else previousPage();
    }, { passive: true });

    /* Subtle desktop parallax without continuous animation on touch devices. */
    const scene = $('.catalog-hero-scene');
    if (scene && window.matchMedia('(pointer:fine)').matches && !reducedMotion) {
        scene.addEventListener('pointermove', (event) => {
            const rect = scene.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - .5;
            const y = (event.clientY - rect.top) / rect.height - .5;
            $$('.hero-book', scene).forEach((book, index) => {
                const depth = (index + 1) * 4;
                book.style.translate = `${x * depth}px ${y * depth}px`;
            });
        });
        scene.addEventListener('pointerleave', () => {
            $$('.hero-book', scene).forEach((book) => { book.style.translate = ''; });
        });
    }
})();
