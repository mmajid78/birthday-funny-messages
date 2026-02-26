const form = document.getElementById("card-form");
const cards = document.getElementById("cards");
const toast = document.getElementById("toast");
const srAnnouncer = document.getElementById("sr-announcer");
const searchName = document.getElementById("search-name");
const searchEmpty = document.getElementById("search-empty");
const clearAllButton = document.getElementById("clear-all");
const themeSelect = document.getElementById("theme");
const languageSelect = document.getElementById("language");
const themeChips = [...document.querySelectorAll(".theme-chip")];
const exportHistoryButton = document.getElementById("export-history");
const importHistoryButton = document.getElementById("import-history");
const historyFileInput = document.getElementById("history-file");
const recentNamesList = document.getElementById("recent-names");
const occasionSelect = document.getElementById("occasion");
const toneSelect = document.getElementById("tone");
const creativityRange = document.getElementById("creativity");
const creativityLabel = document.getElementById("creativity-label");
const confettiToggle = document.getElementById("confetti-toggle");
const confettiLayer = document.getElementById("confetti-layer");

const STORAGE_KEY = "birthday-laugh-lab-cards-v7";
const THEME_KEY = "birthday-laugh-lab-theme";
const NAMES_KEY = "birthday-laugh-lab-recent-names";
const LANGUAGE_KEY = "birthday-laugh-lab-language";
const EXPORT_AVAILABLE = typeof window.html2canvas === "function";

// 👇 YOUR GEMINI API KEY
const GEMINI_API_KEY = "AIzaSyAxQQOjDE60KmGNFDjYKrUGLr0QSomukOQ";

let dragCard = null;
let currentLanguage = "en";

