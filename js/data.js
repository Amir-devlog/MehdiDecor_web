/* ==========================================================================
   داده‌های سایت دکوراسیون چوبی مهدی (Mehdi Decoration Wood)
   ==========================================================================
   راهنمای سریع ویرایش برای صاحب کارگاه:
   1. شماره و لینک شبکه‌های ارتباطی در SITE_CONFIG:
      - whatsappPhone: شماره واتساپ با کد کشور بدون + (مثال: 989123456789)
      - telegramUsername: نام کاربری تلگرام بدون @ (مثال: mehdidecoration)
      - baleUrl: لینک مستقیم کانال یا پیام‌رسان بله
      - rubikaUrl: لینک مستقیم پیام‌رسان روبیکا
      - phoneNumber: شماره تماس مستقیم کارگاه
   2. عکس‌ها و آلبوم‌های واقعی نمونه‌کارها:
      عکس‌های خودتان را داخل پوشه assets/images/portfolio/ بریزید.
      در آرایه PORTFOLIO_PROJECTS هر پروژه یک آرایه images دارد:
      images: [
        { src: 'assets/images/portfolio/my-photo-1.jpg', caption: 'نمای کلی' },
        { src: 'assets/images/portfolio/my-photo-2.jpg', caption: 'جزئیات دستگیره و نور' },
      ]
      برای افزودن زاویه‌های بیشتر به هر پروژه، کافی است یک آبجکت جدید به آرایه images اضافه کنید.
   ========================================================================== */

window.MehdiApp = window.MehdiApp || {};

const SITE_CONFIG = {
  brandName: 'دکوراسیون چوبی مهدی',
  brandEn: 'Mehdi Decoration Wood',
  // اطلاعات تماس کارگاه:
  whatsappPhone: '989113364407',
  telegramUsername: 'mehdi_decoration',
  baleUrl: 'https://ble.ir/mehdi_decoration',
  rubikaUrl: 'https://rubika.ir/mehdi_decoration',
  phoneNumber: '09113364407',
  district: 'گیلان، رشت و شهرهای همجوار (بازدید و اندازه‌گیری در محل)',
  email: 'info@mehdidecoration.example',
};

