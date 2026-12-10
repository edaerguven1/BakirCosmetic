(function () {
    'use strict';

    const WHATSAPP_NUMBER = '905321750818';
    const categoryLabels = {
        'hair-dye': 'Saç Boyası', bleach: 'Saç Açıcı', oxidant: 'Oksidan',
        'spray-dye': 'Sprey Boya & Wax', 'styling-spray': 'Şekillendirici Sprey',
        foam: 'Saç Köpüğü', 'wax-gel': 'Wax & Jöle', shampoo: 'Şampuan',
        conditioner: 'Saç Kremi', mask: 'Saç Maskesi', 'blow-dry-water': 'Fön Suyu',
        'dry-shampoo': 'Kuru Şampuan', 'care-oil': 'Bakım Yağı', tonic: 'Tonik',
        serum: 'Serum', 'protein-care': 'Protein Bakım', 'men-hair-care': 'Erkek Saç Bakımı',
        'beard-care': 'Sakal Bakımı', 'skin-care': 'Cilt Bakımı', 'salon-beauty': 'Salon & Güzellik',
        'men-hair-dye': 'Erkek Saç Boyası', perfume: 'Parfüm', lotion: 'Losyon',
        cleanser: 'Temizleyici', 'hair-accessories': 'Saç Aksesuarı', tech: 'Teknik Cihaz',
        furniture: 'Salon Demirbaşı', care: 'Saç Bakımı'
    };

    const escapeHtml = (value = '') => String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const normalize = (value = '') => String(value)
        .toLocaleLowerCase('tr-TR')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ı/g, 'i')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    function getProductId() {
        const params = new URLSearchParams(window.location.search);
        return params.get('id') || window.location.hash.slice(1);
    }

    function getReturnState() {
        try {
            const state = JSON.parse(sessionStorage.getItem('bakir-collection-return') || 'null');
            if (!state || typeof state.url !== 'string' || !state.url.includes('products.html')) return null;
            return state;
        } catch (_) {
            return null;
        }
    }

    function splitDescription(description = '') {
        const blocks = String(description).split(/\n\s*\n+/).map((item) => item.trim()).filter(Boolean);
        const overview = [];
        const usage = [];
        let usageMode = false;

        blocks.forEach((block) => {
            const usageMatch = block.match(/^(uygulama(?: şekli)?|kullanım(?: şekli)?|nasıl kullanılır)\s*[:\-]?\s*/i);
            if (usageMatch) {
                usageMode = true;
                const remainder = block.slice(usageMatch[0].length).trim();
                if (remainder) usage.push(remainder);
            } else if (usageMode) {
                usage.push(block);
            } else {
                overview.push(block);
            }
        });

        return { overview: overview.length ? overview : blocks, usage };
    }

    function renderCopy(blocks) {
        return blocks.map((block) => {
            const parts = block.split(/\s*•\s*/).map((part) => part.trim()).filter(Boolean);
            if (parts.length > 1) {
                const lead = block.trim().startsWith('•') ? '' : `<p>${escapeHtml(parts.shift())}</p>`;
                return `${lead}<ul>${parts.map((part) => `<li>${escapeHtml(part)}</li>`).join('')}</ul>`;
            }
            return `<p>${escapeHtml(block)}</p>`;
        }).join('');
    }

    function extractFacts(product) {
        const facts = [];
        const seen = new Set();
        const source = String(product.name || '');
        const sizeMatches = source.matchAll(/\b(\d+(?:[.,]\d+)?)\s*(ml|cl|lt|l|gr|g|kg)\b/gi);
        for (const match of sizeMatches) {
            const value = `${match[1]} ${match[2]}`;
            const key = normalize(value);
            if (!seen.has(key)) {
                seen.add(key);
                facts.push({ label: 'Ölçü', value });
            }
        }
        return facts;
    }

    function getGallery(product) {
        const sources = [product.image, ...(Array.isArray(product.gallery) ? product.gallery : [])].filter(Boolean);
        return [...new Set(sources)];
    }

    function getRelated(product, products) {
        return products
            .filter((candidate) => candidate.id !== product.id && candidate.image)
            .map((candidate) => ({
                product: candidate,
                score: (candidate.brand === product.brand ? 4 : 0) + (candidate.category === product.category ? 3 : 0)
            }))
            .filter((item) => item.score > 0)
            .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name, 'tr'))
            .slice(0, 4)
            .map((item) => item.product);
    }

    function buildWhatsappUrl(product) {
        const productUrl = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(product.id)}#${encodeURIComponent(product.id)}`;
        const message = `Merhaba, ${product.name} hakkında fiyat ve stok bilgisi alabilir miyim?\n${productUrl}`;
        return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    }

    function renderBreadcrumb(product, categoryLabel, returnState) {
        const breadcrumb = document.getElementById('product-breadcrumb');
        const returnUrl = returnState?.url || 'products.html';
        breadcrumb.innerHTML = `
            <a class="product-back-link" href="${escapeHtml(returnUrl)}" data-collection-back>
                <i class="fa-solid fa-arrow-left" aria-hidden="true"></i><span>Koleksiyona dön</span>
            </a>
            <ol>
                <li><a href="index.html">Ana Sayfa</a></li>
                <li><a href="products.html">Koleksiyon</a></li>
                <li><a href="products.html?category=${encodeURIComponent(product.category)}">${escapeHtml(categoryLabel)}</a></li>
                <li aria-current="page">${escapeHtml(product.name)}</li>
            </ol>`;
        breadcrumb.querySelector('[data-collection-back]')?.addEventListener('click', () => {
            try { sessionStorage.setItem('bakir-collection-restore', '1'); } catch (_) { /* Navigation remains available. */ }
        });
    }

    function renderSections(descriptionParts, facts) {
        const sections = [{ id: 'about', label: 'Ürün hakkında', content: renderCopy(descriptionParts.overview) }];
        if (descriptionParts.usage.length) sections.push({ id: 'usage', label: 'Kullanım şekli', content: renderCopy(descriptionParts.usage) });
        if (facts.length) {
            sections.push({
                id: 'technical',
                label: 'Teknik bilgiler',
                content: `<dl>${facts.map((fact) => `<div><dt>${escapeHtml(fact.label)}</dt><dd>${escapeHtml(fact.value)}</dd></div>`).join('')}</dl>`
            });
        }

        const desktop = sections.length > 1 ? `
            <div class="product-tabs" data-product-tabs>
                <div class="product-tab-list" role="tablist" aria-label="Ürün bilgileri">
                    ${sections.map((section, index) => `<button type="button" role="tab" id="tab-${section.id}" aria-controls="panel-${section.id}" aria-selected="${index === 0}" tabindex="${index === 0 ? '0' : '-1'}" data-tab="${section.id}">${escapeHtml(section.label)}</button>`).join('')}
                </div>
                ${sections.map((section, index) => `<section class="product-tab-panel" role="tabpanel" id="panel-${section.id}" aria-labelledby="tab-${section.id}" ${index ? 'hidden' : ''}>${section.content}</section>`).join('')}
            </div>` : `<section class="product-single-copy"><h2>${escapeHtml(sections[0].label)}</h2>${sections[0].content}</section>`;

        const mobile = `<div class="product-accordions">
            ${sections.map((section, index) => `<section class="product-accordion${index === 0 ? ' is-open' : ''}">
                <h2><button type="button" aria-expanded="${index === 0}" aria-controls="accordion-${section.id}" data-accordion-button>${escapeHtml(section.label)}<span aria-hidden="true">+</span></button></h2>
                <div id="accordion-${section.id}" class="product-accordion-panel" ${index ? 'hidden' : ''}>${section.content}</div>
            </section>`).join('')}
        </div>`;

        return `${desktop}${mobile}`;
    }

    function renderRelated(product, products) {
        const related = getRelated(product, products);
        const section = document.getElementById('product-related-section');
        if (!related.length) return;
        const sameBrandCount = related.filter((item) => item.brand === product.brand).length;
        const title = sameBrandCount >= 2 ? 'Aynı markadan diğer ürünler' : 'İlginizi çekebilecek ürünler';
        section.innerHTML = `<div class="container">
            <header class="product-related-head"><span>Keşfetmeye devam edin</span><h2 id="related-products-title">${escapeHtml(title)}</h2></header>
            <div class="product-related-rail">
                ${related.map((item) => `<article class="product-related-card">
                    <a href="product-detail.html?id=${encodeURIComponent(item.id)}#${encodeURIComponent(item.id)}" aria-label="${escapeHtml(item.name)} ürününü incele">
                        <span class="product-related-media"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async"></span>
                        <span class="product-related-copy"><small>${escapeHtml(item.brand || 'Bakır Cosmetic')}</small><h3>${escapeHtml(item.name)}</h3><i aria-hidden="true">↗</i></span>
                    </a>
                </article>`).join('')}
            </div>
        </div>`;
        section.hidden = false;
    }

    function initTabs(container) {
        const tabs = [...container.querySelectorAll('[role="tab"]')];
        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => activate(tab));
            tab.addEventListener('keydown', (event) => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                event.preventDefault();
                let targetIndex = index;
                if (event.key === 'ArrowRight') targetIndex = (index + 1) % tabs.length;
                if (event.key === 'ArrowLeft') targetIndex = (index - 1 + tabs.length) % tabs.length;
                if (event.key === 'Home') targetIndex = 0;
                if (event.key === 'End') targetIndex = tabs.length - 1;
                tabs[targetIndex].focus();
                activate(tabs[targetIndex]);
            });
        });

        function activate(activeTab) {
            tabs.forEach((tab) => {
                const active = tab === activeTab;
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
                const panel = container.querySelector(`#panel-${tab.dataset.tab}`);
                if (panel) panel.hidden = !active;
            });
        }
    }

    function initAccordions(container) {
        container.querySelectorAll('[data-accordion-button]').forEach((button) => {
            button.addEventListener('click', () => {
                const section = button.closest('.product-accordion');
                const panel = document.getElementById(button.getAttribute('aria-controls'));
                const expanded = button.getAttribute('aria-expanded') === 'true';
                button.setAttribute('aria-expanded', String(!expanded));
                section.classList.toggle('is-open', !expanded);
                panel.hidden = expanded;
            });
        });
    }

    function initGallery(gallery, product) {
        let activeIndex = 0;
        let touchStartX = 0;
        const mainImage = document.getElementById('main-product-img');
        const modal = document.getElementById('product-gallery-modal');
        const modalImage = modal.querySelector('img');
        const modalCount = modal.querySelector('.gallery-modal-count');
        const closeButton = modal.querySelector('.gallery-modal-close');
        const prevButton = modal.querySelector('.gallery-modal-prev');
        const nextButton = modal.querySelector('.gallery-modal-next');
        let lastFocus = null;

        const show = (index) => {
            activeIndex = (index + gallery.length) % gallery.length;
            mainImage.classList.add('is-changing');
            window.setTimeout(() => {
                mainImage.src = gallery[activeIndex];
                mainImage.classList.remove('is-changing');
            }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 120);
            document.querySelectorAll('[data-gallery-index]').forEach((button) => button.setAttribute('aria-current', String(Number(button.dataset.galleryIndex) === activeIndex)));
        };

        const renderModal = () => {
            modalImage.src = gallery[activeIndex];
            modalImage.alt = `${product.name} — görsel ${activeIndex + 1}`;
            modalCount.textContent = gallery.length > 1 ? `${activeIndex + 1} / ${gallery.length}` : '';
        };

        const openModal = () => {
            lastFocus = document.activeElement;
            renderModal();
            modal.hidden = false;
            document.body.classList.add('product-gallery-open');
            document.getElementById('product-mobile-sticky-cta').hidden = true;
            closeButton.focus();
        };

        const closeModal = () => {
            modal.hidden = true;
            document.body.classList.remove('product-gallery-open');
            window.dispatchEvent(new Event('scroll'));
            if (lastFocus instanceof HTMLElement) lastFocus.focus({ preventScroll: true });
        };

        document.querySelector('[data-open-gallery]')?.addEventListener('click', openModal);
        document.querySelectorAll('[data-gallery-index]').forEach((button) => button.addEventListener('click', () => show(Number(button.dataset.galleryIndex))));
        closeButton.addEventListener('click', closeModal);
        modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
        prevButton.hidden = gallery.length < 2;
        nextButton.hidden = gallery.length < 2;
        prevButton.addEventListener('click', () => { activeIndex = (activeIndex - 1 + gallery.length) % gallery.length; renderModal(); });
        nextButton.addEventListener('click', () => { activeIndex = (activeIndex + 1) % gallery.length; renderModal(); });

        mainImage.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
        mainImage.addEventListener('touchend', (event) => {
            if (gallery.length < 2) return;
            const delta = event.changedTouches[0].clientX - touchStartX;
            if (Math.abs(delta) > 44) show(activeIndex + (delta < 0 ? 1 : -1));
        }, { passive: true });

        modal.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeModal();
            if (event.key === 'ArrowLeft' && gallery.length > 1) { activeIndex = (activeIndex - 1 + gallery.length) % gallery.length; renderModal(); }
            if (event.key === 'ArrowRight' && gallery.length > 1) { activeIndex = (activeIndex + 1) % gallery.length; renderModal(); }
            if (event.key === 'Tab') {
                const controls = [...modal.querySelectorAll('button:not([hidden])')];
                const first = controls[0];
                const last = controls[controls.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
            }
        });
    }

    function initStickyCta(mainCta, footer) {
        const sticky = document.getElementById('product-mobile-sticky-cta');
        const related = document.getElementById('product-related-section');
        let footerVisible = false;
        let relatedVisible = false;
        let frame = null;
        const update = () => {
            const mobile = window.matchMedia('(max-width: 768px)').matches;
            const mainPassed = mainCta.getBoundingClientRect().bottom < 92;
            sticky.hidden = !(mobile && mainPassed && !relatedVisible && !footerVisible && !document.body.classList.contains('product-gallery-open'));
        };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.target === footer) footerVisible = entry.isIntersecting;
                if (entry.target === related) relatedVisible = entry.isIntersecting;
            });
            update();
        }, { threshold: 0.05 });
        observer.observe(footer);
        if (!related.hidden) observer.observe(related);
        const scheduleUpdate = () => {
            if (frame) return;
            frame = window.requestAnimationFrame(() => { frame = null; update(); });
        };
        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate, { passive: true });
        update();
    }

    function render(product, products) {
        const container = document.getElementById('product-detail-container');
        const categoryLabel = categoryLabels[product.category] || 'Profesyonel Ürün';
        const gallery = getGallery(product);
        const descriptionParts = splitDescription(product.description || '');
        const facts = extractFacts(product);
        const summary = descriptionParts.overview[0] || product.name;
        const whatsappUrl = buildWhatsappUrl(product);
        const returnState = getReturnState();
        const galleryThumbs = gallery.length > 1 ? `<div class="product-gallery-thumbs" aria-label="Ürün görselleri">
            ${gallery.map((source, index) => `<button type="button" data-gallery-index="${index}" aria-current="${index === 0}" aria-label="${index + 1}. görseli göster"><img src="${escapeHtml(source)}" alt="" loading="${index ? 'lazy' : 'eager'}"></button>`).join('')}
        </div>` : '';

        renderBreadcrumb(product, categoryLabel, returnState);
        container.innerHTML = `
            <div class="product-showcase">
                <div class="product-image-stage">
                    <span class="product-stage-label">Bakır Cosmetic seçkisi</span>
                    <button type="button" class="product-gallery-open" data-open-gallery aria-label="${escapeHtml(product.name)} görselini tam ekranda aç">
                        <img id="main-product-img" src="${escapeHtml(gallery[0])}" alt="${escapeHtml(product.name)}" fetchpriority="high" decoding="async">
                        <span><i class="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i> Yakından incele</span>
                    </button>
                    ${gallery.length > 1 ? `<p class="product-gallery-count">01 / ${String(gallery.length).padStart(2, '0')}</p>` : ''}
                </div>
                ${galleryThumbs}
            </div>
            <article class="product-primary-info">
                <span class="product-brand">${escapeHtml(product.brand || 'Bakır Cosmetic')}</span>
                <h1 id="product-page-title">${escapeHtml(product.name)}</h1>
                <div class="product-meta"><span>${escapeHtml(categoryLabel)}</span>${facts.map((fact) => `<span>${escapeHtml(fact.value)}</span>`).join('')}</div>
                <p class="product-intro">${escapeHtml(summary)}</p>
                <div class="product-contact-block">
                    <p>Güncel fiyat, stok bilgisi ve profesyonel salon siparişleriniz için bizimle iletişime geçin.</p>
                    <a class="product-whatsapp-cta" href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer">
                        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span>WhatsApp'tan fiyat ve stok sor</span><b aria-hidden="true">↗</b>
                    </a>
                </div>
                <div class="product-information">${renderSections(descriptionParts, facts)}</div>
            </article>`;

        const sticky = document.getElementById('product-mobile-sticky-cta');
        sticky.href = whatsappUrl;
        initTabs(container);
        initAccordions(container);
        initGallery(gallery, product);
        renderRelated(product, products);
        initStickyCta(container.querySelector('.product-whatsapp-cta'), document.querySelector('.footer'));

        document.body.classList.add('product-detail-ready');
    }

    function init() {
        const container = document.getElementById('product-detail-container');
        if (!container) return;
        const products = Array.isArray(window.PRODUCT_DATA) ? window.PRODUCT_DATA : [];
        const product = products.find((item) => item.id === getProductId());
        if (!product) {
            container.innerHTML = `<div class="product-detail-error"><span>Ürün bulunamadı</span><h1>Aradığınız ürün bu seçkide yer almıyor.</h1><a href="products.html">Koleksiyona dön</a></div>`;
            return;
        }

        document.title = `${product.name} | Bakır Cosmetic`;
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.content = String(product.description || product.name).slice(0, 155);
        const schema = document.createElement('script');
        schema.type = 'application/ld+json';
        schema.textContent = JSON.stringify({
            '@context': 'https://schema.org', '@type': 'Product', name: product.name,
            description: product.description || undefined,
            image: getGallery(product).map((image) => new URL(image, window.location.href).href),
            brand: { '@type': 'Brand', name: product.brand || 'Bakır Cosmetic' },
            category: categoryLabels[product.category] || product.category
        });
        document.head.appendChild(schema);
        render(product, products);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