// ---------- I18N OBJECT (unchanged) ----------
const I18N = {
  en: {
    headerSubtitle:
      "Pick an occasion, tone, and creativity level, then reorder cards and celebrate with optional confetti.",
    cardDetails: "Card Details",
    language: "Language",
    name: "Name",
    namePlaceholder: "Jamie",
    age: "Age",
    hobby: "Hobby",
    hobbyPlaceholder: "baking giant cookies",
    occasion: "Occasion",
    messageTone: "Message Tone",
    creativity: "Creativity",
    theme: "Theme",
    confettiToggle: "Celebrate with confetti",
    generateCard: "Generate Card ✨",
    insideCard: "Inside the Card",
    hint: "Drag ↕ • Copy • Pin • Regenerate • Export PNG • Backup JSON",
    searchByName: "Search by name",
    searchPlaceholder: "Type a name...",
    clearAll: "Clear all cards",
    exportJson: "Export History JSON",
    importJson: "Import History JSON",
    emptyState: "No cards yet. Your first masterpiece appears here.",
    seoTitle: "Funny Card Message Ideas for USA & Canada",
    seoP1:
      "Birthday Card Laugh Lab helps families, teachers, and friends across the United States and Canada create personalized card messages in seconds.",
    seoL1: "Generate messages for birthdays, anniversaries, and graduations.",
    seoL2: "Choose humorous or sweet tone for different audiences.",
    seoL3: "Copy, export, and organize multiple card drafts quickly.",
    occasions: { birthday: "Birthday 🎂", anniversary: "Anniversary 💞", graduation: "Graduation 🎓" },
    tones: { funny: "Funny 😄", sweet: "Sweet 💝", formal: "Formal ✨", roast: "Roast 🔥" },
    themes: { party: "Party Pop 🎊", pastel: "Pastel Dream 🍬", dark: "Night Sparkle 🌙" },
    chips: { party: "🎊 Party", pastel: "🍬 Pastel", dark: "🌙 Dark" },
    creativityLevels: { safe: "Safe", balanced: "Balanced", wild: "Wild" },
    badgeJoiner: " • ",
    dear: "Dear",
    signatureLine1: "With celebration cheer,",
    signatureLine2: "The Celebration Machine 🥳",
    pin: "📍 Pin",
    pinned: "📌 Pinned",
    copyFull: "Copy Full Card",
    regenerate: "Regenerate",
    exportPng: "Export PNG",
    delete: "Delete",
    searchEmpty: (term) => `No cards found for “${term}”.`,
    announceSearchCount: (term, n) => `${n} card${n === 1 ? "" : "s"} found for ${term}.`,
    announceSearchNone: (term) => `No cards found for ${term}.`,
    copiedMessage: "Message copied! 🎉",
    copiedFull: "Full card copied! 📋",
    copyFailed: "Copy failed—please copy manually.",
    exportUnavailable: "PNG export is unavailable right now (offline or CDN blocked).",
    exportUnavailableTip: "PNG export unavailable (offline/CDN not loaded).",
    exportUnavailableBoot: "PNG export unavailable: html2canvas did not load.",
    exportedPng: "Card exported as PNG! 🖼️",
    regenerated: "Fresh message generated! 🎲",
    announceRegenerated: (name) => `Regenerated message for ${name}.`,
    deleted: "Card deleted.",
    announceDeleted: (name) => `Deleted card for ${name}.`,
    exportedHistory: "History exported! 📦",
    importedCards: (n) => `Imported ${n} cards.`,
    announceImported: (n) => `Imported ${n} cards from backup.`,
    invalidJson: "Invalid JSON file.",
    createdCard: (occasion, name) => `Created ${occasion} card for ${name}.`,
    themeChanged: (theme) => `Theme switched to ${theme}.`,
    announceThemeChanged: (theme) => `Theme changed to ${theme}.`,
    noCardsToClear: "No cards to clear.",
    clearConfirm: "Clear all saved cards? This cannot be undone.",
    clearedAll: "All cards cleared.",
    announceClearedAll: "All cards cleared.",
    orderUpdated: "Card order updated."
  },
  fr: {
    headerSubtitle:
      "Choisissez une occasion, un ton et un niveau de créativité, puis réorganisez les cartes et célébrez avec des confettis.",
    cardDetails: "Détails de la carte",
    language: "Langue",
    name: "Nom",
    namePlaceholder: "Camille",
    age: "Âge",
    hobby: "Passe-temps",
    hobbyPlaceholder: "préparer d'énormes biscuits",
    occasion: "Occasion",
    messageTone: "Ton du message",
    creativity: "Créativité",
    theme: "Thème",
    confettiToggle: "Célébrer avec des confettis",
    generateCard: "Générer la carte ✨",
    insideCard: "Intérieur de la carte",
    hint: "Glisser ↕ • Copier • Épingler • Régénérer • Export PNG • Sauvegarde JSON",
    searchByName: "Rechercher par nom",
    searchPlaceholder: "Saisissez un nom...",
    clearAll: "Effacer toutes les cartes",
    exportJson: "Exporter l'historique JSON",
    importJson: "Importer l'historique JSON",
    emptyState: "Aucune carte pour le moment. Votre premier chef-d'œuvre apparaîtra ici.",
    seoTitle: "Idées de messages drôles pour cartes au Canada et aux États-Unis",
    seoP1:
      "Birthday Card Laugh Lab aide les familles, enseignants et amis au Canada et aux États-Unis à créer rapidement des messages personnalisés.",
    seoL1: "Générez des messages pour anniversaires, anniversaires de couple et remises de diplômes.",
    seoL2: "Choisissez un ton humoristique ou tendre selon le destinataire.",
    seoL3: "Copiez, exportez et organisez facilement plusieurs brouillons de cartes.",
    occasions: { birthday: "Anniversaire 🎂", anniversary: "Anniversaire de couple 💞", graduation: "Diplôme 🎓" },
    tones: { funny: "Drôle 😄", sweet: "Tendre 💝", formal: "Formel ✨", roast: "Taquin 🔥" },
    themes: { party: "Fête 🎊", pastel: "Pastel 🍬", dark: "Nuit 🌙" },
    chips: { party: "🎊 Fête", pastel: "🍬 Pastel", dark: "🌙 Nuit" },
    creativityLevels: { safe: "Sage", balanced: "Équilibré", wild: "Déjanté" },
    badgeJoiner: " • ",
    dear: "Cher/Chère",
    signatureLine1: "Avec toute notre bonne humeur,",
    signatureLine2: "La Machine à Célébration 🥳",
    pin: "📍 Épingler",
    pinned: "📌 Épinglée",
    copyFull: "Copier la carte complète",
    regenerate: "Régénérer",
    exportPng: "Exporter PNG",
    delete: "Supprimer",
    searchEmpty: (term) => `Aucune carte trouvée pour « ${term} ».`,
    announceSearchCount: (term, n) => `${n} carte${n === 1 ? "" : "s"} trouvée${n === 1 ? "" : "s"} pour ${term}.`,
    announceSearchNone: (term) => `Aucune carte trouvée pour ${term}.`,
    copiedMessage: "Message copié ! 🎉",
    copiedFull: "Carte complète copiée ! 📋",
    copyFailed: "Échec de la copie—veuillez copier manuellement.",
    exportUnavailable: "L'export PNG est indisponible pour le moment (hors ligne ou CDN bloqué).",
    exportUnavailableTip: "Export PNG indisponible (hors ligne/CDN non chargé).",
    exportUnavailableBoot: "Export PNG indisponible : html2canvas n'a pas été chargé.",
    exportedPng: "Carte exportée en PNG ! 🖼️",
    regenerated: "Nouveau message généré ! 🎲",
    announceRegenerated: (name) => `Message régénéré pour ${name}.`,
    deleted: "Carte supprimée.",
    announceDeleted: (name) => `Carte supprimée pour ${name}.`,
    exportedHistory: "Historique exporté ! 📦",
    importedCards: (n) => `${n} carte${n === 1 ? "" : "s"} importée${n === 1 ? "" : "s"}.`,
    announceImported: (n) => `${n} carte${n === 1 ? "" : "s"} importée${n === 1 ? "" : "s"} depuis la sauvegarde.`,
    invalidJson: "Fichier JSON invalide.",
    createdCard: (occasion, name) => `Carte ${occasion} créée pour ${name}.`,
    themeChanged: (theme) => `Thème changé : ${theme}.`,
    announceThemeChanged: (theme) => `Thème changé en ${theme}.`,
    noCardsToClear: "Aucune carte à effacer.",
    clearConfirm: "Effacer toutes les cartes sauvegardées ? Cette action est irréversible.",
    clearedAll: "Toutes les cartes ont été effacées.",
    announceClearedAll: "Toutes les cartes ont été effacées.",
    orderUpdated: "Ordre des cartes mis à jour."
  },
  es: {
    headerSubtitle:
      "Elige una ocasión, tono y nivel de creatividad; luego reordena tus tarjetas y celebra con confeti opcional.",
    cardDetails: "Detalles de la tarjeta",
    language: "Idioma",
    name: "Nombre",
    namePlaceholder: "María",
    age: "Edad",
    hobby: "Pasatiempo",
    hobbyPlaceholder: "hornear galletas gigantes",
    occasion: "Ocasión",
    messageTone: "Tono del mensaje",
    creativity: "Creatividad",
    theme: "Tema",
    confettiToggle: "Celebrar con confeti",
    generateCard: "Generar tarjeta ✨",
    insideCard: "Interior de la tarjeta",
    hint: "Arrastrar ↕ • Copiar • Fijar • Regenerar • Exportar PNG • Respaldo JSON",
    searchByName: "Buscar por nombre",
    searchPlaceholder: "Escribe un nombre...",
    clearAll: "Borrar todas las tarjetas",
    exportJson: "Exportar historial JSON",
    importJson: "Importar historial JSON",
    emptyState: "Aún no hay tarjetas. Tu primera obra maestra aparecerá aquí.",
    seoTitle: "Ideas divertidas de mensajes para tarjetas en EE. UU. y Canadá",
    seoP1:
      "Birthday Card Laugh Lab ayuda a familias, docentes y amistades de EE. UU. y Canadá a crear mensajes personalizados en segundos.",
    seoL1: "Genera mensajes para cumpleaños, aniversarios y graduaciones.",
    seoL2: "Elige un tono humorístico o tierno según la audiencia.",
    seoL3: "Copia, exporta y organiza múltiples borradores con rapidez.",
    occasions: { birthday: "Cumpleaños 🎂", anniversary: "Aniversario 💞", graduation: "Graduación 🎓" },
    tones: { funny: "Divertido 😄", sweet: "Dulce 💝", formal: "Formal ✨", roast: "Pícaro 🔥" },
    themes: { party: "Fiesta 🎊", pastel: "Pastel 🍬", dark: "Noche 🌙" },
    chips: { party: "🎊 Fiesta", pastel: "🍬 Pastel", dark: "🌙 Noche" },
    creativityLevels: { safe: "Suave", balanced: "Equilibrado", wild: "Salvaje" },
    badgeJoiner: " • ",
    dear: "Querido/a",
    signatureLine1: "Con alegría de celebración,",
    signatureLine2: "La Máquina de Celebración 🥳",
    pin: "📍 Fijar",
    pinned: "📌 Fijada",
    copyFull: "Copiar tarjeta completa",
    regenerate: "Regenerar",
    exportPng: "Exportar PNG",
    delete: "Eliminar",
    searchEmpty: (term) => `No se encontraron tarjetas para “${term}”.`,
    announceSearchCount: (term, n) => `${n} tarjeta${n === 1 ? "" : "s"} encontrada${n === 1 ? "" : "s"} para ${term}.`,
    announceSearchNone: (term) => `No se encontraron tarjetas para ${term}.`,
    copiedMessage: "¡Mensaje copiado! 🎉",
    copiedFull: "¡Tarjeta completa copiada! 📋",
    copyFailed: "Error al copiar; copia manualmente.",
    exportUnavailable: "La exportación PNG no está disponible ahora (sin conexión o CDN bloqueado).",
    exportUnavailableTip: "Exportación PNG no disponible (sin conexión/CDN no cargado).",
    exportUnavailableBoot: "Exportación PNG no disponible: html2canvas no se cargó.",
    exportedPng: "¡Tarjeta exportada en PNG! 🖼️",
    regenerated: "¡Mensaje nuevo generado! 🎲",
    announceRegenerated: (name) => `Mensaje regenerado para ${name}.`,
    deleted: "Tarjeta eliminada.",
    announceDeleted: (name) => `Tarjeta eliminada para ${name}.`,
    exportedHistory: "¡Historial exportado! 📦",
    importedCards: (n) => `${n} tarjeta${n === 1 ? "" : "s"} importada${n === 1 ? "" : "s"}.`,
    announceImported: (n) => `${n} tarjeta${n === 1 ? "" : "s"} importada${n === 1 ? "" : "s"} desde la copia de seguridad.`,
    invalidJson: "Archivo JSON no válido.",
    createdCard: (occasion, name) => `Tarjeta de ${occasion} creada para ${name}.`,
    themeChanged: (theme) => `Tema cambiado a ${theme}.`,
    announceThemeChanged: (theme) => `Tema cambiado a ${theme}.`,
    noCardsToClear: "No hay tarjetas para borrar.",
    clearConfirm: "¿Borrar todas las tarjetas guardadas? Esta acción no se puede deshacer.",
    clearedAll: "Se borraron todas las tarjetas.",
    announceClearedAll: "Se borraron todas las tarjetas.",
    orderUpdated: "Orden de tarjetas actualizado."
  },
  ar: {
    headerSubtitle: "اختر المناسبة والنبرة ومستوى الإبداع، ثم أعد ترتيب البطاقات واحتفل بالكونفيتي الاختياري.",
    cardDetails: "تفاصيل البطاقة",
    language: "اللغة",
    name: "الاسم",
    namePlaceholder: "سارة",
    age: "العمر",
    hobby: "الهواية",
    hobbyPlaceholder: "خبز بسكويت كبير",
    occasion: "المناسبة",
    messageTone: "نبرة الرسالة",
    creativity: "الإبداع",
    theme: "السمة",
    confettiToggle: "الاحتفال بالكونفيتي",
    generateCard: "إنشاء البطاقة ✨",
    insideCard: "داخل البطاقة",
    hint: "سحب ↕ • نسخ • تثبيت • إعادة توليد • تصدير PNG • نسخ JSON احتياطي",
    searchByName: "البحث بالاسم",
    searchPlaceholder: "اكتب اسمًا...",
    clearAll: "مسح كل البطاقات",
    exportJson: "تصدير السجل JSON",
    importJson: "استيراد السجل JSON",
    emptyState: "لا توجد بطاقات بعد. ستظهر أول تحفة لك هنا.",
    seoTitle: "أفكار رسائل بطاقات مرحة للولايات المتحدة وكندا",
    seoP1: "يساعد Birthday Card Laugh Lab العائلات والمعلمين والأصدقاء في الولايات المتحدة وكندا على إنشاء رسائل مخصصة خلال ثوانٍ.",
    seoL1: "أنشئ رسائل لأعياد الميلاد والذكرى السنوية والتخرج.",
    seoL2: "اختر نبرة مرحة أو لطيفة بحسب الجمهور.",
    seoL3: "انسخ وصدّر ونظّم عدة مسودات بطاقات بسرعة.",
    occasions: { birthday: "عيد ميلاد 🎂", anniversary: "ذكرى سنوية 💞", graduation: "تخرج 🎓" },
    tones: { funny: "مضحك 😄", sweet: "لطيف 💝", formal: "رسمي ✨", roast: "ساخر 🔥" },
    themes: { party: "حفلة 🎊", pastel: "باستيل 🍬", dark: "ليلي 🌙" },
    chips: { party: "🎊 حفلة", pastel: "🍬 باستيل", dark: "🌙 ليلي" },
    creativityLevels: { safe: "هادئ", balanced: "متوازن", wild: "جامح" },
    badgeJoiner: " • ",
    dear: "عزيزي/عزيزتي",
    signatureLine1: "مع أطيب التهاني،",
    signatureLine2: "آلة الاحتفال 🥳",
    pin: "📍 تثبيت",
    pinned: "📌 مُثبّت",
    copyFull: "نسخ البطاقة كاملة",
    regenerate: "إعادة توليد",
    exportPng: "تصدير PNG",
    delete: "حذف",
    searchEmpty: (term) => `لم يتم العثور على بطاقات لـ “${term}”.`,
    announceSearchCount: (term, n) => `تم العثور على ${n} بطاقة لـ ${term}.`,
    announceSearchNone: (term) => `لا توجد بطاقات لـ ${term}.`,
    copiedMessage: "تم نسخ الرسالة! 🎉",
    copiedFull: "تم نسخ البطاقة كاملة! 📋",
    copyFailed: "فشل النسخ—يرجى النسخ يدويًا.",
    exportUnavailable: "تصدير PNG غير متاح الآن (بدون اتصال أو CDN محظور).",
    exportUnavailableTip: "تصدير PNG غير متاح (CDN غير محمّل).",
    exportUnavailableBoot: "تصدير PNG غير متاح: لم يتم تحميل html2canvas.",
    exportedPng: "تم تصدير البطاقة بصيغة PNG! 🖼️",
    regenerated: "تم إنشاء رسالة جديدة! 🎲",
    announceRegenerated: (name) => `تمت إعادة توليد رسالة ${name}.`,
    deleted: "تم حذف البطاقة.",
    announceDeleted: (name) => `تم حذف بطاقة ${name}.`,
    exportedHistory: "تم تصدير السجل! 📦",
    importedCards: (n) => `تم استيراد ${n} بطاقة.`,
    announceImported: (n) => `تم استيراد ${n} بطاقة من النسخة الاحتياطية.`,
    invalidJson: "ملف JSON غير صالح.",
    createdCard: (occasion, name) => `تم إنشاء بطاقة ${occasion} لـ ${name}.`,
    themeChanged: (theme) => `تم تغيير السمة إلى ${theme}.`,
    announceThemeChanged: (theme) => `تم تغيير السمة إلى ${theme}.`,
    noCardsToClear: "لا توجد بطاقات للمسح.",
    clearConfirm: "هل تريد مسح كل البطاقات المحفوظة؟ لا يمكن التراجع عن هذا الإجراء.",
    clearedAll: "تم مسح كل البطاقات.",
    announceClearedAll: "تم مسح كل البطاقات.",
    orderUpdated: "تم تحديث ترتيب البطاقات."
  },
  hi: {
    headerSubtitle: "मौका, टोन और क्रिएटिविटी स्तर चुनें, फिर कार्डों को पुनः क्रमित करें और वैकल्पिक कंफ़ेटी के साथ जश्न मनाएं।",
    cardDetails: "कार्ड विवरण",
    language: "भाषा",
    name: "नाम",
    namePlaceholder: "आरव",
    age: "आयु",
    hobby: "शौक",
    hobbyPlaceholder: "बड़ी कुकीज़ बेक करना",
    occasion: "अवसर",
    messageTone: "संदेश का टोन",
    creativity: "रचनात्मकता",
    theme: "थीम",
    confettiToggle: "कंफ़ेटी के साथ जश्न",
    generateCard: "कार्ड बनाएं ✨",
    insideCard: "कार्ड के अंदर",
    hint: "खींचें ↕ • कॉपी • पिन • दोबारा बनाएं • PNG निर्यात • JSON बैकअप",
    searchByName: "नाम से खोजें",
    searchPlaceholder: "नाम लिखें...",
    clearAll: "सभी कार्ड साफ़ करें",
    exportJson: "इतिहास JSON निर्यात करें",
    importJson: "इतिहास JSON आयात करें",
    emptyState: "अभी कोई कार्ड नहीं है। आपकी पहली शानदार कार्ड यहाँ दिखेगी।",
    seoTitle: "USA और Canada के लिए मज़ेदार कार्ड संदेश विचार",
    seoP1: "Birthday Card Laugh Lab USA और Canada में परिवारों, शिक्षकों और दोस्तों को सेकंडों में व्यक्तिगत संदेश बनाने में मदद करता है।",
    seoL1: "जन्मदिन, वर्षगांठ और ग्रेजुएशन के लिए संदेश बनाएं।",
    seoL2: "दर्शकों के अनुसार मज़ेदार या प्यारा टोन चुनें।",
    seoL3: "कई ड्राफ्ट जल्दी कॉपी, निर्यात और व्यवस्थित करें।",
    occasions: { birthday: "जन्मदिन 🎂", anniversary: "वर्षगांठ 💞", graduation: "स्नातक 🎓" },
    tones: { funny: "मज़ेदार 😄", sweet: "प्यारा 💝", formal: "औपचारिक ✨", roast: "चुलबुला 🔥" },
    themes: { party: "पार्टी 🎊", pastel: "पेस्टल 🍬", dark: "डार्क 🌙" },
    chips: { party: "🎊 पार्टी", pastel: "🍬 पेस्टल", dark: "🌙 डार्क" },
    creativityLevels: { safe: "साधारण", balanced: "संतुलित", wild: "धमाकेदार" },
    badgeJoiner: " • ",
    dear: "प्रिय",
    signatureLine1: "उत्सव की शुभकामनाओं सहित,",
    signatureLine2: "द सेलिब्रेशन मशीन 🥳",
    pin: "📍 पिन",
    pinned: "📌 पिन किया",
    copyFull: "पूरा कार्ड कॉपी करें",
    regenerate: "दोबारा बनाएं",
    exportPng: "PNG निर्यात",
    delete: "हटाएँ",
    searchEmpty: (term) => `“${term}” के लिए कोई कार्ड नहीं मिला।`,
    announceSearchCount: (term, n) => `${term} के लिए ${n} कार्ड मिले।`,
    announceSearchNone: (term) => `${term} के लिए कोई कार्ड नहीं मिला।`,
    copiedMessage: "संदेश कॉपी हो गया! 🎉",
    copiedFull: "पूरा कार्ड कॉपी हो गया! 📋",
    copyFailed: "कॉपी विफल—कृपया मैन्युअली कॉपी करें।",
    exportUnavailable: "PNG निर्यात अभी उपलब्ध नहीं है (ऑफ़लाइन या CDN ब्लॉक)।",
    exportUnavailableTip: "PNG निर्यात उपलब्ध नहीं (CDN लोड नहीं हुआ)।",
    exportUnavailableBoot: "PNG निर्यात उपलब्ध नहीं: html2canvas लोड नहीं हुआ।",
    exportedPng: "कार्ड PNG में निर्यात हुआ! 🖼️",
    regenerated: "नया संदेश तैयार! 🎲",
    announceRegenerated: (name) => `${name} के लिए संदेश फिर से बनाया गया।`,
    deleted: "कार्ड हटा दिया गया।",
    announceDeleted: (name) => `${name} का कार्ड हटाया गया।`,
    exportedHistory: "इतिहास निर्यात हो गया! 📦",
    importedCards: (n) => `${n} कार्ड आयात किए गए।`,
    announceImported: (n) => `बैकअप से ${n} कार्ड आयात किए गए।`,
    invalidJson: "अमान्य JSON फ़ाइल।",
    createdCard: (occasion, name) => `${name} के लिए ${occasion} कार्ड बनाया गया।`,
    themeChanged: (theme) => `थीम बदलकर ${theme} हो गई।`,
    announceThemeChanged: (theme) => `थीम ${theme} पर बदली गई।`,
    noCardsToClear: "साफ़ करने के लिए कोई कार्ड नहीं।",
    clearConfirm: "क्या आप सभी सहेजे गए कार्ड हटाना चाहते हैं? यह वापस नहीं होगा।",
    clearedAll: "सभी कार्ड हटा दिए गए।",
    announceClearedAll: "सभी कार्ड हटा दिए गए।",
    orderUpdated: "कार्ड क्रम अपडेट हुआ।"
  }
};

