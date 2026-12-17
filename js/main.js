/* ==========================================================================
   نقطه ورود مشترک برای هر ۳ صفحه: ناوبری موبایل، فرم مشاوره ۱-کلیک و ویجت تماس سریع
   ========================================================================== */

(() => {
  const { SITE_CONFIG, PORTFOLIO_PROJECTS } = window.MehdiApp.data;
  const {
    initPortfolio,
    initFinishes,
    renderProjectCard,
    initBeforeAfterSlider,
    buildWhatsAppUrl,
    buildCallUrl,
    setupChannelPicker,
  } = window.MehdiApp.portfolio;
  const { initMaterialsGuide } = window.MehdiApp.materials || {};

  document.addEventListener('DOMContentLoaded', () => {
    initScrollHeader();
    initThemeToggle();
    initMobileNav();
    initPortfolio();
    initHomePortfolioFilter();
    initHomeBeforeAfterShowcase();
    initHomeMaterialShowcase();
    initFinishes();
    if (typeof initMaterialsGuide === 'function') {
      initMaterialsGuide();
    }
    initConsultationForm();
    initQuickContactWidget();
    initScrollReveals();
    initServiceWorker();
  });

  function initServiceWorker() {
    if (
      !('serviceWorker' in navigator) ||
      (window.location.protocol !== 'https:' &&
        window.location.hostname !== 'localhost' &&
        window.location.hostname !== '127.0.0.1')
    ) {
      return;
    }
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // ثبت سرویس‌ورکر در صورت نبود پشتیبانی یا محدودیت نادیده گرفته می‌شود
      });
    });
  }

  function initHomePortfolioFilter() {
    const countEl = document.getElementById('home-archive-count');
    if (countEl && Array.isArray(PORTFOLIO_PROJECTS)) {
      countEl.textContent = PORTFOLIO_PROJECTS.length
        .toString()
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
    }

    const filterBar = document.getElementById('home-portfolio-filters');
    const grid = document.getElementById('portfolio-grid');
    if (!filterBar || !grid || typeof renderProjectCard !== 'function') return;

    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      const filter = btn.dataset.filter || 'all';

      filterBar.querySelectorAll('.filter-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      const items =
        filter === 'all'
          ? PORTFOLIO_PROJECTS.filter((p) => p.featured)
          : PORTFOLIO_PROJECTS.filter((p) => p.space === filter).slice(0, 4);

      grid.innerHTML = items.map(renderProjectCard).join('');
      grid.querySelectorAll('.project-media img').forEach((img) => {
        const update = () => {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            img.closest('.project-media')?.classList.toggle('is-portrait', img.naturalHeight > img.naturalWidth);
          }
        };
        img.addEventListener('load', update);
        if (img.complete) update();
      });
    });
  }

  function initScrollHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const sync = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    sync();
    window.addEventListener('scroll', sync, { passive: true });
  }

  function initHomeBeforeAfterShowcase() {
    const slider = document.getElementById('home-ba-slider');
    const tabsEl = document.getElementById('home-ba-tabs');
    if (!slider || !tabsEl || typeof initBeforeAfterSlider !== 'function') return;

    const baProjects = PORTFOLIO_PROJECTS.filter((p) => p.beforeAfter).slice(0, 3);
    if (!baProjects.length) return;

    const afterImg = document.getElementById('home-ba-after');
    const beforeImg = document.getElementById('home-ba-before');
    const titleEl = document.getElementById('home-ba-title');
    const specsEl = document.getElementById('home-ba-specs');

    initBeforeAfterSlider(slider);

    function selectProject(projectId) {
      const project = baProjects.find((p) => p.id === projectId) || baProjects[0];
      if (!project?.beforeAfter) return;

      if (afterImg) {
        afterImg.src = project.beforeAfter.after;
        afterImg.alt = `${project.title} — بعد از اجرا`;
      }
      if (beforeImg) {
        beforeImg.src = project.beforeAfter.before;
        beforeImg.alt = `${project.title} — قبل از اجرا`;
      }
      if (titleEl) titleEl.textContent = project.title.replace(' (قبل و بعد)', '');
      if (specsEl) specsEl.textContent = `${project.materialLabel} · ${project.dimensions}`;

      tabsEl.querySelectorAll('.ba-tab-btn').forEach((btn) => {
        const active = btn.dataset.projectId === project.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      slider.setSliderPosition?.(50);
    }

    tabsEl.innerHTML = baProjects
      .map(
        (p, idx) => `
        <button
          type="button"
          class="ba-tab-btn ${idx === 0 ? 'is-active' : ''}"
          role="tab"
          aria-selected="${idx === 0 ? 'true' : 'false'}"
          data-project-id="${p.id}"
        >
          ${p.materialLabel}
        </button>
      `
      )
      .join('');

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.ba-tab-btn');
      if (btn) selectProject(btn.dataset.projectId);
    });

    selectProject(baProjects[0].id);
  }

  function initHomeMaterialShowcase() {
    const tabBar = document.getElementById('home-material-tabs');
    if (!tabBar) return;

    const MATERIALS = {
      melamine: {
        badge: '۱۶ میل مقاوم به خش',
        title: 'ملامینه (MFC)',
        image: 'assets/images/materials/cutaway-melamine.webp',
        imageAlt: 'برش عرضی ورق ملامینه با مغزی استاندارد و نوار لبه PVC',
        summary:
          'روکش رزین ملامینه پرس‌شده روی مغزی متراکم؛ اقتصادی، مقاوم در برابر خط‌وخش و بهترین انتخاب برای بدنه کمدهای اتاق خواب و کلوزت.',
        moisture: 'متوسط (مناسب فضای خشک)',
        edge: 'نوار PVC دو میل صنعتی',
        space: 'کمد دیواری، کلوزت، باکس داخلی',
        durability: 'مقاومت بالا به سایش و خط‌وخش',
      },
      mdf: {
        badge: 'تراکم بالا · ابزارخور CNC',
        title: 'ام‌دی‌اف (MDF) تراکم بالا',
        image: 'assets/images/materials/cutaway-mdf.webp',
        imageAlt: 'برش عرضی ورق MDF خام تراکم بالا و روکش طبیعی',
        summary:
          'مغزی یکدست و مستحکم با پیچ‌خوری عالی؛ بهترین زیرساخت برای رنگ پلی‌اورتان، روکش چوب طبیعی و ابزارخوری CNC.',
        moisture: 'خوب (در نسخه MDF سبز ضد رطوبت)',
        edge: 'نوار همرنگ دو میل یا رنگ یکپارچه',
        space: 'کابینت آشپزخانه، تی‌وی وال، دکور',
        durability: 'تحمل وزن بالا و ثبات لولا',
      },
      highgloss: {
        badge: 'براق آینه‌ای · لایه UV',
        title: 'هایگلاس براق',
        image: 'assets/images/materials/cutaway-highgloss.webp',
        imageAlt: 'برش عرضی ورق هایگلاس با لایه براق UV ضدخش',
        summary:
          'روکش براق آینه‌ای روی مغزی MDF ۱۶ میل که نور طبیعی را در آشپزخانه بازتاب می‌دهد و شست‌وشوی بسیار سریعی دارد.',
        moisture: 'خوب (همراه با یونیت سینک PVC)',
        edge: 'نوار براق دو میل با چسب PUR',
        space: 'آشپزخانه مدرن و فضاهای کم‌نور',
        durability: 'لایه UV مقاوم به تغییر رنگ',
      },
      membrane: {
        badge: 'پرس یکپارچه PVC',
        title: 'ممبران و سوپرمات',
        image: 'assets/images/materials/cutaway-membrane.webp',
        imageAlt: 'برش عرضی ورق ممبران وکیوم بدون درز لبه',
        summary:
          'پرس یکپارچه PVC با دستگاه وکیوم روی MDF ابزارخورده بدون هیچ درز لبه؛ مناسب سبک نئوکلاسیک و سطوح مات ضد لک.',
        moisture: 'بسیار بالا (لبه‌های یکپارچه بدون درز)',
        edge: 'روکش یکپارچه وکیوم‌شده تا پشت لبه',
        space: 'آشپزخانه نئوکلاسیک و مدرن مات',
        durability: 'ضد اثر انگشت و مقاوم به بخار',
      },
    };

    const badgeEl = document.getElementById('home-mat-badge');
    const imgEl = document.getElementById('home-mat-img');
    const titleEl = document.getElementById('home-mat-title');
    const descEl = document.getElementById('home-mat-desc');
    const moistureEl = document.getElementById('home-mat-moisture');
    const edgeEl = document.getElementById('home-mat-edge');
    const spaceEl = document.getElementById('home-mat-space');
    const durabilityEl = document.getElementById('home-mat-durability');

    const contentEl = document.querySelector('.material-card-content');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function selectMaterial(key, animate = true) {
      const mat = MATERIALS[key] || MATERIALS.melamine;
      tabBar.querySelectorAll('.material-tab-btn').forEach((btn) => {
        const active = btn.dataset.material === key;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      if (animate && contentEl && !reducedMotion) {
        contentEl.style.opacity = '0.45';
        requestAnimationFrame(() => {
          contentEl.style.transition = 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)';
          contentEl.style.opacity = '1';
        });
      }
      if (badgeEl) badgeEl.textContent = mat.badge;
      if (imgEl) {
        imgEl.src = mat.image;
        imgEl.alt = mat.imageAlt;
      }
      if (titleEl) titleEl.textContent = mat.title;
      if (descEl) descEl.textContent = mat.summary;
      if (moistureEl) moistureEl.textContent = mat.moisture;
      if (edgeEl) edgeEl.textContent = mat.edge;
      if (spaceEl) spaceEl.textContent = mat.space;
      if (durabilityEl) durabilityEl.textContent = mat.durability;
    }

    tabBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.material-tab-btn');
      if (btn) selectMaterial(btn.dataset.material, true);
    });

    selectMaterial('melamine', false);
  }

  function initScrollReveals() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    // Organic shrinking stagger delays for grouped children (choreograph skill)
    const stepDelays = [0, 55, 100, 135, 165, 190];
    document.querySelectorAll('[data-reveal-group]').forEach((group) => {
      const children = group.querySelectorAll('[data-reveal]');
      children.forEach((child, idx) => {
        const delay = stepDelays[Math.min(idx, stepDelays.length - 1)];
        child.style.transitionDelay = `${delay}ms`;
      });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  function initThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    function syncState(theme) {
      const isDark = theme === 'dark';
      document.documentElement.dataset.theme = theme;
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', isDark ? '#171513' : '#ffffff');
      }
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute(
        'aria-label',
        isDark ? 'تغییر به تم روشن' : 'تغییر به تم تیره'
      );
    }

    const initialTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    syncState(initialTheme);

    toggleBtn.addEventListener('click', () => {
      const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      syncState(nextTheme);
      try {
        localStorage.setItem('mehdi-theme', nextTheme);
      } catch {
        // نادیده‌گرفتن در حالت محدودیت ذخیره‌سازی file://
      }
    });
  }

  function initMobileNav() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'mobile-nav-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);

    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      toggle.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => {
      setOpen(!drawer.classList.contains('is-open'));
    });

    backdrop.addEventListener('click', () => setOpen(false));

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initConsultationForm() {
    const form = document.getElementById('consultation-form');
    const feedback = document.getElementById('form-feedback');
    const pickerEl = document.getElementById('form-channel-picker');
    const directCallLink = document.getElementById('consult-direct-call');
    const directPhoneText = document.getElementById('consult-phone-display');
    const addressEl = document.getElementById('consult-address');
    const hoursEl = document.getElementById('consult-hours');
    const mapsBtnEl = document.getElementById('consult-maps-btn');

    if (directCallLink) directCallLink.href = buildCallUrl();
    if (directPhoneText) directPhoneText.textContent = SITE_CONFIG.phoneNumber;
    if (addressEl && SITE_CONFIG.workshopAddress) addressEl.textContent = SITE_CONFIG.workshopAddress;
    if (hoursEl && SITE_CONFIG.workingHours) hoursEl.textContent = SITE_CONFIG.workingHours;
    if (mapsBtnEl && SITE_CONFIG.baladUrl) mapsBtnEl.href = SITE_CONFIG.baladUrl;

    if (!form || !pickerEl) return;

    function buildFormSummary() {
      const name = document.getElementById('consult-name')?.value.trim() || 'مشتری گرامی';
      const phone = document.getElementById('consult-phone')?.value.trim() || 'ثبت نشده';
      const space = document.getElementById('consult-space')?.value || 'کابینت / کمد';
      const dimensions =
        document.getElementById('consult-dimensions')?.value.trim() || 'در حال اندازه‌گیری';
      const notes = document.getElementById('consult-notes')?.value.trim() || 'ندارد';

      return (
        `سلام، درخواست مشاوره از سایت ${SITE_CONFIG.brandName}:\n` +
        `• نام: ${name}\n` +
        `• شماره تماس: ${phone}\n` +
        `• فضا: ${space}\n` +
        `• ابعاد تقریبی: ${dimensions}\n` +
        `• توضیحات و متریال: ${notes}`
      );
    }

    function validateForm() {
      const name = document.getElementById('consult-name')?.value.trim();
      const phone = document.getElementById('consult-phone')?.value.trim();

      if (!name || !phone) {
        if (feedback) {
          feedback.textContent = 'لطفاً نام و شماره تماس خود را وارد کنید.';
        }
        return false;
      }
      return true;
    }

    const picker = setupChannelPicker({
      rootEl: pickerEl,
      getMessage: buildFormSummary,
      feedbackEl: feedback,
      validateFn: validateForm,
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      picker?.dispatchChannel();
    });
  }

  function initQuickContactWidget() {
    const widget = document.getElementById('quick-contact');
    const toggleBtn = document.getElementById('quick-contact-toggle');
    if (!widget || !toggleBtn) return;

    const defaultMsg = `سلام، از سایت ${SITE_CONFIG.brandName} برای مشاوره و استعلام پیام می‌دهم.`;
    const waEl = document.getElementById('qc-wa');
    const baleEl = document.getElementById('qc-bale');
    const rubikaEl = document.getElementById('qc-rubika');
    const callEl = document.getElementById('qc-call');
    const mapEl = document.getElementById('qc-map');

    if (waEl) waEl.href = buildWhatsAppUrl(defaultMsg);
    if (baleEl) baleEl.href = SITE_CONFIG.baleUrl;
    if (rubikaEl) rubikaEl.href = SITE_CONFIG.rubikaUrl;
    if (callEl) callEl.href = buildCallUrl();
    if (mapEl && SITE_CONFIG.baladUrl) mapEl.href = SITE_CONFIG.baladUrl;

    function setOpen(open) {
      widget.classList.toggle('is-open', open);
      toggleBtn.setAttribute('aria-expanded', String(open));
    }

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!widget.classList.contains('is-open'));
    });

    document.addEventListener('click', (e) => {
      if (widget.classList.contains('is-open') && !widget.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && widget.classList.contains('is-open')) {
        setOpen(false);
        toggleBtn.focus();
      }
    });

    // جلوگیری از همپوشانی ویجت شناور با دکمه ارسال فرم مشاوره و فوتر
    const targets = [
      document.querySelector('#consultation-form .channel-submit-btn'),
      document.querySelector('.site-footer'),
    ].filter(Boolean);
    if (targets.length && 'IntersectionObserver' in window) {
      const visibleTargets = new Set();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visibleTargets.add(entry.target);
            } else {
              visibleTargets.delete(entry.target);
            }
          });
          widget.classList.toggle('is-hidden-near-form', visibleTargets.size > 0);
        },
        { threshold: 0.08 }
      );
      targets.forEach((el) => observer.observe(el));
    }
  }
})();