const PORTFOLIO_PROJECTS = [
  {
    id: 'kitchen-walnut-greige',
    featured: true,
    space: 'kitchen',
    spaceLabel: 'آشپزخانه',
    materialTag: 'mdf',
    materialLabel: 'MDF و رنگ',
    dimensions: '۱۲ متر · گلسار رشت',
    dateLabel: '۱۹ شهریور ۱۴۰۵',
    monthGroup: 'شهریور ۱۴۰۵',
    sortDate: '2026-09-10',
    title: 'آشپزخانه مدرن گردویی و کشمیر مات',
    // برای افزودن عکس‌های واقعی، مسیر src را تغییر دهید یا آیتم جدید به images اضافه کنید:
    images: [
      {
        src: 'assets/images/portfolio/kitchen-walnut.jpg',
        caption: 'نمای کلی کابینت‌های بالایی گردو و کشوهای کشمیر مات',
      },
      {
        src: 'assets/images/hero-closet.jpg',
        caption: 'هماهنگی بافت گردو و نورپردازی خطی ۳۰۰۰ کلوین در کل فضا',
      },
      {
        src: 'assets/images/portfolio/tv-wall.jpg',
        caption: 'اجرای هم‌تُن رگه‌های چوب گردو در فضای نشیمن مجاور',
      },
      {
        src: 'assets/images/portfolio/kitchen-walnut.jpg',
        caption: 'جزئیات صفحه کوارتز و نور زیرکابینتی مخفی',
      },
    ],
    core: 'MDF سبز ضد رطوبت (یونیت سینک: PVC فومیزه)',
    finish: 'روکش چوب گردوی طبیعی + رنگ پلی‌اورتان کشمیر',
    edgeBand: 'نوار PVC ۲ میلی‌متری همرنگ با چسب PUR',
    hardware: 'لولا و ریل تاندم آرام‌بند بلوم (Blum)',
    lighting: 'پروفیل LED مخفی ۳۰۰۰ کلوین زیر یونیت دیواری',
    summary:
      'ترکیب دو بافت گرم و آرام: در یونیت‌های مرطوب اطراف سینک و ماشین ظرفشویی از مغزی ضد رطوبت استفاده شده و درب‌های کشویی با ریل مخفی و نورپردازی خطی اجرا شده‌اند.',
  },
  {
    id: 'walkin-oak-atelier',
    featured: true,
    space: 'closet',
    spaceLabel: 'کلوزت روم',
    materialTag: 'wood',
    materialLabel: 'روکش چوب',
    dimensions: '۹ متر · منظریه رشت',
    dateLabel: '۵ شهریور ۱۴۰۵',
    monthGroup: 'شهریور ۱۴۰۵',
    sortDate: '2026-08-27',
    title: 'کلوزت روم بلوط روشن با جزیره شیشه‌ای',
    images: [
      {
        src: 'assets/images/portfolio/walkin-closet.jpg',
        caption: 'نمای اصلی کلوزت روم با قفسه‌بندی بلوط و نور خطی عمودی',
      },
      {
        src: 'assets/images/hero-closet.jpg',
        caption: 'جزیره مرکزی و کشوهای نمایشی با دسترسی دوطرفه',
      },
      {
        src: 'assets/images/portfolio/wardrobe-built-in.jpg',
        caption: 'نمای کمدهای بسته مجاور برای نگهداری البسه فصلی',
      },
    ],
    core: 'MDF ۱۸ میل تراکم بالا + قید تقویتی دهانه‌های بلند',
    finish: 'روکش بلوط طبیعی + شیشه دودی سکوریت فریم آلومینیوم',
    edgeBand: 'نوار لبه ۱ میلی‌متری هم‌تُن بلوط',
    hardware: 'ریل‌های مخفی تمام‌بازشو + سبد اکسسوری جواهرات',
    lighting: 'سنسور بازشدن درب با نور خطی عمودی داخل قفسه‌ها',
    summary:
      'طراحی‌شده بر اساس چیدمان دقیق لباس‌های بلند، کفش و اکسسوری با تقسیم‌بندی مهندسی‌شده و نور خطی مخفی.',
  },
  {
    id: 'wardrobe-sand-minimal',
    featured: true,
    space: 'wardrobe',
    spaceLabel: 'کمد دیواری',
    materialTag: 'melamine',
    materialLabel: 'ملامینه (MFC)',
    dimensions: '۶.۵ متر · معلم رشت',
    dateLabel: '۲۲ مرداد ۱۴۰۵',
    monthGroup: 'مرداد ۱۴۰۵',
    sortDate: '2026-08-13',
    title: 'کمد دیواری تمام‌قد با درب‌های ملامینه شن‌رنگ',
    images: [
      {
        src: 'assets/images/portfolio/wardrobe-built-in.jpg',
        caption: 'نمای تمام‌قد درب‌های ملامینه مات و دستگیره برنزی',
      },
      {
        src: 'assets/images/portfolio/walkin-closet.jpg',
        caption: 'تقسیم‌بندی داخلی باکس‌های ۶۰ سانتی‌متری و رگال لباس',
      },
      {
        src: 'assets/images/hero-closet.jpg',
        caption: 'نیش دکوراتیو نورپردازی‌شده در کنار کمد اتاق خواب',
      },
    ],
    core: 'ملامینه مغز MDF / نئوپان سه‌لایه فشرده (مناسب فضای خشک اتاق)',
    finish: 'ملامینه بافت‌دار (MFC) ضدخش به رنگ شن‌رنگ مات',
    edgeBand: 'نوار PVC ۲ میلی‌متری لبه‌گرد برای تمام درب‌ها',
    hardware: 'دستگیره شاخه‌ای برنز تیره + لولاهای آرام‌بند زاویه‌دار',
    lighting: 'نیش دکوراتیو کنار کمد با نور خطی مخفی',
    summary:
      'نمونه‌ای از انتخاب هوشمندانه متریال: در اتاق خواب خشک، ملامینه استاندارد با تقسیم‌بندی ۶۰ سانتی‌متری، مقاومت عالی در برابر خط‌وخش را با هزینه به‌صرفه فراهم می‌کند.',
  },
  {
    id: 'tv-wall-fluted-walnut',
    featured: false,
    space: 'tvwall',
    spaceLabel: 'تی‌وی وال',
    materialTag: 'mdf',
    materialLabel: 'MDF و رنگ',
    dimensions: '۴.۲ متر · دیلمان رشت',
    dateLabel: '۸ مرداد ۱۴۰۵',
    monthGroup: 'مرداد ۱۴۰۵',
    sortDate: '2026-07-30',
    title: 'تی‌وی وال ترمووال گردویی و کنسول معلق',
    images: [
      {
        src: 'assets/images/portfolio/tv-wall.jpg',
        caption: 'نمای روبه‌رو با پنل‌های شیاردار گردویی و کنسول ذغالی',
      },
      {
        src: 'assets/images/portfolio/kitchen-walnut.jpg',
        caption: 'امتداد پالت چوب گردو و رنگ مات در فضای پلان باز',
      },
    ],
    core: 'MDF خام ۱۸ میلی‌متری با چگالی بالا (مناسب ابزار و شیار)',
    finish: 'روکش چوب گردو روی شیارها + رنگ پلی‌اورتان ذغالی مات',
    edgeBand: 'رنگ‌پاشی یکپارچه لبه‌ها روی MDF (بدون خط درز)',
    hardware: 'سیستم بازشو مگنتی (Tip-On) و پایه‌های مخفی دیواری',
    lighting: 'نورپردازی غیرمستقیم پشت پنل چوبی برای عمق فضا',
    summary:
      'الیاف یکدست MDF اجازه می‌دهد شیارهای ظریف عمودی (فلوِت) بدون لب‌پریدگی ماشین‌کاری شوند و کنسول معلق با رنگ مات مخملی تضاد آرامی با رگه‌های گرم چوب بسازد.',
  },
  {
    id: 'kitchen-highgloss-bright',
    featured: false,
    space: 'kitchen',
    spaceLabel: 'آشپزخانه',
    materialTag: 'highgloss',
    materialLabel: 'هایگلاس',
    dimensions: '۱۰ متر · لاهیجان',
    dateLabel: '۱۷ تیر ۱۴۰۵',
    monthGroup: 'تیر ۱۴۰۵',
    sortDate: '2026-07-08',
    title: 'آشپزخانه پرنور هایگلاس صدفی و چوب',
    images: [
      {
        src: 'assets/images/portfolio/kitchen-walnut.jpg',
        caption: 'بازتاب نور روی سطح براق و ترکیب با چوب گرم',
      },
      {
        src: 'assets/images/portfolio/wardrobe-built-in.jpg',
        caption: 'نمای کابینت‌های قدی و کمد سوپری تمام‌قد',
      },
    ],
    core: 'MDF ۱۸ میل + یونیت سینک PVC ضدآب',
    finish: 'ورق هایگلاس براق ضدخش صدفی + تاج چوبی',
    edgeBand: 'نوار لبه براق ۱ میل همرنگ با برش لیزری',
    hardware: 'لولاهای آرام‌بند و جک اتوبوسی درب‌های بالا',
    lighting: 'نور خطی زیرکابینتی برای بازتاب ملایم روی سطح براق',
    summary:
      'انتخاب ایده‌آل برای آشپزخانه‌هایی که نیاز به انعکاس بیشتر نور طبیعی و تمیزکاری سریع روزانه دارند.',
  },
  {
    id: 'wardrobe-membrane-classic',
    featured: false,
    space: 'wardrobe',
    spaceLabel: 'کمد دیواری',
    materialTag: 'membrane',
    materialLabel: 'ممبران / نئوکلاسیک',
    dimensions: '۷ متر · بندر انزلی',
    dateLabel: '۲۹ خرداد ۱۴۰۵',
    monthGroup: 'خرداد ۱۴۰۵',
    sortDate: '2026-06-19',
    title: 'کمد دیواری نئوکلاسیک ممبران کشمیر',
    images: [
      {
        src: 'assets/images/portfolio/wardrobe-built-in.jpg',
        caption: 'نمای درب‌های ابزارخورده کشمیر با دستگیره برنزی',
      },
      {
        src: 'assets/images/portfolio/walkin-closet.jpg',
        caption: 'جزئیات کشوهای داخلی و نورپردازی ملایم',
      },
    ],
    core: 'MDF خام تراکم بالا با حکاکی CNC',
    finish: 'روکش وکیوم PVC مات یکپارچه (ممبران) ضدبخار',
    edgeBand: 'پرس وکیوم یکپارچه روی چهار لبه درب (بدون درز)',
    hardware: 'دستگیره کلاسیک برنزی + لولای آرام‌بند سنگین',
    lighting: 'نورپردازی گرم داخل باکس آویز لباس',
    summary:
      'ابزارخوری دقیق CNC روی مغزی MDF متراکم همراه با وکیوم یکپارچه PVC که نمای نئوکلاسیک را با هزینه متعادل‌تر نسبت به رنگ پلی‌اورتان ارائه می‌دهد.',
  },
];