// ---------- UTILITY FUNCTIONS ----------
function t(key, ...args) {
  const dict = I18N[currentLanguage] || I18N.en;
  const value = dict[key];
  if (typeof value === "function") return value(...args);
  return value;
}

function announce(message) {
  srAnnouncer.textContent = message;
}

function updateStaticText() {
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    element.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    element.setAttribute("placeholder", t(key));
  });

  occasionSelect.querySelectorAll("option").forEach((option) => {
    option.textContent = I18N[currentLanguage].occasions[option.value];
  });
  toneSelect.querySelectorAll("option").forEach((option) => {
    option.textContent = I18N[currentLanguage].tones[option.value];
  });
  themeSelect.querySelectorAll("option").forEach((option) => {
    option.textContent = I18N[currentLanguage].themes[option.value];
  });

  themeChips.forEach((chip) => {
    chip.textContent = I18N[currentLanguage].chips[chip.dataset.theme];
  });

  updateCreativityLabel();
  updateSearchEmptyState();
  updateCardLocalizedUI();
  updateEmptyState();
  document.documentElement.lang = currentLanguage === "fr" ? "fr" : currentLanguage === "es" ? "es" : currentLanguage === "ar" ? "ar" : currentLanguage === "hi" ? "hi" : "en";
  document.documentElement.dir = currentLanguage === "ar" ? "rtl" : "ltr";
}

