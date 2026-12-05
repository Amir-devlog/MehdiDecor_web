/* ==========================================================================
   نقطه ورود مشترک برای هر ۳ صفحه: ناوبری موبایل، فرم مشاوره ۱-کلیک و ویجت تماس سریع
   ========================================================================== */

(() => {
  const { SITE_CONFIG } = window.MehdiApp.data;
  const {
    initPortfolio,
    initFinishes,
    buildWhatsAppUrl,
    buildTelegramUrl,
    buildCallUrl,
    setupChannelPicker,
  } = window.MehdiApp.portfolio;
  const { initMaterialsGuide } = window.MehdiApp.materials;

  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initPortfolio();
    initFinishes();
    initMaterialsGuide();
    initConsultationForm();
    initQuickContactWidget();
  });

  function initMobileNav() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initConsultationForm() {
    const form = document.getElementById('consultation-form');
    const feedback = document.getElementById('form-feedback');
    const pickerEl = document.getElementById('form-channel-picker');
    const directCallLink = document.getElementById('consult-direct-call');
    const directPhoneText = document.getElementById('consult-phone-display');

    if (directCallLink) directCallLink.href = buildCallUrl();
    if (directPhoneText) directPhoneText.textContent = SITE_CONFIG.phoneNumber;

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
    const tgEl = document.getElementById('qc-tg');
    const baleEl = document.getElementById('qc-bale');
    const rubikaEl = document.getElementById('qc-rubika');
    const callEl = document.getElementById('qc-call');

    if (waEl) waEl.href = buildWhatsAppUrl(defaultMsg);
    if (tgEl) tgEl.href = buildTelegramUrl(defaultMsg);
    if (baleEl) baleEl.href = SITE_CONFIG.baleUrl;
    if (rubikaEl) rubikaEl.href = SITE_CONFIG.rubikaUrl;
    if (callEl) callEl.href = buildCallUrl();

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
  }
})();
