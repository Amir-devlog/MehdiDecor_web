/* ==========================================================================
   ابزارهای مشترک سایت دکوراسیون چوبی مهدی (Shared Config, URLs, Channel Picker & Bottom Sheet)
   ========================================================================== */

(() => {
  window.MehdiApp = window.MehdiApp || {};

  const SITE_CONFIG = {
    brandName: 'دکوراسیون چوبی مهدی',
    brandEn: 'Mehdi Decoration Wood',
    whatsappPhone: '989113364407',
    baleUrl: 'https://ble.ir/mehdidecorir',
    rubikaUrl: 'https://rubika.ir/mehdidecorir',
    phoneNumber: '09113364407',
    district: 'گیلان، رشت و شهرهای همجوار (بازدید و اندازه‌گیری در محل)',
    workshopAddress: 'گیلان، رشت، منطقه ۴ (کارگاه دکوراسیون چوبی مهدی)',
    workingHours: 'شنبه تا پنجشنبه، ۸:۰۰ تا ۲۰:۰۰ (جمعه‌ها تعطیل)',
    baladUrl: 'https://balad.ir/p/6KZZqapa1000LD',
    email: 'info@mehdidecor.ir',
  };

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

  function mountSharedShell() {
    const footerEl = document.querySelector('footer.site-footer');
    if (footerEl && footerEl.children.length === 0) {
      footerEl.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand-col">
            <div class="footer-brand-head">
              <img
                src="/assets/images/logo/logo-light.png?v=20261222"
                alt="لوگوی دکوراسیون چوبی مهدی"
                class="footer-logo"
                width="116"
                height="32"
              />
              <span class="footer-brand-title">دکوراسیون چوبی مهدی</span>
            </div>
            <p class="footer-desc">
              طراحی سه‌بعدی، برش دقیق کارگاهی و اجرای تخصصی کابینت آشپزخانه، کلوزت روم و کمد دیواری در رشت و استان گیلان.
            </p>
            <div class="footer-socials" aria-label="شبکه‌های اجتماعی و پیام‌رسان‌ها">
              <a href="https://www.instagram.com/mehdidecorationn/" target="_blank" rel="noopener noreferrer" class="footer-social-link" aria-label="اینستاگرام" title="اینستاگرام">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a href="https://wa.me/989113364407" target="_blank" rel="noopener noreferrer" class="footer-social-link" aria-label="واتساپ" title="واتساپ">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.5-5.2A8.5 8.5 0 1 1 21 11.5z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h3 class="footer-col-title">خدمات تخصصی در رشت</h3>
            <ul class="footer-links-list">
              <li><a href="/kitchen-rasht.html">کابینت‌سازی در رشت</a></li>
              <li><a href="/wardrobe-rasht.html">کمد دیواری و ریلی در رشت</a></li>
              <li><a href="/tvwall-rasht.html">تی‌وی وال و دکور در گیلان</a></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-col-title">دسترسی سریع</h3>
            <ul class="footer-links-list">
              <li><a href="/index.html">صفحه اصلی</a></li>
              <li><a href="/portfolio.html">گالری نمونه‌کارها</a></li>
              <li><a href="/materials.html">متریال و کالیته رنگ</a></li>
              <li><a href="/hardware.html">یراق‌آلات و اکسسوری</a></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-col-title">اطلاعات تماس و کارگاه</h3>
            <div class="footer-contact-list">
              <div class="footer-contact-item">
                <span>تلفن مستقیم:</span>
                <a href="tel:+989113364407" dir="ltr" style="direction: ltr; font-weight: 700; color: var(--text-on-dark)">۰۹۱۱ ۳۳۶ ۴۴۰۷</a>
              </div>
              <div class="footer-contact-item">
                <span>ساعات کاری: شنبه تا پنجشنبه، ۸:۰۰ تا ۲۰:۰۰</span>
              </div>
              <div class="footer-contact-item">
                <span>گیلان، رشت، منطقه ۴ (کارگاه دکوراسیون چوبی مهدی)</span>
              </div>
              <a href="https://balad.ir/p/6KZZqapa1000LD" target="_blank" rel="noopener noreferrer" class="footer-balad-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                مسیریابی کارگاه در بلد
              </a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© ۱۴۰۵ دکوراسیون چوبی مهدی (Mehdi Decor)</span>
          <span>طراحی و اجرای سفارشی کابینت و مصنوعات چوبی در گیلان</span>
        </div>
      </div>`;
    }

    const modalEl = document.getElementById('project-modal');
    if (modalEl && modalEl.children.length === 0) {
      modalEl.innerHTML = `
      <div class="modal-dialog">
        <button type="button" id="modal-close-btn" class="modal-close" aria-label="بستن پنجره">×</button>
        <div class="modal-grid">
          <div class="modal-gallery">
            <div class="modal-gallery-header">
              <div class="modal-gallery-header-start">
                <span id="modal-photo-counter" class="modal-photo-counter">۱ از ۴</span>
                <div id="modal-mode-bar" class="modal-mode-bar" role="tablist" aria-label="حالت نمایش پروژه" hidden>
                  <button type="button" id="modal-mode-gallery" class="modal-mode-btn is-active" role="tab" aria-selected="true">
                    <svg class="modal-mode-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <circle cx="8.5" cy="9.5" r="1.5" />
                      <path d="M21 15l-5-5L5 20" />
                    </svg>
                    <span>گالری عکس‌ها</span>
                  </button>
                  <button type="button" id="modal-mode-ba" class="modal-mode-btn" role="tab" aria-selected="false">
                    <svg class="modal-mode-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <line x1="12" y1="3" x2="12" y2="21" />
                      <polyline points="8 8 4 12 8 16" />
                      <polyline points="16 8 20 12 16 16" />
                    </svg>
                    <span>مقایسه قبل و بعد</span>
                  </button>
                </div>
              </div>
            </div>
            <div class="modal-stage">
              <img id="modal-img" src="/assets/portfolio/kitchen-white-oak-island/01.webp" alt="نمای پروژه دکوراسیون چوبی مهدی" decoding="async" />
              <div id="modal-ba-stage" class="ba-slider ba-slider--modal" data-ba-slider hidden>
                <img id="modal-ba-after" class="ba-img ba-img--after" src="/assets/portfolio/kitchen-cashmere-wood-before/01.webp" alt="بعد از اجرا" decoding="async" />
                <div class="ba-before-layer">
                  <img id="modal-ba-before" class="ba-img ba-img--before" src="/assets/portfolio/kitchen-cashmere-wood-before/02.webp" alt="قبل از اجرا" decoding="async" />
                </div>
                <span class="ba-label ba-label--after">بعد از اجرا</span>
                <span class="ba-label ba-label--before">قبل از اجرا</span>
                <div class="ba-divider" aria-hidden="true"></div>
                <button type="button" class="ba-handle" role="slider" aria-label="اسلایدر مقایسه قبل و بعد از اجرا" aria-valuemin="5" aria-valuemax="95" aria-valuenow="50">
                  <span class="ba-handle-grip" aria-hidden="true">⇄</span>
                </button>
              </div>
              <button type="button" id="modal-fullscreen-btn" class="modal-fullscreen-btn" aria-label="نمایش تمام‌صفحه" title="نمایش تمام‌صفحه">⛶</button>
              <button type="button" id="modal-prev-btn" class="modal-nav-btn modal-nav-btn--prev" aria-label="تصویر قبلی" title="تصویر قبلی">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
              </button>
              <button type="button" id="modal-next-btn" class="modal-nav-btn modal-nav-btn--next" aria-label="تصویر بعدی" title="تصویر بعدی">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            </div>
            <div class="modal-stage-overlay">
              <p id="modal-caption" class="modal-caption"></p>
              <div id="modal-section-chips" class="modal-section-chips" role="group" aria-label="بخش‌های پروژه" hidden></div>
              <div class="modal-thumbs-wrap">
                <button type="button" id="modal-thumbs-prev" class="modal-thumbs-arrow" aria-label="اسکرول قبلی تصاویر">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
                </button>
                <div id="modal-thumbs" class="modal-thumbs" role="group" aria-label="تصاویر پروژه"></div>
                <button type="button" id="modal-thumbs-next" class="modal-thumbs-arrow" aria-label="اسکرول بعدی تصاویر">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
              </div>
            </div>
          </div>
          <div class="modal-body">
            <span id="modal-tag" class="eyebrow"></span>
            <h3 id="modal-title" class="project-title"></h3>
            <p id="modal-summary" class="wizard-reason"></p>
            <div class="modal-spec-table">
              <div class="modal-spec-row"><span>مغزی بدنه:</span><strong id="modal-core"></strong></div>
              <div class="modal-spec-row"><span>رنگ:</span><strong id="modal-finish"></strong></div>
              <div class="modal-spec-row"><span>نوار لبه:</span><strong id="modal-edge"></strong></div>
              <div class="modal-spec-row"><span>یراق‌آلات:</span><strong id="modal-hardware"></strong></div>
              <div class="modal-spec-row"><span>نورپردازی:</span><strong id="modal-lighting"></strong></div>
            </div>
            <div id="modal-channel-picker" class="channel-picker">
              <div class="channel-picker-header">
                <span class="channel-picker-label">ارسال از طریق:</span>
                <div class="segmented-control" role="group" aria-label="انتخاب پیام‌رسان">
                  <button type="button" class="segmented-btn is-active" data-channel="whatsapp" aria-pressed="true">واتساپ</button>
                  <button type="button" class="segmented-btn" data-channel="bale" aria-pressed="false">بله</button>
                  <button type="button" class="segmented-btn" data-channel="rubika" aria-pressed="false">روبیکا</button>
                </div>
              </div>
              <button type="button" class="btn btn--primary channel-submit-btn">ارسال درخواست در واتساپ</button>
            </div>
            <p id="modal-copy-feedback" class="copy-feedback" role="status" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
    }

    const lbEl = document.getElementById('modal-lightbox');
    if (lbEl && lbEl.children.length === 0) {
      lbEl.innerHTML = `
      <button type="button" id="lightbox-close-btn" class="lightbox-close" aria-label="بستن تمام‌صفحه">×</button>
      <button type="button" id="lightbox-prev-btn" class="lightbox-nav-btn lightbox-nav-btn--prev" aria-label="تصویر قبلی" title="تصویر قبلی">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
      </button>
      <div class="lightbox-stage">
        <img id="lightbox-img" src="/assets/portfolio/kitchen-white-oak-island/01.webp" alt="نمای تمام‌صفحه پروژه" decoding="async" />
        <div id="lightbox-ba-stage" class="ba-slider ba-slider--lightbox" data-ba-slider hidden>
          <img id="lightbox-ba-after" class="ba-img ba-img--after" src="/assets/portfolio/kitchen-cashmere-wood-before/01.webp" alt="بعد از اجرا" decoding="async" />
          <div class="ba-before-layer">
            <img id="lightbox-ba-before" class="ba-img ba-img--before" src="/assets/portfolio/kitchen-cashmere-wood-before/02.webp" alt="قبل از اجرا" decoding="async" />
          </div>
          <span class="ba-label ba-label--after">بعد از اجرا</span>
          <span class="ba-label ba-label--before">قبل از اجرا</span>
          <div class="ba-divider" aria-hidden="true"></div>
          <button type="button" class="ba-handle" role="slider" aria-label="اسلایدر تمام‌صفحه مقایسه قبل و بعد" aria-valuemin="5" aria-valuemax="95" aria-valuenow="50">
            <span class="ba-handle-grip" aria-hidden="true">⇄</span>
          </button>
        </div>
      </div>
      <button type="button" id="lightbox-next-btn" class="lightbox-nav-btn lightbox-nav-btn--next" aria-label="تصویر بعدی" title="تصویر بعدی">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
      </button>
      <div class="lightbox-footer">
        <p id="lightbox-caption" class="lightbox-caption"></p>
        <span id="lightbox-counter" class="lightbox-counter"></span>
      </div>`;
    }

    const qcEl = document.getElementById('quick-contact');
    if (qcEl && qcEl.children.length === 0) {
      qcEl.innerHTML = `
      <div class="quick-contact-popover" role="region" aria-label="ارتباط سریع با کارگاه">
        <span class="quick-contact-title">گفتگو و مشاوره مستقیم</span>
        <a id="qc-wa" href="#" target="_blank" rel="noopener noreferrer" class="quick-contact-link"><span>واتساپ</span><span aria-hidden="true">←</span></a>
        <a id="qc-bale" href="#" target="_blank" rel="noopener noreferrer" class="quick-contact-link"><span>بله</span><span aria-hidden="true">←</span></a>
        <a id="qc-rubika" href="#" target="_blank" rel="noopener noreferrer" class="quick-contact-link"><span>روبیکا</span><span aria-hidden="true">←</span></a>
        <a id="qc-call" href="#" class="quick-contact-link"><span>تماس مستقیم</span><span aria-hidden="true">←</span></a>
        <a id="qc-map" href="https://balad.ir/p/6KZZqapa1000LD" target="_blank" rel="noopener noreferrer" class="quick-contact-link"><span>مسیریابی با بلد</span><span aria-hidden="true">←</span></a>
      </div>
      <button type="button" id="quick-contact-toggle" class="quick-contact-toggle" aria-expanded="false" aria-label="باز کردن منوی تماس سریع">
        تماس و مشاوره سریع
      </button>`;
    }
  }

  mountSharedShell();

  window.MehdiApp.shared = {
    SITE_CONFIG,
    toPersianDigits,
    setupBottomSheet,
    buildWhatsAppUrl,
    buildCallUrl,
    copyQuietly,
    setupChannelPicker,
  };
})();