function updateLanguage(lang) {
  currentLanguage = ["en", "fr", "es", "ar", "hi"].includes(lang) ? lang : "en";
  languageSelect.value = currentLanguage;
  localStorage.setItem(LANGUAGE_KEY, currentLanguage);
  updateStaticText();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 1600);
}

function ordinalAge(age) {
  const value = Math.abs(Number(age));
  const remainder100 = value % 100;
  if (remainder100 >= 11 && remainder100 <= 13) return `${value}th`;
  const remainder10 = value % 10;
  if (remainder10 === 1) return `${value}st`;
  if (remainder10 === 2) return `${value}nd`;
  if (remainder10 === 3) return `${value}rd`;
  return `${value}th`;
}

function describeCreativityLevel(value) {
  if (value >= 70) return I18N[currentLanguage].creativityLevels.wild;
  if (value >= 40) return I18N[currentLanguage].creativityLevels.balanced;
  return I18N[currentLanguage].creativityLevels.safe;
}

function updateCreativityLabel() {
  creativityLabel.textContent = describeCreativityLevel(Number(creativityRange.value));
}

// ---------- MESSAGE TEMPLATES (original) ----------
const MESSAGE_TEMPLATES = {
  en: {
    birthday: {
      funny: {
        safe: [
          (n, a, h) => `${n}, you're ${a} today—old enough to know better, young enough to try ${h} anyway!`,
          (n, a, h) => `At ${a}, your ${h} skills are so legendary they deserve a cake and a warning label.`
        ],
        wild: [
          (n, a, h) => `${n}, ${a} unlocked: bonus cake power and zero age-appropriate behavior during ${h}.`,
          (n, a, h) => `Happy ${a}! Your ${h} energy is now officially a party hazard.`
        ]
      },
      sweet: {
        safe: [
          (n, a, h) => `Happy ${a} birthday, ${n}! May your year sparkle with joy and plenty of ${h}.`,
          (n, a, h) => `${n}, wishing you a beautiful ${a} full of love, laughter, and your favorite ${h}.`
        ],
        wild: [
          (n, a, h) => `Happy ${a}, ${n}! May your heart be full, your cake be huge, and your ${h} adventures unforgettable.`,
          (n, a, h) => `${n}, sending giant birthday hugs for your ${a} and endless sweet moments doing ${h}.`
        ]
      },
      formal: {
        safe: [
          (n, a, h) => `Dear ${n}, warm wishes on your ${a} birthday. May your year be rewarding and full of ${h}.`,
          (n, a, h) => `Happy ${a} Birthday, ${n}. Wishing you health, success, and joy in ${h}.`
        ],
        wild: [
          (n, a, h) => `On your ${a} birthday, ${n}, please accept congratulations and wishes for remarkable ${h} milestones.`,
          (n, a) => `Happy ${a}, ${n}. May this year bring distinction, fulfillment, and inspiration.`
        ]
      },
      roast: {
        safe: [
          (n, a, h) => `${n}, at ${a}, you still dominate ${h} and snacks with suspicious efficiency.`,
          (n, a) => `Happy ${a}, ${n}! You're not older, just more collectible.`
        ],
        wild: [
          (n, a, h) => `${n}, ${a} looks great—mostly because you distract everyone with elite ${h} moves and dramatic poses.`,
          (n, a, h) => `Happy ${a}! Your ${h} confidence is louder than the party playlist.`
        ]
      }
    },
    anniversary: {
      funny: {
        safe: [
          (n, _a, h) => `${n}, happy anniversary! Your ${h} teamwork is stronger than wedding cake frosting.`,
          (n, _a, h) => `Cheers to your anniversary, ${n}! May love and ${h} remain your superpowers.`
        ],
        wild: [
          (n, _a, h) => `${n}, anniversary mode activated: extra romance, extra laughter, and bonus ${h} chaos.`,
          (n) => `Happy anniversary, ${n}! Your love story keeps breaking records.`
        ]
      },
      sweet: {
        safe: [
          (n, _a, h) => `${n}, happy anniversary! Wishing you more beautiful years and joyful ${h} moments.`,
          (n, _a, h) => `May your anniversary be filled with love, gratitude, and shared ${h} memories, ${n}.`
        ],
        wild: [
          (n, _a, h) => `${n}, happy anniversary! May your hearts stay full and your ${h} adventures stay magical.`,
          (n) => `Wishing you an anniversary overflowing with joy, laughter, and love, ${n}.`
        ]
      },
      formal: {
        safe: [
          (n, _a, h) => `Dear ${n}, congratulations on your anniversary. Wishing you happiness and meaningful ${h} moments.`,
          (n) => `Happy anniversary, ${n}. May your journey ahead be prosperous and fulfilling.`
        ],
        wild: [
          (n) => `On this anniversary, ${n}, please accept sincere congratulations and best wishes for harmony ahead.`,
          (n) => `Happy anniversary, ${n}. Wishing you enduring happiness and distinguished years to come.`
        ]
      },
      roast: {
        safe: [
          (n, _a, h) => `${n}, another anniversary and still no refund—legendary commitment. Keep crushing ${h}.`,
          (n) => `Happy anniversary, ${n}! Your relationship endurance deserves medals.`
        ],
        wild: [
          (n, _a, h) => `${n}, anniversary achieved: still adorable, still dramatic, still unbeatable at ${h}.`,
          (n) => `Happy anniversary! Your love story has better plot twists than streaming shows, ${n}.`
        ]
      }
    },
    graduation: {
      funny: {
        safe: [
          (n, _a, h) => `${n}, graduation unlocked! Time to use your degree and your ${h} talents to impress everyone.`,
          (n, _a, h) => `Congrats, ${n}! You graduated, and yes, ${h} still counts as essential training.`
        ],
        wild: [
          (n, _a, h) => `${n}, hats off—literally! Graduation complete, now conquer the world and ${h} in style.`,
          (n) => `Congratulations, ${n}! Diploma secured, confidence maxed, side-quest legendary.`
        ]
      },
      sweet: {
        safe: [
          (n, _a, h) => `${n}, congratulations on your graduation! Wishing you purpose, joy, and time for ${h}.`,
          (n, _a, h) => `So proud of you, ${n}. May this milestone lead to meaningful ${h} adventures.`
        ],
        wild: [
          (n, _a, h) => `${n}, huge congratulations! Shine brightly and keep your ${h} passion alive.`,
          (n) => `You did it, ${n}! Here's to bold beginnings and exciting new chapters.`
        ]
      },
      formal: {
        safe: [
          (n, _a, h) => `Dear ${n}, congratulations on your graduation. Wishing you success and growth in ${h}.`,
          (n) => `Congratulations, ${n}. May your graduation mark a distinguished and rewarding journey.`
        ],
        wild: [
          (n) => `On your graduation, ${n}, please accept best wishes for professional excellence and fulfillment.`,
          (n) => `Congratulations on this significant achievement, ${n}. Wishing you prosperity and purpose.`
        ]
      },
      roast: {
        safe: [
          (n, _a, h) => `${n}, you graduated! Proof that deadlines fear you and ${h} kept you sane.`,
          (n) => `Congrats, ${n}! You survived finals and still look ready for the next level.`
        ],
        wild: [
          (n) => `${n}, diploma obtained, sleep schedule destroyed, confidence unstoppable. Legendary arc.`,
          (n, _a, h) => `Congratulations! Your degree is official and your ${h} flex remains undefeated.`
        ]
      }
    }
  },
  fr: {
    birthday: {
      funny: {
        safe: [
          (n, a, h) => `${n}, c'est ton ${a} aujourd'hui : assez grand pour savoir, assez jeune pour tenter ${h} quand même !`,
          (n, a, h) => `À ${a}, ton talent pour ${h} mérite un gâteau et une étiquette d'avertissement.`
        ],
        wild: [
          (n, a, h) => `${n}, niveau ${a} débloqué : bonus gâteau et zéro comportement raisonnable pendant ${h}.`,
          (n, a, h) => `Joyeux ${a} ! Ton énergie en ${h} est officiellement classée « danger festif ».`
        ]
      },
      sweet: {
        safe: [
          (n, a, h) => `Joyeux ${a}, ${n} ! Que ton année soit remplie de joie et de beaux moments de ${h}.`,
          (n, a, h) => `${n}, je te souhaite un magnifique ${a}, plein d'amour, de rires et de ${h}.`
        ],
        wild: [
          (n, a, h) => `Bon ${a}, ${n} ! Que ton cœur soit rempli de bonheur et tes aventures en ${h} inoubliables.`,
          (n, a, h) => `${n}, des tonnes de bonne humeur pour ton ${a} et des moments magiques en ${h}.`
        ]
      },
      formal: {
        safe: [
          (n, a, h) => `Cher/Chère ${n}, recevez mes vœux les plus sincères pour votre ${a}. Que cette année soit enrichissante et remplie de ${h}.`,
          (n, a, h) => `Joyeux ${a}, ${n}. Je vous souhaite santé, réussite et épanouissement dans ${h}.`
        ],
        wild: [
          (n, a) => `À l'occasion de votre ${a}, ${n}, veuillez recevoir mes félicitations et mes meilleurs vœux.`,
          (n) => `Excellente célébration, ${n}. Que l'année à venir soit marquante et inspirante.`
        ]
      },
      roast: {
        safe: [
          (n, a, h) => `${n}, à ${a}, tu domines toujours ${h} et les collations avec une efficacité suspecte.`,
          (n, a) => `Bon ${a}, ${n} ! Tu ne vieillis pas, tu deviens une édition collector.`
        ],
        wild: [
          (n, a, h) => `${n}, ${a} te va très bien, surtout quand tu distrais tout le monde avec tes talents en ${h}.`,
          (n, a, h) => `Joyeux ${a} ! Ta confiance en ${h} est plus forte que la playlist de la fête.`
        ]
      }
    },
    anniversary: {
      funny: {
        safe: [
          (n, _a, h) => `${n}, joyeux anniversaire de couple ! Votre duo en ${h} est plus solide que le glaçage d'un gâteau.`,
          (n, _a, h) => `Bravo pour votre anniversaire, ${n} ! Que l'amour et ${h} restent vos superpouvoirs.`
        ],
        wild: [
          (n, _a, h) => `${n}, mode anniversaire activé : plus de romance, plus de rires, plus de ${h}.`,
          (n) => `Joyeux anniversaire de couple, ${n} ! Votre histoire d'amour bat des records.`
        ]
      },
      sweet: {
        safe: [
          (n, _a, h) => `${n}, joyeux anniversaire de couple ! Je vous souhaite encore de belles années et des moments de ${h}.`,
          (n, _a, h) => `Que votre anniversaire soit rempli d'amour, de gratitude et de souvenirs en ${h}, ${n}.`
        ],
        wild: [
          (n, _a, h) => `${n}, joyeux anniversaire de couple ! Que vos cœurs restent unis et vos aventures en ${h} inoubliables.`,
          (n) => `Je vous souhaite un anniversaire de couple débordant de joie, ${n}.`
        ]
      },
      formal: {
        safe: [
          (n, _a, h) => `Cher/Chère ${n}, félicitations pour votre anniversaire de couple. Je vous souhaite bonheur et moments précieux en ${h}.`,
          (n) => `Joyeux anniversaire de couple, ${n}. Que votre parcours reste harmonieux et épanouissant.`
        ],
        wild: [
          (n) => `En ce jour d'anniversaire de couple, ${n}, veuillez recevoir mes sincères félicitations.`,
          (n) => `Joyeux anniversaire de couple, ${n}. Je vous souhaite de nombreuses années de bonheur.`
        ]
      },
      roast: {
        safe: [
          (n, _a, h) => `${n}, encore un anniversaire de couple et toujours pas de remboursement : engagement légendaire !`,
          (n) => `Joyeux anniversaire de couple, ${n} ! Votre endurance mérite des médailles.`
        ],
        wild: [
          (n, _a, h) => `${n}, mission anniversaire accomplie : toujours adorables, toujours dramatiques, toujours forts en ${h}.`,
          (n) => `Votre histoire a plus de rebondissements que les séries en streaming, ${n}.`
        ]
      }
    },
    graduation: {
      funny: {
        safe: [
          (n, _a, h) => `${n}, diplôme débloqué ! Il est temps d'impressionner tout le monde avec tes talents en ${h}.`,
          (n, _a, h) => `Félicitations, ${n} ! Diplôme en poche, et ${h} reste une compétence essentielle.`
        ],
        wild: [
          (n, _a, h) => `${n}, chapeau en l'air ! Diplôme validé, maintenant conquiers le monde et ${h} avec style.`,
          (n) => `Bravo ${n} ! Diplôme obtenu, confiance au maximum, suite épique garantie.`
        ]
      },
      sweet: {
        safe: [
          (n, _a, h) => `${n}, félicitations pour ton diplôme ! Je te souhaite réussite, joie et temps pour ${h}.`,
          (n, _a, h) => `Je suis fier/fière de toi, ${n}. Que cette étape t'ouvre de magnifiques projets en ${h}.`
        ],
        wild: [
          (n, _a, h) => `${n}, félicitations ! Continue de briller et garde ta passion pour ${h}.`,
          (n) => `Tu l'as fait, ${n} ! Place à de nouveaux départs et de belles aventures.`
        ]
      },
      formal: {
        safe: [
          (n, _a, h) => `Cher/Chère ${n}, félicitations pour votre diplôme. Je vous souhaite succès et épanouissement dans ${h}.`,
          (n) => `Toutes nos félicitations, ${n}. Que ce diplôme marque le début d'un parcours remarquable.`
        ],
        wild: [
          (n) => `À l'occasion de l'obtention de votre diplôme, ${n}, veuillez recevoir mes meilleurs vœux.`,
          (n) => `Félicitations pour cette réussite importante, ${n}.`
        ]
      },
      roast: {
        safe: [
          (n, _a, h) => `${n}, diplômé(e) ! Preuve que les échéances te craignent et que ${h} t'a sauvé(e).`,
          (n) => `Bravo ${n} ! Tu as survécu aux examens, c'est officiellement héroïque.`
        ],
        wild: [
          (n) => `${n}, diplôme validé, sommeil détruit, confiance indestructible.`,
          (n, _a, h) => `Félicitations ! Ton diplôme est officiel et ton style en ${h} reste imbattable.`
        ]
      }
    }
  }
};