const FINISH_SWATCHES = [
  {
    id: 'walnut-grain',
    name: 'گردوی رگه‌عمودی',
    type: 'روکش چوب طبیعی / ملامینه برجسته',
    previewStyle: 'linear-gradient(135deg, #5d3e28 0%, #7a5438 45%, #4a301e 100%)',
    description:
      'گرمای اصیل چوب گردو با رگه‌های ممتد عمودی؛ مناسب برای جزیره آشپزخانه، کلوزت روم‌های لوکس و پنل‌های تی‌وی وال.',
    corePair: 'MDF ۱۸ میل یا ملامینه مغز MDF',
    bestFor: 'کلوزت روم، تی‌وی وال، کابینت بالا',
  },
  {
    id: 'desert-agave',
    name: 'سبز آگاوه مات',
    type: 'رنگ پلی‌اورتان سوپرمات',
    previewStyle: 'linear-gradient(135deg, #5b6b5f 0%, #4e5d52 60%, #3f4c43 100%)',
    description:
      'سبز خنثی و آرام با ته‌مایه خاکستری؛ بدون انعکاس آزاردهنده نور، ایده‌آل برای فضاهای مدرن و کمدهای قدی.',
    corePair: 'MDF خام تراکم بالا (مناسب رنگ‌پاشی)',
    bestFor: 'آشپزخانه مدرن، کمد ورودی، کلوزت',
  },
  {
    id: 'natural-oak',
    name: 'بلوط روشن طبیعی',
    type: 'روکش بلوط / MFC بافت‌دار',
    previewStyle: 'linear-gradient(135deg, #d3b48c 0%, #b8936a 55%, #9f7b54 100%)',
    description:
      'روشنایی ملایم و حس فضای باز؛ فضاهای کوچک‌تر و کلوزت‌های بدون پنجره را بزرگ‌تر و دلبازتر نشان می‌دهد.',
    corePair: 'ملامینه مغز MDF یا روکش بلوط روی MDF',
    bestFor: 'کلوزت روم، کتابخانه، اتاق خواب',
  },
  {
    id: 'warm-cashmere',
    name: 'کشمیر گرم (Greige)',
    type: 'سوپرمات ضدلک / ممبران',
    previewStyle: 'linear-gradient(135deg, #dfd7cb 0%, #c8beb0 60%, #b5aa9b 100%)',
    description:
      'رنگی میانه بین کرم و طوسی که هم با چوب تیره و هم با سنگ‌های رگه‌دار مرمر و کوارتز هماهنگی بی‌نقصی دارد.',
    corePair: 'MDF خام یا MDF سبز ضد رطوبت',
    bestFor: 'کابینت آشپزخانه، کمد دیواری نئوکلاسیک',
  },
  {
    id: 'charcoal-matte',
    name: 'ذغالی سوپرمات',
    type: 'پلی‌اورتان / اکریلیک مات',
    previewStyle: 'linear-gradient(135deg, #33302c 0%, #24211e 60%, #181614 100%)',
    description:
      'عمق و وقار معماری برای کنتراست در کنار چوب گردو یا نورپردازی خطی؛ با پوشش ضد اثر انگشت.',
    corePair: 'MDF تراکم بالا',
    bestFor: 'تی‌وی وال، جزیره آشپزخانه، فریم شیشه',
  },
  {
    id: 'alabaster-gloss',
    name: 'صدفی هایگلاس',
    type: 'هایگلاس براق',
    previewStyle: 'linear-gradient(135deg, #ffffff 0%, #f5f1ea 55%, #e7e0d4 100%)',
    description:
      'سطح کاملاً صیقلی با بازتاب بالای نور طبیعی و شست‌وشوی بسیار سریع؛ پرفروش‌ترین انتخاب برای آشپزخانه‌های مدرن.',
    corePair: 'MDF ۱۸ میل',
    bestFor: 'آشپزخانه‌های کوچک و کم‌نور',
  },
];

