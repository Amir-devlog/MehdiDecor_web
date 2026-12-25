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