// ---------- TEMPLATE FALLBACK (original logic) ----------
function getTemplateMessage(name, age, hobby, tone, occasion, creativity) {
  const ordinal = ordinalAge(age);

  if (currentLanguage === "es") {
    const moodText = creativity >= 70 ? "¡a lo grande" : "con estilo";
    const occasionText = I18N.es.occasions[occasion] || "celebración";
    const toneText = I18N.es.tones[tone] || "Divertido";
    return `${name}, ${occasionText} ${moodText}: en tu ${ordinal}, sigue brillando con ${hobby}. Tono ${toneText}.`;
  }

  if (currentLanguage === "ar") {
    const moodText = creativity >= 70 ? "بأسلوب جريء" : "بأسلوب رائع";
    const occasionText = I18N.ar.occasions[occasion] || "مناسبة";
    const toneText = I18N.ar.tones[tone] || "مضحك";
    return `${name}، ${occasionText} ${moodText}: في ${ordinal} استمر في التألق مع ${hobby}. النبرة ${toneText}.`;
  }

  if (currentLanguage === "hi") {
    const moodText = creativity >= 70 ? "धमाकेदार अंदाज़" : "शानदार अंदाज़";
    const occasionText = I18N.hi.occasions[occasion] || "उत्सव";
    const toneText = I18N.hi.tones[tone] || "मज़ेदार";
    return `${name}, ${occasionText} ${moodText}: अपने ${ordinal} पर ${hobby} के साथ चमकते रहो। टोन ${toneText}।`;
  }

  const mood = creativity >= 70 ? "wild" : "safe";
  const langTemplates = MESSAGE_TEMPLATES[currentLanguage] || MESSAGE_TEMPLATES.en;
  const occasionTemplates = langTemplates[occasion] || langTemplates.birthday;
  const toneTemplates = occasionTemplates[tone] || occasionTemplates.funny;
  const pool = toneTemplates[mood] || toneTemplates.safe;
  const picked = pool[Math.floor(Math.random() * pool.length)](name, ordinal, hobby);
  return picked;
}

