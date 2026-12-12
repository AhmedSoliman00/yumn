import type { AssetKey } from "./assets";

export type NewsCategory = "development" | "architecture" | "proptech" | "insights";

export interface NewsArticleSection {
  headingAr: string;
  headingEn: string;
  paragraphsAr: string[];
  paragraphsEn: string[];
}

export interface NewsArticle {
  slug: string;
  category: NewsCategory;
  img: AssetKey;
  inlineImg?: AssetKey;
  dateIso: string;
  dateAr: string;
  dateEn: string;
  readTimeMinutes: number;
  featured?: boolean;
  titleAr: string;
  titleEn: string;
  excerptAr: string;
  excerptEn: string;
  introAr?: string;
  introEn?: string;
  inlineCaptionAr?: string;
  inlineCaptionEn?: string;
  authorAr: string;
  authorEn: string;
  authorRoleAr: string;
  authorRoleEn: string;
  authorAvatar?: AssetKey;
  quoteAr: string;
  quoteEn: string;
  takeawaysAr: string[];
  takeawaysEn: string[];
  sections: NewsArticleSection[];
}

export const NEWS_CATEGORIES: readonly NewsCategory[] = [
  "insights",
  "proptech",
  "architecture",
  "development",
] as const;

export const NEWS_ARTICLES: readonly NewsArticle[] = [
  {
    slug: "integrated-communities-balanced-living",
    category: "insights",
    img: "news_detail_hero",
    inlineImg: "news_detail_inline",
    dateIso: "2026-10-28",
    dateAr: "28 أكتوبر 2026",
    dateEn: "28 Oct 2026",
    readTimeMinutes: 4,
    featured: false,
    titleAr: "مجتمعات متكاملة، لحياة أكثر اتزانًا",
    titleEn: "Integrated Communities for More Balanced Living",
    excerptAr:
      "كيف تسهم المساحات المشتركة والبيئة المحيطة في تشكيل تجربة سكنية أفضل؟",
    excerptEn:
      "How shared spaces and the surrounding neighborhood shape a better residential experience.",
    introAr:
      "المكان ليس مجرد مساحة نعيش أو نعمل فيها، بل هو جزء من تجربتنا اليومية. من هنا تبدأ أهمية التفكير بعناية في كل قرار، من اختيار الموقع إلى تصميم أصغر التفاصيل.",
    introEn:
      "A place is never just square footage where we live or work—it is an active part of our daily rhythm. Thoughtful development begins by considering every decision carefully, from site selection down to architectural detail.",
    inlineCaptionAr: "مساحات مدروسة، وتفاصيل تمنح الحياة اتزانها.",
    inlineCaptionEn: "Thoughtful spaces and details that bring balance to everyday life.",
    authorAr: "فريق التطوير والأبحاث — يُمن",
    authorEn: "Yumn Development & Research Team",
    authorRoleAr: "التخطيط العمراني",
    authorRoleEn: "Urban Planning",
    quoteAr: "القيمة الحقيقية للمكان، هي ما يضيفه إلى حياتنا كل يوم.",
    quoteEn:
      "The true value of a place is measured by what it adds to our lives each day.",
    takeawaysAr: [
      "الإنسان أولًا في كل قرار تصميمي وتخطيطي.",
      "التكامل بين الإضاءة الطبيعية والخصوصية وسهولة التنقّل يرفع جودة الحياة.",
      "التفكير طويل المدى يصنع مشاريع قادرة على التكيّف والاستمرار.",
    ],
    takeawaysEn: [
      "People remain the starting point of every planning and design decision.",
      "Daylight, privacy, and seamless mobility are core foundations rather than add-ons.",
      "Long-term thinking produces developments built to endure and adapt.",
    ],
    sections: [
      {
        headingAr: "الإنسان أولًا، في كل قرار.",
        headingEn: "People First, in Every Decision.",
        paragraphsAr: [
          "عندما تنطلق العمارة من فهم احتياجات الإنسان، تصبح المساحات أكثر قدرة على احتواء الحياة. الإضاءة الطبيعية، والخصوصية، وسهولة التنقّل، ليست إضافات، بل أسس لتجربة متوازنة.",
        ],
        paragraphsEn: [
          "When architecture begins with understanding human needs, spaces naturally support daily life. Daylight, privacy, and intuitive circulation are not extras—they are foundations for balanced living.",
        ],
      },
      {
        headingAr: "رؤية تتجاوز اللحظة.",
        headingEn: "A Vision Beyond the Moment.",
        paragraphsAr: [
          "التفكير طويل المدى يعني اختيار حلول قادرة على الاستمرار والتكيّف. بهذا المنظور، يصبح التطوير العقاري مسؤولية تجاه المكان ومن يعيش فيه، قبل أن يكون منتجًا نهائيًا.",
        ],
        paragraphsEn: [
          "Long-term thinking means choosing materials and spatial solutions that age with resilience. Through that lens, real estate development is a lasting commitment to both place and community.",
        ],
      },
    ],
  },
  {
    slug: "how-to-choose-your-next-home-location",
    category: "architecture",
    img: "news_featured",
    dateIso: "2026-03-12",
    dateAr: "12 مارس 2026",
    dateEn: "12 Mar 2026",
    readTimeMinutes: 5,
    featured: true,
    titleAr: "كيف تختار موقع منزلك القادم؟",
    titleEn: "How to Choose the Location of Your Next Home?",
    excerptAr:
      "الموقع قرار يعيش معك سنوات. أسئلة بسيطة تساعدك على الاختيار بثقة.",
    excerptEn:
      "Location is a decision you live with for years. Simple questions that help you choose with confidence.",
    authorAr: "فريق التطوير والأبحاث — يُمن",
    authorEn: "Yumn Development & Research Team",
    authorRoleAr: "التخطيط العمراني",
    authorRoleEn: "Urban Planning",
    quoteAr:
      "القيمة العقارية الحقيقية تبدأ من حيّ متكامل يختصر وقتك اليومي ويرتفع بجاذبيته عامًا بعد عام.",
    quoteEn:
      "True real estate value begins in a well-connected neighborhood that saves daily time and compounds in desirability year after year.",
    takeawaysAr: [
      "قِس زمن الوصول الفعلي إلى الطرق الرئيسية ومحطات النقل خلال ساعات الذروة.",
      "تحقّق من تكامل الخدمات اليومية: المساجد، المدارس، الحدائق، والواجهات التجارية القريبة.",
      "اختر أحياءً تشهد نموًا عمرانيًا منضبطًا مثل التعاون والنرجس والملقا في شمال الرياض.",
    ],
    takeawaysEn: [
      "Measure actual commute times to major corridors and transit links during peak hours.",
      "Check proximity to daily essentials: mosques, schools, parks, and neighborhood retail.",
      "Prioritize districts with disciplined urban growth such as Al Taawun, Al Narjis, and Al Malqa in North Riyadh.",
    ],
    sections: [
      {
        headingAr: "ما الذي يجعل الموقع استثمارًا يوميًا لا مجرد عنوان؟",
        headingEn: "What Makes a Location a Daily Investment, Not Just an Address?",
        paragraphsAr: [
          "عند اختيار منزل جديد في مدينة متسارعة النمو مثل الرياض، يتجاوز مفهوم الموقع مجرّد الإحداثيات على الخريطة ليصبح انعكاسًا مباشرًا لجودة حياتك اليومية. الدقائق التي توفّرها في التنقل الصباحي، وسهولة الوصول إلى الخدمات، وهدوء الشارع السكني عناصر تصنع الفارق الفعلي بعد الانتقال.",
          "في يُمن للاستثمار ندرس كل قطعة أرض انطلاقًا من محيطها العمراني خلال السنوات العشر القادمة، لضمان أن يكون المشروع نقطة التقاء مريحة بين الحيوية السكنية والخصوصية.",
        ],
        paragraphsEn: [
          "When selecting a new home in a fast-growing city like Riyadh, location goes far beyond map coordinates—it directly shapes daily quality of life. Minutes saved on morning commutes, walkable access to neighborhood services, and calm residential streets define long-term satisfaction.",
          "At Yumn Investment, every site is evaluated against its ten-year urban context so each development balances vibrant connectivity with residential privacy.",
        ],
      },
      {
        headingAr: "ثلاثة معايير عملية قبل توقيع قرار الشراء",
        headingEn: "Three Practical Criteria Before Signing",
        paragraphsAr: [
          "أولًا: الاتصال بالمحاور الرئيسية دون الضجيج المباشر؛ وجودك على بعد دقائق من طريق الملك فهد أو الدائري الشمالي يمنحك مرونة عالية مع الحفاظ على هدوء الحي الداخلي.",
          "ثانيًا: جودة النسيج العمراني المحيط وتنوّع الاستخدامات، إذ تعزّز الوجهات المتكاملة من استقرار الحي وارتفاع الطلب على السكن والإيجار طويل الأمد.",
        ],
        paragraphsEn: [
          "First, seamless connectivity without direct highway noise: being minutes from King Fahd Road or the Northern Ring Road provides effortless mobility while keeping interior streets tranquil.",
          "Second, surrounding urban fabric and balanced mixed uses ensure lasting neighborhood vitality and resilient long-term rental and resale demand.",
        ],
      },
    ],
  },
  {
    slug: "architectural-details-that-shape-living-experience",
    category: "architecture",
    img: "news_card_1",
    dateIso: "2026-08-28",
    dateAr: "28 أغسطس 2026",
    dateEn: "28 Aug 2026",
    readTimeMinutes: 4,
    featured: true,
    titleAr: "لماذا تصنع التفاصيل المعمارية فرقًا في تجربة المكان؟",
    titleEn: "Why Architectural Details Shape the Living Experience",
    excerptAr:
      "من نسب النوافذ وتوجيه الإضاءة الطبيعية إلى ملمس المواد، كيف تحوّل التفاصيل الصغيرة المبنى إلى بيئة تعيش معك.",
    excerptEn:
      "From window proportions and daylight orientation to tactile materials, how subtle design decisions elevate everyday living.",
    authorAr: "الاستوديو المعماري — يُمن",
    authorEn: "Yumn Architecture Studio",
    authorRoleAr: "التصميم المعماري",
    authorRoleEn: "Architectural Design",
    quoteAr:
      "التفاصيل المعمارية الدقيقة لا تُرى بالعين فقط، بل تُشعَر في هدوء الصوت، توازن الحرارة، وانسيابية الحركة داخل المنزل.",
    quoteEn:
      "Thoughtful architectural detailing is not just seen—it is felt in acoustic calm, thermal comfort, and effortless movement through a home.",
    takeawaysAr: [
      "توجيه الواجهات المدروس يقلّل من الاكتساب الحراري ويضاعف الإضاءة الطبيعية الهادئة.",
      "اختيار الخامات الطبيعية يرفع عمر التشطيبات ويحافظ على أناقة المشروع عبر السنوات.",
      "تفاصيل المداخل والممرات المشتركة تمنح الساكن انطباعًا بالترحيب والخصوصية منذ اللحظة الأولى.",
    ],
    takeawaysEn: [
      "Intentional facade orientation reduces solar heat gain while maximizing soft natural daylight.",
      "Durable natural finishes age gracefully and reduce long-term maintenance across building facades and interiors.",
      "Considered lobby and corridor proportions create a sense of arrival and privacy from the very first step.",
    ],
    sections: [
      {
        headingAr: "الضوء الطبيعي والخصوصية في العمارة السكنية الحديثة",
        headingEn: "Natural Light and Privacy in Contemporary Residences",
        paragraphsAr: [
          "في مناخ مثل مناخ الرياض، يشكّل التوازن بين إدخال ضوء النهار الطبيعي وحماية المساحات الداخلية من حرارة الشمس تحديًا هندسيًا دقيقًا. الاعتماد على الكاسرات المعمارية، النسب المدروسة للفتحات، والارتدادات العميقة يخلق مساحات مضيئة ومريحة طوال العام.",
          "كما نحرص في مشاريع مثل سليل التعاون على أن يحافظ كل مسكن على خصوصيته البصرية والصوتية عبر توزيع ذكي للنوافذ والشرفات.",
        ],
        paragraphsEn: [
          "In Riyadh's climate, balancing generous daylight with thermal protection requires careful architectural geometry. Recessed glazing, shading fins, and thoughtful facade depth keep interiors bright and comfortable year-round.",
          "Across developments like Saleel Al Taawun, window placement and terrace screening are calibrated to preserve both acoustic and visual privacy.",
        ],
      },
      {
        headingAr: "المواد التي تدوم مع الزمن",
        headingEn: "Materials Built to Endure",
        paragraphsAr: [
          "لا نقيس جودة التشطيب عند التسليم فقط، بل بعد خمس وعشر سنوات من الاستخدام اليومي. اختيار الحجر المحلي المعالج، والألمنيوم عالي العزل، والأرضيات المتجانسة يضمن استدامة المظهر وتقليل تكاليف الصيانة على المالك.",
        ],
        paragraphsEn: [
          "Finish quality is not measured solely at handover, but five and ten years into daily living. Treated natural stone, thermally broken glazing profiles, and resilient interior surfaces protect long-term asset value.",
        ],
      },
    ],
  },
  {
    slug: "smart-space-planning-comfort-today-value-tomorrow",
    category: "development",
    img: "news_card_3",
    dateIso: "2026-08-24",
    dateAr: "24 أغسطس 2026",
    dateEn: "24 Aug 2026",
    readTimeMinutes: 4,
    featured: true,
    titleAr: "التخطيط الجيد للمساحات: راحة اليوم وقيمة الغد.",
    titleEn: "Thoughtful Space Planning: Today's Comfort, Tomorrow's Value.",
    excerptAr:
      "المساحة الفعلية لا تُقاس بالأمتار المربعة وحدها، بل بكفاءة توزيعها ومرونتها مع تغيّر احتياجات الأسرة.",
    excerptEn:
      "True spatial quality is not measured in square meters alone, but in layout efficiency and adaptability as family needs evolve.",
    authorAr: "إدارة تطوير المشاريع — يُمن",
    authorEn: "Yumn Project Development",
    authorRoleAr: "تطوير الوجهات",
    authorRoleEn: "Destination Development",
    quoteAr:
      "مخطط ذكي بمساحة 150 م² قد يتفوّق في الراحة والوظيفة على وحدة أكبر بمساحات مهدرة.",
    quoteEn:
      "An intelligently zoned 150 sqm floor plan often outperforms a larger unit burdened by dead corridors and awkward corners.",
    takeawaysAr: [
      "الفصل الواضح بين مناطق الضيافة والمعيشة الخاصة يرفع كفاءة الاستخدام اليومي.",
      "تقليل الممرات الطويلة يعيد توجيه المساحة إلى الغرف والمطابخ والتخزين.",
      "تصميم مساحات قابلة للتكيف كغرف العمل المنزلية يرفع جاذبية الوحدة مستقبلًا.",
    ],
    takeawaysEn: [
      "Clear zoning between hosting areas and private bedrooms elevates everyday livability.",
      "Minimizing wasted hallway area redirects valuable square meters into living spaces and storage.",
      "Flexible rooms that adapt into home offices or guest suites strengthen future resale appeal.",
    ],
    sections: [
      {
        headingAr: "كفاءة المخطط المعماري في الوحدات السكنية",
        headingEn: "Floor Plan Efficiency in Modern Homes",
        paragraphsAr: [
          "كثيرًا ما يركّز المشتري على إجمالي المساحة المكتوبة في الصك دون الانتباه إلى نسبة المساحة الصافية المستفاد منها فعليًا. التوزيع الذكي يختصر الممرات غير الضرورية، ويوحّد محاور الحركة بحيث يكون كل متر مخصصًا للعيش أو التخزين أو الإطلالة.",
          "في يُمن نراجع عشرات البدائل التخطيطية لكل نموذج وحدة قبل اعتماده، مع محاكاة أثاث حقيقية تضمن سهولة الفرش وانسيابية الحركة.",
        ],
        paragraphsEn: [
          "Buyers often compare gross square meters without inspecting net usable layout efficiency. Smart planning eliminates oversized hallways and aligns circulation axes so every meter serves living, storage, or daylight.",
          "At Yumn, each unit layout undergoes multiple spatial iterations with realistic furniture clearances before final approval.",
        ],
      },
    ],
  },
  {
    slug: "saleel-al-taawun-construction-milestone-progress",
    category: "development",
    img: "news_card_2",
    dateIso: "2026-08-18",
    dateAr: "18 أغسطس 2026",
    dateEn: "18 Aug 2026",
    readTimeMinutes: 3,
    titleAr: "تقدّم الأعمال الإنشائية في مشروع سليل التعاون وفق الجدول الزمني",
    titleEn: "Saleel Al Taawun Construction Advances Ahead of Schedule",
    excerptAr:
      "استعراض أحدث مراحل التنفيذ الهندسي في قلب حي التعاون بالرياض ومعايير ضبط الجودة المعتمدة في الموقع.",
    excerptEn:
      "An inside look at structural engineering milestones in Al Taawun, Riyadh, and the site quality benchmarks guiding delivery.",
    authorAr: "إدارة الهندسة والتنفيذ — يُمن",
    authorEn: "Yumn Engineering & Delivery",
    authorRoleAr: "إدارة المشاريع",
    authorRoleEn: "Project Management",
    quoteAr:
      "الالتزام بالجدول الزمني يبدأ من وضوح التفاصيل الهندسية قبل صب أول متر خرساني.",
    quoteEn:
      "Schedule certainty begins with thorough engineering coordination long before the first concrete pour.",
    takeawaysAr: [
      "اكتمال مراحل أساسية من الهيكل الإنشائي وفق المواصفات المعتمدة.",
      "فحوصات مخبرية وميدانية مستمرة لجميع مواد البناء والعزل.",
      "تحديثات دورية للعملاء والمستثمرين حول نسب الإنجاز ومراحل التسليم.",
    ],
    takeawaysEn: [
      "Core structural milestones completed in line with approved engineering specifications.",
      "Continuous laboratory and on-site testing for concrete, waterproofing, and thermal insulation.",
      "Transparent milestone reporting provided regularly to homeowners and investment partners.",
    ],
    sections: [
      {
        headingAr: "ضبط الجودة في كل مرحلة تنفيذية",
        headingEn: "Quality Assurance at Every Construction Phase",
        paragraphsAr: [
          "يتواصل العمل في موقع مشروع سليل التعاون بوتيرة منتظمة تحت إشراف مباشر من الفريق الهندسي والمكاتب الاستشارية المستقلة، مع التحقق الميداني من كل مرحلة قبل الانتقال إلى التي تليها.",
          "تركّز المرحلة الحالية على تكامل أنظمة التمديدات الكهروميكانيكية وأعمال العزل الحراري والمائي تمهيدًا لأعمال الواجهات والتشطيبات الداخلية.",
        ],
        paragraphsEn: [
          "Site execution at Saleel Al Taawun continues steadily under direct supervision from Yumn's engineering team and independent consultants, verifying every structural and MEP milestone before proceeding.",
          "Current works focus on MEP rough-ins, acoustic separation, and thermal waterproofing ahead of facade cladding and interior fit-out.",
        ],
      },
    ],
  },
  {
    slug: "integrated-destinations-north-riyadh-growth",
    category: "insights",
    img: "news_card_4",
    dateIso: "2026-08-10",
    dateAr: "10 أغسطس 2026",
    dateEn: "10 Aug 2026",
    readTimeMinutes: 5,
    titleAr: "الوجهات العقارية المتكاملة: لماذا تتصدر اهتمام المستثمرين في الرياض؟",
    titleEn: "Integrated Urban Destinations: Why Investors Focus on Riyadh",
    excerptAr:
      "قراءة في تحوّل الطلب العقاري نحو الأحياء التي تجمع بين السكن والعمل والضيافة ضمن بيئة واحدة مترابطة.",
    excerptEn:
      "Analyzing the shift in Riyadh's real estate demand toward connected districts blending residential, commercial, and hospitality.",
    authorAr: "وحدة أبحاث السوق — يُمن",
    authorEn: "Yumn Market Intelligence",
    authorRoleAr: "تحليل السوق العقاري",
    authorRoleEn: "Real Estate Research",
    quoteAr:
      "الأصول متعددة الاستخدام تخلق دورة قيمة متكاملة يغذي فيها كل قطاع نجاح القطاعات المجاورة.",
    quoteEn:
      "Mixed-use destinations generate a resilient value loop where residential, retail, and workspace demand reinforce one another.",
    takeawaysAr: [
      "الطلب على المشاريع المتكاملة يحافظ على معدلات إشغال مستقرة عبر الدورات الاقتصادية.",
      "شمال الرياض يواصل جذب الكفاءات والشركات الباحثة عن جودة حياة مرتفعة.",
      "التنوع بين الشقق السكنية والمكاتب والضيافة يوازن العائد التشغيلي ونمو رأس المال.",
    ],
    takeawaysEn: [
      "Integrated mixed-use developments sustain higher occupancy across market cycles.",
      "North Riyadh continues to attract talent and enterprises prioritizing modern urban livability.",
      "Combining residential, office, and hospitality assets balances steady yield with capital appreciation.",
    ],
    sections: [
      {
        headingAr: "من المبنى المنفرد إلى الوجهة المترابطة",
        headingEn: "From Standalone Buildings to Connected Destinations",
        paragraphsAr: [
          "شهد السوق العقاري في الرياض خلال السنوات الأخيرة نضجًا واضحًا في تفضيلات المشترين والمستثمرين؛ فلم يعد التميز مقتصرًا على التصميم الداخلي للوحدة، بل امتد ليشمل تكامل التجربة حول المبنى.",
          "الوجهات التي توفّر مساحات مشي آمنة، وخدمات يومية قريبة، ومكاتب حديثة تحقق أداءً متفوقًا سواء للسكن العائلي أو للاستثمار طويل الأجل.",
        ],
        paragraphsEn: [
          "Riyadh's real estate market has matured significantly: buyers and investors now look beyond individual apartment walls toward the broader ecosystem around each building.",
          "Destinations offering walkable public realm, curated neighborhood retail, and modern workspaces consistently outperform both for end-users and long-term investors.",
        ],
      },
    ],
  },
  {
    slug: "proptech-digital-twin-and-transparent-buying",
    category: "proptech",
    img: "news_card_5",
    dateIso: "2026-07-29",
    dateAr: "29 يوليو 2026",
    dateEn: "29 Jul 2026",
    readTimeMinutes: 4,
    titleAr: "التقنية العقارية والشفافية: كيف غيّرت المنصات الرقمية رحلة التملك؟",
    titleEn: "PropTech & Transparency: Transforming the Home Buying Journey",
    excerptAr:
      "من استعراض المخططات وتوافر الوحدات لحظيًا إلى مقارنة الأسعار وخطط الدفع، التقنية تمنح المشتري وضوحًا كاملًا.",
    excerptEn:
      "From live unit availability and interactive floor plans to transparent payment schedules, technology empowers confident decisions.",
    authorAr: "فريق المنتجات الرقمية — يُمن",
    authorEn: "Yumn Digital Experience",
    authorRoleAr: "التقنية العقارية",
    authorRoleEn: "PropTech & Product",
    quoteAr:
      "الشفافية الفورية في بيانات الوحدات والأسعار تبني ثقة حقيقية قبل أول زيارة للموقع.",
    quoteEn:
      "Instant clarity on floor plans, availability, and pricing builds trust long before a buyer steps onto the site.",
    takeawaysAr: [
      "استعراض حالة كل وحدة (متاحة، محجوزة، مباعة) ومخططها الهندسي بدقة.",
      "مقارنة المساحات والأدوار والأسعار إلكترونيًا يوفر الوقت ويسرّع اتخاذ القرار.",
      "حجز الزيارات الميدانية وتسجيل الاهتمام الرقمي يربط المشتري بفريق المبيعات مباشرة.",
    ],
    takeawaysEn: [
      "Live unit statuses (available, reserved, sold) paired with accurate floor plans remove guesswork.",
      "Digital comparison across floor levels, orientations, and pricing accelerates confident decision-making.",
      "Seamless online visit scheduling connects buyers directly with dedicated project advisors.",
    ],
    sections: [
      {
        headingAr: "بيانات واضحة في متناول المشتري والمستثمر",
        headingEn: "Clear Data at the Buyer's Fingertips",
        paragraphsAr: [
          "تعتمد يُمن تجربة رقمية متكاملة تتيح للباحث عن مسكن أو فرصة استثمارية تصفية المشاريع والوحدات حسب الحي، المساحة، عدد الغرف، والميزانية بكل وضوح، مع عرض المخطط المعماري وخطة السداد لكل وحدة.",
          "هذا الوضوح يحوّل المكالمة أو الزيارة الأولى إلى حوار مثمر يركّز على اختيار الأنسب بدلًا من السؤال عن البيانات الأساسية.",
        ],
        paragraphsEn: [
          "Yumn's digital platform lets buyers and investors filter projects and units by district, floor area, bedrooms, and budget while inspecting floor plans and payment schedules side by side.",
          "With essential facts readily accessible online, every site tour and advisory session becomes a focused conversation about finding the ideal fit.",
        ],
      },
    ],
  },
  {
    slug: "human-centered-courtyards-and-walkable-communities",
    category: "insights",
    img: "news_card_1",
    dateIso: "2026-07-14",
    dateAr: "14 يوليو 2026",
    dateEn: "14 Jul 2026",
    readTimeMinutes: 4,
    titleAr: "الأفنية العمرانية والممرات الهادئة: عودة البعد الإنساني للتطوير السكني",
    titleEn: "Human-Scaled Courtyards: Bringing Warmth Back to Urban Living",
    excerptAr:
      "كيف تساهم الممرات المظللة والأفنية الداخلية في تعزيز الروابط المجتمعية وتحسين المناخ المصغّر داخل المشروع.",
    excerptEn:
      "How shaded walkways and semi-private courtyards improve microclimate comfort and foster welcoming residential communities.",
    authorAr: "الاستوديو المعماري — يُمن",
    authorEn: "Yumn Architecture Studio",
    authorRoleAr: "تصميم البيئة العمرانية",
    authorRoleEn: "Urban Realm Design",
    quoteAr:
      "المبنى الناجح هو الذي يمنح ساكنيه سببًا للاستمتاع بالمساحات المفتوحة حوله طوال المساء.",
    quoteEn:
      "Great residential architecture gives neighbors inviting outdoor spaces they genuinely enjoy each evening.",
    takeawaysAr: [
      "تظليل الممرات واختيار نباتات محلية قليلة الاستهلاك للمياه يحسّن الراحة الحرارية.",
      "فصل حركة المركبات تحت الأرض عن مسارات المشاة يرفع الأمان والهدوء.",
      "إضاءة معمارية دافئة تعزّز جمالية المشروع بعد الغروب.",
    ],
    takeawaysEn: [
      "Shaded pedestrian spines and drought-tolerant native landscaping cool the microclimate naturally.",
      "Separating basement vehicle access from surface walkways preserves calm and pedestrian safety.",
      "Warm architectural lighting brings welcoming character to common areas after sunset.",
    ],
    sections: [
      {
        headingAr: "تصميم الفراغات البينية كامتداد للمنزل",
        headingEn: "Designing Shared Spaces as an Extension of Home",
        paragraphsAr: [
          "في الأحياء العصرية بالرياض، تصبح الفراغات شبه الخاصة بين المباني امتدادًا طبيعيًا لغرفة المعيشة. عندما تلتقي الظلال الطبيعية بالخامات الهادئة والتشجير المدروس، يتحول الممر اليومي إلى مساحة تمنح الساكن شعورًا بالانتماء والسكينة.",
        ],
        paragraphsEn: [
          "In Riyadh's contemporary neighborhoods, well-crafted spaces between buildings act as a natural extension of the home. When shade, tactile stone, and native greenery meet, everyday arrival feels calm and restorative.",
        ],
      },
    ],
  },
];

export function getAllNews(): NewsArticle[] {
  return [...NEWS_ARTICLES];
}

export function getFeaturedNews(): NewsArticle[] {
  return NEWS_ARTICLES.filter((article) => article.featured);
}

export function getNewsBySlug(slug: string): NewsArticle | undefined {
  return NEWS_ARTICLES.find((article) => article.slug === slug);
}

export function getRelatedNews(slug: string, limit = 3): NewsArticle[] {
  const current = getNewsBySlug(slug);
  const others = NEWS_ARTICLES.filter((article) => article.slug !== slug);
  if (!current) return others.slice(0, limit);

  const sameCategory = others.filter((a) => a.category === current.category);
  const remaining = others.filter((a) => a.category !== current.category);
  return [...sameCategory, ...remaining].slice(0, limit);
}
