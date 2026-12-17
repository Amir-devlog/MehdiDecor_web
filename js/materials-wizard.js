/* ==========================================================================
   دانشنامه متریال: برش ۴ گانه (ملامینه، MDF، هایگلاس، ممبران)، جدول مقایسه و ویزارد بازار ایران
   ========================================================================== */

(() => {
  const { CUTAWAY_BOARDS, COMPARISON_ROWS, SITE_CONFIG } = window.MehdiApp.data;
  const { setupChannelPicker } = window.MehdiApp.portfolio;

  function initMaterialsGuide() {
    initCutawayViewer();
    initComparisonTable();
    initMaterialWizard();
  }

  function initCutawayViewer() {
    const tabs = document.querySelectorAll('.cutaway-tab');
    const visualWrap = document.getElementById('cutaway-visual-wrap');
    const titleEl = document.getElementById('cutaway-title');
    const subtitleEl = document.getElementById('cutaway-subtitle');
    const detailTitleEl = document.getElementById('cutaway-detail-title');
    const detailTextEl = document.getElementById('cutaway-detail-text');
    const spanEl = document.getElementById('cutaway-span');
    const moistureEl = document.getElementById('cutaway-moisture');
    const screwEl = document.getElementById('cutaway-screw');
    const idealEl = document.getElementById('cutaway-ideal');

    if (!visualWrap || tabs.length === 0) return;

    function toPersianDigit(num) {
      return String(num).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    }

    function selectHotspot(board, hotspotId) {
      const hotspot = board.hotspots.find((h) => h.id === hotspotId) || board.hotspots[0];
      visualWrap.querySelectorAll('.cutaway-pin, .cutaway-label-btn').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.hotspotId === hotspot.id);
      });
      detailTitleEl.textContent = hotspot.detailTitle;
      detailTextEl.textContent = hotspot.detailText;
    }

    function renderBoard(boardKey) {
      const board = CUTAWAY_BOARDS[boardKey] || CUTAWAY_BOARDS.melamine;

      tabs.forEach((t) => {
        const isActive = t.dataset.board === board.id;
        t.classList.toggle('is-active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });

      titleEl.textContent = board.title;
      subtitleEl.textContent = board.subtitle;
      spanEl.textContent = board.span;
      moistureEl.textContent = board.moisture;
      screwEl.textContent = board.screwHold;
      idealEl.textContent = board.idealFor;

      visualWrap.innerHTML = `
        <div class="cutaway-image-frame">
          <img src="${board.image}" alt="${board.imageAlt}" width="1024" height="576" />
          ${board.hotspots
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
        <div class="cutaway-pin-labels" role="group" aria-label="بخش‌های برش ورق">
          ${board.hotspots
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
          selectHotspot(board, btn.dataset.hotspotId);
        });
      });

      selectHotspot(board, board.hotspots[0].id);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        renderBoard(tab.dataset.board);
      });
    });

    renderBoard('melamine');
  }

  function initComparisonTable() {
    const tbody = document.getElementById('comparison-tbody');
    if (!tbody) return;

    tbody.innerHTML = COMPARISON_ROWS.map(
      (row) => `
      <tr>
        <td><strong>${row.name}</strong></td>
        <td>
          <div class="rating-cell">
            <span class="rating-pill rating-pill--${row.moisture.level}">
              <span class="rating-dot" aria-hidden="true"></span>
              ${row.moisture.text}
            </span>
            ${row.moisture.note ? `<span class="rating-note"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg><span>${row.moisture.note}</span></span>` : ''}
          </div>
        </td>
        <td>${row.span}</td>
        <td>${row.cnc}</td>
        <td>${row.budget}</td>
        <td>${row.wrongPick}</td>
      </tr>
    `
    ).join('');
  }

  function initMaterialWizard() {
    const wizardEl = document.getElementById('material-wizard');
    if (!wizardEl) return;

    const state = {
      space: 'kitchen',
      style: 'glossy',
      priority: 'scratch',
      budget: 'mid',
    };

    const labels = {
      space: {
        kitchen: 'کابینت آشپزخانه',
        wardrobe: 'کمد دیواری',
        closet: 'کلوزت روم',
        tvwall: 'تی‌وی وال',
      },
      style: {
        glossy: 'براق و پرنور (هایگلاس)',
        matte: 'مات و مدرن',
        wood: 'طرح چوب گرم',
        classic: 'ابزارخورده / نئوکلاسیک و ممبران',
      },
      priority: {
        economy: 'اقتصادی و به‌صرفه',
        scratch: 'ضدخش و نظافت آسان',
        moisture: 'مقاومت بالا در برابر رطوبت و بخار',
        luxury: 'ظاهر لوکس و خاص',
      },
      budget: {
        economy: 'اقتصادی',
        mid: 'میان‌رده پرفروش',
        luxury: 'لوکس',
      },
    };

    function computeRecommendation() {
      let core = 'MDF ۱۶ میلی‌متری تراکم بالا';
      let finish = 'هایگلاس براق';
      let edge = 'نوار PVC دو میل همرنگ با چسب PUR';
      let reason = '';
      let warning = '';

      // تعیین مغزی (Core) بر اساس فضا، اولویت و بودجه
      if (state.space === 'kitchen' && state.priority === 'moisture') {
        core = 'MDF سبز ضد رطوبت (و یونیت سینک PVC فومیزه)';
        reason =
          'در آشپزخانه با اولویت رطوبت، استفاده از MDF سبز در بدنه و PVC فومیزه در یونیت زیر سینک و کنار ظرفشویی، از تورم و پوسیدگی جلوگیری می‌کند.';
        warning = 'هشدار فنی: هرگز زیر سینک آشپزخانه از نئوپان یا ملامینه معمولی استفاده نکنید.';
      } else if (
        (state.space === 'wardrobe' || state.space === 'closet') &&
        (state.budget === 'economy' || state.priority === 'economy') &&
        state.style !== 'classic'
      ) {
        core = 'ملامینه مغز MDF یا نئوپان سه‌لایه استاندارد (فضای خشک)';
        reason =
          'برای کمد دیواری و کلوزت در اتاق خواب خشک، ورق ملامینه با تقسیم‌بندی ۶۰ سانتی‌متری بهترین نسبت قیمت به دوام را دارد.';
        warning = 'نکته اجرا: عرض طبقات ملامینه را حداکثر ۶۰ تا ۷۵ سانتی‌متر نگه دارید تا شکم ندهد.';
      } else if (state.space === 'kitchen') {
        core = 'بدنه MDF / ملامینه درجه یک + یونیت سینک PVC';
        reason =
          'ترکیب استاندارد و پرفروش بازار ایران: مغزی مقاوم در بخش‌های مرطوب و MDF ۱۶ میل برای تحمل وزن و پیچ لولاهای درب.';
        warning = 'نکته اجرا: حتماً تمام لبه‌های برش‌خورده با نوار PVC دو میل آب‌بندی شوند.';
      } else {
        core = 'MDF ۱۶ میلی‌متری تراکم بالا';
        reason =
          'MDF متراکم بهترین پایداری را برای ابزارخوری، یراق‌آلات آرام‌بند و اجرای نورپردازی مخفی دارد.';
        warning = 'نکته اجرا: برای درب‌های قدی کمد، استفاده از لولای آرام‌بند با تعداد استاندارد ضروری است.';
      }

      // تعیین روکش (Finish) بر اساس سبک و بودجه
      if (state.style === 'classic') {
        if (state.budget === 'luxury' || state.priority === 'luxury') {
          finish = 'رنگ پلی‌اورتان مات روی MDF ابزارخورده CNC';
          edge = 'رنگ‌پاشی یکپارچه تمام لبه‌ها (بدون درز)';
          reason += ' رنگ پلی‌اورتان بالاترین ظرافت و قابلیت ترمیم را در سبک نئوکلاسیک دارد.';
        } else {
          finish = 'ممبران / وکیوم PVC یکپارچه روی MDF';
          edge = 'پرس وکیوم یکپارچه بدون نیاز به نوار لبه';
          reason += ' ممبران نمای کلاسیک و ابزارخورده را با هزینه بسیار منطقی‌تر ایجاد می‌کند.';
          warning = 'احتیاط: درب ممبران را با فاصله استاندارد و عایق حرارتی از فر و سماور اجرا کنید.';
        }
      } else if (state.style === 'glossy') {
        finish = state.budget === 'economy' ? 'هایگلاس ایرانی درجه یک' : 'هایگلاس ترک/اکریلیک ضدخش';
        edge = 'نوار لبه براق ۱ یا ۲ میل با برش دقیق';
        reason += ' سطح براق هایگلاس نور آشپزخانه را چند برابر کرده و با یک دستمال مرطوب تمیز می‌شود.';
      } else if (state.style === 'wood') {
        if (state.budget === 'luxury' || state.priority === 'luxury') {
          finish = 'روکش چوب طبیعی (گردو یا بلوط) روی MDF';
          edge = 'نوار روکش چوب طبیعی هم‌رنگ';
        } else {
          finish = 'ملامینه برجسته طرح چوب ضدخش';
          edge = 'نوار PVC دو میل بافت چوب';
        }
        reason += ' بافت گرم چوب در ترکیب با نور خطی ۳۰۰۰ کلوین فضای آرام و شیکی می‌سازد.';
      } else {
        // matte
        if (state.budget === 'luxury' || state.priority === 'luxury') {
          finish = 'رنگ پلی‌اورتان سوپرمات یا اکریلیک ضد اثر انگشت';
          edge = 'رنگ‌پاشی یکپارچه / نوار لیزری مات';
        } else if (state.budget === 'economy') {
          finish = 'ملامینه مات ضدخش (کشمیر، سفید یا طوسی)';
        } else {
          finish = 'فوق‌مات اکریلیک / سوپرمات MDF';
        }
        reason += ' سطح مات مدرن انعکاس زننده نور ندارد و اثر دست کمتری نشان می‌دهد.';
      }

      return { core, finish, edge, reason, warning };
    }

    function renderWizardResult() {
      const rec = computeRecommendation();
      document.getElementById('wiz-core').textContent = rec.core;
      document.getElementById('wiz-finish').textContent = rec.finish;
      document.getElementById('wiz-edge').textContent = rec.edge;
      document.getElementById('wiz-reason').textContent = rec.reason;
      document.getElementById('wiz-warning').textContent = rec.warning;

      const summaryText =
        `سلام، از انتخابگر هوشمند متریال سایت ${SITE_CONFIG.brandName} پیام می‌دهم:\n` +
        `• فضای پروژه: ${labels.space[state.space]}\n` +
        `• ظاهر دلخواه: ${labels.style[state.style]}\n` +
        `• اولویت اصلی: ${labels.priority[state.priority]}\n` +
        `• رده بودجه: ${labels.budget[state.budget]}\n` +
        `• ترکیب پیشنهادی: مغزی (${rec.core}) + روکش (${rec.finish})`;

      const wizPickerEl = document.getElementById('wiz-channel-picker');
      const wizFeedback = document.getElementById('wiz-copy-feedback');
      if (wizPickerEl) {
        wizPickerEl.dataset.currentSummary = summaryText;
        if (!wizPickerEl.dataset.initialized) {
          setupChannelPicker({
            rootEl: wizPickerEl,
            getMessage: () => wizPickerEl.dataset.currentSummary || '',
            feedbackEl: wizFeedback,
          });
          wizPickerEl.dataset.initialized = 'true';
        }
      }
    }

    wizardEl.querySelectorAll('.wizard-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.group;
        const value = btn.dataset.value;
        if (!group || !value) return;

        state[group] = value;
        wizardEl
          .querySelectorAll(`.wizard-opt[data-group="${group}"]`)
          .forEach((b) => b.classList.toggle('is-selected', b === btn));

        renderWizardResult();
      });
    });

    renderWizardResult();
  }

  window.MehdiApp.materials = {
    initMaterialsGuide,
  };
})();