// ---------- NEW AI-POWERED MESSAGE GENERATOR ----------
async function buildMessage(name, age, hobby, tone, occasion, creativity) {
  const ordinal = ordinalAge(age);

  const toneDescription = {
    funny: "humorous and lighthearted",
    sweet: "heartfelt and warm",
    formal: "polite and respectful",
    roast: "playfully teasing but not mean"
  }[tone] || "funny";

  const prompt = `Write a short birthday card message for ${name} who is turning ${age} (${ordinal} birthday). 
They love ${hobby}. 
The tone should be ${toneDescription}.
The occasion is ${occasion}.
Creativity level: ${creativity >= 70 ? 'very creative and wild' : creativity >= 40 ? 'balanced' : 'safe and traditional'}.
Write the message in ${currentLanguage === 'en' ? 'English' : 
                    currentLanguage === 'fr' ? 'French' : 
                    currentLanguage === 'es' ? 'Spanish' : 
                    currentLanguage === 'ar' ? 'Arabic' : 'Hindi'}.
Keep it to 1-2 sentences. Do not include a salutation like "Dear" – just the message body.`;

  const API_KEY = GEMINI_API_KEY; // defined at top
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

  const requestBody = {
    contents: [{
      parts: [{ text: prompt }]
    }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 100,
    }
  };

  try {
    console.log("Sending request to Gemini...");
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error:", response.status, errorText);
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log("Gemini response:", data);
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text && text.trim()) {
      return text.trim();
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.warn("Gemini failed, using template fallback:", error);
    return getTemplateMessage(name, age, hobby, tone, occasion, creativity);
  }
}

// ---------- CARD MANAGEMENT FUNCTIONS ----------
function getSavedCards() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function collectCardsData() {
  return [...cards.querySelectorAll(".card")].map((card) => ({
    id: card.dataset.id,
    name: card.dataset.name,
    age: Number(card.dataset.age),
    hobby: card.dataset.hobby,
    tone: card.dataset.tone,
    occasion: card.dataset.occasion,
    creativity: Number(card.dataset.creativity),
    message: card.querySelector(".copy-text")?.textContent || "",
    pinned: card.dataset.pinned === "true"
  }));
}

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(collectCardsData()));
}

function getRecentNames() {
  try {
    return JSON.parse(localStorage.getItem(NAMES_KEY)) || [];
  } catch {
    return [];
  }
}

function renderRecentNames() {
  recentNamesList.textContent = "";
  getRecentNames().forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    recentNamesList.append(option);
  });
}

