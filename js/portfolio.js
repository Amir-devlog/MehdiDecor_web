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

  function setupChannelPicker({ rootEl, getMessage, feedbackEl, validateFn }) {
    if (!rootEl) return;
    let selectedChannel = 'whatsapp';
    const buttons = rootEl.querySelectorAll('.segmented-btn');
    const submitBtn = rootEl.querySelector('.channel-submit-btn');

    function updateLabel() {
      if (submitBtn) {
        submitBtn.textContent = CHANNEL_LABELS[selectedChannel] || CHANNEL_LABELS.whatsapp;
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

  function renderProjectCard(project) {
    const cover = project.images[0] || {
      src: 'assets/portfolio/kitchen-white-oak-island/01.webp',
      caption: project.title,
    };
    const photoCount = toPersianDigits(project.images.length);

    return `
      <article class="project-card" data-project-id="${project.id}" tabindex="0" role="button" aria-label="مشاهده گالری ${project.title}">
        <div class="project-media">
          <img
            src="${cover.src}"
            alt="${cover.caption || project.title}"
            loading="lazy"
            width="800"
            height="600"
          />
          <span class="project-space-tag">${project.spaceLabel} · ${project.materialLabel}</span>
          ${project.beforeAfter ? '<span class="ba-badge">قبل و بعد</span>' : ''}
        </div>
        <div class="project-body">
          <span class="project-date-meta">${photoCount} تصویر</span>
          <h3 class="project-title">${project.title}</h3>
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

  function renderEditorialProjectRow(project) {
    const cover = project.images[0] || {
      src: 'assets/portfolio/kitchen-white-oak-island/01.webp',
      caption: project.title,
    };
    const photoCount = toPersianDigits(project.images.length);
    const hasVideo = project.images.some((item) => item.type === 'video');
    const mediaBadge = hasVideo ? `${photoCount} فایل (همراه با ویدیو)` : `${photoCount} تصویر`;
    const sideThumbs = project.images.slice(0, 3);
    const extraCount = project.images.length - 3;

    return `
      <article class="editorial-project-row" data-project-id="${project.id}" data-active-slide="0">
        <div class="editorial-media-showcase">
          <div
            class="editorial-main-media"
            role="button"
            tabindex="0"
            aria-label="باز کردن آلبوم کامل ${project.title}"
          >
            <img
              class="editorial-main-img"
              src="${cover.src}"
              alt="${cover.caption || project.title}"
              loading="lazy"
              width="800"
              height="600"
            />
          </div>

          <div class="editorial-side-thumbs" role="group" aria-label="پیش‌نمایش زاویه‌های ${project.title}">
            ${sideThumbs
              .map((img, idx) => {
                const isVideo = img.type === 'video';
                const isMoreTile = idx === 2 && extraCount > 0;
                const openInModal = isMoreTile || isVideo;
                const thumbSrc = isVideo ? img.poster || cover.src : img.src;
                return `
                  <button
                    type="button"
                    class="editorial-thumb-btn ${idx === 0 ? 'is-active' : ''}"
                    data-thumb-idx="${idx}"
                    data-open-modal="${openInModal ? 'true' : 'false'}"
                    aria-label="${isMoreTile ? `مشاهده ${toPersianDigits(extraCount)} مورد بیشتر` : isVideo ? 'پخش ویدیو پروژه' : `نمایش زاویه ${toPersianDigits(idx + 1)}`}"
                  >
                    <img src="${thumbSrc}" alt="${img.caption || project.title}" loading="lazy" />
                    ${isMoreTile ? `<span class="editorial-more-badge">+${toPersianDigits(extraCount)}</span>` : isVideo ? '<span class="modal-thumb-play" aria-hidden="true">▶</span>' : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="editorial-info-panel">
          <div class="editorial-meta-top">
            <span class="editorial-badge">${project.spaceLabel} · ${project.materialLabel}</span>
            ${project.beforeAfter ? '<span class="ba-badge ba-badge--inline">قبل و بعد</span>' : ''}
            <span class="project-date-meta">${mediaBadge}</span>
          </div>

          <h3 class="project-title">${project.title}</h3>

          <div class="project-specs">
            <span class="spec-chip">${project.dimensions}</span>
            <span class="spec-chip">مغزی: ${project.core.split('(')[0].trim()}</span>
            <span class="spec-chip">روکش: ${project.finish.split('+')[0].trim()}</span>
          </div>

          <p class="editorial-summary">${project.summary}</p>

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
    const loadMoreWrap = document.getElementById('load-more-wrap');
    const loadMoreBtn = document.getElementById('load-more-btn');
    const spaceButtons = document.querySelectorAll('.filter-btn[data-filter-type="space"]');
    const materialButtons = document.querySelectorAll('.filter-btn[data-filter-type="material"]');
    const remodelButton = document.querySelector('.filter-btn[data-filter-type="remodel"]');
    const viewButtons = document.querySelectorAll('.segmented-btn[data-view-mode]');
    const modalBackdrop = document.getElementById('project-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    if (!grid) return;

    const isFeaturedOnly = grid.dataset.featured === 'true';
    let activeSpace = 'all';
    let activeMaterial = 'all';
    let onlyBeforeAfter = false;
    let activeView = 'editorial';
    let visibleLimit = PROJECTS_PER_PAGE;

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

    function renderProjects() {
      if (isFeaturedOnly) {
        const featured = sortedProjects.filter((p) => p.featured);
        grid.innerHTML = featured.map(renderProjectCard).join('');
        bindOrientationListeners(grid);
        return;
      }

      const filtered = sortedProjects.filter((p) => {
        const matchSpace = activeSpace === 'all' || p.space === activeSpace;
        const matchMaterial = activeMaterial === 'all' || p.materialTag === activeMaterial;
        const matchRemodel = !onlyBeforeAfter || Boolean(p.beforeAfter);
        return matchSpace && matchMaterial && matchRemodel;
      });

      if (countBadge) {
        countBadge.textContent = `${toPersianDigits(filtered.length)} پروژه`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div style="padding: 2.5rem; text-align: center; background: var(--bg-surface); border-radius: var(--radius-md);">
            <p class="section-desc">پروژه‌ای با این ترکیب فیلتر پیدا نشد. فیلترها را روی «همه» بگذارید.</p>
          </div>
        `;
        if (loadMoreWrap) loadMoreWrap.style.display = 'none';
        return;
      }

      const visibleProjects = filtered.slice(0, visibleLimit);

      if (activeView === 'grid') {
        grid.innerHTML = `
          <div class="portfolio-grid--compact">
            ${visibleProjects.map(renderProjectCard).join('')}
          </div>
        `;
      } else {
        grid.innerHTML = `
          <div class="editorial-list">
            ${visibleProjects.map(renderEditorialProjectRow).join('')}
          </div>
        `;
      }

      bindOrientationListeners(grid);

      if (loadMoreWrap) {
        loadMoreWrap.style.display = filtered.length > visibleLimit ? 'flex' : 'none';
      }
    }

    // وضعیت گالری چندتصویری داخل مودال
    let activeProject = null;
    let activeSlideIndex = 0;
    let isBeforeAfterMode = false;

    function setModalBeforeAfterMode(enabled) {
      isBeforeAfterMode = Boolean(enabled && activeProject?.beforeAfter);
      const baStage = document.getElementById('modal-ba-stage');
      const baModeBtn = document.getElementById('modal-mode-ba');
      const galleryModeBtn = document.getElementById('modal-mode-gallery');
      const imgEl = document.getElementById('modal-img');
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
        if (imgEl) imgEl.hidden = true;
        if (videoEl) {
          videoEl.pause();
          videoEl.hidden = true;
        }
        if (fullscreenBtn) fullscreenBtn.hidden = true;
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

    function renderModalSlide() {
      if (!activeProject || isBeforeAfterMode) return;
      const slides = activeProject.images;
      const slide = slides[activeSlideIndex] || slides[0];

      const imgEl = document.getElementById('modal-img');
      const videoEl = document.getElementById('modal-video');
      const fullscreenBtn = document.getElementById('modal-fullscreen-btn');
      const counterEl = document.getElementById('modal-photo-counter');
      const captionEl = document.getElementById('modal-caption');
      const thumbsEl = document.getElementById('modal-thumbs');

      if (slide.type === 'video' && videoEl) {
        if (imgEl) imgEl.hidden = true;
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
        if (imgEl) {
          imgEl.hidden = false;
          imgEl.src = slide.src;
          imgEl.alt = slide.caption || activeProject.title;
        }
      }

      if (counterEl) {
        counterEl.textContent = `${toPersianDigits(activeSlideIndex + 1)} از ${toPersianDigits(slides.length)}`;
      }
      if (captionEl) {
        const text = slide.caption || '';
        captionEl.textContent = text;
        captionEl.hidden = !text;
      }
      if (thumbsEl) {
        thumbsEl.querySelectorAll('.modal-thumb-btn').forEach((btn, idx) => {
          btn.classList.toggle('is-active', idx === activeSlideIndex);
        });
      }

      syncLightbox();
    }

    const lightboxBackdrop = document.getElementById('modal-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');

    function syncLightbox() {
      if (!lightboxBackdrop?.classList.contains('is-open') || !activeProject) return;
      const slides = activeProject.images;
      const slide = slides[activeSlideIndex] || slides[0];
      const imgSrc = slide.type === 'video' ? slide.poster || slides[0]?.src : slide.src;
      if (lightboxImg) {
        lightboxImg.src = imgSrc || '';
        lightboxImg.alt = slide.caption || activeProject.title;
      }
      if (lightboxCaption) lightboxCaption.textContent = slide.caption || '';
      if (lightboxCounter) {
        lightboxCounter.textContent = `${toPersianDigits(activeSlideIndex + 1)} از ${toPersianDigits(slides.length)}`;
      }
    }

    function openLightbox() {
      if (!lightboxBackdrop || !activeProject) return;
      const slide = activeProject.images[activeSlideIndex];
      if (slide?.type === 'video') return;
      lightboxBackdrop.classList.add('is-open');
      lightboxBackdrop.setAttribute('aria-hidden', 'false');
      syncLightbox();
      document.getElementById('lightbox-close-btn')?.focus();
    }

    function closeLightbox() {
      if (!lightboxBackdrop) return;
      lightboxBackdrop.classList.remove('is-open');
      lightboxBackdrop.setAttribute('aria-hidden', 'true');
    }

    function stepSlide(delta) {
      if (!activeProject || activeProject.images.length <= 1) return;
      const total = activeProject.images.length;
      activeSlideIndex = (activeSlideIndex + delta + total) % total;
      renderModalSlide();
    }

    function openProjectModal(projectId, initialSlide = 0) {
      const project = PORTFOLIO_PROJECTS.find((p) => p.id === projectId);
      if (!project || !modalBackdrop) return;

      activeProject = project;
      activeSlideIndex = initialSlide >= 0 && initialSlide < project.images.length ? initialSlide : 0;

      document.getElementById('modal-tag').textContent = `${project.spaceLabel} · ${project.dimensions}`;
      document.getElementById('modal-title').textContent = project.title;
      document.getElementById('modal-summary').textContent = project.summary;
      document.getElementById('modal-core').textContent = project.core;
      document.getElementById('modal-finish').textContent = project.finish;
      document.getElementById('modal-edge').textContent = project.edgeBand;
      document.getElementById('modal-hardware').textContent = project.hardware;
      document.getElementById('modal-lighting').textContent = project.lighting;

      const thumbsEl = document.getElementById('modal-thumbs');
      if (thumbsEl) {
        thumbsEl.innerHTML = project.images
          .map((img, idx) => {
            const isVideo = img.type === 'video';
            const thumbSrc = isVideo ? img.poster || project.images[0]?.src : img.src;
            return `
            <button
              type="button"
              class="modal-thumb-btn ${idx === 0 ? 'is-active' : ''}"
              data-slide-idx="${idx}"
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

      const modeBar = document.getElementById('modal-mode-bar');
      const baStage = document.getElementById('modal-ba-stage');
      const baAfterImg = document.getElementById('modal-ba-after');
      const baBeforeImg = document.getElementById('modal-ba-before');
      if (project.beforeAfter && modeBar && baStage) {
        modeBar.hidden = false;
        if (baAfterImg) baAfterImg.src = project.beforeAfter.after;
        if (baBeforeImg) baBeforeImg.src = project.beforeAfter.before;
      } else {
        if (modeBar) modeBar.hidden = true;
        if (baStage) baStage.hidden = true;
      }

      setModalBeforeAfterMode(false);

      const summaryText =
        `سلام، درباره پروژه «${project.title}» (${project.spaceLabel} - ${project.dimensions}) از سایت ${SITE_CONFIG.brandName} مشاوره و استعلام می‌خواستم.\n` +
        `مغزی: ${project.core}\nروکش: ${project.finish}`;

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
      document.body.style.overflow = 'hidden';
      modalCloseBtn?.focus();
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
      renderProjects();
    });

    spaceButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        spaceButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeSpace = btn.dataset.filter || 'all';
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

    remodelButton?.addEventListener('click', () => {
      onlyBeforeAfter = !onlyBeforeAfter;
      remodelButton.classList.toggle('is-active', onlyBeforeAfter);
      remodelButton.setAttribute('aria-pressed', String(onlyBeforeAfter));
      visibleLimit = PROJECTS_PER_PAGE;
      renderProjects();
    });

    viewButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeView = btn.dataset.viewMode || 'editorial';
        viewButtons.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('is-active', isCurrent);
          b.setAttribute('aria-pressed', String(isCurrent));
        });
        renderProjects();
      });
    });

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
          openProjectModal(project.id, idx);
          return;
        }

        const slide = project.images[idx];
        const mainImg = row.querySelector('.editorial-main-img');
        if (slide && mainImg) {
          mainImg.src = slide.src;
          mainImg.alt = slide.caption || project.title;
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
          openProjectModal(row.dataset.projectId, currentSlide);
        }
        return;
      }

      // ۳. کلیک روی کارت‌های صفحه اصلی (#featured-portfolio)
      const card = e.target.closest('.project-card');
      if (card) openProjectModal(card.dataset.projectId, 0);
    });

    grid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const mainMedia = e.target.closest('.editorial-main-media');
        if (mainMedia) {
          e.preventDefault();
          const row = mainMedia.closest('.editorial-project-row');
          if (row) {
            openProjectModal(row.dataset.projectId, Number(row.dataset.activeSlide) || 0);
          }
          return;
        }
        const card = e.target.closest('.project-card');
        if (card) {
          e.preventDefault();
          openProjectModal(card.dataset.projectId, 0);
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
      }
    });

    renderProjects();
  }

  function initFinishes() {
    const swatchGrid = document.getElementById('swatch-grid');
    if (!swatchGrid) return;

    const previewColor = document.getElementById('preview-swatch-color');

    function selectSwatch(swatchId) {
      const swatch = FINISH_SWATCHES.find((s) => s.id === swatchId) || FINISH_SWATCHES[0];

      swatchGrid.querySelectorAll('.swatch-card').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.swatchId === swatch.id);
      });

      previewColor.style.background = swatch.previewStyle;
      previewColor.innerHTML = swatch.image
        ? `<img src="${swatch.image}" alt="${swatch.name}" loading="eager" />`
        : '';
      document.getElementById('preview-swatch-name').textContent = swatch.name;
      document.getElementById('preview-swatch-type').textContent = swatch.type;
      document.getElementById('preview-swatch-desc').textContent = swatch.description;
      document.getElementById('preview-swatch-core').textContent = swatch.corePair;
      document.getElementById('preview-swatch-best').textContent = swatch.bestFor;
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
      if (btn) selectSwatch(btn.dataset.swatchId);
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

    function setPos(pct) {
      currentPct = Math.min(95, Math.max(5, Math.round(pct)));
      sliderEl.style.setProperty('--ba-pos', `${currentPct}%`);
      if (handle) {
        handle.setAttribute('aria-valuenow', String(currentPct));
      }
    }

    sliderEl.setSliderPosition = setPos;
    setPos(50);

    function updateFromClientX(clientX) {
      const rect = sliderEl.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPos(pct);
    }

    let dragging = false;

    sliderEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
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
    initBeforeAfterSlider,
    initPortfolio,
    initFinishes,
  };
})();
