/* ==========================================================================
   نقطه ورود مشترک برای هر ۳ صفحه: ناوبری موبایل، فرم مشاوره ۱-کلیک و ویجت تماس سریع
   ========================================================================== */

(() => {
  const {
    SITE_CONFIG,
    buildWhatsAppUrl,
    buildCallUrl,
    setupChannelPicker,
  } = window.MehdiApp.shared;
  const { PORTFOLIO_PROJECTS = [] } = window.MehdiApp.data || {};
  const {
    initPortfolio,
    renderProjectCard,
    renderArchivePeekCard,
    prioritizeLandscapeFirst,
    initBeforeAfterSlider,
  } = window.MehdiApp.portfolio || {};
  const { initMaterialsGuide } = window.MehdiApp.materials || {};

  document.addEventListener('DOMContentLoaded', () => {
    initScrollHeader();
    initThemeToggle();
    initMobileNav();
    if (typeof initPortfolio === 'function') {
      initPortfolio();
    }
    initHomePortfolioFilter();
    initHomeBeforeAfterShowcase();
    initHomeMaterialShowcase();
    if (typeof initMaterialsGuide === 'function') {
      initMaterialsGuide();
    }
    initConsultationForm();
    initQuickContactWidget();
    initScrollReveals();
    initScrollProgress();
    initProcessTimeline();
    initFaqAccordion();
    initServiceWorker();
  });

  window.addEventListener('pageshow', (event) => {
    const grid = document.getElementById('portfolio-grid');
    if (grid && grid.children.length === 0 && typeof initPortfolio === 'function') {
      initPortfolio();
    }
    if (event.persisted) {
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 80) {
          el.classList.add('is-revealed');
        }
      });
    }
  });

  function initProcessTimeline() {
    const timeline = document.getElementById('process-timeline');
    if (!timeline) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      timeline.classList.add('is-inview');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            timeline.classList.add('is-inview');
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(timeline);
  }

  function initFaqAccordion() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        items.forEach((other) => {
          if (other !== item && other.classList.contains('is-open')) {
            other.classList.remove('is-open');
            const otherTrigger = other.querySelector('.faq-trigger');
            if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          }
        });

        item.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }

  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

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
      const totalCount = window.MehdiApp.data?.TOTAL_COUNT || PORTFOLIO_PROJECTS.length;
      countEl.textContent = totalCount
        .toString()
        .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
    }

    const filterBar = document.getElementById('home-portfolio-filters');
    const grid = document.getElementById('portfolio-grid');
    const trackThumb = document.getElementById('home-carousel-thumb');
    if (!filterBar || !grid || typeof renderProjectCard !== 'function') return;

    const syncCarouselThumb = () => {
      if (!trackThumb) return;
      const maxScroll = Math.max(1, grid.scrollWidth - grid.clientWidth);
      const ratio = Math.min(1, Math.abs(grid.scrollLeft) / maxScroll);
      trackThumb.style.transform = `translateX(-${(ratio * 212).toFixed(1)}%)`;
    };

    let scrollTicking = false;
    grid.addEventListener(
      'scroll',
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(() => {
            scrollTicking = false;
            syncCarouselThumb();
          });
        }
      },
      { passive: true }
    );

    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      const filter = btn.dataset.filter || 'all';

      filterBar.querySelectorAll('.filter-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      const sorted = [...PORTFOLIO_PROJECTS].sort((a, b) =>
        b.sortDate.localeCompare(a.sortDate)
      );
      const rawItems =
        filter === 'all'
          ? sorted.filter((p) => p.featured)
          : sorted.filter((p) => p.space === filter).slice(0, 4);
      const items =
        typeof prioritizeLandscapeFirst === 'function'
          ? prioritizeLandscapeFirst(rawItems)
          : rawItems;

      const peekCard = typeof renderArchivePeekCard === 'function' ? renderArchivePeekCard() : '';
      grid.innerHTML = items.map((p) => renderProjectCard(p, filter)).join('') + peekCard;
      grid.scrollTo({ left: 0, behavior: 'smooth' });
      syncCarouselThumb();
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

    const HOME_BA_IDS = [
      'kitchen-black-white-thermowall-before',
      'tvwall-white-black-led-before',
      'kitchen-gray-white-marble',
    ];
    const baProjects = HOME_BA_IDS
      .map((id) => PORTFOLIO_PROJECTS.find((p) => p.id === id))
      .filter((p) => p?.beforeAfter);
    if (!baProjects.length) return;

    const afterImg = document.getElementById('home-ba-after');
    const beforeImg = document.getElementById('home-ba-before');
    const beforeLabelEl = slider.querySelector('.ba-label--before');
    const afterLabelEl = slider.querySelector('.ba-label--after');
    const titleEl = document.getElementById('home-ba-title');
    const specsEl = document.getElementById('home-ba-specs');

    initBeforeAfterSlider(slider);

    function syncShowcasePortrait(project) {
      if (afterImg && afterImg.complete && afterImg.naturalWidth > 0 && afterImg.naturalHeight > 0) {
        slider.classList.toggle('is-portrait', afterImg.naturalHeight > afterImg.naturalWidth);
      } else {
        slider.classList.toggle('is-portrait', project?.orientation === 'portrait');
      }
    }

    function selectProject(projectId) {
      const project = baProjects.find((p) => p.id === projectId) || baProjects[0];
      if (!project?.beforeAfter) return;

      slider.classList.toggle('is-portrait', project.orientation === 'portrait');

      if (afterImg) {
        afterImg.onload = () => syncShowcasePortrait(project);
        afterImg.src = project.beforeAfter.after;
        afterImg.alt = `${project.title} — بعد از اجرا`;
        if (afterImg.complete && afterImg.naturalWidth > 0) {
          syncShowcasePortrait(project);
        }
      }
      if (beforeImg) {
        beforeImg.src = project.beforeAfter.before;
        beforeImg.alt = `${project.title} — قبل از اجرا`;
      }
      if (beforeLabelEl) beforeLabelEl.textContent = project.beforeAfter.beforeLabel || 'قبل از اجرا';
      if (afterLabelEl) afterLabelEl.textContent = project.beforeAfter.afterLabel || 'بعد از اجرا';
      if (titleEl) titleEl.textContent = project.title.replace(' (قبل و بعد)', '');
      if (specsEl) specsEl.textContent = `${project.materialLabel} · ${project.dimensions}`;

      tabsEl.querySelectorAll('.ba-tab-btn').forEach((btn) => {
        const active = btn.dataset.projectId === project.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      slider.setSliderPosition?.(50);
    }

    const HOME_BA_LABELS = {
      'kitchen-black-white-thermowall-before': 'کابینت هایگلاس و ترمووال',
      'tvwall-white-black-led-before': 'تی‌وی وال هایگلاس و ترمووال',
      'kitchen-gray-white-marble': 'کابینت MDF مدرن',
    };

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
          ${HOME_BA_LABELS[p.id] || p.materialLabel}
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
        edge: 'نوار PVC صنعتی',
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
        edge: 'نوار همرنگ یا رنگ یکپارچه',
        space: 'کابینت آشپزخانه، تی‌وی وال، دکور',
        durability: 'تحمل وزن بالا و ثبات لولا',
      },
      highgloss: {
        badge: 'براق آینه‌ای · لایه UV',
        title: 'هایگلاس براق',
        image: 'assets/images/materials/cutaway-highgloss.webp',
        imageAlt: 'برش عرضی ورق هایگلاس با لایه براق UV',
        summary:
          'روکش براق آینه‌ای روی مغزی MDF ۱۶ میل که نور طبیعی را در آشپزخانه بازتاب می‌دهد و شست‌وشوی بسیار سریعی دارد.',
        moisture: 'خوب (همراه با یونیت سینک PVC)',
        edge: 'نوار براق با چسب PUR',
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

    const revealVisibleItems = () => {
      items.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 80) {
          el.classList.add('is-revealed');
        }
      });
    };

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
    revealVisibleItems();
    setTimeout(revealVisibleItems, 900);
  }

  function initThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    function syncState(theme) {
      const isDark = theme === 'dark';
      document.documentElement.dataset.theme = theme;
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', isDark ? '#161412' : '#f7f8f6');
      }
      const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
      if (colorSchemeMeta) {
        colorSchemeMeta.setAttribute('content', isDark ? 'only dark' : 'only light');
      }
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute(
        'aria-label',
        isDark ? 'تغییر به تم روشن' : 'تغییر به تم تیره'
      );
    }

    const initialTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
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

    function normalizeDigits(str) {
      return str
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
    }

    function buildFormSummary() {
      const name = (document.getElementById('consult-name')?.value.trim() || 'مشتری گرامی').slice(0, 80);
      const phone = (document.getElementById('consult-phone')?.value.trim() || 'ثبت نشده').slice(0, 20);
      const space = (document.getElementById('consult-space')?.value || 'کابینت / کمد').slice(0, 40);
      const dimensions = (
        document.getElementById('consult-dimensions')?.value.trim() || 'در حال اندازه‌گیری'
      ).slice(0, 60);
      const notes = (document.getElementById('consult-notes')?.value.trim() || 'ندارد').slice(0, 500);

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
      const name = document.getElementById('consult-name')?.value.trim() || '';
      const phone = document.getElementById('consult-phone')?.value.trim() || '';

      if (!name || !phone) {
        if (feedback) {
          feedback.textContent = 'لطفاً نام و شماره تماس خود را وارد کنید.';
        }
        return false;
      }

      const phoneDigits = normalizeDigits(phone).replace(/\D/g, '');
      if (phoneDigits.length < 7 || phoneDigits.length > 15) {
        if (feedback) {
          feedback.textContent = 'لطفاً شماره تماس معتبر (۷ تا ۱۵ رقم) وارد کنید.';
        }
        return false;
      }
      return true;
    }

    const submitIconEl = pickerEl.querySelector('.channel-submit-icon');
    const CHANNEL_SUBMIT_ICONS = {
      whatsapp:
        '<svg class="channel-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12.031 2C6.506 2 2.025 6.481 2.025 12.006c0 1.764.461 3.485 1.337 5.002L2 22l5.115-1.341a9.95 9.95 0 0 0 4.916 1.292h.004c5.524 0 10.005-4.481 10.005-10.006A9.97 9.97 0 0 0 19.11 4.92 9.94 9.94 0 0 0 12.031 2zm5.822 14.128c-.245.691-1.431 1.321-1.981 1.404-.507.077-1.167.109-1.884-.119-.435-.138-.994-.323-1.711-.632-3.011-1.3-4.977-4.331-5.127-4.531-.15-.2-1.224-1.629-1.224-3.107 0-1.478.774-2.205 1.049-2.505.275-.3.6-.375.8-.375.2 0 .4.002.575.011.184.009.431-.07.674.515.25.6.85 2.075.925 2.225.075.15.125.325.025.525-.1.2-.15.325-.3.5-.15.175-.315.39-.45.525-.15.15-.306.312-.131.612.175.3.778 1.284 1.67 2.079 1.148 1.023 2.116 1.34 2.416 1.49.3.15.475.125.65-.075.175-.2.75-.875.95-1.175.2-.3.4-.25.675-.15.275.1 1.75.825 2.05.975.3.15.5.225.575.35.075.125.075.725-.17 1.416z"/></svg>',
      bale:
        '<svg class="channel-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" aria-hidden="true"><path d="M12 2.5C6.75 2.5 2.5 6.53 2.5 11.5c0 1.85.59 3.57 1.6 5.01L2.8 20.8c-.14.46.29.88.75.74l4.38-1.32c1.24.5 2.61.78 4.07.78 5.25 0 9.5-4.03 9.5-9.5S17.25 2.5 12 2.5zm4.6 6.1a1 1 0 0 1 0 1.42l-5.3 5.3a1 1 0 0 1-1.42 0l-2.5-2.5a1 1 0 1 1 1.42-1.42l1.79 1.8 4.59-4.6a1 1 0 0 1 1.42 0z"/></svg>',
      rubika:
        '<svg class="channel-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2.8 19.3 7 12 11.2 4.7 7 12 2.8zM3.8 8.3 11.2 12.5v8.6L3.8 16.9V8.3zm16.4 0-7.4 4.2v8.6l7.4-4.2V8.3z"/></svg>',
    };

    const picker = setupChannelPicker({
      rootEl: pickerEl,
      getMessage: buildFormSummary,
      feedbackEl: feedback,
      validateFn: validateForm,
      onChannelChange: (channel) => {
        if (submitIconEl) {
          submitIconEl.innerHTML = CHANNEL_SUBMIT_ICONS[channel] || CHANNEL_SUBMIT_ICONS.whatsapp;
        }
      },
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