function updateRecentNames(name) {
  const trimmed = name.trim();
  if (!trimmed) return;
  const current = getRecentNames().filter((entry) => entry.toLowerCase() !== trimmed.toLowerCase());
  current.unshift(trimmed);
  localStorage.setItem(NAMES_KEY, JSON.stringify(current.slice(0, 12)));
  renderRecentNames();
}

function updateEmptyState() {
  const hasCards = cards.querySelector(".card");
  const existing = cards.querySelector(".empty-state");
  if (!hasCards && !existing) {
    const state = document.createElement("p");
    state.className = "empty-state";
    state.textContent = t("emptyState");
    cards.append(state);
  }
  if (hasCards && existing) existing.remove();
}

function updateSearchEmptyState() {
  const term = searchName.value.trim();
  const visibleCards = cards.querySelectorAll(".card:not(.hidden)").length;
  const totalCards = cards.querySelectorAll(".card").length;

  if (term && totalCards > 0 && visibleCards === 0) {
    searchEmpty.hidden = false;
    searchEmpty.textContent = t("searchEmpty", term);
    announce(t("announceSearchNone", term));
    return;
  }

  searchEmpty.hidden = true;
  if (term) announce(t("announceSearchCount", term, visibleCards));
}

function applySearchFilter() {
  const term = searchName.value.trim().toLowerCase();
  cards.querySelectorAll(".card").forEach((card) => {
    const name = (card.dataset.name || "").toLowerCase();
    card.classList.toggle("hidden", Boolean(term) && !name.includes(term));
  });
  updateSearchEmptyState();
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  themeChips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.theme === theme)));
}

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "party";
  themeSelect.value = saved;
  applyTheme(saved);
}

function maybeCelebrate() {
  if (!confettiToggle.checked || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const icons = ["🎉", "✨", "🎊", "🎈"];
  for (let i = 0; i < 18; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.textContent = icons[i % icons.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.22}s`;
    piece.style.animationDuration = `${1.4 + Math.random() * 1.1}s`;
    confettiLayer.append(piece);
    setTimeout(() => piece.remove(), 2600);
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function getFullCardText(card) {
  const name = card.dataset.name || "Friend";
  const message = card.querySelector(".copy-text")?.textContent || "";
  return `${t("dear")} ${name},\n${message}\n\n${t("signatureLine1")}\n${t("signatureLine2")}`;
}

function disableExportButton(button) {
  button.disabled = true;
  button.title = t("exportUnavailableTip");
}

async function exportCardAsImage(card) {
  if (!EXPORT_AVAILABLE) {
    showToast(t("exportUnavailable"));
    return;
  }

  const canvas = await html2canvas(card, {
    backgroundColor: null,
    scale: Math.min(window.devicePixelRatio || 1, 2)
  });

  const link = document.createElement("a");
  const name = card.dataset.name || "card";
  link.download = `${name.toLowerCase().replace(/\s+/g, "-")}-card.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast(t("exportedPng"));
}

function setCardBadge(card) {
  const badge = card.querySelector(".tone-badge");
  if (!badge) return;
  const occasionLabel = I18N[currentLanguage].occasions[card.dataset.occasion] || card.dataset.occasion;
  const toneLabel = I18N[currentLanguage].tones[card.dataset.tone] || card.dataset.tone;
  badge.textContent = `${occasionLabel}${I18N[currentLanguage].badgeJoiner}${toneLabel}`;
}

function setCardActionLabels(card) {
  const pinButton = card.querySelector(".pin-btn");
  if (pinButton) {
    pinButton.textContent = card.dataset.pinned === "true" ? t("pinned") : t("pin");
  }

  const copyFullBtn = card.querySelector(".copy-full-btn");
  if (copyFullBtn) copyFullBtn.textContent = t("copyFull");
  const regenBtn = card.querySelector(".regen-btn");
  if (regenBtn) regenBtn.textContent = t("regenerate");
  const exportBtn = card.querySelector(".export-btn");
  if (exportBtn) {
    exportBtn.textContent = t("exportPng");
    if (!EXPORT_AVAILABLE) disableExportButton(exportBtn);
  }
  const deleteBtn = card.querySelector(".delete-btn");
  if (deleteBtn) deleteBtn.textContent = t("delete");

  const signature = card.querySelector(".signature");
  if (signature) {
    signature.innerHTML = `${t("signatureLine1")}<br />${t("signatureLine2")}`;
  }
}

function updateCardLocalizedUI() {
  cards.querySelectorAll(".card").forEach((card) => {
    setCardBadge(card);
    setCardActionLabels(card);
    const heading = card.querySelector("h3");
    if (heading) heading.textContent = `${t("dear")} ${card.dataset.name},`;
  });
}

async function regenerateCardMessage(card) {
  const name = card.dataset.name;
  const age = Number(card.dataset.age);
  const hobby = card.dataset.hobby;
  const tone = card.dataset.tone;
  const occasion = card.dataset.occasion || "birthday";
  const creativity = Number(card.dataset.creativity || 30);

  const messageNode = card.querySelector(".copy-text");
  if (!messageNode) return;

  const originalText = messageNode.textContent;
  messageNode.textContent = "✨ Generating...";
  const newMessage = await buildMessage(name, age, hobby, tone, occasion, creativity);
  messageNode.textContent = newMessage;
  saveCards();
  showToast(t("regenerated"));
  announce(t("announceRegenerated", name));
}

function removeCard(card) {
  const name = card.dataset.name;
  card.remove();
  saveCards();
  updateEmptyState();
  applySearchFilter();
  showToast(t("deleted"));
  announce(t("announceDeleted", name));
}

function exportHistory() {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    theme: document.documentElement.getAttribute("data-theme") || "party",
    cards: collectCardsData()
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "birthday-card-history.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast(t("exportedHistory"));
}

function attachDragEvents(card) {
  card.addEventListener("dragstart", () => {
    dragCard = card;
    card.classList.add("dragging");
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
    dragCard = null;
    saveCards();
    applySearchFilter();
    announce(t("orderUpdated"));
  });

  card.addEventListener("dragover", (event) => {
    event.preventDefault();
    if (!dragCard || dragCard === card) return;
    const rect = card.getBoundingClientRect();
    const before = event.clientY < rect.top + rect.height / 2;
    cards.insertBefore(dragCard, before ? card : card.nextSibling);
  });
}

function replaceCards(cardList) {
  cards.querySelectorAll(".card").forEach((card) => card.remove());
  cardList.forEach((card) => renderCard(card, true));
  saveCards();
  updateEmptyState();
  applySearchFilter();
}

function importHistoryFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || "{}"));
      const importedCards = Array.isArray(parsed.cards) ? parsed.cards : [];

      const validCards = importedCards
        .filter((card) => card && card.name && card.message)
        .map((card) => ({
          id: card.id || crypto.randomUUID(),
          name: String(card.name),
          age: Number(card.age) || 1,
          hobby: String(card.hobby || "having fun"),
          tone: String(card.tone || "funny"),
          occasion: String(card.occasion || "birthday"),
          creativity: Number(card.creativity || 30),
          message: String(card.message),
          pinned: Boolean(card.pinned)
        }));

      replaceCards(validCards);

      const importedTheme = String(parsed.theme || "");
      if (["party", "pastel", "dark"].includes(importedTheme)) {
        themeSelect.value = importedTheme;
        applyTheme(importedTheme);
      }

      showToast(t("importedCards", validCards.length));
      announce(t("announceImported", validCards.length));
    } catch {
      showToast(t("invalidJson"));
    }
  };

  reader.readAsText(file);
}

function makeButton(className, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  return button;
}