const CUTAWAY_BOARDS = {
  melamine: {
    id: 'melamine',
    title: 'ورق ملامینه (MFC)',
    subtitle: 'اقتصادی، مقاوم در برابر خط‌وخش و ایده‌آل برای کمدهای اتاق خشک و بدنه کابینت',
    image: 'assets/images/materials/cutaway-melamine.jpg',
    imageAlt: 'نمای برش‌خورده لایه‌های ورق ملامینه شامل مغزی سه‌لایه و نوار لبه PVC',
    span: '۶۰ تا ۷۵ سانتی‌متر',
    moisture: 'متوسط (وابسته به نوار لبه)',
    screwHold: 'خوب در دهانه استاندارد',
    idealFor: 'بدنه کمد دیواری و باکس کلوزت خشک',
    hotspots: [
      {
        id: 'mel-face',
        label: 'روکش رزین ملامینه بافت‌دار',
        top: '18%',
        start: '46%',
        detailTitle: '۱. لایه رویی: کاغذ آغشته به رزین ملامینه',
        detailText:
          'تحت حرارت و فشار بالا روی مغزی پرس می‌شود و پوسته‌ای سخت، ضدخش و قابل شست‌وشو با دستمال نمدار می‌سازد.',
      },
      {
        id: 'mel-core',
        label: 'مغزی سه‌لایه فشرده',
        top: '52%',
        start: '34%',
        detailTitle: '۲. مغزی داخلی: خرده‌چوب سه‌لایه یا MDF',
        detailText:
          'در نوع نئوپان سه‌لایه سبک و اقتصادی است؛ برای قفسه‌های بالای ۷۵ سانتی‌متر به ستون میانی نیاز دارد تا شکم ندهد.',
      },
      {
        id: 'mel-edge',
        label: 'نوار لبه PVC آب‌بندی‌شده',
        top: '72%',
        start: '46%',
        detailTitle: '۳. حیاتی‌ترین بخش: نوار لبه (Edge Banding)',
        detailText:
          'اگر لبه برش‌خورده با دستگاه و نوار ۲ میل آب‌بندی نشود، رطوبت به مغزی نفوذ کرده و باعث بادکردن ورق می‌شود.',
      },
    ],
  },
  mdf: {
    id: 'mdf',
    title: 'ام‌دی‌اف (MDF) خام و رنگ',
    subtitle: 'الیاف یکدست و متراکم؛ بی‌رقیب برای درب‌های ابزارخورده، CNC و رنگ پلی‌اورتان',
    image: 'assets/images/materials/cutaway-mdf.jpg',
    imageAlt: 'نمای برش‌خورده ورق MDF با مغزی الیاف متراکم و پوشش یکپارچه رنگ مات',
    span: '۶۰ تا ۷۰ سانتی‌متر',
    moisture: 'بالا (در نوع MDF سبز ضدآب)',
    screwHold: 'بسیار بالا در سطح و لبه',
    idealFor: 'درب کابینت، نئوکلاسیک، تی‌وی وال و رنگ مات',
    hotspots: [
      {
        id: 'mdf-coat',
        label: 'پوشش رنگ پلی‌اورتان یکپارچه',
        top: '18%',
        start: '48%',
        detailTitle: '۱. پوشش سطحی یکپارچه تا لبه‌ها',
        detailText:
          'در رنگ پلی‌اورتان، پوشش روی تمام سطح و لبه پیوسته اجرا می‌شود و هیچ درز بازی برای نفوذ بخار باقی نمی‌گذارد.',
      },
      {
        id: 'mdf-core',
        label: 'مغزی فیبر چوب متراکم و بدون گره',
        top: '50%',
        start: '32%',
        detailTitle: '۲. مغزی همگن MDF با چگالی بالا',
        detailText:
          'برخلاف چوب طبیعی که در تغییر فصل منبسط می‌شود، MDF زیر رنگ مات ترک نمی‌خورد و لبه‌های ابزارخورده کاملاً صاف در می‌آیند.',
      },
      {
        id: 'mdf-seal',
        label: 'زیرسازی آستر و لبه سیل‌شده',
        top: '72%',
        start: '44%',
        detailTitle: '۳. لبه پخ‌خورده و عایق‌شده',
        detailText:
          'به دلیل وزن بیشتر MDF نسبت به نئوپان، برای درب‌های قدی حتماً از لولاهای آرام‌بند استاندارد استفاده می‌کنیم.',
      },
    ],
  },
  highgloss: {
    id: 'highgloss',
    title: 'هایگلاس (High-Gloss)',
    subtitle: 'سطح براق و آینه‌ای روی مغزی MDF؛ پرفروش‌ترین انتخاب برای آشپزخانه‌های مدرن و پرنور',
    image: 'assets/images/materials/cutaway-highgloss.jpg',
    imageAlt: 'نمای برش‌خورده ورق هایگلاس شامل مغزی MDF، لایه براق پلکسی/PET و نوار لبه همرنگ',
    span: '۶۰ تا ۷۰ سانتی‌متر',
    moisture: 'خوب (با نوار لبه لیزری/PUR)',
    screwHold: 'بالا (روی مغزی MDF)',
    idealFor: 'درب کابینت آشپزخانه مدرن و فضاهای کم‌نور',
    hotspots: [
      {
        id: 'hg-face',
        label: 'روکش براق پلکسی / PET ضدخش',
        top: '18%',
        start: '46%',
        detailTitle: '۱. لایه رویی براق با انعکاس بالا',
        detailText:
          'روکش پلکسی‌گلاس یا PET روی یک سمت ورق پرس می‌شود و نور را به زیبایی در آشپزخانه بازتاب می‌دهد و نظافت آسانی دارد.',
      },
      {
        id: 'hg-core',
        label: 'مغزی MDF ۱۸ میلی‌متری',
        top: '52%',
        start: '33%',
        detailTitle: '۲. مغزی متراکم MDF (پشت ورق ملامینه سفید)',
        detailText:
          'مغزی تمام ورق‌های هایگلاس استاندارد از MDF است که صافی سطح آینه‌ای و استحکام پیچ لولا را تضمین می‌کند.',
      },
      {
        id: 'hg-edge',
        label: 'نوار لبه براق یا دو‌رنگ شیشه‌ای',
        top: '72%',
        start: '45%',
        detailTitle: '۳. نوار لبه دقیق برای جلوگیری از لب‌پریدگی',
        detailText:
          'اجرای نوار لبه براق همرنگ یا لیزری با چسب PUR باعث می‌شود درز لبه نامرئی بماند و بخار کتری به ورق آسیب نزند.',
      },
    ],
  },
  membrane: {
    id: 'membrane',
    title: 'ممبران / وکیوم (Membrane)',
    subtitle: 'حکاکی CNC روی MDF همراه با پرس وکیوم یکپارچه PVC؛ بدون هیچ درز در لبه‌ها',
    image: 'assets/images/materials/cutaway-membrane.jpg',
    imageAlt: 'نمای برش‌خورده درب ممبران شامل MDF ابزارخورده CNC و روکش یکپارچه وکیوم PVC',
    span: 'درب و نمای ابزارخورده',
    moisture: 'بسیار خوب (بدون درز لبه)',
    screwHold: 'بالا (مغزی MDF متراکم)',
    idealFor: 'کابینت و کمد نئوکلاسیک، کلاسیک و روشویی',
    hotspots: [
      {
        id: 'mem-foil',
        label: 'روکش وکیوم PVC یکپارچه',
        top: '18%',
        start: '46%',
        detailTitle: '۱. روکش PVC پرس‌شده در دستگاه وکیوم',
        detailText:
          'تحت خلأ و حرارت با چسب مخصوص روی کل سطح و داخل شیارها کشیده می‌شود و هیچ درز نوار لبه‌ای ندارد.',
      },
      {
        id: 'mem-cnc',
        label: 'شیار و ابزار CNC روی MDF خام',
        top: '48%',
        start: '34%',
        detailTitle: '۲. حکاکی دقیق CNC پیش از وکیوم',
        detailText:
          'طرح‌های شیکر، قاب‌دار و کلاسیک روی مغزی MDF متراکم تراشیده می‌شوند تا زیر روکش کاملاً تمیز و بدون موج باشند.',
      },
      {
        id: 'mem-edge',
        label: 'چرخش کامل روکش تا لبه درب',
        top: '72%',
        start: '46%',
        detailTitle: '۳. آب‌بندی طبیعی لبه‌ها و هشدار حرارت',
        detailText:
          'لبه‌های درب کاملاً بسته می‌شوند، اما کنار فر یا شعله مستقیم باید فاصله استاندارد و عایق حرارتی رعایت شود تا چسب وکیوم شل نشود.',
      },
    ],
  },
};

