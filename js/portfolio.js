/* ==========================================================================
   گالری نمونه‌کارها (صفحه اصلی و بایگانی زمانی)، فیلتر دوگانه، صفحه‌بندی و گالری مودال
   ========================================================================== */

(() => {
  const { PORTFOLIO_PROJECTS, FINISH_SWATCHES, SITE_CONFIG } = window.MehdiApp.data;

  // تعداد پروژه‌های نمایشی در هر مرحله در صفحه نمونه‌کارها (برای دکمه «نمایش پروژه‌های بیشتر»)
  const PROJECTS_PER_PAGE = 6;

  function toPersianDigits(num) {
    return String(num).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  }

  function getFocusableElements(container) {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hasAttribute('hidden') && el.offsetParent !== null);
  }

  function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    const focusables = getFocusableElements(container);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !container.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !container.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  }

  function setupBottomSheet({ backdropEl, sheetEl, closeBtnEl, onOpen, onClose }) {
    if (!backdropEl || !sheetEl) return null;
    let savedScrollY = 0;
    let isOpen = false;
    let lastTriggerEl = null;

    function open() {
      if (isOpen) return;
      isOpen = true;
      lastTriggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${savedScrollY}px`;
      document.body.style.width = '100%';
      backdropEl.classList.add('is-open');
      backdropEl.setAttribute('aria-hidden', 'false');
      onOpen?.();
      (closeBtnEl || getFocusableElements(sheetEl)[0])?.focus({ preventScroll: true });
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      backdropEl.classList.remove('is-open');
      backdropEl.setAttribute('aria-hidden', 'true');
      sheetEl.style.transform = '';
      backdropEl.style.opacity = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, savedScrollY);
      onClose?.();
      if (lastTriggerEl && document.contains(lastTriggerEl)) {
        lastTriggerEl.focus({ preventScroll: true });
      }
      lastTriggerEl = null;
    }

    closeBtnEl?.addEventListener('click', close);
    backdropEl.addEventListener('click', (e) => {
      if (e.target === backdropEl) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        close();
      } else {
        trapFocus(sheetEl, e);
      }
    });

    // Swipe-down-to-close with 1:1 tracking
    let startY = 0;
    let currentDy = 0;
    let startTime = 0;
    let dragging = false;

    const scrollBody = sheetEl.querySelector('.bottom-sheet-body, .filter-group-inner');

    sheetEl.addEventListener(
      'touchstart',
      (e) => {
        if (!isOpen || e.touches.length !== 1) return;
        const fromHandle = e.target.closest('.bottom-sheet-handle-area, .bottom-sheet-header');
        const atTopOfBody = !scrollBody || scrollBody.scrollTop <= 0;
        if (!fromHandle && !atTopOfBody) return;
        startY = e.touches[0].clientY;
        currentDy = 0;
        startTime = Date.now();
        dragging = true;
      },
      { passive: true }
    );

    sheetEl.addEventListener(
      'touchmove',
      (e) => {
        if (!dragging || !e.touches.length) return;
        const dy = e.touches[0].clientY - startY;
        if (dy <= 0) {
          currentDy = 0;
          sheetEl.classList.remove('is-swiping');
          sheetEl.style.transform = '';
          backdropEl.style.opacity = '';
          return;
        }
        currentDy = dy;
        sheetEl.classList.add('is-swiping');
        sheetEl.style.transform = `translateY(${dy}px)`;
        const progress = Math.min(1, dy / 320);
        backdropEl.style.opacity = String(Math.max(0.15, 1 - progress * 0.85));
      },
      { passive: true }
    );

    sheetEl.addEventListener(
      'touchend',
      () => {
        if (!dragging) return;
        dragging = false;
        sheetEl.classList.remove('is-swiping');
        const elapsed = Math.max(1, Date.now() - startTime);
        const velocity = currentDy / elapsed;
        if (currentDy > 90 || velocity > 0.45) {
          close();
        } else {
          sheetEl.style.transform = '';
          backdropEl.style.opacity = '';
        }
        currentDy = 0;
      },
      { passive: true }
    );

    return { open, close, isOpen: () => isOpen };
  }

  function buildWhatsAppUrl(message) {
    const cleanPhone = SITE_CONFIG.whatsappPhone.replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function buildCallUrl() {
    const cleanPhone = SITE_CONFIG.phoneNumber.replace(/\s+/g, '');
    return `tel:${cleanPhone}`;
  }

  async function copyQuietly(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  const CHANNEL_LABELS = {
    whatsapp: 'ارسال درخواست در واتساپ',
    bale: 'ارسال درخواست در بله',
    rubika: 'ارسال درخواست در روبیکا',
  };

  function setupChannelPicker({ rootEl, getMessage, feedbackEl, validateFn, onChannelChange }) {
    if (!rootEl) return;
    let selectedChannel = 'whatsapp';
    const buttons = rootEl.querySelectorAll('.segmented-btn');
    const submitBtn = rootEl.querySelector('.channel-submit-btn');
    const submitTextEl = submitBtn?.querySelector('.channel-submit-text');

    function updateLabel() {
      const label = CHANNEL_LABELS[selectedChannel] || CHANNEL_LABELS.whatsapp;
      if (submitTextEl) {
        submitTextEl.textContent = label;
      } else if (submitBtn) {
        submitBtn.textContent = label;
      }
      if (typeof onChannelChange === 'function') {
        onChannelChange(selectedChannel);
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedChannel = btn.dataset.channel || 'whatsapp';
        buttons.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('is-active', isCurrent);
          b.setAttribute('aria-pressed', String(isCurrent));
        });
        updateLabel();
        if (feedbackEl) feedbackEl.textContent = '';
      });
    });

    async function dispatchChannel() {
      if (validateFn && !validateFn()) return;
      const msg = getMessage();

      if (selectedChannel === 'whatsapp') {
        window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
      } else if (selectedChannel === 'bale' || selectedChannel === 'rubika') {
        await copyQuietly(msg);
        if (feedbackEl) {
          feedbackEl.textContent = 'متن درخواست آماده شد؛ در صفحه چت فقط Paste کنید.';
        }
        const targetUrl = selectedChannel === 'bale' ? SITE_CONFIG.baleUrl : SITE_CONFIG.rubikaUrl;
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }
    }

    if (submitBtn && submitBtn.type !== 'submit') {
      submitBtn.addEventListener('click', dispatchChannel);
    }

    updateLabel();
    return { dispatchChannel };
  }

  function prioritizeLandscapeFirst(items) {
    const firstLandscapeIdx = items.findIndex((p) => p.orientation !== 'portrait');
    if (firstLandscapeIdx <= 0) return items;
    const reordered = [...items];
    const [landscapeLead] = reordered.splice(firstLandscapeIdx, 1);
    reordered.unshift(landscapeLead);
    return reordered;
  }

  function getDisplayProjectData(project, spaceFilter = 'all') {
    const isSpaceScoped = Boolean(
      spaceFilter &&
        spaceFilter !== 'all' &&
        spaceFilter !== 'fullUnit' &&
        spaceFilter !== 'beforeAfter'
    );
    if (!isSpaceScoped) {
      return {
        images: project.images || [],
        indexedImages: (project.images || []).map((img, idx) => ({ ...img, _origIdx: idx })),
        leadIdx: 0,
        title: project.title,
        summary: project.summary,
        finish: project.finish,
        spaceLabel: project.spaceLabel,
        materialLabel: project.materialLabel,
        isSpaceScoped: false,
      };
    }

    const indexedImages = [];
    (project.images || []).forEach((img, idx) => {
      if (img.space === spaceFilter) {
        indexedImages.push({ ...img, _origIdx: idx });
      }
    });

    const hasScopedImages = indexedImages.length > 0;
    const finalIndexed = hasScopedImages
      ? indexedImages
      : (project.images || []).map((img, idx) => ({ ...img, _origIdx: idx }));
    const meta = project.spaceMeta?.[spaceFilter];

    return {
      images: finalIndexed,
      indexedImages: finalIndexed,
      leadIdx: finalIndexed[0]?._origIdx ?? 0,
      title: meta?.title || project.title,
      summary: meta?.summary || project.summary,
      finish: meta?.finish || project.finish,
      spaceLabel: meta?.spaceLabel || project.spaceLabel,
      materialLabel: meta?.materialLabel || project.materialLabel,
      isSpaceScoped: hasScopedImages || Boolean(meta),
    };
  }

  function renderProjectCard(project, spaceFilter = 'all') {
    const view = getDisplayProjectData(project, spaceFilter);
    const cover = view.images[0] || {
      src: 'assets/portfolio/kitchen-white-oak-island/01.webp',
      caption: view.title,
    };
    const photoCount = toPersianDigits(view.images.length);
    const isPortrait = cover.orientation
      ? cover.orientation === 'portrait'
      : project.orientation === 'portrait';
    const altText =
      cover.caption && cover.caption !== view.title
        ? `${view.title} — ${cover.caption}`
        : view.title;
    const focalStyle = project.coverPosition ? ` style="object-position: ${project.coverPosition};"` : '';
    const fullUnitText = view.isSpaceScoped ? 'بخشی از پروژه کامل واحد' : 'پروژه کامل واحد';

    return `
      <article class="project-card" data-project-id="${project.id}" data-lead-slide="${view.leadIdx}" data-space-filter="${view.isSpaceScoped ? spaceFilter : ''}" tabindex="0" role="button" aria-label="مشاهده گالری ${view.title}">
        <div class="project-media ${isPortrait ? 'is-portrait' : ''}">
          <img
            src="${cover.src}"
            alt="${altText}"
            loading="lazy"
            decoding="async"
            width="800"
            height="${isPortrait ? 1000 : 600}"${focalStyle}
          />
          <span class="project-space-tag">${view.spaceLabel} · ${view.materialLabel}</span>
          ${project.isFullUnit ? `<span class="fullunit-badge">${fullUnitText}</span>` : ''}
          ${project.beforeAfter ? '<span class="ba-badge">قبل و بعد</span>' : ''}
        </div>
        <div class="project-body">
          <span class="project-date-meta">${photoCount} تصویر</span>
          <h3 class="project-title">${view.title}</h3>
          <div class="project-specs">
            <span class="spec-chip">${project.dimensions}</span>
            <span class="spec-chip">مغزی: ${project.core.split('(')[0].trim()}</span>
          </div>
          <div class="project-footer">
            <span>مشاهده آلبوم و مشخصات فنی</span>
            <span aria-hidden="true">←</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderArchivePeekCard() {
    const count = toPersianDigits(PORTFOLIO_PROJECTS.length);
    return `
      <a href="portfolio.html" class="home-archive-peek-card" aria-label="مشاهده همه ${count} پروژه">
        <span class="home-archive-peek-circle" aria-hidden="true">
          <svg class="home-archive-peek-arrow" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </span>
        <span class="home-archive-peek-label">مشاهده همه</span>
        <span class="home-archive-peek-count">${count} پروژه</span>
      </a>
    `;
  }

  function renderEditorialProjectRow(project, spaceFilter = 'all') {
    const view = getDisplayProjectData(project, spaceFilter);
    const cover = view.images[0] || {
      src: 'assets/portfolio/kitchen-white-oak-island/01.webp',
      caption: view.title,
    };
    const photoCount = toPersianDigits(view.images.length);
    const hasVideo = view.images.some((item) => item.type === 'video');
    const mediaBadge = hasVideo ? `${photoCount} فایل (همراه با ویدیو)` : `${photoCount} تصویر`;
    const sideThumbs = view.indexedImages.slice(0, 3);
    const extraCount = view.images.length - 3;
    const isPortrait = cover.orientation
      ? cover.orientation === 'portrait'
      : project.orientation === 'portrait';
    const isPortraitDiptych =
      !project.isFullUnit &&
      isPortrait &&
      view.images.length >= 2 &&
      view.images[0]?.type !== 'video' &&
      view.images[1]?.type !== 'video';
    const isPortraitSingle = isPortrait && !isPortraitDiptych;
    const hideSideThumbs =
      view.images.length === 1 || (isPortraitDiptych && view.images.length === 2);
    const altText =
      cover.caption && cover.caption !== view.title
        ? `${view.title} — ${cover.caption}`
        : view.title;

    const rowClasses = [
      'editorial-project-row',
      isPortraitDiptych ? 'is-portrait-diptych' : '',
      isPortraitSingle ? 'is-portrait-single' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const secondSlide = view.images[1];
    const secondAlt =
      secondSlide?.caption && secondSlide.caption !== view.title
        ? `${view.title} — ${secondSlide.caption}`
        : view.title;

    const mainMediaHtml = isPortraitDiptych
      ? `
          <div
            class="editorial-main-media is-portrait is-portrait-diptych"
            role="button"
            tabindex="0"
            aria-label="باز کردن آلبوم کامل ${view.title}"
          >
            <div class="editorial-diptych-frame">
              <img
                class="editorial-main-img"
                src="${cover.src}"
                alt="${altText}"
                loading="lazy"
                decoding="async"
                width="600"
                height="800"
              />
            </div>
            <div class="editorial-diptych-frame">
              <img
                src="${secondSlide.src}"
                alt="${secondAlt}"
                loading="lazy"
                decoding="async"
                width="600"
                height="800"
              />
            </div>
          </div>`
      : `
          <div
            class="editorial-main-media ${isPortrait ? 'is-portrait' : ''}"
            role="button"
            tabindex="0"
            aria-label="باز کردن آلبوم کامل ${view.title}"
          >
            <img
              class="editorial-main-img"
              src="${cover.src}"
              alt="${altText}"
              loading="lazy"
              decoding="async"
              width="800"
              height="${isPortrait ? 1000 : 600}"
            />
          </div>`;

    const fullUnitText = view.isSpaceScoped ? 'بخشی از پروژه کامل واحد' : 'پروژه کامل واحد';

    return `
      <article class="${rowClasses}" data-project-id="${project.id}" data-active-slide="${view.leadIdx}" data-space-filter="${view.isSpaceScoped ? spaceFilter : ''}">
        <div class="editorial-media-showcase ${hideSideThumbs ? 'is-single-photo' : ''}">
          ${mainMediaHtml}

          ${
            hideSideThumbs
              ? ''
              : `<div class="editorial-side-thumbs" role="group" aria-label="پیش‌نمایش زاویه‌های ${view.title}">
            ${sideThumbs
              .map((img, idx) => {
                const origIdx = img._origIdx ?? idx;
                const isVideo = img.type === 'video';
                const isMoreTile = idx === 2 && extraCount > 0;
                const openInModal = isMoreTile || isVideo;
                const thumbSrc = isVideo ? img.poster || cover.src : img.src;
                return `
                  <button
                    type="button"
                    class="editorial-thumb-btn ${idx === 0 ? 'is-active' : ''}"
                    data-thumb-idx="${origIdx}"
                    data-open-modal="${openInModal ? 'true' : 'false'}"
                    aria-label="${isMoreTile ? `مشاهده ${toPersianDigits(extraCount)} مورد بیشتر` : isVideo ? 'پخش ویدیو پروژه' : `نمایش زاویه ${toPersianDigits(idx + 1)}`}"
                  >
                    <img src="${thumbSrc}" alt="${img.caption || view.title}" loading="lazy" decoding="async" width="120" height="90" />
                    ${isMoreTile ? `<span class="editorial-more-badge">+${toPersianDigits(extraCount)}</span>` : isVideo ? '<span class="modal-thumb-play" aria-hidden="true">▶</span>' : ''}
                  </button>
                `;
              })
              .join('')}
          </div>`
          }
        </div>

        <div class="editorial-info-panel">
          <div class="editorial-meta-top">
            <span class="editorial-badge">${view.spaceLabel} · ${view.materialLabel}</span>
            ${project.isFullUnit ? `<span class="fullunit-badge fullunit-badge--inline">${fullUnitText}</span>` : ''}
            ${project.beforeAfter ? '<span class="ba-badge ba-badge--inline">قبل و بعد</span>' : ''}
            <span class="project-date-meta">${mediaBadge}</span>
          </div>

          <h3 class="project-title">${view.title}</h3>

          <div class="project-specs">
            <span class="spec-chip">${project.dimensions}</span>
            <span class="spec-chip">مغزی: ${project.core.split('(')[0].trim()}</span>
            <span class="spec-chip">رنگ: ${view.finish.split('+')[0].trim()}</span>
          </div>

          <p class="editorial-summary">${view.summary}</p>

          <div class="editorial-cta-row">
            <button type="button" class="btn btn--secondary editorial-open-modal-btn">
              مشاهده مشخصات فنی و آلبوم کامل ←
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function initPortfolio() {
    const grid = document.getElementById('portfolio-grid');
    const countBadge = document.getElementById('portfolio-count');
    const mobileCountBadge = document.getElementById('mobile-portfolio-count');
    const filterGroup = document.getElementById('portfolio-filter-group');
    const mobileFilterToggle = document.getElementById('mobile-filter-toggle');
    const mobileFilterBadge = document.getElementById('mobile-filter-badge');
    const mobileViewToggle = document.getElementById('mobile-view-toggle');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    const filterSheetBackdrop = document.getElementById('filter-sheet-backdrop');
    const filterSheetClose = document.getElementById('filter-sheet-close');
    const filterSheetApply = document.getElementById('filter-sheet-apply');
    const filterSheetReset = document.getElementById('filter-sheet-reset');
    const loadMoreWrap = document.getElementById('load-more-wrap');
    const loadMoreBtn = document.getElementById('load-more-btn');
    const spaceButtons = document.querySelectorAll('.filter-btn[data-filter-type="space"]');
    const quickChipButtons = document.querySelectorAll('.mobile-quick-chip[data-quick-space]');
    const materialButtons = document.querySelectorAll('.filter-btn[data-filter-type="material"]');
    const viewButtons = document.querySelectorAll('.segmented-btn[data-view-mode]');
    const modalBackdrop = document.getElementById('project-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    if (!grid) return;

    const isFeaturedOnly = grid.dataset.featured === 'true';
    let activeSpace = 'all';
    let activeMaterial = 'all';
    let activeView = window.matchMedia('(max-width: 768px)').matches ? 'grid' : 'editorial';
    let visibleLimit = PROJECTS_PER_PAGE;

    function syncSpaceButtonsUI() {
      spaceButtons.forEach((b) => b.classList.toggle('is-active', (b.dataset.filter || 'all') === activeSpace));
      quickChipButtons.forEach((c) => c.classList.toggle('is-active', (c.dataset.quickSpace || 'all') === activeSpace));
    }

    function syncFilterControlsUI() {
      const activeCount =
        (activeSpace !== 'all' ? 1 : 0) +
        (activeMaterial !== 'all' ? 1 : 0);
      if (mobileFilterBadge) {
        mobileFilterBadge.textContent = toPersianDigits(activeCount);
        mobileFilterBadge.hidden = activeCount === 0;
      }
      if (clearFiltersBtn) {
        clearFiltersBtn.hidden = activeCount === 0;
      }
    }

    function syncViewToggleUI() {
      viewButtons.forEach((b) => {
        const isCurrent = (b.dataset.viewMode || 'editorial') === activeView;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-pressed', String(isCurrent));
      });
      if (mobileViewToggle) {
        mobileViewToggle.dataset.view = activeView;
      }
    }

    // مرتب‌سازی از جدیدترین به قدیمی‌ترین بر اساس sortDate
    const sortedProjects = [...PORTFOLIO_PROJECTS].sort((a, b) =>
      b.sortDate.localeCompare(a.sortDate)
    );

    function updateImageOrientation(img) {
      if (!img) return;
      const container = img.closest('.editorial-main-media, .project-media');
      if (!container) return;
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        container.classList.toggle('is-portrait', img.naturalHeight > img.naturalWidth);
      }
    }

    function bindOrientationListeners(scopeEl) {
      if (!scopeEl) return;
      scopeEl.querySelectorAll('.editorial-main-img, .project-media img').forEach((img) => {
        if (img.dataset.orientationBound !== 'true') {
          img.dataset.orientationBound = 'true';
          img.addEventListener('load', () => updateImageOrientation(img));
        }
        if (img.complete && img.naturalWidth > 0) {
          updateImageOrientation(img);
        }
      });
    }

    let renderedCount = 0;

    function renderProjects({ append = false } = {}) {
      if (isFeaturedOnly) {
        const featured = prioritizeLandscapeFirst(sortedProjects.filter((p) => p.featured));
        grid.innerHTML = featured.map(renderProjectCard).join('') + renderArchivePeekCard();
        bindOrientationListeners(grid);
        return;
      }

      const filtered = sortedProjects.filter((p) => {
        const matchSpace =
          activeSpace === 'all' ||
          (activeSpace === 'beforeAfter'
            ? Boolean(p.beforeAfter)
            : activeSpace === 'fullUnit'
              ? Boolean(p.isFullUnit)
              : Array.isArray(p.spaces)
                ? p.spaces.includes(activeSpace)
                : p.space === activeSpace);
        const matchMaterial =
          activeMaterial === 'all' ||
          (Array.isArray(p.materials)
            ? p.materials.includes(activeMaterial)
            : p.materialTag === activeMaterial);
        return matchSpace && matchMaterial;
      });

      const countText = `${toPersianDigits(filtered.length)} پروژه`;
      if (countBadge) {
        countBadge.textContent = countText;
      }
      if (mobileCountBadge) {
        mobileCountBadge.textContent = countText;
      }
      if (filterSheetApply) {
        filterSheetApply.textContent = `مشاهده ${countText}`;
      }
      syncFilterControlsUI();
      syncViewToggleUI();

      if (filtered.length === 0) {
        renderedCount = 0;
        grid.innerHTML = `
          <div style="padding: 2.5rem; text-align: center; background: var(--bg-surface); border-radius: var(--radius-md);">
            <p class="section-desc">پروژه‌ای با این ترکیب فیلتر پیدا نشد. فیلترها را روی «همه» بگذارید.</p>
          </div>
        `;
        if (loadMoreWrap) loadMoreWrap.style.display = 'none';
        return;
      }

      const visibleProjects = filtered.slice(0, visibleLimit);
      const listSelector = activeView === 'grid' ? '.portfolio-grid--compact' : '.editorial-list';
      const existingList = append ? grid.querySelector(listSelector) : null;

      if (append && existingList && renderedCount < visibleProjects.length) {
        const prevCount = existingList.children.length;
        const newProjects = visibleProjects.slice(renderedCount);
        const markup =
          activeView === 'grid'
            ? newProjects.map((p) => renderProjectCard(p, activeSpace)).join('')
            : newProjects.map((p) => renderEditorialProjectRow(p, activeSpace)).join('');
        existingList.insertAdjacentHTML('beforeend', markup);
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          Array.from(existingList.children)
            .slice(prevCount)
            .forEach((el, idx) => {
              el.classList.add('is-appended-enter');
              el.style.animationDelay = `${Math.min(idx, 5) * 45}ms`;
            });
        }
      } else {
        if (activeView === 'grid') {
          grid.innerHTML = `
            <div class="portfolio-grid--compact">
              ${visibleProjects.map((p) => renderProjectCard(p, activeSpace)).join('')}
            </div>
          `;
        } else {
          grid.innerHTML = `
            <div class="editorial-list">
              ${visibleProjects.map((p) => renderEditorialProjectRow(p, activeSpace)).join('')}
            </div>
          `;
        }
      }

      renderedCount = visibleProjects.length;
      bindOrientationListeners(grid);

      if (loadMoreWrap) {
        loadMoreWrap.style.display = filtered.length > visibleLimit ? 'flex' : 'none';
      }
    }

    // وضعیت گالری چندتصویری داخل مودال
    let activeProject = null;
    let activeSlideIndex = 0;
    let activeSectionFilter = '__ALL__';
    let isBeforeAfterMode = false;

    function getActiveBeforeAfter(project, slideIndex, sectionFilter) {
      if (!project) return null;
      if (project.sectionBeforeAfter) {
        const resolvedSection =
          sectionFilter && sectionFilter !== '__ALL__' && !sectionFilter.startsWith('space:')
            ? sectionFilter
            : project.images[slideIndex]?.spaceLabel;
        if (resolvedSection) {
          return Object.prototype.hasOwnProperty.call(project.sectionBeforeAfter, resolvedSection)
            ? project.sectionBeforeAfter[resolvedSection] || null
            : null;
        }
      }
      return project.beforeAfter || null;
    }

    function getVisibleSlideIndices(project, sectionFilter) {
      if (!project?.images?.length) return [];
      const indices = [];
      project.images.forEach((img, idx) => {
        if (!sectionFilter || sectionFilter === '__ALL__') {
          indices.push(idx);
        } else if (sectionFilter.startsWith('space:')) {
          const sp = sectionFilter.slice(6);
          if (img.space === sp) indices.push(idx);
        } else if (img.spaceLabel === sectionFilter) {
          indices.push(idx);
        }
      });
      return indices.length ? indices : project.images.map((_, idx) => idx);
    }

    function syncModalMetaForView(project, sectionFilter) {
      if (!project) return;
      const spaceKey = sectionFilter?.startsWith('space:')
        ? sectionFilter.slice(6)
        : sectionFilter && sectionFilter !== '__ALL__'
          ? project.images.find((im) => im.spaceLabel === sectionFilter)?.space || ''
          : '';
      const view = getDisplayProjectData(project, spaceKey || 'all');
      document.getElementById('modal-tag').textContent = `${view.spaceLabel} · ${project.dimensions}`;
      document.getElementById('modal-title').textContent = view.title;
      document.getElementById('modal-summary').textContent = view.summary;
      document.getElementById('modal-finish').textContent = view.finish;
    }

    function syncModalBeforeAfterBar(baPair) {
      const modeBar = document.getElementById('modal-mode-bar');
      const baStage = document.getElementById('modal-ba-stage');
      const baAfterImg = document.getElementById('modal-ba-after');
      const baBeforeImg = document.getElementById('modal-ba-before');
      if (baPair && modeBar && baStage) {
        modeBar.hidden = false;
        if (baAfterImg) baAfterImg.src = baPair.after;
        if (baBeforeImg) baBeforeImg.src = baPair.before;
        const modalBeforeLabel = baStage.querySelector('.ba-label--before');
        const modalAfterLabel = baStage.querySelector('.ba-label--after');
        if (modalBeforeLabel) modalBeforeLabel.textContent = baPair.beforeLabel || 'قبل از اجرا';
        if (modalAfterLabel) modalAfterLabel.textContent = baPair.afterLabel || 'بعد از اجرا';
      } else {
        if (modeBar) modeBar.hidden = true;
        if (baStage) baStage.hidden = true;
      }
    }

    function setModalBeforeAfterMode(enabled) {
      const baPair = getActiveBeforeAfter(activeProject, activeSlideIndex, activeSectionFilter);
      isBeforeAfterMode = Boolean(enabled && baPair);
      syncModalBeforeAfterBar(baPair);
      const baStage = document.getElementById('modal-ba-stage');
      const baModeBtn = document.getElementById('modal-mode-ba');
      const galleryModeBtn = document.getElementById('modal-mode-gallery');
      const imgEl = document.getElementById('modal-img');
      const bgEl = document.getElementById('modal-stage-bg');
      const dialogEl = modalBackdrop?.querySelector('.modal-dialog');
      const videoEl = document.getElementById('modal-video');
      const fullscreenBtn = document.getElementById('modal-fullscreen-btn');
      const prevBtn = document.getElementById('modal-prev-btn');
      const nextBtn = document.getElementById('modal-next-btn');
      const counterEl = document.getElementById('modal-photo-counter');
      const overlayEl = document.querySelector('.modal-stage-overlay');

      if (baModeBtn) {
        baModeBtn.classList.toggle('is-active', isBeforeAfterMode);
        baModeBtn.setAttribute('aria-selected', String(isBeforeAfterMode));
      }
      if (galleryModeBtn) {
        galleryModeBtn.classList.toggle('is-active', !isBeforeAfterMode);
        galleryModeBtn.setAttribute('aria-selected', String(!isBeforeAfterMode));
      }

      if (isBeforeAfterMode) {
        const bgEl = document.getElementById('modal-stage-bg');
        if (bgEl) bgEl.hidden = true;
        if (imgEl) imgEl.hidden = true;
        if (dialogEl) dialogEl.classList.remove('is-portrait');
        if (videoEl) {
          videoEl.pause();
          videoEl.hidden = true;
        }
        if (fullscreenBtn) fullscreenBtn.hidden = false;
        if (prevBtn) prevBtn.hidden = true;
        if (nextBtn) nextBtn.hidden = true;
        if (counterEl) counterEl.hidden = true;
        if (overlayEl) overlayEl.hidden = true;
        if (baStage) {
          baStage.hidden = false;
          initBeforeAfterSlider(baStage);
          baStage.setSliderPosition?.(50);
        }
      } else {
        if (baStage) baStage.hidden = true;
        if (prevBtn) prevBtn.hidden = false;
        if (nextBtn) nextBtn.hidden = false;
        if (counterEl) counterEl.hidden = false;
        if (overlayEl) overlayEl.hidden = false;
        renderModalSlide();
      }
    }

    const preloadedUrls = new Set();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function preloadAdjacentSlides(slides, index) {
      if (!slides || slides.length <= 1) return;
      const total = slides.length;
      [ (index + 1) % total, (index - 1 + total) % total ].forEach((idx) => {
        const item = slides[idx];
        const url = item?.type === 'video' ? item.poster : item?.src;
        if (url && !preloadedUrls.has(url)) {
          preloadedUrls.add(url);
          const pre = new Image();
          pre.src = url;
        }
      });
    }

    function animateImageSwap(el) {
      if (!el || prefersReducedMotion) return;
      el.classList.add('is-switching');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.classList.remove('is-switching');
        });
      });
    }

    function scrollHorizontalStripToItem(stripEl, itemEl) {
      if (!stripEl || !itemEl) return;
      const stripRect = stripEl.getBoundingClientRect();
      const itemRect = itemEl.getBoundingClientRect();
      const delta = itemRect.left + itemRect.width / 2 - (stripRect.left + stripRect.width / 2);
      stripEl.scrollTo({ left: stripEl.scrollLeft + delta, behavior: 'smooth' });
    }

    function renderModalSlide() {
      if (!activeProject || isBeforeAfterMode) return;
      const slides = activeProject.images;
      const slide = slides[activeSlideIndex] || slides[0];

      const imgEl = document.getElementById('modal-img');
      const bgEl = document.getElementById('modal-stage-bg');
      const dialogEl = modalBackdrop?.querySelector('.modal-dialog');
      if (dialogEl) dialogEl.scrollTop = 0;
      if (modalBackdrop) modalBackdrop.scrollTop = 0;
      const videoEl = document.getElementById('modal-video');
      const fullscreenBtn = document.getElementById('modal-fullscreen-btn');
      const counterEl = document.getElementById('modal-photo-counter');
      const captionEl = document.getElementById('modal-caption');
      const thumbsEl = document.getElementById('modal-thumbs');

      const syncModalPortrait = () => {
        if (!dialogEl || !imgEl || imgEl.hidden) return;
        if (imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
          dialogEl.classList.toggle('is-portrait', imgEl.naturalHeight > imgEl.naturalWidth);
        }
      };

      if (slide.type === 'video' && videoEl) {
        if (bgEl) bgEl.hidden = true;
        if (imgEl) imgEl.hidden = true;
        if (dialogEl) dialogEl.classList.remove('is-portrait');
        if (fullscreenBtn) fullscreenBtn.hidden = true;
        videoEl.hidden = false;
        if (videoEl.getAttribute('src') !== slide.src) {
          videoEl.src = slide.src;
        }
        videoEl.poster = slide.poster || slides[0]?.src || '';
      } else {
        if (videoEl) {
          videoEl.pause();
          videoEl.hidden = true;
        }
        if (fullscreenBtn) fullscreenBtn.hidden = false;
        if (bgEl) {
          bgEl.hidden = false;
          if (bgEl.getAttribute('src') !== slide.src) {
            bgEl.src = slide.src;
          }
        }
        if (imgEl) {
          imgEl.hidden = false;
          imgEl.onload = syncModalPortrait;
          if (imgEl.getAttribute('src') !== slide.src) {
            animateImageSwap(imgEl);
            imgEl.src = slide.src;
          } else {
            syncModalPortrait();
          }
          if (imgEl.complete && imgEl.naturalWidth > 0) {
            syncModalPortrait();
          }
          imgEl.alt = slide.caption || activeProject.title;
        }
      }

      preloadAdjacentSlides(slides, activeSlideIndex);

      const visibleIndices = getVisibleSlideIndices(activeProject, activeSectionFilter);
      const visiblePos = Math.max(0, visibleIndices.indexOf(activeSlideIndex));

      if (counterEl) {
        counterEl.textContent = `${toPersianDigits(visiblePos + 1)} از ${toPersianDigits(visibleIndices.length)}`;
      }
      if (captionEl) {
        const text = slide.caption || '';
        captionEl.textContent = text;
        captionEl.hidden = !text;
      }
      if (thumbsEl) {
        thumbsEl.querySelectorAll('.modal-thumb-btn').forEach((btn, idx) => {
          const isCurrent = idx === activeSlideIndex;
          btn.classList.toggle('is-active', isCurrent);
          if (isCurrent) {
            scrollHorizontalStripToItem(thumbsEl, btn);
          }
        });
      }

      const sectionChipsEl = document.getElementById('modal-section-chips');
      if (sectionChipsEl && !sectionChipsEl.hidden) {
        const activeLabel =
          activeSectionFilter !== '__ALL__'
            ? activeSectionFilter
            : slide.spaceLabel || '';
        sectionChipsEl.querySelectorAll('.modal-section-chip').forEach((chip) => {
          const label = chip.dataset.sectionLabel;
          const isActiveChip =
            label === '__ALL__' ? activeSectionFilter === '__ALL__' : label === activeLabel;
          chip.classList.toggle('is-active', isActiveChip);
          if (isActiveChip) {
            scrollHorizontalStripToItem(sectionChipsEl, chip);
          }
        });
      }

      const baPair = getActiveBeforeAfter(activeProject, activeSlideIndex, activeSectionFilter);
      syncModalBeforeAfterBar(baPair);

      syncLightbox();
    }

    const lightboxBackdrop = document.getElementById('modal-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');

    const lightboxBaStage = document.getElementById('lightbox-ba-stage');
    const lightboxBaAfter = document.getElementById('lightbox-ba-after');
    const lightboxBaBefore = document.getElementById('lightbox-ba-before');
    const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
    const lightboxNextBtn = document.getElementById('lightbox-next-btn');

    function syncLightbox() {
      if (!lightboxBackdrop?.classList.contains('is-open') || !activeProject) return;
      const baPair = getActiveBeforeAfter(activeProject, activeSlideIndex, activeSectionFilter);
      if (isBeforeAfterMode && baPair && lightboxBaStage) {
        if (lightboxImg) lightboxImg.hidden = true;
        if (lightboxPrevBtn) lightboxPrevBtn.hidden = true;
        if (lightboxNextBtn) lightboxNextBtn.hidden = true;
        lightboxBaStage.hidden = false;
        if (lightboxBaAfter) lightboxBaAfter.src = baPair.after;
        if (lightboxBaBefore) lightboxBaBefore.src = baPair.before;
        const lbBeforeLabel = lightboxBaStage.querySelector('.ba-label--before');
        const lbAfterLabel = lightboxBaStage.querySelector('.ba-label--after');
        if (lbBeforeLabel) lbBeforeLabel.textContent = baPair.beforeLabel || 'قبل از اجرا';
        if (lbAfterLabel) lbAfterLabel.textContent = baPair.afterLabel || 'بعد از اجرا';
        initBeforeAfterSlider(lightboxBaStage);
        lightboxBaStage.setSliderPosition?.(50);
        if (lightboxCaption) lightboxCaption.textContent = 'مقایسه قبل و بعد از اجرا (دستگیره را بکشید)';
        if (lightboxCounter) lightboxCounter.textContent = 'قبل و بعد';
        return;
      }

      if (lightboxBaStage) lightboxBaStage.hidden = true;
      if (lightboxImg) lightboxImg.hidden = false;
      if (lightboxPrevBtn) lightboxPrevBtn.hidden = false;
      if (lightboxNextBtn) lightboxNextBtn.hidden = false;

      const slides = activeProject.images;
      const slide = slides[activeSlideIndex] || slides[0];
      const imgSrc = slide.type === 'video' ? slide.poster || slides[0]?.src : slide.src;
      if (lightboxImg) {
        const nextSrc = imgSrc || '';
        if (lightboxImg.getAttribute('src') !== nextSrc) {
          animateImageSwap(lightboxImg);
          lightboxImg.src = nextSrc;
        }
        lightboxImg.alt = slide.caption || activeProject.title;
      }
      if (lightboxCaption) lightboxCaption.textContent = slide.caption || '';
      if (lightboxCounter) {
        lightboxCounter.textContent = `${toPersianDigits(activeSlideIndex + 1)} از ${toPersianDigits(slides.length)}`;
      }
    }

    let lastLightboxTrigger = null;
    let lastModalTrigger = null;

    function openLightbox() {
      if (!lightboxBackdrop || !activeProject) return;
      const slide = activeProject.images[activeSlideIndex];
      if (!isBeforeAfterMode && slide?.type === 'video') return;
      lastLightboxTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      lightboxBackdrop.classList.add('is-open');
      lightboxBackdrop.setAttribute('aria-hidden', 'false');
      syncLightbox();
      document.getElementById('lightbox-close-btn')?.focus();
    }

    function closeLightbox() {
      if (!lightboxBackdrop) return;
      const wasOpen = lightboxBackdrop.classList.contains('is-open');
      lightboxBackdrop.classList.remove('is-open');
      lightboxBackdrop.setAttribute('aria-hidden', 'true');
      if (wasOpen && lastLightboxTrigger && document.contains(lastLightboxTrigger)) {
        lastLightboxTrigger.focus({ preventScroll: true });
      }
      lastLightboxTrigger = null;
    }

    function stepSlide(delta) {
      if (!activeProject || activeProject.images.length <= 1) return;
      const visibleIndices = getVisibleSlideIndices(activeProject, activeSectionFilter);
      if (visibleIndices.length <= 1) return;
      const currentPos = Math.max(0, visibleIndices.indexOf(activeSlideIndex));
      const nextPos = (currentPos + delta + visibleIndices.length) % visibleIndices.length;
      activeSlideIndex = visibleIndices[nextPos];
      renderModalSlide();
    }

    function openProjectModal(projectId, initialSlide = 0, spaceFilter = '') {
      const project = PORTFOLIO_PROJECTS.find((p) => p.id === projectId);
      if (!project || !modalBackdrop) return;

      lastModalTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      activeProject = project;
      activeSlideIndex = initialSlide >= 0 && initialSlide < project.images.length ? initialSlide : 0;

      if (spaceFilter && project.images.some((im) => im.space === spaceFilter)) {
        const matchingLabels = new Set(
          project.images.filter((im) => im.space === spaceFilter && im.spaceLabel).map((im) => im.spaceLabel)
        );
        if (matchingLabels.size === 1) {
          activeSectionFilter = Array.from(matchingLabels)[0];
        } else {
          activeSectionFilter = `space:${spaceFilter}`;
        }
      } else {
        activeSectionFilter = '__ALL__';
      }

      syncModalMetaForView(project, activeSectionFilter);
      document.getElementById('modal-core').textContent = project.core;
      document.getElementById('modal-edge').textContent = project.edgeBand;
      document.getElementById('modal-hardware').textContent = project.hardware;
      document.getElementById('modal-lighting').textContent = project.lighting;

      const sectionChipsEl = document.getElementById('modal-section-chips');
      if (sectionChipsEl) {
        const sections = [];
        const seenLabels = new Set();
        project.images.forEach((img, idx) => {
          if (img.spaceLabel && !seenLabels.has(img.spaceLabel)) {
            seenLabels.add(img.spaceLabel);
            sections.push({ label: img.spaceLabel, firstIdx: idx });
          }
        });

        if (sections.length >= 2) {
          sectionChipsEl.hidden = false;
          const allChipHtml = `
            <button
              type="button"
              class="modal-section-chip ${activeSectionFilter === '__ALL__' ? 'is-active' : ''}"
              data-section-idx="0"
              data-section-label="__ALL__"
            >
              کل پروژه (${toPersianDigits(project.images.length)})
            </button>
          `;
          sectionChipsEl.innerHTML =
            allChipHtml +
            sections
              .map(
                (sec) => `
                <button
                  type="button"
                  class="modal-section-chip ${activeSectionFilter === sec.label ? 'is-active' : ''}"
                  data-section-idx="${sec.firstIdx}"
                  data-section-label="${sec.label}"
                >
                  ${sec.label}
                </button>
              `
              )
              .join('');

          sectionChipsEl.querySelectorAll('.modal-section-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
              const targetLabel = chip.dataset.sectionLabel || '__ALL__';
              activeSectionFilter = targetLabel;
              activeSlideIndex = Number(chip.dataset.sectionIdx) || 0;
              syncModalMetaForView(project, activeSectionFilter);
              if (thumbsEl) {
                thumbsEl.querySelectorAll('.modal-thumb-btn').forEach((tBtn, idx) => {
                  const slideLabel = project.images[idx]?.spaceLabel;
                  tBtn.hidden = targetLabel !== '__ALL__' && slideLabel !== targetLabel;
                });
              }
              renderModalSlide();
            });
          });
        } else {
          sectionChipsEl.hidden = true;
          sectionChipsEl.innerHTML = '';
        }
      }

      const thumbsEl = document.getElementById('modal-thumbs');
      if (thumbsEl) {
        const visibleSet = new Set(getVisibleSlideIndices(project, activeSectionFilter));
        thumbsEl.innerHTML = project.images
          .map((img, idx) => {
            const isVideo = img.type === 'video';
            const thumbSrc = isVideo ? img.poster || project.images[0]?.src : img.src;
            const isHiddenBySection = !visibleSet.has(idx);
            return `
            <button
              type="button"
              class="modal-thumb-btn ${idx === activeSlideIndex ? 'is-active' : ''}"
              data-slide-idx="${idx}"
              ${isHiddenBySection ? 'hidden' : ''}
              aria-label="${isVideo ? `ویدیو ${toPersianDigits(idx + 1)}` : `تصویر ${toPersianDigits(idx + 1)}`}"
            >
              <img src="${thumbSrc}" alt="${img.caption || project.title}" />
              ${isVideo ? '<span class="modal-thumb-play" aria-hidden="true">▶</span>' : ''}
            </button>
          `;
          })
          .join('');

        thumbsEl.querySelectorAll('.modal-thumb-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeSlideIndex = Number(btn.dataset.slideIdx) || 0;
            renderModalSlide();
          });
        });
      }

      syncModalBeforeAfterBar(getActiveBeforeAfter(project, activeSlideIndex, activeSectionFilter));

      setModalBeforeAfterMode(false);

      const summaryText =
        `سلام، درباره پروژه «${project.title}» (${project.spaceLabel} - ${project.dimensions}) از سایت ${SITE_CONFIG.brandName} مشاوره و استعلام می‌خواستم.\n` +
        `مغزی: ${project.core}\nرنگ: ${project.finish}`;

      const modalPickerEl = document.getElementById('modal-channel-picker');
      const modalFeedback = document.getElementById('modal-copy-feedback');
      if (modalFeedback) modalFeedback.textContent = '';

      if (modalPickerEl) {
        modalPickerEl.dataset.currentSummary = summaryText;
        if (!modalPickerEl.dataset.initialized) {
          setupChannelPicker({
            rootEl: modalPickerEl,
            getMessage: () => modalPickerEl.dataset.currentSummary || '',
            feedbackEl: modalFeedback,
          });
          modalPickerEl.dataset.initialized = 'true';
        }
      }

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
      modalBackdrop.scrollTop = 0;
      const dialogEl = modalBackdrop.querySelector('.modal-dialog');
      if (dialogEl) dialogEl.scrollTop = 0;
      const bodyEl = modalBackdrop.querySelector('.modal-body');
      if (bodyEl) bodyEl.scrollTop = 0;
      document.body.style.overflow = 'hidden';
      modalCloseBtn?.focus({ preventScroll: true });
    }

    function closeProjectModal() {
      if (!modalBackdrop) return;
      closeLightbox();
      const videoEl = document.getElementById('modal-video');
      if (videoEl) {
        videoEl.pause();
      }
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      activeProject = null;
      if (lastModalTrigger && document.contains(lastModalTrigger)) {
        lastModalTrigger.focus({ preventScroll: true });
      }
      lastModalTrigger = null;
    }

    document.getElementById('modal-mode-ba')?.addEventListener('click', () => {
      setModalBeforeAfterMode(true);
    });
    document.getElementById('modal-mode-gallery')?.addEventListener('click', () => {
      setModalBeforeAfterMode(false);
    });
    document.getElementById('modal-prev-btn')?.addEventListener('click', () => stepSlide(-1));
    document.getElementById('modal-next-btn')?.addEventListener('click', () => stepSlide(1));
    document.getElementById('modal-img')?.addEventListener('click', openLightbox);
    document.getElementById('modal-fullscreen-btn')?.addEventListener('click', openLightbox);

    const modalThumbsEl = document.getElementById('modal-thumbs');
    const modalSectionChipsEl = document.getElementById('modal-section-chips');
    [modalThumbsEl, modalSectionChipsEl].forEach((strip) => {
      strip?.addEventListener(
        'wheel',
        (e) => {
          if (strip.scrollWidth <= strip.clientWidth) return;
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.preventDefault();
            strip.scrollLeft += e.deltaY;
          }
        },
        { passive: false }
      );
    });
    document.getElementById('modal-thumbs-prev')?.addEventListener('click', () => {
      modalThumbsEl?.scrollBy({ left: 180, behavior: 'smooth' });
    });
    document.getElementById('modal-thumbs-next')?.addEventListener('click', () => {
      modalThumbsEl?.scrollBy({ left: -180, behavior: 'smooth' });
    });
    document.getElementById('lightbox-close-btn')?.addEventListener('click', closeLightbox);
    document.getElementById('lightbox-prev-btn')?.addEventListener('click', () => stepSlide(-1));
    document.getElementById('lightbox-next-btn')?.addEventListener('click', () => stepSlide(1));
    lightboxBackdrop?.addEventListener('click', (e) => {
      if (e.target === lightboxBackdrop || e.target.classList.contains('lightbox-stage')) {
        closeLightbox();
      }
    });

    function bindSwipeNavigation(stageEl) {
      if (!stageEl || stageEl.dataset.swipeBound === 'true') return;
      stageEl.dataset.swipeBound = 'true';
      let startX = 0;
      let startY = 0;
      let tracking = false;

      stageEl.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length !== 1) return;
          if (stageEl.classList.contains('modal-stage') && isBeforeAfterMode) return;
          if (e.target.closest('.ba-slider, .modal-stage-overlay, button, video')) return;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          tracking = true;
        },
        { passive: true }
      );

      stageEl.addEventListener(
        'touchend',
        (e) => {
          if (!tracking) return;
          tracking = false;
          if (!e.changedTouches.length) return;
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            stepSlide(dx > 0 ? -1 : 1);
          }
        },
        { passive: true }
      );
    }

    bindSwipeNavigation(document.querySelector('.modal-stage'));
    bindSwipeNavigation(document.querySelector('.lightbox-stage'));

    loadMoreBtn?.addEventListener('click', () => {
      visibleLimit += PROJECTS_PER_PAGE;
      renderProjects({ append: true });
    });

    spaceButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSpace = btn.dataset.filter || 'all';
        syncSpaceButtonsUI();
        visibleLimit = PROJECTS_PER_PAGE;
        renderProjects();
      });
    });

    quickChipButtons.forEach((chip) => {
      chip.addEventListener('click', () => {
        activeSpace = chip.dataset.quickSpace || 'all';
        syncSpaceButtonsUI();
        visibleLimit = PROJECTS_PER_PAGE;
        renderProjects();
      });
    });

    materialButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        materialButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeMaterial = btn.dataset.filter || 'all';
        visibleLimit = PROJECTS_PER_PAGE;
        renderProjects();
      });
    });

    viewButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeView = btn.dataset.viewMode || 'editorial';
        syncViewToggleUI();
        renderProjects();
      });
    });

    const filterSheet = setupBottomSheet({
      backdropEl: filterSheetBackdrop,
      sheetEl: filterGroup,
      closeBtnEl: filterSheetClose,
      onOpen: () => {
        mobileFilterToggle?.classList.add('is-open');
        mobileFilterToggle?.setAttribute('aria-expanded', 'true');
      },
      onClose: () => {
        mobileFilterToggle?.classList.remove('is-open');
        mobileFilterToggle?.setAttribute('aria-expanded', 'false');
      },
    });

    function resetAllFilters() {
      activeSpace = 'all';
      activeMaterial = 'all';
      visibleLimit = PROJECTS_PER_PAGE;
      syncSpaceButtonsUI();
      materialButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
      renderProjects();
    }

    const mobileFilterTopbar = document.querySelector('.mobile-filter-topbar');
    if (mobileFilterTopbar && 'IntersectionObserver' in window) {
      const sentinel = document.createElement('div');
      sentinel.setAttribute('aria-hidden', 'true');
      sentinel.style.cssText = 'height: 1px; width: 100%; pointer-events: none; margin-bottom: -1px;';
      mobileFilterTopbar.parentNode?.insertBefore(sentinel, mobileFilterTopbar);
      const stickyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            mobileFilterTopbar.classList.toggle('is-stuck', !entry.isIntersecting && entry.boundingClientRect.top < 64);
          });
        },
        { threshold: 0, rootMargin: '-64px 0px 0px 0px' }
      );
      stickyObserver.observe(sentinel);
    }

    mobileFilterToggle?.addEventListener('click', () => {
      if (filterSheet?.isOpen()) {
        filterSheet.close();
      } else {
        filterSheet?.open();
      }
    });

    filterSheetApply?.addEventListener('click', () => {
      filterSheet?.close();
    });

    filterSheetReset?.addEventListener('click', resetAllFilters);

    mobileViewToggle?.addEventListener('click', () => {
      activeView = activeView === 'editorial' ? 'grid' : 'editorial';
      syncViewToggleUI();
      renderProjects();
    });

    clearFiltersBtn?.addEventListener('click', resetAllFilters);

    grid.addEventListener('click', (e) => {
      // ۱. کلیک روی تامبنیل جانبی در ردیف ادیتوریال
      const thumbBtn = e.target.closest('.editorial-thumb-btn');
      if (thumbBtn) {
        const row = thumbBtn.closest('.editorial-project-row');
        if (!row) return;
        const project = PORTFOLIO_PROJECTS.find((p) => p.id === row.dataset.projectId);
        if (!project) return;

        const idx = Number(thumbBtn.dataset.thumbIdx) || 0;
        if (thumbBtn.dataset.openModal === 'true') {
          openProjectModal(project.id, idx, row.dataset.spaceFilter || '');
          return;
        }

        const slide = project.images[idx];
        const mainImg = row.querySelector('.editorial-main-img');
        if (slide && mainImg) {
          if (mainImg.getAttribute('src') !== slide.src) {
            animateImageSwap(mainImg);
            mainImg.src = slide.src;
          }
          mainImg.alt = slide.caption ? `${project.title} — ${slide.caption}` : project.title;
          if (mainImg.complete && mainImg.naturalWidth > 0) {
            updateImageOrientation(mainImg);
          }
          row.dataset.activeSlide = String(idx);
          row.querySelectorAll('.editorial-thumb-btn').forEach((btn) => {
            btn.classList.toggle('is-active', btn === thumbBtn);
          });
        }
        return;
      }

      // ۲. کلیک روی عکس اصلی یا دکمه CTA ردیف ادیتوریال -> باز کردن مودال
      const editorialTrigger = e.target.closest('.editorial-main-media, .editorial-open-modal-btn');
      if (editorialTrigger) {
        const row = editorialTrigger.closest('.editorial-project-row');
        if (row) {
          const currentSlide = Number(row.dataset.activeSlide) || 0;
          openProjectModal(row.dataset.projectId, currentSlide, row.dataset.spaceFilter || '');
        }
        return;
      }

      // ۳. کلیک روی کارت‌های صفحه اصلی یا نمای فشرده موبایل
      const card = e.target.closest('.project-card');
      if (card) {
        openProjectModal(
          card.dataset.projectId,
          Number(card.dataset.leadSlide) || 0,
          card.dataset.spaceFilter || ''
        );
      }
    });

    grid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const mainMedia = e.target.closest('.editorial-main-media');
        if (mainMedia) {
          e.preventDefault();
          const row = mainMedia.closest('.editorial-project-row');
          if (row) {
            openProjectModal(
              row.dataset.projectId,
              Number(row.dataset.activeSlide) || 0,
              row.dataset.spaceFilter || ''
            );
          }
          return;
        }
        const card = e.target.closest('.project-card');
        if (card) {
          e.preventDefault();
          openProjectModal(
            card.dataset.projectId,
            Number(card.dataset.leadSlide) || 0,
            card.dataset.spaceFilter || ''
          );
        }
      }
    });

    modalCloseBtn?.addEventListener('click', closeProjectModal);
    modalBackdrop?.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeProjectModal();
    });
    document.addEventListener('keydown', (e) => {
      if (lightboxBackdrop?.classList.contains('is-open')) {
        if (e.key === 'Escape') {
          closeLightbox();
        } else if (e.key === 'ArrowRight') {
          stepSlide(-1);
        } else if (e.key === 'ArrowLeft') {
          stepSlide(1);
        } else {
          trapFocus(lightboxBackdrop, e);
        }
        return;
      }
      if (!modalBackdrop?.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        closeProjectModal();
      } else if (e.key === 'ArrowRight') {
        stepSlide(-1);
      } else if (e.key === 'ArrowLeft') {
        stepSlide(1);
      } else {
        trapFocus(modalBackdrop, e);
      }
    });

    renderProjects();
  }

  function initFinishes() {
    const swatchGrid = document.getElementById('swatch-grid');
    if (!swatchGrid) return;

    const previewColor = document.getElementById('preview-swatch-color');
    const swatchSheetBackdrop = document.getElementById('swatch-sheet-backdrop');
    const swatchSheetEl = document.getElementById('swatch-sheet');
    const swatchSheetClose = document.getElementById('swatch-sheet-close');
    const sheetSwatchColor = document.getElementById('sheet-swatch-color');
    const sheetSwatchImgWrap = document.getElementById('sheet-swatch-img-wrap');
    const sheetPrevBtn = document.getElementById('sheet-swatch-prev');
    const sheetNextBtn = document.getElementById('sheet-swatch-next');
    const isMobileMedia = window.matchMedia('(max-width: 768px)');
    let activeSwatchIndex = 0;

    const swatchSheet = setupBottomSheet({
      backdropEl: swatchSheetBackdrop,
      sheetEl: swatchSheetEl,
      closeBtnEl: swatchSheetClose,
    });

    function selectSwatch(swatchId, { openSheet = false } = {}) {
      const idx = FINISH_SWATCHES.findIndex((s) => s.id === swatchId);
      activeSwatchIndex = idx >= 0 ? idx : 0;
      const swatch = FINISH_SWATCHES[activeSwatchIndex];

      swatchGrid.querySelectorAll('.swatch-card').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.swatchId === swatch.id);
      });

      if (previewColor) {
        previewColor.style.background = swatch.previewStyle;
        previewColor.innerHTML = swatch.image
          ? `<img src="${swatch.image}" alt="${swatch.name}" loading="eager" />`
          : '';
      }
      document.getElementById('preview-swatch-name').textContent = swatch.name;
      document.getElementById('preview-swatch-type').textContent = swatch.type;
      document.getElementById('preview-swatch-desc').textContent = swatch.description;
      document.getElementById('preview-swatch-core').textContent = swatch.corePair;
      document.getElementById('preview-swatch-best').textContent = swatch.bestFor;

      if (sheetSwatchColor && sheetSwatchImgWrap) {
        sheetSwatchColor.style.background = swatch.previewStyle;
        sheetSwatchImgWrap.innerHTML = swatch.image
          ? `<img src="${swatch.image}" alt="${swatch.name}" loading="eager" />`
          : '';
        document.getElementById('sheet-swatch-name').textContent = swatch.name;
        document.getElementById('sheet-swatch-type').textContent = swatch.type;
        document.getElementById('sheet-swatch-desc').textContent = swatch.description;
        document.getElementById('sheet-swatch-core').textContent = swatch.corePair;
        document.getElementById('sheet-swatch-best').textContent = swatch.bestFor;
      }

      if (openSheet && isMobileMedia.matches) {
        swatchSheet?.open();
      }
    }

    swatchGrid.innerHTML = FINISH_SWATCHES.map(
      (s, index) => `
      <button type="button" class="swatch-card ${index === 0 ? 'is-active' : ''}" data-swatch-id="${s.id}">
        <span class="swatch-sample" style="background: ${s.previewStyle};">
          ${s.image ? `<img src="${s.image}" alt="${s.name}" loading="lazy" />` : ''}
        </span>
        <span class="swatch-name">${s.name}</span>
        <span class="swatch-type">${s.type}</span>
      </button>
    `
    ).join('');

    swatchGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.swatch-card');
      if (btn) selectSwatch(btn.dataset.swatchId, { openSheet: true });
    });

    sheetPrevBtn?.addEventListener('click', () => {
      const total = FINISH_SWATCHES.length;
      const nextIdx = (activeSwatchIndex - 1 + total) % total;
      selectSwatch(FINISH_SWATCHES[nextIdx].id, { openSheet: false });
    });

    sheetNextBtn?.addEventListener('click', () => {
      const total = FINISH_SWATCHES.length;
      const nextIdx = (activeSwatchIndex + 1) % total;
      selectSwatch(FINISH_SWATCHES[nextIdx].id, { openSheet: false });
    });

    if (previewColor && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      previewColor.addEventListener('mousemove', (e) => {
        const rect = previewColor.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        const rotateY = ((nx - 0.5) * 10).toFixed(2);
        const rotateX = ((0.5 - ny) * 10).toFixed(2);
        previewColor.classList.add('is-tilting');
        previewColor.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
      });

      previewColor.addEventListener('mouseleave', () => {
        previewColor.classList.remove('is-tilting');
        previewColor.style.transform = '';
      });
    }

    selectSwatch(FINISH_SWATCHES[0].id);
  }

  function initBeforeAfterSlider(sliderEl) {
    if (!sliderEl) return;
    if (sliderEl.dataset.baInitialized === 'true') return;
    sliderEl.dataset.baInitialized = 'true';

    const handle = sliderEl.querySelector('.ba-handle');
    let currentPct = 50;

    function setPos(pct, { precise = false } = {}) {
      const clamped = Math.min(95, Math.max(5, pct));
      currentPct = precise ? Number(clamped.toFixed(2)) : Math.round(clamped);
      sliderEl.style.setProperty('--ba-pos', `${currentPct}%`);
      if (handle) {
        handle.setAttribute('aria-valuenow', String(Math.round(currentPct)));
      }
    }

    sliderEl.setSliderPosition = setPos;
    setPos(50);

    let hintDelayId = null;
    let hintRafId = null;
    let hintCancelled = false;

    function cancelHint() {
      if (hintCancelled) return;
      hintCancelled = true;
      if (hintDelayId) {
        clearTimeout(hintDelayId);
        hintDelayId = null;
      }
      if (hintRafId) {
        cancelAnimationFrame(hintRafId);
        hintRafId = null;
      }
      sliderEl.classList.remove('is-hinting');
    }

    function easeInOutSine(t) {
      return -(Math.cos(Math.PI * t) - 1) / 2;
    }

    function runOneTimeHint() {
      if (hintCancelled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      hintDelayId = setTimeout(() => {
        if (hintCancelled || dragging) return;
        sliderEl.classList.add('is-hinting');
        const totalDuration = 2000;
        const startTime = performance.now();

        function tick(now) {
          if (hintCancelled || dragging) {
            cancelHint();
            return;
          }
          const progress = Math.min(1, (now - startTime) / totalDuration);
          let pos = 50;
          if (progress < 0.28) {
            const t = easeInOutSine(progress / 0.28);
            pos = 50 - 14 * t; // 50% -> 36%
          } else if (progress < 0.72) {
            const t = easeInOutSine((progress - 0.28) / 0.44);
            pos = 36 + 28 * t; // 36% -> 64%
          } else {
            const t = easeInOutSine((progress - 0.72) / 0.28);
            pos = 64 - 14 * t; // 64% -> 50%
          }

          setPos(pos, { precise: true });

          if (progress < 1) {
            hintRafId = requestAnimationFrame(tick);
          } else {
            setPos(50);
            hintRafId = null;
            sliderEl.classList.remove('is-hinting');
          }
        }

        hintRafId = requestAnimationFrame(tick);
      }, 250);
    }

    if ('IntersectionObserver' in window) {
      const hintObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runOneTimeHint();
              hintObserver.disconnect();
            }
          });
        },
        { threshold: 0.45 }
      );
      hintObserver.observe(sliderEl);
    }

    function updateFromClientX(clientX) {
      const rect = sliderEl.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPos(pct);
    }

    let dragging = false;

    if (handle) {
      handle.addEventListener('pointerenter', cancelHint, { passive: true });
    }
    sliderEl.addEventListener('touchstart', cancelHint, { passive: true });

    sliderEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      cancelHint();
      e.stopPropagation();
      dragging = true;
      sliderEl.classList.add('is-dragging');
      sliderEl.setPointerCapture?.(e.pointerId);
      updateFromClientX(e.clientX);
    });

    sliderEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      e.stopPropagation();
      updateFromClientX(e.clientX);
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      sliderEl.classList.remove('is-dragging');
      if (e && sliderEl.hasPointerCapture?.(e.pointerId)) {
        sliderEl.releasePointerCapture(e.pointerId);
      }
    }

    sliderEl.addEventListener('pointerup', endDrag);
    sliderEl.addEventListener('pointercancel', endDrag);

    // جلوگیری از تداخل سوایپ با لمس اسلایدر
    ['touchstart', 'touchmove', 'touchend'].forEach((evt) => {
      sliderEl.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
    });

    handle?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        setPos(currentPct - 5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        setPos(currentPct + 5);
      }
    });
  }

  window.MehdiApp.portfolio = {
    buildWhatsAppUrl,
    buildCallUrl,
    setupChannelPicker,
    renderProjectCard,
    renderArchivePeekCard,
    prioritizeLandscapeFirst,
    initBeforeAfterSlider,
    initPortfolio,
    initFinishes,
  };
})();
