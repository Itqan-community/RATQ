export interface Contributor {
  name: string;
  githubUsername: string;
  githubUrl: string;
  avatarUrl: string;
  contribution: string;
  contributionAr: string;
  issueUrl: string;
  prUrl: string;
}

// Curated by hand alongside the Flarum Hall of Fame post and GitHub
// Discussion leaderboard (see issue #197). Update this list manually when a
// new community PR is merged and added to those two sources.
export const contributors: Contributor[] = [
  {
    name: 'Omarr-kh',
    githubUsername: 'Omarr-kh',
    githubUrl: 'https://github.com/Omarr-kh',
    avatarUrl: 'https://github.com/Omarr-kh.png',
    contribution:
      'Removed a fake, hardcoded GitHub repo browser from the resource detail page, and later removed a dead font-face declaration that was causing 4 failed requests per page load.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/180',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/188',
    contributionAr: "أزال متصفح مستودعات GitHub الوهمي المكتوب يدويًا من صفحة تفاصيل المورد، ثم حذف تعريف خط غير مستخدم كان يتسبب في 4 طلبات فاشلة عند كل تحميل للصفحة.",
  },
  {
    name: 'sanataff',
    githubUsername: 'sanataff',
    githubUrl: 'https://github.com/sanataff',
    avatarUrl: 'https://github.com/sanataff.png',
    contribution:
      'Deleted dead i18n source files (en.ts / ar.ts) that were never imported, fixed the stale docs pointing to them, and later wired the developer comments page to real data instead of mock comments.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/172',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/191',
    contributionAr: "حذف ملفات الترجمة الميتة (en.ts / ar.ts) التي لم تكن تُستورد أبدًا، وأصلح التوثيق القديم الذي يشير إليها، ثم ربط صفحة تعليقات المطورين ببيانات حقيقية بدل التعليقات التجريبية.",
  },
  {
    name: 'abatn',
    githubUsername: 'abatn',
    githubUrl: 'https://github.com/abatn',
    avatarUrl: 'https://github.com/abatn.png',
    contribution:
      "Fixed a missing 'Home' nav i18n key that was hardcoded as a ternary instead of going through the translation object.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/173',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/190',
    contributionAr: "أصلح مفتاح ترجمة «الرئيسية» المفقود في شريط التنقل، وكان مكتوبًا يدويًا في شرط بدل أن يمرّ عبر كائن الترجمة.",
  },
  {
    name: 'usefahmed07',
    githubUsername: 'usefahmed07',
    githubUrl: 'https://github.com/usefahmed07',
    avatarUrl: 'https://github.com/usefahmed07.png',
    contribution:
      'Built this Contributors page and fixed the developer view navbar overlap, then built out the real developer notifications backend (a new Payload collection wired into access requests, reports, and comments), wired pagination into the resources catalog, found and fixed a stored XSS vulnerability in the JSON preview component, and later added four missing content pages (Contact, Privacy, Standards, Docs) with the footer links wired to them. Later added image upload support for resources, and then added a payload-backend typecheck step to CI after a type error slipped through undetected.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/250',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/251',
    contributionAr: "بنى صفحة المساهمين هذه وأصلح تداخل شريط التنقل في واجهة المطور، ثم بنى الواجهة الخلفية الحقيقية لإشعارات المطورين (مجموعة Payload جديدة مرتبطة بطلبات الوصول والبلاغات والتعليقات)، وربط ترقيم الصفحات بكتالوج الموارد، واكتشف وأصلح ثغرة XSS مخزَّنة في مكوّن معاينة JSON، وأضاف لاحقًا أربع صفحات محتوى ناقصة (التواصل، الخصوصية، المعايير، التوثيق) مع ربط روابط التذييل بها. ثم أضاف دعم رفع الصور للموارد، وأضاف خطوة فحص أنواع الواجهة الخلفية في CI بعد أن مرّ خطأ في الأنواع دون أن يُكتشف.",
  },
  {
    name: 'HamzaElabboubi',
    githubUsername: 'HamzaElabboubi',
    githubUrl: 'https://github.com/HamzaElabboubi',
    avatarUrl: 'https://github.com/HamzaElabboubi.png',
    contribution:
      'Stripped a stray UTF-8 BOM byte from source files, after independently verifying which of the originally-listed files still existed post-restructure.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/171',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/205',
    contributionAr: "أزال بايت BOM الزائد بترميز UTF-8 من ملفات المصدر، بعد أن تحقق بنفسه من الملفات المذكورة أصلًا التي بقيت موجودة بعد إعادة الهيكلة.",
  },
  {
    name: 'mayafouad',
    githubUsername: 'mayafouad',
    githubUrl: 'https://github.com/mayafouad',
    avatarUrl: 'https://github.com/mayafouad.png',
    contribution:
      'Added an admin override so admins can delete or update any comment, while keeping regular users restricted to their own - with tests covering every role case.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/156',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/203',
    contributionAr: "أضاف صلاحية للمشرفين لحذف أو تعديل أي تعليق، مع إبقاء المستخدمين العاديين مقيَّدين بتعليقاتهم فقط، مع اختبارات تغطي كل حالات الأدوار.",
  },
  {
    name: 'Thabetahmed',
    githubUsername: 'Thabetahmed',
    githubUrl: 'https://github.com/Thabetahmed',
    avatarUrl: 'https://github.com/Thabetahmed.png',
    contribution:
      'Fixed a React hydration mismatch that fired on every page load for logged-in users, by moving the localStorage read out of the initial render and into a post-hydration effect.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/154',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/202',
    contributionAr: "أصلح عدم تطابق الترطيب (hydration) في React الذي كان يحدث عند كل تحميل للمستخدمين المسجّلين، بنقل قراءة localStorage من العرض الأول إلى تأثير يعمل بعد الترطيب.",
  },
  {
    name: 'Abdalla2200',
    githubUsername: 'Abdalla2200',
    githubUrl: 'https://github.com/Abdalla2200',
    avatarUrl: 'https://github.com/Abdalla2200.png',
    contribution:
      'Fixed pages loading scrolled-to-bottom and animating up on navigation, by adding smooth-scroll behavior to the html element - his own diagnosed fix from when he opened the issue. Later added bilingual accessibility labels to the pagination buttons, then added a sort dropdown to the resources catalog with URL-based state, matching the existing filter pattern.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/148',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/220',
    contributionAr: "أصلح تحميل الصفحات مع تمريرها إلى الأسفل وحركتها صعودًا عند التنقل، بإضافة التمرير السلس إلى عنصر html، وهو الحل الذي شخّصه بنفسه عند فتح البلاغ. ثم أضاف تسميات إتاحة ثنائية اللغة لأزرار ترقيم الصفحات، ثم قائمة ترتيب لكتالوج الموارد بحالة محفوظة في الرابط على نمط المرشحات الحالية.",
  },
  {
    name: 'phaghidow',
    githubUsername: 'phaghidow',
    githubUrl: 'https://github.com/phaghidow',
    avatarUrl: 'https://github.com/phaghidow.png',
    contribution:
      "Added a Contributor Covenant code of conduct and a short governance section explaining who has merge rights and how decisions get made, then documented AccessRequests' publisher-scope limitation.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/159',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/212',
    contributionAr: "أضاف ميثاق سلوك Contributor Covenant وقسم حوكمة موجزًا يشرح من يملك صلاحية الدمج وكيف تُتخذ القرارات، ثم وثّق قيد نطاق الناشر في AccessRequests.",
  },
  {
    name: 'hugoboss092',
    githubUsername: 'hugoboss092',
    githubUrl: 'https://github.com/hugoboss092',
    avatarUrl: 'https://github.com/hugoboss092.png',
    contribution:
      "Fixed the last two English strings that had slipped through the Report modal - the reason dropdown's default option and the details placeholder - wiring both through the existing i18n system with real Arabic/English translations and tests for both locales.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/162',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/214',
    contributionAr: "أصلح آخر نصَّين إنجليزيَّين تسرّبا في نافذة البلاغ - الخيار الافتراضي في قائمة السبب ونص التلميح في التفاصيل - بربطهما بنظام الترجمة الحالي بترجمات عربية وإنجليزية حقيقية واختبارات للغتين.",
  },
  {
    name: 'boss-moh',
    githubUsername: 'boss-moh',
    githubUrl: 'https://github.com/boss-moh',
    avatarUrl: 'https://github.com/boss-moh.png',
    contribution:
      'Wired the already-built AnnouncementsCarousel component into the homepage, replacing the old static banner that could only ever show one fixed message - the homepage now surfaces real, rotating announcements. Later did the same for Trending Resources, and found the real reason it had nothing to show (a downloads-based filter with no real download data yet to filter on).',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/155',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/241',
    contributionAr: "ربط مكوّن AnnouncementsCarousel الجاهز بالصفحة الرئيسية بدل اللافتة الثابتة القديمة التي لا تعرض إلا رسالة واحدة، فصارت الصفحة الرئيسية تعرض إعلانات حقيقية متناوبة. ثم فعل الأمر نفسه للموارد الرائجة، واكتشف السبب الحقيقي لخلوّها (مرشح يعتمد على التنزيلات ولا توجد بيانات تنزيل حقيقية بعد).",
  },
  {
    name: 'OmarMontaser',
    githubUsername: 'OmarMontaser',
    githubUrl: 'https://github.com/OmarMontaser',
    avatarUrl: 'https://github.com/OmarMontaser.png',
    contribution:
      'Created CHANGELOG.md and added a Community section to the README linking to GitHub Discussions and the changelog, giving the project a public discussion channel and a clear changelog for anyone following along.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/168',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/237',
    contributionAr: "أنشأ CHANGELOG.md وأضاف قسم «المجتمع» إلى README برابطين لنقاشات GitHub وسجل التغييرات، ليكون للمشروع قناة نقاش عامة وسجل تغييرات واضح لكل من يتابعه.",
  },
  {
    name: 'samyrebiha',
    githubUsername: 'samyrebiha',
    githubUrl: 'https://github.com/samyrebiha',
    avatarUrl: 'https://github.com/samyrebiha.png',
    contribution:
      "Fixed a UX gap where an already-authenticated user could still land on the login page and see the form again - added an automatic redirect to the dashboard, with a loading guard so the form never flashes on screen while the session is being checked, plus tests covering both states. Later added the access-control test coverage the Users and Resources collections were missing - privilege escalation, owner-spoofing, and slug-collision handling all included.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/239',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/244',
    contributionAr: "أصلح ثغرة في تجربة الاستخدام: كان بإمكان المستخدم المسجّل الدخول أن يصل إلى صفحة تسجيل الدخول ويرى النموذج مجددًا، فأضاف إعادة توجيه تلقائية إلى لوحة التحكم مع حارس تحميل يمنع ظهور النموذج لحظة التحقق من الجلسة، مع اختبارات للحالتين. ثم أضاف تغطية اختبارات التحكم بالوصول الناقصة لمجموعتي المستخدمين والموارد، شاملةً تصعيد الصلاحيات وانتحال المالك وتعارض المعرّفات النصية (slug).",
  },
  {
    name: 'Walid-Khalfa',
    githubUsername: 'Walid-Khalfa',
    githubUrl: 'https://github.com/Walid-Khalfa',
    avatarUrl: 'https://github.com/Walid-Khalfa.png',
    contribution:
      'Built the real Payload backend for Announcements, replacing the mock data it had been running on - a proper collection with admin-only writes, public reads scoped to active/non-expired announcements, and resource links that resolve through the real catalog instead of pointing at fake resource IDs. Later added Edge Cache for GitHub repository previews, caching successful responses per-repository while explicitly excluding failed, invalid, or missing-token results from the cache. Later added the website CTA banners - an optional website_url field plus "Visit site" and "Use API" banners, gated on real data and hidden otherwise, along with a fix so the GitHub stats card only shows for genuinely GitHub-hosted resources. Then added a resource-detail photo carousel with previous/next controls, a slide counter, and dot navigation, falling back to the single resource image when no photo list is available. Then fixed the Publishers filter dropdown so it closes on an outside click, Escape, or page scroll while staying open when scrolling inside the list, with regression tests. Most recently fixed the Newest/Oldest resource sorting so resources with a missing or invalid creation date no longer break the date comparator and land in a deterministic spot, with regression tests that fail on the old code. Then fixed dashboard subpages redirecting to the overview on refresh - the five dashboard auth guards now wait for the session to finish restoring before redirecting, with regression tests that fail on the old code.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/337',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/338',
    contributionAr: "بنى الواجهة الخلفية الحقيقية للإعلانات في Payload بدل البيانات التجريبية: مجموعة كاملة بكتابة للمشرفين فقط وقراءة عامة تقتصر على الإعلانات النشطة غير المنتهية، وروابط موارد تُحلّ عبر الكتالوج الحقيقي بدل معرّفات وهمية. ثم أضاف Edge Cache لمعاينات مستودعات GitHub يخزّن الاستجابات الناجحة لكل مستودع ويستثني النتائج الفاشلة أو غير الصالحة أو التي ينقصها الرمز. ثم أضاف لافتات الدعوة إلى زيارة الموقع - حقل website_url اختياري ولافتتا «زيارة الموقع» و«استخدام الواجهة» تظهران عند توفر بيانات حقيقية وتُخفيان خلاف ذلك - مع إصلاح يجعل بطاقة إحصاءات GitHub تظهر للموارد المستضافة فعلًا على GitHub فقط. ثم أضاف معرض صور في صفحة تفاصيل المورد بأزرار السابق/التالي وعدّاد الشرائح ونقاط التنقل، مع الرجوع إلى صورة المورد الوحيدة عند غياب قائمة الصور. ثم أصلح قائمة مرشح الناشرين لتُغلق بالنقر خارجها أو بمفتاح Escape أو بتمرير الصفحة وتبقى مفتوحة عند التمرير داخل القائمة، مع اختبارات انحدار. ثم أصلح ترتيب الأحدث/الأقدم بحيث لا تُفسد الموارد ذات تاريخ الإنشاء المفقود أو غير الصالح مقارن التواريخ وتستقر في موضع ثابت، مع اختبارات انحدار تفشل على الشيفرة القديمة. ثم أصلح إعادة توجيه صفحات لوحة التحكم الفرعية إلى الصفحة الرئيسية عند التحديث، إذ صارت حراس المصادقة الخمسة تنتظر اكتمال استعادة الجلسة قبل التوجيه، مع اختبارات انحدار تفشل على الشيفرة القديمة.",
  },
  {
    name: 'Zyad-Eltayabi',
    githubUsername: 'Zyad-Eltayabi',
    githubUrl: 'https://github.com/Zyad-Eltayabi',
    avatarUrl: 'https://github.com/Zyad-Eltayabi.png',
    contribution:
      "Added accessible names to the catalog search input and the consumer avatar links, so screen reader users get a real label instead of relying on placeholder text or nothing at all. Later rebuilt the homepage announcement banner to match the new single-bar design, dropping the old dots/arrows while keeping auto-rotation, pause on hover/focus, and scoped keyboard navigation. Later rebuilt the resource detail header and technical-details section to match the Figma - separated a Quick Summary from Technical Resource Details, added publisher, type and publish date rows and a website badge shown only for real website URLs, and deliberately left out a visitor count rather than faking one before real tracking exists.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/294',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/324',
    contributionAr: "أضاف أسماء قابلة للقراءة بقارئات الشاشة لحقل البحث في الكتالوج وروابط صور المستهلكين، فيحصل مستخدموها على تسمية حقيقية بدل الاعتماد على النص الإرشادي أو على لا شيء. ثم أعاد بناء لافتة الإعلانات في الصفحة الرئيسية لتطابق التصميم الجديد ذي الشريط الواحد، مع حذف النقاط والأسهم القديمة والإبقاء على التناوب التلقائي والإيقاف عند التمرير أو التركيز والتنقل بلوحة المفاتيح ضمن النطاق. ثم أعاد بناء ترويسة تفاصيل المورد وقسم التفاصيل التقنية لتطابق Figma - فصل «الملخص السريع» عن «التفاصيل التقنية للمورد»، وأضاف صفوف الناشر والنوع وتاريخ النشر وشارة الموقع التي لا تظهر إلا لروابط المواقع الحقيقية، وتعمّد ترك عدّاد الزوار بدل اختلاقه قبل وجود تتبع حقيقي.",
  },
  {
    name: 'motantawi',
    githubUsername: 'motantawi',
    githubUrl: 'https://github.com/motantawi',
    avatarUrl: 'https://github.com/motantawi.png',
    contribution:
      "Added a real GitHub repo preview on resource detail pages - recent commits and topics fetched server-side for resources with a valid GitHub URL, cached for 5 minutes, using a server-only token so it never reaches the client.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/189',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/221',
    contributionAr: "أضاف معاينة حقيقية لمستودعات GitHub في صفحات تفاصيل الموارد - أحدث الكوميتات والمواضيع (topics) تُجلب من جهة الخادم للموارد التي تملك رابط GitHub صحيحًا، مع تخزين مؤقت لخمس دقائق، وباستخدام رمز وصول لا يغادر الخادم فلا يصل إلى المتصفح.",
  },
  {
    name: 'husamemadH',
    githubUsername: 'husamemadH',
    githubUrl: 'https://github.com/husamemadH',
    avatarUrl: 'https://github.com/husamemadH.png',
    contribution:
      "Fixed a security gap in the GitHub OAuth callback that put a live, multi-day session token straight into the redirect URL - exposed to browser history, proxy access logs, and any Referer header. Split the handoff into two steps so the token never touches the URL.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/229',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/264',
    contributionAr: "أصلح ثغرة أمنية في استدعاء GitHub OAuth كانت تضع رمز جلسة حيًّا صالحًا لعدة أيام مباشرة في رابط إعادة التوجيه - فيتعرّض لسجل المتصفح وسجلات الوسيط وترويسة Referer. قسّم التسليم إلى خطوتين بحيث لا يلامس الرمز الرابط أبدًا.",
  },
  {
    name: 'Jawad18750',
    githubUsername: 'Jawad18750',
    githubUrl: 'https://github.com/Jawad18750',
    avatarUrl: 'https://github.com/Jawad18750.png',
    contribution:
      "Let publishers view who holds access to a resource and revoke it - cascades to the holder's existing API keys, notifies the applicant, and requires two clicks since revoking can't be undone.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/234',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/272',
    contributionAr: "مكّن الناشرين من عرض من يملك الوصول إلى مورد وإلغاء ذلك الوصول - يمتد الإلغاء إلى مفاتيح API الحالية للمستفيد، ويُشعَر المتقدّم، ويتطلب نقرتين لأن الإلغاء لا يمكن التراجع عنه.",
  },
  {
    name: 'Ramahadam',
    githubUsername: 'Ramahadam',
    githubUrl: 'https://github.com/Ramahadam',
    avatarUrl: 'https://github.com/Ramahadam.png',
    contribution:
      "Added session-expiry handling for authenticated API requests - an expired or invalid JWT now clears auth state and redirects to login with a clear message, while keeping that distinct from a genuine permission denial on a still-valid session.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/165',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/245',
    contributionAr: "أضاف معالجة انتهاء الجلسة لطلبات API الموثّقة - فصار رمز JWT المنتهي أو غير الصالح يمسح حالة المصادقة ويعيد التوجيه إلى تسجيل الدخول برسالة واضحة، مع تمييز ذلك عن رفض الصلاحية الحقيقي في جلسة ما زالت صالحة.",
  },
  {
    name: 'bessmasarri',
    githubUsername: 'bessmasarri',
    githubUrl: 'https://github.com/bessmasarri',
    avatarUrl: 'https://github.com/bessmasarri.png',
    contribution:
      "Fixed a security gap where any authenticated user could generate an API key for any resource regardless of ownership or an approved access request - added a validation guard requiring resource ownership or an approved access request before allowing key creation, with test coverage for all three cases. Later fixed another security gap where draft/unpublished resources and their comments were publicly readable via the API - added multi-tier access control (owner, admin, public-published-only) to both collections, with full test coverage. Later closed three more access-control gaps - locked the resource field on Comments and the applicant/message/resource fields on AccessRequests from being changed after creation, and added a duplicate-report guard to prevent multiple open reports on the same resource.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/231',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/286',
    contributionAr: "أصلح ثغرة أمنية كان فيها بإمكان أي مستخدم مسجّل أن يولّد مفتاح API لأي مورد بغض النظر عن الملكية أو وجود طلب وصول معتمد - فأضاف حارس تحقق يشترط ملكية المورد أو طلب وصول معتمدًا قبل إنشاء المفتاح، مع اختبارات للحالات الثلاث. ثم أصلح ثغرة أخرى كانت تجعل الموارد المسودّة وغير المنشورة وتعليقاتها مقروءة علنًا عبر API، فأضاف تحكمًا متعدد المستويات (المالك، المشرف، العام للمنشور فقط) في المجموعتين مع تغطية اختبارات كاملة. ثم سدّ ثلاث ثغرات أخرى في التحكم بالوصول - منع تغيير حقل المورد في التعليقات وحقول المتقدّم والرسالة والمورد في AccessRequests بعد الإنشاء، وأضاف حارس تكرار البلاغات لمنع تعدد البلاغات المفتوحة على المورد نفسه.",
  },
  {
    name: 'ekafe',
    githubUsername: 'ekafe',
    githubUrl: 'https://github.com/ekafe',
    avatarUrl: 'https://github.com/ekafe.png',
    contribution:
      "Added forgot-password, reset-password, and email-verification flows - previously missing entirely, so users who forgot their password now have a real way to recover their account.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/233',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/253',
    contributionAr: "أضاف مسارات «نسيت كلمة المرور» و«إعادة تعيين كلمة المرور» و«التحقق من البريد الإلكتروني» - وكانت غائبة تمامًا، فصار لدى من نسي كلمة مروره طريقة حقيقية لاستعادة حسابه.",
  },
  {
    name: 'farhaghallab3',
    githubUsername: 'farhaghallab3',
    githubUrl: 'https://github.com/farhaghallab3',
    avatarUrl: 'https://github.com/farhaghallab3.png',
    contribution:
      'Fixed toast notifications always rendering left-aligned with LTR text regardless of the active language, even in Arabic mode - now reads the real direction from useLanguage() and switches both positioning and the dir attribute accordingly, with tests covering both locales.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/276',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/277',
    contributionAr: "أصلح إشعارات toast التي كانت تظهر دائمًا على اليسار بنص من اليسار إلى اليمين مهما كانت اللغة، حتى في الوضع العربي - فصارت تقرأ الاتجاه الحقيقي من useLanguage() وتبدّل الموضع وخاصية dir وفقًا له، مع اختبارات للغتين.",
  },
  {
    name: 'Abdalluh28',
    githubUsername: 'Abdalluh28',
    githubUrl: 'https://github.com/Abdalluh28',
    avatarUrl: 'https://github.com/Abdalluh28.png',
    contribution:
      "Added a normalizeArabic() utility so Arabic letter-form variants (alef forms, alef maqsura/yaa, tashkeel) match as equivalent in search, applied consistently across all three resource sources with thorough unit and integration test coverage.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/287',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/288',
    contributionAr: "أضاف أداة normalizeArabic() لتُعامَل صور الحروف العربية المختلفة (أشكال الألف، الألف المقصورة والياء، التشكيل) على أنها متكافئة في البحث، وطُبّقت باتساق على مصادر الموارد الثلاثة مع تغطية شاملة باختبارات الوحدة والتكامل.",
  },
  {
    name: 'MahmoudSheemy127',
    githubUsername: 'MahmoudSheemy127',
    githubUrl: 'https://github.com/MahmoudSheemy127',
    avatarUrl: 'https://github.com/MahmoudSheemy127.png',
    contribution:
      "Migrated authentication from a JWT stored in localStorage to a secure HttpOnly cookie, closing an XSS exposure - reconfigured Payload's auth settings, updated the GitHub OAuth flow to match, and moved every frontend request over to session-based auth. Later stopped the resource detail page from scanning the whole catalog to find one slug - each source now exposes a direct single-resource lookup (CMS, Payload and the native source), the aggregator routes a slug to the source that owns its prefix, and the old full scan stays only as a fallback, with tests asserting the list call is skipped.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/329',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/336',
    contributionAr: "نقل المصادقة من رمز JWT مخزَّن في localStorage إلى كعكة HttpOnly آمنة، مغلقًا ثغرة تعرّض لـ XSS - أعاد ضبط إعدادات مصادقة Payload، وحدّث مسار GitHub OAuth ليتوافق، ونقل كل طلبات الواجهة الأمامية إلى المصادقة بالجلسة. ثم أوقف مسح صفحة تفاصيل المورد للكتالوج كله لإيجاد slug واحد - إذ صار كل مصدر يوفّر بحثًا مباشرًا عن مورد واحد (CMS وPayload والمصدر الأصلي)، ويوجّه المجمّع الـ slug إلى المصدر المالك لبادئته، ويبقى المسح الكامل القديم احتياطًا فقط، مع اختبارات تؤكد تخطي استدعاء القائمة.",
  },
  {
    name: 'Salmaameer',
    githubUsername: 'Salmaameer',
    githubUrl: 'https://github.com/Salmaameer',
    avatarUrl: 'https://github.com/Salmaameer.png',
    contribution:
      'Hid the resource access-request button on the resource detail page, while keeping the report button, preview, related resources, and comments working exactly as before.',
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/300',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/310',
    contributionAr: "أخفى زر طلب الوصول إلى المورد في صفحة تفاصيل المورد، مع بقاء زر البلاغ والمعاينة والموارد ذات الصلة والتعليقات تعمل تمامًا كما كانت.",
  },
  {
    name: 'omraccodesapps-mobile',
    githubUsername: 'omraccodesapps-mobile',
    githubUrl: 'https://github.com/omraccodesapps-mobile',
    avatarUrl: 'https://github.com/omraccodesapps-mobile.png',
    contribution:
      "Fixed the audio preview stub that always returned nothing, added the missing Payload fields it needed (audio URL, thumbnail, reciter name, audio quality), and replaced the plain browser audio bar with a custom accessible player - play/pause, a seekable progress bar, elapsed/remaining time, and a file-extension-derived format, with optional fields simply hidden when absent.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/297',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/314',
    contributionAr: "أصلح معاينة الصوت التي كانت دائمًا لا تُرجع شيئًا، وأضاف حقول Payload الناقصة التي تحتاجها (رابط الصوت، الصورة المصغّرة، اسم القارئ، جودة الصوت)، واستبدل شريط الصوت العادي في المتصفح بمشغّل مخصّص متاح للجميع - تشغيل/إيقاف، وشريط تقدّم قابل للتمرير، والوقت المنقضي والمتبقي، وصيغة مشتقة من امتداد الملف، مع إخفاء الحقول الاختيارية عند غيابها.",
  },
  {
    name: 'Aymen568',
    githubUsername: 'Aymen568',
    githubUrl: 'https://github.com/Aymen568',
    avatarUrl: 'https://github.com/Aymen568.png',
    contribution:
      "Added a publisher filter to the resources catalog - a reusable multi-select dropdown, a new publishers endpoint, and publisher names shown on resource cards and the resource detail page, with a dedicated 'No publisher' option.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/301',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/315',
    contributionAr: "أضاف مرشّح الناشر إلى كتالوج الموارد - قائمة متعددة الاختيار قابلة لإعادة الاستخدام، ونقطة نهاية جديدة للناشرين، وعرض أسماء الناشرين على بطاقات الموارد وصفحة التفاصيل، مع خيار «بلا ناشر» مخصّص.",
  },
  {
    name: 'CRYPTONIKAV',
    githubUsername: 'CRYPTONIKAV',
    githubUrl: 'https://github.com/CRYPTONIKAV',
    avatarUrl: 'https://github.com/CRYPTONIKAV.png',
    contribution:
      "Made the login and register flows honor the ?redirect= parameter, so visitors who click 'Log in to comment' or 'Report this resource' land back on the resource instead of the dashboard - with a same-origin-only redirect check hardened over two review rounds against protocol-relative, backslash, control-character and dot-segment bypasses, and tests covering each.",
    issueUrl: 'https://github.com/Itqan-community/RATQ/issues/345',
    prUrl: 'https://github.com/Itqan-community/RATQ/pull/354',
    contributionAr: "جعل مساري تسجيل الدخول والتسجيل يحترمان معامل ?redirect=، فيعود الزائر الذي ضغط «سجّل الدخول للتعليق» أو «أبلِغ عن هذا المورد» إلى المورد بدل لوحة التحكم - مع فحص إعادة توجيه يقتصر على النطاق نفسه، جرى تشديده عبر جولتَي مراجعة ضد التجاوزات بالبروتوكول النسبي والشرطة المائلة العكسية والمحارف التحكمية وأجزاء المسار النقطية، مع اختبارات لكل منها.",
  },
];