const COMPARISON_ROWS = [
  {
    name: 'ملامینه (MFC / مغز نئوپان یا MDF)',
    moisture: { text: 'متوسط', level: 'mid' },
    span: '۶۰–۷۵ سانتی‌متر',
    cnc: 'فقط درب تخت (Slab)',
    budget: 'اقتصادی',
    wrongPick: 'زیر سینک، حمام بخاردار و طبقات پهن‌تر از ۸۰ سانتی‌متر بدون ستون میانی.',
  },
  {
    name: 'ام‌دی‌اف (MDF) خام + رنگ یا روکش چوب',
    moisture: { text: 'خوب (با سیل کامل)', level: 'high' },
    span: '۶۰–۷۰ سانتی‌متر',
    cnc: 'عالی برای شیکر و CNC',
    budget: 'متوسط رو به بالا',
    wrongPick: 'مجاورت مستقیم آب بدون عایق‌بندی؛ برای یونیت زیر سینک باید از MDF سبز یا PVC استفاده کرد.',
  },
  {
    name: 'هایگلاس (High-Gloss روی MDF)',
    moisture: { text: 'خوب', level: 'high' },
    span: '۶۰–۷۰ سانتی‌متر',
    cnc: 'فقط درب تخت مدرن',
    budget: 'متوسط (پرفروش)',
    wrongPick: 'درب‌های ابزارخورده کلاسیک؛ رنگ‌های خیلی تیره براق در فضاهای پرتردد جای دست نشان می‌دهند.',
  },
  {
    name: 'ممبران / وکیوم (PVC روی MDF)',
    moisture: { text: 'بسیار خوب (بدون درز)', level: 'high' },
    span: 'مخصوص درب و نما',
    cnc: 'عالی (طرح‌های نئوکلاسیک)',
    budget: 'متوسط تا بالا',
    wrongPick: 'کنار حرارت مستقیم فر یا سماور بدون فاصله و عایق حرارتی.',
  },
];

window.MehdiApp.data = {
  SITE_CONFIG,
  PORTFOLIO_PROJECTS,
  FINISH_SWATCHES,
  CUTAWAY_BOARDS,
  COMPARISON_ROWS,
};
