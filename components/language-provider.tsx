"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"

export type Locale = "fa" | "en" | "ar" | "de" | "zh"

const messages: Record<Locale, Record<string, string>> = {
  fa: {
    home: "خانه", categories: "دسته‌بندی‌ها", sell: "فروش کالا", wallet: "کیف پول", profile: "حساب کاربری",
    search: "جست‌وجوی محصولات...", featured: "محصولات منتخب", viewAll: "مشاهده همه", items: "کالا",
    electronics: "الکترونیک", fashion: "مد و پوشاک", homeGoods: "خانه و آشپزخانه", sports: "ورزش",
    books: "کتاب", toys: "اسباب‌بازی", by: "فروشنده:", productDescription: "توضیحات کالا",
    condition: "وضعیت کالا", category: "دسته‌بندی", location: "موقعیت", posted: "زمان ثبت",
    likeNew: "در حد نو", chat: "گفت‌وگو", chatSeller: "گفت‌وگو با فروشنده", buyNow: "خرید",
    specifications: "مشخصات", safeTrading: "نکات معامله امن",
    safeTradingText: "برای تحویل کالا از مکان عمومی استفاده کنید، پیش از پرداخت کالا را بررسی کنید و اطلاعات حساب خود را محرمانه نگه دارید.",
    sales: "فروش", purchases: "خرید", earned: "درآمد", verifiedSeller: "فروشنده تأییدشده",
    memberSince: "عضویت از", verified: "تأییدشده", myListings: "آگهی‌های من", favorites: "علاقه‌مندی‌ها",
    messages: "پیام‌ها", reviews: "امتیازها و نظرات", safety: "مرکز امنیت", settings: "تنظیمات",
    signOut: "خروج از حساب", sellItem: "ثبت کالای جدید", photos: "تصاویر", addPhotos: "حداکثر ۵ تصویر از کالای خود اضافه کنید",
    addPhoto: "افزودن تصویر", itemDetails: "جزئیات کالا", title: "عنوان کالا", titlePlaceholder: "چه چیزی برای فروش دارید؟",
    selectCategory: "انتخاب دسته‌بندی", selectCondition: "انتخاب وضعیت", description: "شرح کالا",
    descriptionPlaceholder: "توضیحات کامل کالا را بنویسید...", pricing: "قیمت‌گذاری", pricePi: "قیمت به پای",
    sellingTips: "راهنمای فروش بهتر", tip1: "از زوایای مختلف عکس روشن و واضح بگیرید",
    tip2: "برای جلب اعتماد خریدار توضیحات دقیق بنویسید", tip3: "قیمت کالاهای مشابه را بررسی کنید",
    tip4: "به پیام‌های خریداران سریع پاسخ دهید", listItem: "ثبت آگهی فروش",
    new: "نو", good: "خوب", fair: "قابل قبول", poor: "نیازمند تعمیر",
    myWallet: "کیف پول من", piBalance: "موجودی پای", send: "ارسال", addPi: "افزودن پای",
    earnedMonth: "درآمد این ماه", spentMonth: "هزینه این ماه", recentTransactions: "تراکنش‌های اخیر",
    viewAllTransactions: "مشاهده همه", received: "دریافت", sent: "ارسال", completed: "تکمیل‌شده",
    language: "زبان", persian: "فارسی", english: "انگلیسی", arabic: "عربی", german: "آلمانی",
    currencyApprox: "حدوداً"
  },
  en: {
    home: "Home", categories: "Categories", sell: "Sell", wallet: "Wallet", profile: "Profile",
    search: "Search products...", featured: "Featured Products", viewAll: "View All", items: "items",
    electronics: "Electronics", fashion: "Fashion", homeGoods: "Home & Kitchen", sports: "Sports",
    books: "Books", toys: "Toys", by: "by", productDescription: "Product Description",
    condition: "Condition", category: "Category", location: "Location", posted: "Posted",
    likeNew: "Like New", chat: "Chat", chatSeller: "Chat with Seller", buyNow: "Buy Now",
    specifications: "Specifications", safeTrading: "Safe Trading Tips",
    safeTradingText: "Meet in a public place, inspect the item before paying, and keep your account details private.",
    sales: "Sales", purchases: "Purchases", earned: "Earned", verifiedSeller: "Verified Seller",
    memberSince: "Member since", verified: "Verified", myListings: "My Listings", favorites: "Favorites",
    messages: "Messages", reviews: "Reviews", safety: "Safety Center", settings: "Settings",
    signOut: "Sign Out", sellItem: "List an Item", photos: "Photos", addPhotos: "Add up to 5 photos of your item",
    addPhoto: "Add Photo", itemDetails: "Item Details", title: "Title", titlePlaceholder: "What are you selling?",
    selectCategory: "Select category", selectCondition: "Select condition", description: "Description",
    descriptionPlaceholder: "Describe your item in detail...", pricing: "Pricing", pricePi: "Price in Pi",
    sellingTips: "Selling Tips", tip1: "Take clear, well-lit photos from multiple angles",
    tip2: "Write detailed descriptions to build buyer confidence", tip3: "Check prices of similar items",
    tip4: "Respond quickly to buyer messages", listItem: "List Item for Sale",
    new: "New", good: "Good", fair: "Fair", poor: "Needs repair",
    myWallet: "My Wallet", piBalance: "Pi Balance", send: "Send", addPi: "Add Pi",
    earnedMonth: "Earned This Month", spentMonth: "Spent This Month", recentTransactions: "Recent Transactions",
    viewAllTransactions: "View All", received: "Received", sent: "Sent", completed: "Completed",
    language: "Language", persian: "Persian", english: "English", arabic: "Arabic", german: "German",
    currencyApprox: "Approx."
  },
  ar: {
    home: "الرئيسية", categories: "الفئات", sell: "بيع", wallet: "المحفظة", profile: "الملف الشخصي",
    search: "ابحث عن المنتجات...", featured: "منتجات مميزة", viewAll: "عرض الكل", items: "منتجات",
    electronics: "إلكترونيات", fashion: "الأزياء", homeGoods: "المنزل والمطبخ", sports: "الرياضة",
    books: "الكتب", toys: "الألعاب", by: "البائع:", productDescription: "وصف المنتج",
    condition: "حالة المنتج", category: "الفئة", location: "الموقع", posted: "تاريخ النشر",
    likeNew: "شبه جديد", chat: "محادثة", chatSeller: "محادثة البائع", buyNow: "اشتر الآن",
    specifications: "المواصفات", safeTrading: "نصائح للتداول الآمن",
    safeTradingText: "التقِ في مكان عام، وافحص المنتج قبل الدفع، وحافظ على سرية بيانات حسابك.",
    sales: "المبيعات", purchases: "المشتريات", earned: "الأرباح", verifiedSeller: "بائع موثّق",
    memberSince: "عضو منذ", verified: "موثّق", myListings: "إعلاناتي", favorites: "المفضلة",
    messages: "الرسائل", reviews: "التقييمات", safety: "مركز الأمان", settings: "الإعدادات",
    signOut: "تسجيل الخروج", sellItem: "أضف منتجاً للبيع", photos: "الصور", addPhotos: "أضف حتى ٥ صور للمنتج",
    addPhoto: "إضافة صورة", itemDetails: "تفاصيل المنتج", title: "العنوان", titlePlaceholder: "ماذا تريد أن تبيع؟",
    selectCategory: "اختر الفئة", selectCondition: "اختر الحالة", description: "الوصف",
    descriptionPlaceholder: "اكتب وصفاً تفصيلياً للمنتج...", pricing: "السعر", pricePi: "السعر بعملة Pi",
    sellingTips: "نصائح للبيع", tip1: "التقط صوراً واضحة بإضاءة جيدة من زوايا مختلفة",
    tip2: "اكتب وصفاً دقيقاً لبناء ثقة المشتري", tip3: "تحقق من أسعار المنتجات المشابهة",
    tip4: "أجب بسرعة عن رسائل المشترين", listItem: "نشر الإعلان",
    new: "جديد", good: "جيد", fair: "مقبول", poor: "بحاجة إلى إصلاح",
    myWallet: "محفظتي", piBalance: "رصيد Pi", send: "إرسال", addPi: "إضافة Pi",
    earnedMonth: "أرباح هذا الشهر", spentMonth: "مصروفات هذا الشهر", recentTransactions: "المعاملات الأخيرة",
    viewAllTransactions: "عرض الكل", received: "مستلم", sent: "مرسل", completed: "مكتمل",
    language: "اللغة", persian: "الفارسية", english: "الإنجليزية", arabic: "العربية", german: "الألمانية",
    currencyApprox: "تقريباً"
  },
  de: {
    home: "Startseite", categories: "Kategorien", sell: "Verkaufen", wallet: "Wallet", profile: "Profil",
    search: "Produkte suchen...", featured: "Empfohlene Produkte", viewAll: "Alle anzeigen", items: "Artikel",
    electronics: "Elektronik", fashion: "Mode", homeGoods: "Wohnen & Küche", sports: "Sport",
    books: "Bücher", toys: "Spielzeug", by: "von", productDescription: "Produktbeschreibung",
    condition: "Zustand", category: "Kategorie", location: "Standort", posted: "Eingestellt",
    likeNew: "Wie neu", chat: "Chat", chatSeller: "Verkäufer kontaktieren", buyNow: "Jetzt kaufen",
    specifications: "Spezifikationen", safeTrading: "Sicher handeln",
    safeTradingText: "Treffen Sie sich an einem öffentlichen Ort, prüfen Sie den Artikel vor der Zahlung und schützen Sie Ihre Kontodaten.",
    sales: "Verkäufe", purchases: "Käufe", earned: "Verdient", verifiedSeller: "Verifizierter Verkäufer",
    memberSince: "Mitglied seit", verified: "Verifiziert", myListings: "Meine Anzeigen", favorites: "Favoriten",
    messages: "Nachrichten", reviews: "Bewertungen", safety: "Sicherheitscenter", settings: "Einstellungen",
    signOut: "Abmelden", sellItem: "Artikel einstellen", photos: "Fotos", addPhotos: "Bis zu 5 Fotos hinzufügen",
    addPhoto: "Foto hinzufügen", itemDetails: "Artikeldetails", title: "Titel", titlePlaceholder: "Was verkaufen Sie?",
    selectCategory: "Kategorie auswählen", selectCondition: "Zustand auswählen", description: "Beschreibung",
    descriptionPlaceholder: "Beschreiben Sie Ihren Artikel ausführlich...", pricing: "Preis", pricePi: "Preis in Pi",
    sellingTips: "Verkaufstipps", tip1: "Machen Sie helle, klare Fotos aus mehreren Blickwinkeln",
    tip2: "Schreiben Sie eine genaue Beschreibung", tip3: "Vergleichen Sie ähnliche Angebote",
    tip4: "Antworten Sie schnell auf Nachrichten", listItem: "Anzeige veröffentlichen",
    new: "Neu", good: "Gut", fair: "Akzeptabel", poor: "Reparaturbedürftig",
    myWallet: "Meine Wallet", piBalance: "Pi-Guthaben", send: "Senden", addPi: "Pi hinzufügen",
    earnedMonth: "Einnahmen diesen Monat", spentMonth: "Ausgaben diesen Monat", recentTransactions: "Letzte Transaktionen",
    viewAllTransactions: "Alle anzeigen", received: "Erhalten", sent: "Gesendet", completed: "Abgeschlossen",
    language: "Sprache", persian: "Persisch", english: "Englisch", arabic: "Arabisch", german: "Deutsch",
    currencyApprox: "Ca."
  },
  zh: {
    home: "首页", categories: "商品分类", sell: "发布商品", wallet: "钱包", profile: "个人中心",
    search: "搜索商品...", featured: "精选商品", viewAll: "查看全部", items: "件商品",
    electronics: "电子产品", fashion: "服装", homeGoods: "家居与厨房", sports: "运动", books: "图书", toys: "玩具",
    by: "卖家：", productDescription: "商品描述", condition: "商品状况", category: "分类", location: "地点", posted: "发布时间",
    likeNew: "近乎全新", chat: "聊天", chatSeller: "联系卖家", buyNow: "立即购买", specifications: "规格",
    safeTrading: "安全交易提示", safeTradingText: "请在公共场所交接商品，付款前检查商品，并妥善保护账户信息。",
    sales: "销售", purchases: "购买", earned: "收入", verifiedSeller: "已认证卖家", memberSince: "加入时间",
    verified: "已认证", myListings: "我的商品", favorites: "收藏", messages: "消息", reviews: "评价",
    safety: "安全中心", settings: "设置", signOut: "退出登录", sellItem: "发布商品", photos: "图片",
    addPhotos: "最多添加 5 张商品图片", addPhoto: "添加图片", itemDetails: "商品详情", title: "商品名称",
    titlePlaceholder: "您要出售什么？", selectCategory: "选择分类", selectCondition: "选择商品状况",
    description: "描述", descriptionPlaceholder: "请详细描述商品...", pricing: "定价", pricePi: "Pi 价格",
    sellingTips: "销售建议", tip1: "从不同角度拍摄清晰明亮的照片", tip2: "详细描述商品以建立买家信任",
    tip3: "参考类似商品的价格", tip4: "及时回复买家消息", listItem: "发布商品",
    new: "全新", good: "良好", fair: "一般", poor: "需要维修", myWallet: "我的钱包", piBalance: "Pi 余额",
    send: "发送", addPi: "添加 Pi", earnedMonth: "本月收入", spentMonth: "本月支出",
    recentTransactions: "最近交易", viewAllTransactions: "查看全部", received: "已收款", sent: "已发送",
    completed: "已完成", language: "语言", persian: "波斯语", english: "英语", arabic: "阿拉伯语",
    german: "德语", chinese: "中文", currencyApprox: "约"
  },
}

type LanguageContextValue = {
  locale: Locale
  dir: "rtl" | "ltr"
  t: (key: string) => string
  setLocale: (locale: Locale) => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("fa")

  useEffect(() => {
    const saved = window.localStorage.getItem("meg-locale") as Locale | null
    if (saved && ["fa", "en", "ar", "de", "zh"].includes(saved)) setLocale(saved)
  }, [])

  useEffect(() => {
    const dir = locale === "fa" || locale === "ar" ? "rtl" : "ltr"
    document.documentElement.lang = locale === "zh" ? "zh-CN" : locale
    document.documentElement.dir = dir
    window.localStorage.setItem("meg-locale", locale)
  }, [locale])

  const value = useMemo<LanguageContextValue>(() => ({
    locale,
    dir: locale === "fa" || locale === "ar" ? "rtl" : "ltr",
    t: (key) => messages[locale][key] ?? messages.en[key] ?? key,
    setLocale
  }), [locale])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error("useLanguage must be used within LanguageProvider")
  return context
}
