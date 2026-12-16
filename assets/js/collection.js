(function () {
    'use strict';

    const onReady = (callback) => {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback, { once: true });
        } else {
            callback();
        }
    };

    onReady(() => {
        if (!document.body.classList.contains('collection-page')) return;

        const rawProducts = Array.isArray(window.PRODUCT_DATA) ? window.PRODUCT_DATA : [];
        const products = rawProducts.filter((product) => product && product.id && product.name && product.category && product.image);
        const pageSize = 16;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const categoryLabels = {
            'hair-dye': 'Saç Boyaları',
            bleach: 'Saç Açıcılar',
            oxidant: 'Oksidanlar',
            care: 'Saç Bakımı',
            shampoo: 'Şampuanlar',
            conditioner: 'Saç Kremleri',
            mask: 'Saç Maskeleri',
            'care-oil': 'Bakım Yağları',
            serum: 'Serumlar',
            'protein-care': 'Protein Bakım',
            'styling-spray': 'Şekillendirici Spreyler',
            foam: 'Saç Köpükleri',
            'wax-gel': 'Wax & Jöle',
            'men-hair-care': 'Erkek Saç Bakımı',
            'salon-beauty': 'Salon & Güzellik'
        };

        const groupBlueprint = [
            { id: 'color', label: 'Saç Renklendirme', image: 'assets/images/collection-category-color.jpg', alt: 'Traverten üzerinde profesyonel saç renkleri, boya kasesi ve fırçası', categories: ['hair-dye', 'bleach', 'oxidant'] },
            { id: 'styling', label: 'Saç Şekillendirme', image: 'assets/images/collection-category-styling.jpg', alt: 'Dalgalanan parlak saç, şampanya tonlu tarak ve profesyonel şekillendirme araçları', categories: ['styling-spray', 'foam', 'wax-gel'] },
            { id: 'care', label: 'Saç Bakımı', image: 'assets/images/collection-category-care.jpg', alt: 'Su, ipek ve traverten ile editorial saç bakım sahnesi', categories: ['care', 'shampoo', 'conditioner', 'mask', 'care-oil', 'serum', 'protein-care'] },
            { id: 'men', label: 'Erkek Bakımı', image: 'assets/images/collection-category-men.jpg', alt: 'Koyu taş yüzeyde profesyonel tarak, makas ve bakım havlusu', categories: ['men-hair-care'] },
        { id: 'beauty', label: 'Salon & Güzellik', image: 'assets/images/category-salon-beauty-v2.jpg', alt: 'Traverten tezgâhta profesyonel salon bakım ve güzellik ekipmanları', categories: ['salon-beauty'] }
        ];

        const actualCategories = new Set(products.map((product) => product.category));
        const groups = groupBlueprint
            .map((group) => ({ ...group, categories: group.categories.filter((category) => actualCategories.has(category)) }))
            .filter((group) => group.categories.length);
        const groupMap = new Map(groups.map((group) => [group.id, group]));
        const groupForCategory = (category) => groups.find((group) => group.categories.includes(category));
        const brands = [...new Set(products.map((product) => canonicalBrand(product)).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b, 'tr'));

        const elements = {
            categoryVisuals: document.getElementById('category-visuals'),
            categoryPrev: document.getElementById('category-prev'),
            categoryNext: document.getElementById('category-next'),
            subcategoryNav: document.getElementById('subcategory-nav'),
            search: document.getElementById('product-search'),
            brandPicker: document.getElementById('brand-picker'),
            brandToggle: document.getElementById('brand-picker-toggle'),
            brandLabel: document.getElementById('brand-picker-label'),
            brandPanel: document.getElementById('brand-picker-panel'),
            brandSearch: document.getElementById('brand-search'),
            brandOptions: document.getElementById('brand-options'),
            clearFilters: document.getElementById('clear-filters'),
            activeFilters: document.getElementById('active-filters'),
            productGrid: document.getElementById('product-container'),
            productStatus: document.getElementById('product-result-status'),
            loadMore: document.getElementById('load-more-products'),
            loadMoreWrap: document.getElementById('load-more-wrap'),
            loadMoreStatus: document.getElementById('load-more-status'),
            mobileFilterButton: document.getElementById('mobile-filter-button'),
            mobileFilterCount: document.getElementById('mobile-filter-count'),
            sheet: document.getElementById('collection-filter-sheet'),
            sheetBackdrop: document.getElementById('collection-filter-backdrop'),
            sheetClose: document.getElementById('close-filter-sheet'),
            sheetGroups: document.getElementById('sheet-group-options'),
            sheetCategories: document.getElementById('sheet-category-options'),
            sheetBrands: document.getElementById('sheet-brand-options'),
            sheetBrandSearch: document.getElementById('sheet-brand-search'),
            sheetClear: document.getElementById('sheet-clear-filters'),
            sheetApply: document.getElementById('sheet-apply-filters')
        };

        let state = readStateFromUrl();
        let sheetDraft = { ...state };
        let productObserver = null;
        let searchTimer = null;
        let lastSheetOpener = null;

        function canonicalBrand(product) {
            const source = `${product.brand || ''} ${product.name || ''}`;
            const normalized = normalize(source);
            if (normalized.includes('osis')) return 'Osis+';
            if (normalized.includes('schwarzkopf') || normalized.includes('igora')) return 'Schwarzkopf';
            if (normalized.includes('morfose')) return 'Morfose';
            return String(product.brand || '').trim();
        }

        function normalize(value) {
            return String(value || '')
                .toLocaleLowerCase('tr-TR')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/ı/g, 'i')
                .replace(/[^a-z0-9]+/g, ' ')
                .trim();
        }

        function escapeHtml(value) {
            return String(value || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        function readStateFromUrl() {
            const params = new URLSearchParams(window.location.search);
            let group = params.get('group') || 'all';
            let sub = params.get('category') || 'all';
            let brand = params.get('brand') || 'all';
            const q = params.get('q') || '';
            const visible = Math.max(pageSize, Number.parseInt(params.get('shown') || `${pageSize}`, 10) || pageSize);

            if (!groupMap.has(group)) group = 'all';
            if (!actualCategories.has(sub)) sub = 'all';
            if (sub !== 'all') {
                const owner = groupForCategory(sub);
                if (!owner) sub = 'all';
                else group = owner.id;
            }
            if (!brands.includes(brand)) brand = 'all';

            return { group, sub, brand, q, visible };
        }

        function writeUrl(push) {
            const url = new URL(window.location.href);
            ['group', 'category', 'brand', 'q', 'shown'].forEach((key) => url.searchParams.delete(key));
            if (state.group !== 'all') url.searchParams.set('group', state.group);
            if (state.sub !== 'all') url.searchParams.set('category', state.sub);
            if (state.brand !== 'all') url.searchParams.set('brand', state.brand);
            if (state.q.trim()) url.searchParams.set('q', state.q.trim());
            if (state.visible > pageSize) url.searchParams.set('shown', String(state.visible));
            const method = push ? 'pushState' : 'replaceState';
            window.history[method]({ collection: true }, '', `${url.pathname}${url.search}${url.hash}`);
        }

        function updateState(patch, options = {}) {
            const next = { ...state, ...patch };
            if (!Object.prototype.hasOwnProperty.call(patch, 'visible')) next.visible = pageSize;
            if (next.sub !== 'all') {
                const owner = groupForCategory(next.sub);
                if (owner) next.group = owner.id;
                else next.sub = 'all';
            }
            if (next.group !== 'all' && next.sub !== 'all' && !groupMap.get(next.group)?.categories.includes(next.sub)) {
                next.sub = 'all';
            }
            state = next;
            writeUrl(Boolean(options.push));
            renderAll();
            if (options.scrollToCatalog) {
                document.querySelector('.collection-catalog')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
            }
        }

        function currentCategories(sourceState = state) {
            return sourceState.group === 'all' ? [...actualCategories] : (groupMap.get(sourceState.group)?.categories || []);
        }

        function filteredProducts() {
            const groupCategories = currentCategories();
            const query = normalize(state.q);
            return products.filter((product) => {
                if (state.group !== 'all' && !groupCategories.includes(product.category)) return false;
                if (state.sub !== 'all' && product.category !== state.sub) return false;
                if (state.brand !== 'all' && canonicalBrand(product) !== state.brand) return false;
                if (query) {
                    const group = groupForCategory(product.category);
                    const haystack = normalize(`${product.name} ${canonicalBrand(product)} ${product.description || ''} ${categoryLabels[product.category] || product.category} ${group?.label || ''}`);
                    if (!haystack.includes(query)) return false;
                }
                return true;
            });
        }

        function renderCategoryVisuals() {
            elements.categoryVisuals.innerHTML = groups.map((group) => {
                const active = state.group === group.id;
                return `<button type="button" class="category-card${active ? ' is-active' : ''}" data-group="${escapeHtml(group.id)}" aria-pressed="${active}">
                    <span class="category-card-image"><img src="${escapeHtml(group.image)}" alt="${escapeHtml(group.alt)}" loading="lazy" decoding="async"></span>
                    <span class="category-card-meta"><strong>${escapeHtml(group.label)}</strong></span>
                </button>`;
            }).join('');
        }

        function renderSubcategoryNav() {
            const available = state.group === 'all'
                ? [...actualCategories].sort((a, b) => (categoryLabels[a] || a).localeCompare(categoryLabels[b] || b, 'tr'))
                : (groupMap.get(state.group)?.categories || []);
            if (state.group !== 'all' && available.length <= 1) {
                elements.subcategoryNav.innerHTML = '';
                return;
            }
            elements.subcategoryNav.innerHTML = [
                `<button type="button" data-category="all" class="${state.sub === 'all' ? 'is-active' : ''}">Tümü</button>`,
                ...available.map((category) => `<button type="button" data-category="${escapeHtml(category)}" class="${state.sub === category ? 'is-active' : ''}">${escapeHtml(categoryLabels[category] || category)}</button>`)
            ].join('');
        }

        function renderControls() {
            elements.search.value = state.q;
            elements.brandLabel.textContent = state.brand === 'all' ? 'Tümü' : state.brand;
        }

        function renderBrands(query = '') {
            const normalizedQuery = normalize(query);
            const visibleBrands = brands.filter((brand) => normalize(brand).includes(normalizedQuery));
            elements.brandOptions.innerHTML = [
                `<button type="button" role="option" aria-selected="${state.brand === 'all'}" data-brand="all" class="${state.brand === 'all' ? 'is-active' : ''}">Tüm markalar</button>`,
                ...visibleBrands.map((brand) => `<button type="button" role="option" aria-selected="${state.brand === brand}" data-brand="${escapeHtml(brand)}" class="${state.brand === brand ? 'is-active' : ''}">${escapeHtml(brand)}</button>`)
            ].join('');
        }

        function renderActiveFilters() {
            const filters = [];
            if (state.group !== 'all') filters.push({ key: 'group', label: groupMap.get(state.group)?.label || state.group });
            const groupCategories = state.group === 'all' ? [] : (groupMap.get(state.group)?.categories || []);
            const redundantSubcategory = groupCategories.length === 1 && groupCategories[0] === state.sub;
            if (state.sub !== 'all' && !redundantSubcategory) filters.push({ key: 'sub', label: categoryLabels[state.sub] || state.sub });
            if (state.brand !== 'all') filters.push({ key: 'brand', label: state.brand });
            if (state.q.trim()) filters.push({ key: 'q', label: `“${state.q.trim()}”` });
            elements.activeFilters.innerHTML = filters.map((filter) => `<button type="button" data-remove-filter="${filter.key}">${escapeHtml(filter.label)} <span aria-hidden="true">×</span><span class="sr-only">filtresini kaldır</span></button>`).join('');
            const categoryCount = state.sub !== 'all' || state.group !== 'all' ? 1 : 0;
            const activeCount = categoryCount + (state.brand === 'all' ? 0 : 1) + (state.q.trim() ? 1 : 0);
            elements.mobileFilterCount.textContent = String(activeCount);
            elements.mobileFilterCount.hidden = activeCount === 0;
        }

        function renderProducts() {
            const matches = filteredProducts();
            const shown = matches.slice(0, state.visible);
            elements.productGrid.setAttribute('aria-busy', 'false');
            elements.productStatus.textContent = `${matches.length} ürün`;

            if (!matches.length) {
                elements.productGrid.innerHTML = `<div class="collection-empty">
                    <h3>Aradığınız ürünü bulamadınız mı?</h3>
                    <p>Web sitemizde yer alan ürünler, geniş ürün portföyümüzün yalnızca bir seçkisidir. Daha fazla ürün ve bilgi için bizimle iletişime geçebilirsiniz.</p>
                    <div class="collection-empty-actions"><button type="button" data-empty-clear>Filtreleri temizle</button><a href="contact.html">Bizimle iletişime geçin</a></div>
                </div>`;
                elements.loadMore.hidden = true;
                elements.loadMoreStatus.textContent = '';
                return;
            }

            elements.productGrid.innerHTML = shown.map((product, index) => {
                const brand = canonicalBrand(product) || product.brand || 'Bakır Cosmetic';
                const category = categoryLabels[product.category] || product.category;
                const detailUrl = `product-detail.html?id=${encodeURIComponent(product.id)}#${encodeURIComponent(product.id)}`;
                return `<article class="collection-product-card">
                    <a href="${detailUrl}" data-product-link="${escapeHtml(product.id)}" aria-label="${escapeHtml(product.name)} ürününü incele">
                        <span class="collection-product-media"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="${index < 4 ? 'eager' : 'lazy'}" decoding="async"></span>
                        <span class="collection-product-copy"><span>${escapeHtml(brand)}</span><h3>${escapeHtml(product.name)}</h3><small>${escapeHtml(category)}</small><i aria-hidden="true">↗</i></span>
                    </a>
                </article>`;
            }).join('');

            const remaining = Math.max(matches.length - shown.length, 0);
            elements.loadMore.hidden = remaining === 0;
            elements.loadMoreStatus.textContent = remaining ? `${shown.length} / ${matches.length} ürün gösteriliyor` : 'Seçkinin sonuna ulaştınız.';
            observeProductCards();
        }

        function observeProductCards() {
            productObserver?.disconnect();
            const cards = [...elements.productGrid.querySelectorAll('.collection-product-card')];
            if (reducedMotion || !('IntersectionObserver' in window)) {
                cards.forEach((card) => card.classList.add('is-visible'));
                return;
            }
            productObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                });
            }, { rootMargin: '0px 0px -5%', threshold: .08 });
            cards.forEach((card) => productObserver.observe(card));
        }

        function renderSheet(source = sheetDraft, brandQuery = '') {
            const brandNeedle = normalize(brandQuery);
            const availableCategories = source.group === 'all'
                ? [...actualCategories].sort((a, b) => (categoryLabels[a] || a).localeCompare(categoryLabels[b] || b, 'tr'))
                : (groupMap.get(source.group)?.categories || []);
            elements.sheetGroups.innerHTML = [
                `<button type="button" data-sheet-group="all" class="${source.group === 'all' ? 'is-active' : ''}" aria-pressed="${source.group === 'all'}">Tümü</button>`,
                ...groups.map((group) => `<button type="button" data-sheet-group="${escapeHtml(group.id)}" class="${source.group === group.id ? 'is-active' : ''}" aria-pressed="${source.group === group.id}">${escapeHtml(group.label)}</button>`)
            ].join('');
            elements.sheetCategories.innerHTML = [
                `<button type="button" data-sheet-category="all" class="${source.sub === 'all' ? 'is-active' : ''}" aria-pressed="${source.sub === 'all'}">Tümü</button>`,
                ...availableCategories.map((category) => `<button type="button" data-sheet-category="${escapeHtml(category)}" class="${source.sub === category ? 'is-active' : ''}" aria-pressed="${source.sub === category}">${escapeHtml(categoryLabels[category] || category)}</button>`)
            ].join('');
            elements.sheetBrands.innerHTML = [
                `<button type="button" data-sheet-brand="all" class="${source.brand === 'all' ? 'is-active' : ''}">Tümü</button>`,
                ...brands.filter((brand) => normalize(brand).includes(brandNeedle)).map((brand) => `<button type="button" data-sheet-brand="${escapeHtml(brand)}" class="${source.brand === brand ? 'is-active' : ''}">${escapeHtml(brand)}</button>`)
            ].join('');
        }

        function renderAll() {
            renderCategoryVisuals();
            renderSubcategoryNav();
            renderControls();
            renderBrands(elements.brandSearch.value);
            renderActiveFilters();
            renderProducts();
            sheetDraft = { ...state };
            renderSheet();
        }

        function clearAll(options = {}) {
            updateState({ group: 'all', sub: 'all', brand: 'all', q: '', visible: pageSize }, { push: Boolean(options.push) });
        }

        function openBrandPanel() {
            elements.brandPanel.hidden = false;
            elements.brandToggle.setAttribute('aria-expanded', 'true');
            requestAnimationFrame(() => elements.brandSearch.focus());
        }

        function closeBrandPanel() {
            elements.brandPanel.hidden = true;
            elements.brandToggle.setAttribute('aria-expanded', 'false');
            elements.brandSearch.value = '';
            renderBrands();
        }

        function openSheet() {
            lastSheetOpener = document.activeElement;
            sheetDraft = { ...state };
            renderSheet();
            elements.sheetBackdrop.hidden = false;
            requestAnimationFrame(() => {
                elements.sheetBackdrop.classList.add('is-open');
                elements.sheet.classList.add('is-open');
                elements.sheet.setAttribute('aria-hidden', 'false');
                elements.mobileFilterButton.setAttribute('aria-expanded', 'true');
                document.body.classList.add('filter-sheet-open');
                elements.sheetClose.focus();
            });
        }

        function closeSheet({ restoreFocus = true } = {}) {
            elements.sheetBackdrop.classList.remove('is-open');
            elements.sheet.classList.remove('is-open');
            elements.sheet.setAttribute('aria-hidden', 'true');
            elements.mobileFilterButton.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('filter-sheet-open');
            window.setTimeout(() => { elements.sheetBackdrop.hidden = true; }, reducedMotion ? 0 : 260);
            if (restoreFocus && lastSheetOpener instanceof HTMLElement) lastSheetOpener.focus({ preventScroll: true });
        }

        function saveReturnState() {
            try {
                sessionStorage.setItem('bakir-collection-return', JSON.stringify({
                    url: `${window.location.pathname}${window.location.search}${window.location.hash}`,
                    scrollY: window.scrollY,
                    visible: state.visible
                }));
            } catch (_) {
                // Storage can be unavailable in strict privacy modes; navigation still works.
            }
        }

        function restoreReturnState() {
            try {
                const shouldRestore = sessionStorage.getItem('bakir-collection-restore') === '1';
                sessionStorage.removeItem('bakir-collection-restore');
                if (!shouldRestore) return;
                const raw = sessionStorage.getItem('bakir-collection-return');
                if (!raw) return;
                const saved = JSON.parse(raw);
                const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
                if (saved.url !== current || !Number.isFinite(saved.scrollY)) return;
                state.visible = Math.max(state.visible, Number(saved.visible) || pageSize);
                renderAll();
                requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: saved.scrollY, behavior: 'auto' })));
            } catch (_) {
                // Ignore malformed or unavailable session data.
            }
        }

        elements.categoryVisuals.addEventListener('click', (event) => {
            const button = event.target.closest('[data-group]');
            if (!button) return;
            updateState({ group: button.dataset.group, sub: 'all' }, { push: true, scrollToCatalog: true });
        });
        elements.subcategoryNav.addEventListener('click', (event) => {
            const button = event.target.closest('[data-category]');
            if (!button) return;
            updateState({ sub: button.dataset.category }, { push: true, scrollToCatalog: true });
        });
        if (elements.categoryPrev && elements.categoryNext) {
            elements.categoryPrev.addEventListener('click', () => elements.categoryVisuals.scrollBy({ left: -Math.max(280, elements.categoryVisuals.clientWidth * .7), behavior: reducedMotion ? 'auto' : 'smooth' }));
            elements.categoryNext.addEventListener('click', () => elements.categoryVisuals.scrollBy({ left: Math.max(280, elements.categoryVisuals.clientWidth * .7), behavior: reducedMotion ? 'auto' : 'smooth' }));
        }
        elements.search.addEventListener('input', () => {
            window.clearTimeout(searchTimer);
            searchTimer = window.setTimeout(() => updateState({ q: elements.search.value }, { push: false }), 180);
        });
        elements.brandToggle.addEventListener('click', () => elements.brandPanel.hidden ? openBrandPanel() : closeBrandPanel());
        elements.brandSearch.addEventListener('input', () => renderBrands(elements.brandSearch.value));
        elements.brandOptions.addEventListener('click', (event) => {
            const button = event.target.closest('[data-brand]');
            if (!button) return;
            updateState({ brand: button.dataset.brand }, { push: true });
            closeBrandPanel();
        });
        elements.clearFilters.addEventListener('click', () => clearAll({ push: true }));
        elements.activeFilters.addEventListener('click', (event) => {
            const button = event.target.closest('[data-remove-filter]');
            if (!button) return;
            const key = button.dataset.removeFilter;
            if (key === 'group') updateState({ group: 'all', sub: 'all' }, { push: true });
            else if (key === 'sub') updateState({ sub: 'all' }, { push: true });
            else if (key === 'brand') updateState({ brand: 'all' }, { push: true });
            else if (key === 'q') updateState({ q: '' }, { push: true });
        });
        elements.productGrid.addEventListener('click', (event) => {
            if (event.target.closest('[data-empty-clear]')) {
                clearAll({ push: true });
                return;
            }
            if (event.target.closest('[data-product-link]')) saveReturnState();
        });
        elements.loadMore.addEventListener('click', () => updateState({ visible: state.visible + pageSize }, { push: false }));

        elements.mobileFilterButton.addEventListener('click', openSheet);
        elements.sheetClose.addEventListener('click', () => closeSheet());
        elements.sheetBackdrop.addEventListener('click', () => closeSheet());
        elements.sheetGroups.addEventListener('click', (event) => {
            const button = event.target.closest('[data-sheet-group]');
            if (!button) return;
            sheetDraft.group = button.dataset.sheetGroup;
            sheetDraft.sub = 'all';
            renderSheet(sheetDraft, elements.sheetBrandSearch.value);
        });
        elements.sheetCategories.addEventListener('click', (event) => {
            const button = event.target.closest('[data-sheet-category]');
            if (!button) return;
            sheetDraft.sub = button.dataset.sheetCategory;
            if (sheetDraft.sub !== 'all') sheetDraft.group = groupForCategory(sheetDraft.sub)?.id || 'all';
            renderSheet(sheetDraft, elements.sheetBrandSearch.value);
        });
        elements.sheetBrands.addEventListener('click', (event) => {
            const button = event.target.closest('[data-sheet-brand]');
            if (!button) return;
            sheetDraft.brand = button.dataset.sheetBrand;
            renderSheet(sheetDraft, elements.sheetBrandSearch.value);
        });
        elements.sheetBrandSearch.addEventListener('input', () => renderSheet(sheetDraft, elements.sheetBrandSearch.value));
        elements.sheetClear.addEventListener('click', () => {
            sheetDraft = { ...sheetDraft, group: 'all', sub: 'all', brand: 'all', q: '' };
            elements.sheetBrandSearch.value = '';
            renderSheet(sheetDraft);
        });
        elements.sheetApply.addEventListener('click', () => {
            state = { ...state, ...sheetDraft, visible: pageSize };
            writeUrl(true);
            renderAll();
            closeSheet();
        });

        document.addEventListener('click', (event) => {
            if (!elements.brandPicker.contains(event.target) && !elements.brandPanel.hidden) closeBrandPanel();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape') return;
            if (elements.sheet.classList.contains('is-open')) closeSheet();
            else if (!elements.brandPanel.hidden) {
                closeBrandPanel();
                elements.brandToggle.focus();
            }
        });
        window.addEventListener('popstate', () => {
            state = readStateFromUrl();
            renderAll();
        });

        renderAll();
        document.body.classList.add('collection-ready');

        restoreReturnState();
    });
})();
