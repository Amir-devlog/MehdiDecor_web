/* ==========================================================================
   منطق تعاملی صفحه یراق‌آلات و اکسسوری (دکوراسیون چوبی مهدی)
   ========================================================================== */

(() => {
  const { HARDWARE_SHOWCASE, HARDWARE_CATEGORIES, HARDWARE_TIPS, HARDWARE_TIERS } =
    window.MehdiApp.hardwareData;

  function initHardwarePage() {
    initHardwareShowcase();
    initHardwareCategories();
    initHardwareTiers();
    initHardwareTips();
  }

  /* ========================================================================
     ۱. نمایشگر ۴ تبه یراق‌آلات + نقاط تعاملی + تست زنده حرکت
     ======================================================================== */
  function initHardwareShowcase() {
    const tabs = document.querySelectorAll('#hardware-tabs .cutaway-tab');
    const visualWrap = document.getElementById('hw-visual-wrap');
    const titleEl = document.getElementById('hw-title');
    const subtitleEl = document.getElementById('hw-subtitle');
    const detailTitleEl = document.getElementById('hw-detail-title');
    const detailTextEl = document.getElementById('hw-detail-text');
    const cycleEl = document.getElementById('hw-cycle');
    const angleEl = document.getElementById('hw-angle');
    const adjustEl = document.getElementById('hw-adjust');
    const idealEl = document.getElementById('hw-ideal');

    const motionBadgeEl = document.getElementById('motion-badge');
    const motionBtnEl = document.getElementById('motion-trigger-btn');
    const motionGridEl = document.getElementById('motion-compare-grid');

    if (!visualWrap || tabs.length === 0) return;

    let isMotionPlaying = false;

    function toPersianDigit(num) {
      return String(num).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    }

    function selectHotspot(item, hotspotId) {
      const hotspot = item.hotspots.find((h) => h.id === hotspotId) || item.hotspots[0];
      visualWrap.querySelectorAll('.cutaway-pin, .cutaway-label-btn').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.hotspotId === hotspot.id);
      });
      detailTitleEl.textContent = hotspot.detailTitle;
      detailTextEl.textContent = hotspot.detailText;
    }

    function buildMotionStageHtml(type) {
      if (type === 'hinge') {
        return {
          left: `
            <div class="demo-hinge-box" aria-hidden="true">
              <div class="demo-hinge-carcass"></div>
              <div class="demo-hinge-door"></div>
              <div class="demo-slam-dot"></div>
            </div>
          `,
          right: `
            <div class="demo-hinge-box" aria-hidden="true">
              <div class="demo-hinge-carcass"></div>
              <div class="demo-hinge-door"></div>
            </div>
          `,
        };
      }
      if (type === 'runner') {
        return {
          left: `
            <div class="demo-runner-box" aria-hidden="true">
              <div class="demo-runner-carcass"></div>
              <div class="demo-runner-rail"></div>
              <div class="demo-runner-drawer"><span class="demo-runner-handle"></span></div>
            </div>
          `,
          right: `
            <div class="demo-runner-box" aria-hidden="true">
              <div class="demo-runner-carcass"></div>
              <div class="demo-runner-rail"></div>
              <div class="demo-runner-drawer"><span class="demo-runner-touch-dot"></span></div>
            </div>
          `,
        };
      }
      if (type === 'lift') {
        return {
          left: `
            <div class="demo-lift-box" aria-hidden="true">
              <div class="demo-lift-carcass"></div>
              <div class="demo-lift-arm"></div>
              <div class="demo-lift-door"></div>
            </div>
          `,
          right: `
            <div class="demo-lift-box" aria-hidden="true">
              <div class="demo-lift-carcass"></div>
              <div class="demo-lift-arm"></div>
              <div class="demo-lift-door"></div>
            </div>
          `,
        };
      }
      return {
        left: `
          <div class="demo-acc-box" aria-hidden="true">
            <div class="demo-acc-carcass"></div>
            <div class="demo-acc-rack">
              <div class="demo-acc-basket"></div>
              <div class="demo-acc-basket"></div>
              <div class="demo-acc-basket"></div>
            </div>
          </div>
        `,
        right: `
          <div class="demo-acc-box" aria-hidden="true">
            <div class="demo-acc-carcass"></div>
            <div class="demo-acc-rack">
              <div class="demo-acc-basket"></div>
              <div class="demo-acc-basket"></div>
              <div class="demo-acc-basket"></div>
            </div>
          </div>
        `,
      };
    }

    function renderMotionLab(item) {
      const m = item.motion;
      isMotionPlaying = false;
      motionBadgeEl.textContent = m.badge;
      motionBtnEl.textContent = m.buttonLabel;
      motionBtnEl.setAttribute('aria-pressed', 'false');

      const stages = buildMotionStageHtml(m.type);

      motionGridEl.innerHTML = `
        <div class="motion-card motion-card--standard">
          <div class="motion-card-head">
            <strong>${m.leftTitle}</strong>
            <span>${m.leftDesc}</span>
          </div>
          <div class="motion-stage">${stages.left}</div>
        </div>
        <div class="motion-card motion-card--premium">
          <div class="motion-card-head">
            <strong>${m.rightTitle}</strong>
            <span>${m.rightDesc}</span>
          </div>
          <div class="motion-stage">${stages.right}</div>
        </div>
      `;

      motionBtnEl.onclick = () => {
        isMotionPlaying = !isMotionPlaying;
        motionGridEl.querySelectorAll('.motion-card').forEach((card) => {
          card.classList.toggle('is-playing', isMotionPlaying);
        });
        motionBtnEl.textContent = isMotionPlaying ? m.resetLabel : m.buttonLabel;
        motionBtnEl.setAttribute('aria-pressed', String(isMotionPlaying));
      };
    }

    function renderHardwareItem(key) {
      const item = HARDWARE_SHOWCASE[key] || HARDWARE_SHOWCASE.hinge;

      tabs.forEach((t) => {
        const isActive = t.dataset.hw === item.id;
        t.classList.toggle('is-active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });

      titleEl.textContent = item.title;
      subtitleEl.textContent = item.subtitle;
      cycleEl.textContent = item.cycleRating;
      angleEl.textContent = item.angleRange;
      adjustEl.textContent = item.adjustment;
      idealEl.textContent = item.idealFor;

      visualWrap.innerHTML = `
        <div class="cutaway-image-frame">
          <img src="${item.image}" alt="${item.imageAlt}" width="1024" height="576" />
          ${item.hotspots
            .map(
              (h, idx) => `
              <button
                type="button"
                class="cutaway-pin ${idx === 0 ? 'is-active' : ''}"
                data-hotspot-id="${h.id}"
                aria-label="${h.label}"
                title="${h.label}"
                style="top: ${h.top}; inset-inline-start: ${h.start};"
              >
                ${toPersianDigit(idx + 1)}
              </button>
            `
            )
            .join('')}
        </div>
        <div class="cutaway-pin-labels" role="group" aria-label="بخش‌های تصویر">
          ${item.hotspots
            .map(
              (h, idx) => `
              <button
                type="button"
                class="cutaway-label-btn ${idx === 0 ? 'is-active' : ''}"
                data-hotspot-id="${h.id}"
              >
                <span class="cutaway-label-num">${toPersianDigit(idx + 1)}</span>
                <span class="cutaway-label-text">${h.label}</span>
                <span class="cutaway-label-chevron" aria-hidden="true">‹</span>
              </button>
            `
            )
            .join('')}
        </div>
      `;

      visualWrap.querySelectorAll('.cutaway-pin, .cutaway-label-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectHotspot(item, btn.dataset.hotspotId);
        });
      });

      selectHotspot(item, item.hotspots[0].id);
      renderMotionLab(item);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        renderHardwareItem(tab.dataset.hw);
      });
    });

    renderHardwareItem('hinge');
  }

  const HW_ICONS = {
    hinge:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6" height="16" rx="1.5" /><path d="M10 9h4a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-4" /><path d="M16 7l4-2v14l-4-2" /></svg>',
    handle:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M7 12v4M17 12v4" /><rect x="3" y="5" width="18" height="14" rx="2" /></svg>',
    runner:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 12h18" /><circle cx="8" cy="12" r="1" fill="currentColor" /><circle cx="16" cy="12" r="1" fill="currentColor" /></svg>',
    lift:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18h16" /><path d="M5 18V7l14-2v13" /><path d="M9 14l5-5" /></svg>',
    finish:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>',
  };

  /* ========================================================================
     ۲. کاوشگر تب‌بندی‌شده دسته‌بندی‌های یراق‌آلات
     ======================================================================== */
  function initHardwareCategories() {
    const tabsEl = document.getElementById('hw-category-tabs');
    const panelEl = document.getElementById('hw-explorer-panel');
    if (!tabsEl || !panelEl || !HARDWARE_CATEGORIES?.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function selectCategory(catId, animate = true) {
      const cat = HARDWARE_CATEGORIES.find((c) => c.id === catId) || HARDWARE_CATEGORIES[0];

      tabsEl.querySelectorAll('.hw-tab-btn').forEach((btn) => {
        const active = btn.dataset.catId === cat.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      const iconSvg = HW_ICONS[cat.iconKey] || HW_ICONS.hinge;

      if (animate && !reducedMotion) {
        panelEl.style.opacity = '0.45';
        requestAnimationFrame(() => {
          panelEl.style.transition = 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)';
          panelEl.style.opacity = '1';
        });
      }

      panelEl.innerHTML = `
        <div class="hw-panel-head">
          <div class="hw-panel-title-group">
            <span class="anatomy-badge">${cat.badge}</span>
            <h2 class="project-title">${cat.title}</h2>
            <p class="section-desc">${cat.desc}</p>
          </div>
        </div>
        <div class="hw-sub-grid">
          ${cat.items
            .map(
              (item) => `
            <article class="hw-sub-card">
              <div class="hw-sub-card-top">
                <span class="hw-sub-icon">${iconSvg}</span>
                <span class="hw-sub-tag">${item.tag}</span>
              </div>
              <h3 class="hw-sub-title">${item.name}</h3>
              <p class="hw-sub-desc">${item.text}</p>
            </article>
          `
            )
            .join('')}
        </div>
      `;
    }

    tabsEl.innerHTML = HARDWARE_CATEGORIES.map(
      (cat, idx) => `
      <button
        type="button"
        role="tab"
        class="hw-tab-btn ${idx === 0 ? 'is-active' : ''}"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
        data-cat-id="${cat.id}"
      >
        ${cat.shortLabel}
      </button>
    `
    ).join('');

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.hw-tab-btn');
      if (btn) selectCategory(btn.dataset.catId, true);
    });

    document.querySelectorAll('.hw-jump-pill[data-hw-jump]').forEach((link) => {
      link.addEventListener('click', () => {
        selectCategory(link.dataset.hwJump, true);
      });
    });

    selectCategory(HARDWARE_CATEGORIES[0].id, false);
  }

  /* ========================================================================
     ۳. جدول مقایسه رده‌های یراق‌آلات در بازار ایران
     ======================================================================== */
  function initHardwareTiers() {
    const tbody = document.getElementById('hw-tiers-tbody');
    if (!tbody || !HARDWARE_TIERS) return;

    tbody.innerHTML = HARDWARE_TIERS.map(
      (row) => `
      <tr class="${row.recommended ? 'hw-tier-row--recommended' : ''}">
        <td>
          <div class="hw-tier-name-cell">
            <strong>${row.tier}</strong>
            ${row.recommended ? '<span class="hw-tier-badge">پیشنهاد پرفروش</span>' : ''}
          </div>
        </td>
        <td>
          <div class="hw-meter-cell">
            <span>${row.lifespan}</span>
            <div class="hw-meter" aria-hidden="true">
              <div class="hw-meter-fill" style="width: ${row.lifespanPct}%"></div>
            </div>
          </div>
        </td>
        <td>
          <div class="hw-meter-cell">
            <span>${row.load}</span>
            <div class="hw-meter" aria-hidden="true">
              <div class="hw-meter-fill" style="width: ${row.loadPct}%"></div>
            </div>
          </div>
        </td>
        <td>
          <span class="rating-pill rating-pill--${row.smoothness.level}">
            <span class="rating-dot" aria-hidden="true"></span>
            ${row.smoothness.text}
          </span>
        </td>
        <td>${row.bestUse}</td>
      </tr>
    `
    ).join('');
  }

  /* ========================================================================
     ۵. نکات کاربردی انتخاب و نگهداری یراق‌آلات
     ======================================================================== */
  function initHardwareTips() {
    const grid = document.getElementById('hw-tips-grid');
    if (!grid) return;

    grid.innerHTML = HARDWARE_TIPS.map(
      (tip) => `
      <article class="hw-tip-card hw-tip-card--editorial">
        <div class="hw-tip-top">
          <span class="hw-tip-num">${tip.num}</span>
          <span class="hw-tip-icon">${HW_ICONS[tip.iconKey] || HW_ICONS.hinge}</span>
        </div>
        <span class="anatomy-badge">${tip.badge}</span>
        <h3 class="project-title" style="font-size: 1.05rem">${tip.title}</h3>
        <p class="section-desc" style="font-size: 0.88rem; margin: 0">${tip.text}</p>
      </article>
    `
    ).join('');
  }

  document.addEventListener('DOMContentLoaded', initHardwarePage);
})();
