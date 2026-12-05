/* ==========================================================================
   گالری نمونه‌کارها (صفحه اصلی و بایگانی زمانی)، فیلتر دوگانه، صفحه‌بندی و گالری مودال
   ========================================================================== */

(() => {
  const { PORTFOLIO_PROJECTS, FINISH_SWATCHES, SITE_CONFIG } = window.MehdiApp.data;

  // تعداد پروژه‌های نمایشی در هر مرحله در صفحه نمونه‌کارها (برای دکمه «نمایش پروژه‌های بیشتر»)
  const PROJECTS_PER_PAGE = 4;

  function toPersianDigits(num) {
    return String(num).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  }

  function buildWhatsAppUrl(message) {
    const cleanPhone = SITE_CONFIG.whatsappPhone.replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function buildTelegramUrl(message) {
    const username = SITE_CONFIG.telegramUsername.replace(/^@/, '');
    return `https://t.me/${username}?text=${encodeURIComponent(message)}`;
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
    telegram: 'ارسال درخواست در تلگرام',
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
      } else if (selectedChannel === 'telegram') {
        window.open(buildTelegramUrl(msg), '_blank', 'noopener,noreferrer');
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
      src: 'assets/images/portfolio/kitchen-walnut.jpg',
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
        </div>
        <div class="project-body">
          <span class="project-date-meta">${project.dateLabel} · ${photoCount} تصویر</span>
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
      src: 'assets/images/portfolio/kitchen-walnut.jpg',
      caption: project.title,
    };
    const photoCount = toPersianDigits(project.images.length);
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
                const isMoreTile = idx === 2 && extraCount > 0;
                return `
                  <button
                    type="button"
                    class="editorial-thumb-btn ${idx === 0 ? 'is-active' : ''}"
                    data-thumb-idx="${idx}"
                    data-open-modal="${isMoreTile ? 'true' : 'false'}"
                    aria-label="${isMoreTile ? `مشاهده ${toPersianDigits(extraCount)} تصویر بیشتر` : `نمایش زاویه ${toPersianDigits(idx + 1)}`}"
                  >
                    <img src="${img.src}" alt="${img.caption || project.title}" loading="lazy" />
                    ${isMoreTile ? `<span class="editorial-more-badge">+${toPersianDigits(extraCount)}</span>` : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="editorial-info-panel">
          <div class="editorial-meta-top">
            <span class="editorial-badge">${project.spaceLabel} · ${project.materialLabel}</span>
            <span class="project-date-meta">${project.dateLabel} · ${photoCount} تصویر</span>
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
    const modalBackdrop = document.getElementById('project-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    if (!grid) return;

    const isFeaturedOnly = grid.dataset.featured === 'true';
    let activeSpace = 'all';
    let activeMaterial = 'all';
    let visibleLimit = PROJECTS_PER_PAGE;

    // مرتب‌سازی از جدیدترین به قدیمی‌ترین بر اساس sortDate
    const sortedProjects = [...PORTFOLIO_PROJECTS].sort((a, b) =>
      b.sortDate.localeCompare(a.sortDate)
    );

    function renderProjects() {
      if (isFeaturedOnly) {
        const featured = sortedProjects.filter((p) => p.featured);
        grid.innerHTML = featured.map(renderProjectCard).join('');
        return;
      }

      const filtered = sortedProjects.filter((p) => {
        const matchSpace = activeSpace === 'all' || p.space === activeSpace;
        const matchMaterial = activeMaterial === 'all' || p.materialTag === activeMaterial;
        return matchSpace && matchMaterial;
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

      // گروه‌بندی زمانی بر اساس ماه و سال (monthGroup)
      const groups = [];
      visibleProjects.forEach((proj) => {
        let group = groups.find((g) => g.month === proj.monthGroup);
        if (!group) {
          group = { month: proj.monthGroup, items: [] };
          groups.push(group);
        }
        group.items.push(proj);
      });

      grid.innerHTML = groups
        .map(
          (g) => `
          <section class="timeline-row-group" aria-label="${g.month}">
            <aside class="timeline-rail">
              <h3 class="timeline-month-title">${g.month}</h3>
              <span class="timeline-month-count">${toPersianDigits(g.items.length)} پروژه</span>
            </aside>
            <div class="timeline-cards-stack">
              ${g.items.map(renderEditorialProjectRow).join('')}
            </div>
          </section>
        `
        )
        .join('');

      if (loadMoreWrap) {
        loadMoreWrap.style.display = filtered.length > visibleLimit ? 'flex' : 'none';
      }
    }

    // وضعیت گالری چندتصویری داخل مودال
    let activeProject = null;
    let activeSlideIndex = 0;

    function renderModalSlide() {
      if (!activeProject) return;
      const slides = activeProject.images;
      const slide = slides[activeSlideIndex] || slides[0];

      const imgEl = document.getElementById('modal-img');
      const counterEl = document.getElementById('modal-photo-counter');
      const captionEl = document.getElementById('modal-caption');
      const thumbsEl = document.getElementById('modal-thumbs');

      if (imgEl) {
        imgEl.src = slide.src;
        imgEl.alt = slide.caption || activeProject.title;
      }
      if (counterEl) {
        counterEl.textContent = `${toPersianDigits(activeSlideIndex + 1)} از ${toPersianDigits(slides.length)}`;
      }
      if (captionEl) {
        captionEl.textContent = slide.caption || '';
      }
      if (thumbsEl) {
        thumbsEl.querySelectorAll('.modal-thumb-btn').forEach((btn, idx) => {
          btn.classList.toggle('is-active', idx === activeSlideIndex);
        });
      }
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

      document.getElementById('modal-tag').textContent = `${project.spaceLabel} · ${project.dimensions} · ${project.dateLabel}`;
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
          .map(
            (img, idx) => `
            <button
              type="button"
              class="modal-thumb-btn ${idx === 0 ? 'is-active' : ''}"
              data-slide-idx="${idx}"
              aria-label="تصویر ${toPersianDigits(idx + 1)}"
            >
              <img src="${img.src}" alt="${img.caption || project.title}" />
            </button>
          `
          )
          .join('');

        thumbsEl.querySelectorAll('.modal-thumb-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeSlideIndex = Number(btn.dataset.slideIdx) || 0;
            renderModalSlide();
          });
        });
      }

      renderModalSlide();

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
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      activeProject = null;
    }

    document.getElementById('modal-prev-btn')?.addEventListener('click', () => stepSlide(-1));
    document.getElementById('modal-next-btn')?.addEventListener('click', () => stepSlide(1));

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

    function selectSwatch(swatchId) {
      const swatch = FINISH_SWATCHES.find((s) => s.id === swatchId) || FINISH_SWATCHES[0];

      swatchGrid.querySelectorAll('.swatch-card').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.swatchId === swatch.id);
      });

      document.getElementById('preview-swatch-color').style.background = swatch.previewStyle;
      document.getElementById('preview-swatch-name').textContent = swatch.name;
      document.getElementById('preview-swatch-type').textContent = swatch.type;
      document.getElementById('preview-swatch-desc').textContent = swatch.description;
      document.getElementById('preview-swatch-core').textContent = swatch.corePair;
      document.getElementById('preview-swatch-best').textContent = swatch.bestFor;
    }

    swatchGrid.innerHTML = FINISH_SWATCHES.map(
      (s, index) => `
      <button type="button" class="swatch-card ${index === 0 ? 'is-active' : ''}" data-swatch-id="${s.id}">
        <span class="swatch-sample" style="background: ${s.previewStyle};"></span>
        <span class="swatch-name">${s.name}</span>
        <span class="swatch-type">${s.type}</span>
      </button>
    `
    ).join('');

    swatchGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.swatch-card');
      if (btn) selectSwatch(btn.dataset.swatchId);
    });

    selectSwatch(FINISH_SWATCHES[0].id);
  }

  window.MehdiApp.portfolio = {
    buildWhatsAppUrl,
    buildTelegramUrl,
    buildCallUrl,
    setupChannelPicker,
    initPortfolio,
    initFinishes,
  };
})();