function renderCard(data, append = false) {
  const { id, name, age, hobby, tone, occasion = "birthday", creativity = 30, message, pinned = false } = data;

  const card = document.createElement("article");
  card.className = "card";
  card.draggable = true;
  card.dataset.id = id || crypto.randomUUID();
  card.dataset.name = name;
  card.dataset.age = String(age);
  card.dataset.hobby = hobby;
  card.dataset.tone = tone;
  card.dataset.occasion = occasion;
  card.dataset.creativity = String(creativity);
  card.dataset.pinned = String(Boolean(pinned));

  const top = document.createElement("div");
  top.className = "card-top";

  const left = document.createElement("div");
  left.className = "card-top-left";

  const handle = document.createElement("span");
  handle.className = "drag-handle";
  handle.setAttribute("aria-label", "Drag to reorder");
  handle.title = "Drag to reorder";
  handle.textContent = "↕";

  const badge = document.createElement("span");
  badge.className = "tone-badge";
  left.append(handle, badge);

  const pinButton = makeButton("pin-btn", pinned ? t("pinned") : t("pin"));
  pinButton.setAttribute("aria-label", "Pin favorite card");
  pinButton.setAttribute("aria-pressed", String(Boolean(pinned)));

  top.append(left, pinButton);

  const heading = document.createElement("h3");
  heading.textContent = `${t("dear")} ${name},`;

  const text = document.createElement("p");
  text.className = "copy-text";
  text.tabIndex = 0;
  text.setAttribute("role", "button");
  text.setAttribute("aria-label", "Copy card message text");
  text.textContent = message;

  const signature = document.createElement("p");
  signature.className = "signature";

  const actions = document.createElement("div");
  actions.className = "card-actions";
  const copyFullBtn = makeButton("copy-full-btn", t("copyFull"));
  const regenBtn = makeButton("regen-btn", t("regenerate"));
  const exportBtn = makeButton("export-btn", t("exportPng"));
  const deleteBtn = makeButton("delete-btn", t("delete"));

  actions.append(copyFullBtn, regenBtn, exportBtn, deleteBtn);
  card.append(top, heading, text, signature, actions);

  setCardBadge(card);
  setCardActionLabels(card);

  attachDragEvents(card);
  if (append) cards.append(card);
  else cards.prepend(card);

  updateEmptyState();
  applySearchFilter();
}

function loadSavedCards() {
  const saved = getSavedCards();
  if (!saved.length) {
    updateEmptyState();
    return;
  }

  saved.forEach((card) => {
    renderCard(
      {
        id: card.id,
        name: card.name,
        age: Number(card.age) || 1,
        hobby: card.hobby || "having fun",
        tone: card.tone || "funny",
        occasion: card.occasion || "birthday",
        creativity: Number(card.creativity || 30),
        message: card.message,
        pinned: Boolean(card.pinned)
      },
      true
    );
  });
}

// ---------- EVENT LISTENERS ----------
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const name = String(formData.get("name") || "Friend").trim();
  const age = Number(formData.get("age"));
  const hobby = String(formData.get("hobby") || "having fun").trim();
  const tone = String(formData.get("tone") || "funny");
  const occasion = String(formData.get("occasion") || "birthday");
  const creativity = Number(formData.get("creativity") || 30);

  // Show temporary card
  const tempId = crypto.randomUUID();
  renderCard({
    id: tempId,
    name,
    age,
    hobby,
    tone,
    occasion,
    creativity,
    message: "✨ Generating...",
    pinned: false
  });

  const message = await buildMessage(name, age, hobby, tone, occasion, creativity);

  // Replace temporary card with real message
  const tempCard = document.querySelector(`.card[data-id="${tempId}"]`);
  if (tempCard) {
    tempCard.querySelector(".copy-text").textContent = message;
  }

  maybeCelebrate();
  updateRecentNames(name);
  saveCards();

  form.reset();
  occasionSelect.value = "birthday";
  toneSelect.value = "funny";
  creativityRange.value = "30";
  // Do NOT force confettiToggle.checked = true – preserve user preference
  themeSelect.value = document.documentElement.getAttribute("data-theme") || "party";
  updateCreativityLabel();
  document.getElementById("name").focus();

  const occasionLabel = I18N[currentLanguage].occasions[occasion] || occasion;
  announce(t("createdCard", occasionLabel, name));
});

cards.addEventListener("click", async (event) => {
  const card = event.target.closest(".card");
  if (!card) return;

  if (event.target.closest(".copy-text")) {
    const copied = await copyText(card.querySelector(".copy-text")?.textContent?.trim() || "");
    showToast(copied ? t("copiedMessage") : t("copyFailed"));
    return;
  }

  if (event.target.closest(".pin-btn")) {
    const pinButton = card.querySelector(".pin-btn");
    const next = card.dataset.pinned !== "true";
    card.dataset.pinned = String(next);
    pinButton.setAttribute("aria-pressed", String(next));
    pinButton.textContent = next ? t("pinned") : t("pin");
    saveCards();
    showToast(next ? t("pinned") : t("pin"));
    return;
  }

  if (event.target.closest(".copy-full-btn")) {
    const copied = await copyText(getFullCardText(card));
    showToast(copied ? t("copiedFull") : t("copyFailed"));
    return;
  }

  if (event.target.closest(".regen-btn")) {
    regenerateCardMessage(card);
    return;
  }

  if (event.target.closest(".export-btn")) {
    await exportCardAsImage(card);
    return;
  }

  if (event.target.closest(".delete-btn")) {
    removeCard(card);
  }
});

cards.addEventListener("keydown", async (event) => {
  if (!(event.key === "Enter" || event.key === " ")) return;
  const target = event.target.closest(".copy-text");
  if (!target) return;
  event.preventDefault();
  const copied = await copyText(target.textContent.trim());
  showToast(copied ? t("copiedMessage") : t("copyFailed"));
});

searchName.addEventListener("input", applySearchFilter);

creativityRange.addEventListener("input", updateCreativityLabel);

themeSelect.addEventListener("change", () => {
  applyTheme(themeSelect.value);
  showToast(t("themeChanged", I18N[currentLanguage].themes[themeSelect.value]));
  announce(t("announceThemeChanged", I18N[currentLanguage].themes[themeSelect.value]));
});

themeChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const theme = chip.dataset.theme;
    themeSelect.value = theme;
    applyTheme(theme);
    showToast(t("themeChanged", I18N[currentLanguage].themes[theme]));
    announce(t("announceThemeChanged", I18N[currentLanguage].themes[theme]));
  });
});

languageSelect.addEventListener("change", () => {
  updateLanguage(languageSelect.value);
});

clearAllButton.addEventListener("click", () => {
  const hasCards = Boolean(cards.querySelector(".card"));
  if (!hasCards) {
    showToast(t("noCardsToClear"));
    return;
  }

  if (!window.confirm(t("clearConfirm"))) return;

  cards.querySelectorAll(".card").forEach((card) => card.remove());
  saveCards();
  updateEmptyState();
  applySearchFilter();
  showToast(t("clearedAll"));
  announce(t("announceClearedAll"));
});

exportHistoryButton.addEventListener("click", exportHistory);
importHistoryButton.addEventListener("click", () => historyFileInput.click());
historyFileInput.addEventListener("change", () => {
  const file = historyFileInput.files?.[0];
  if (file) importHistoryFile(file);
  historyFileInput.value = "";
});

if (!EXPORT_AVAILABLE) {
  showToast(t("exportUnavailableBoot"));
  announce(t("exportUnavailableBoot"));
}

const savedLanguage = localStorage.getItem(LANGUAGE_KEY) || "en";
updateLanguage(savedLanguage);
loadTheme();
renderRecentNames();
loadSavedCards();