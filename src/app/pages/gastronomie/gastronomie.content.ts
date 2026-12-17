import type { Entry } from '../../core/i18n/translations';

/**
 * Texte der Seite „Gastronomie“ (/gastronomie): QR-Speisekarte, TV-Menüboard,
 * Druckkarte und Website als Pakete mit Preisen. Preise stehen nicht hier,
 * sondern in gastro.data.ts (aus catalog.json). Werden von
 * GastronomieComponent beim I18nService registriert.
 */
export const GASTRONOMIE_CONTENT: Record<string, Entry> = {
  'ga.label': { de: 'Für Gastronomie', en: 'For restaurants', tr: 'Gastronomi için' },
  'ga.title': {
    de: 'Speisekarte, Bildschirm und Website –<br /><em>aus einer Hand</em>.',
    en: 'Menu, screens and website –<br /><em>all from one place</em>.',
    tr: 'Menü, ekran ve web sitesi –<br /><em>tek elden</em>.',
  },
  'ga.intro': {
    de: 'Für Restaurants, Imbisse und Cafés in Freiburg und Umgebung: die QR-Speisekarte am Tisch, das TV-Menüboard über der Theke, die gedruckte Karte und Ihre eigene Website. Sie ändern einen Preis einmal – und er stimmt überall.',
    en: 'For restaurants, takeaways and cafés in and around Freiburg: the QR menu on the table, the TV menu board above the counter, the printed menu and your own website. Change a price once – and it is right everywhere.',
    tr: 'Freiburg ve çevresindeki restoran, Imbiss ve kafeler için: masada QR menü, tezgâhın üstünde TV menü panosu, basılı menü ve kendi web siteniz. Bir fiyatı bir kez değiştirin – her yerde doğru olsun.',
  },
  'ga.cta.plans': { de: 'Pakete & Preise', en: 'Packages & prices', tr: 'Paketler ve fiyatlar' },
  'ga.cta.wa': { de: 'Per WhatsApp fragen', en: 'Ask on WhatsApp', tr: 'WhatsApp’tan sorun' },

  'ga.svc.label': { de: 'Was wir machen', en: 'What we do', tr: 'Neler yapıyoruz' },
  'ga.svc.title': { de: 'Eine Karte,<br /><em>überall gleich</em>.', en: 'One menu,<br /><em>the same everywhere</em>.', tr: 'Tek menü,<br /><em>her yerde aynı</em>.' },
  'ga.svc.qr.t': { de: 'QR-Speisekarte', en: 'QR menu', tr: 'QR menü' },
  'ga.svc.qr.d': {
    de: 'Gäste scannen am Tisch und sehen Ihre Karte mit Fotos, in 14 Sprachen – ideal für die vielen Touristen in Freiburg.',
    en: 'Guests scan at the table and see your menu with photos, in 14 languages – ideal for Freiburg’s many tourists.',
    tr: 'Misafirler masada okutur ve menünüzü fotoğraflarıyla 14 dilde görür – Freiburg’un turistleri için ideal.',
  },
  'ga.svc.tv.t': { de: 'TV-Menüboard', en: 'TV menu board', tr: 'TV menü panosu' },
  'ga.svc.tv.d': {
    de: 'Ihre Karte auf den Bildschirmen über der Theke – mit Fotos, Videos und Seiten, die von selbst wechseln. Quer oder hochkant.',
    en: 'Your menu on the screens above the counter – with photos, videos and pages that change on their own. Landscape or portrait.',
    tr: 'Menünüz tezgâhın üstündeki ekranlarda – fotoğraflar, videolar ve kendiliğinden değişen sayfalarla. Yatay ya da dikey.',
  },
  'ga.svc.print.t': { de: 'Gedruckte Speisekarte', en: 'Printed menu', tr: 'Basılı menü' },
  'ga.svc.print.d': {
    de: 'Ihre jetzige Papierkarte neu gestaltet: übersichtlich, mit Nummern, Allergenen und Fotos – druckfertig als PDF.',
    en: 'Your current paper menu redesigned: clear, with numbers, allergens and photos – print-ready as a PDF.',
    tr: 'Mevcut kâğıt menünüz yeniden tasarlanır: düzenli, numaralı, alerjen bilgili ve fotoğraflı – baskıya hazır PDF.',
  },
  'ga.svc.web.t': { de: 'Website', en: 'Website', tr: 'Web sitesi' },
  'ga.svc.web.d': {
    de: 'Eine eigene Seite mit Speisekarte, Öffnungszeiten und Anfahrt – damit man Sie bei Google findet, wenn jemand „Döner Freiburg“ sucht.',
    en: 'Your own site with menu, opening hours and directions – so people find you on Google when they search for “Döner Freiburg”.',
    tr: 'Menü, çalışma saatleri ve yol tarifiyle kendi siteniz – biri „Döner Freiburg“ aradığında Google’da bulunmanız için.',
  },
  'ga.sync.t': { de: 'Preise selbst ändern', en: 'Change prices yourself', tr: 'Fiyatları kendiniz değiştirin' },
  'ga.sync.d': {
    de: 'Im Kundenbereich ändern Sie Preise und Gerichte selbst, auf Deutsch oder Türkisch. QR-Karte, Bildschirme und die Karte auf Ihrer Website zeigen sofort die neue Fassung. Oder Sie schicken uns eine kurze Nachricht.',
    en: 'In the customer area you change prices and dishes yourself, in German or Turkish. The QR menu, the screens and the menu on your website show the new version at once. Or just send us a short message.',
    tr: 'Müşteri alanında fiyatları ve yemekleri kendiniz değiştirirsiniz, Almanca ya da Türkçe. QR menü, ekranlar ve web sitenizdeki menü yeni hâli hemen gösterir. Ya da bize kısa bir mesaj atın.',
  },

  'ga.plans.label': { de: 'Pakete & Preise', en: 'Packages & prices', tr: 'Paketler ve fiyatlar' },
  'ga.plans.title': { de: 'Klare Preise,<br /><em>ohne Kleingedrucktes</em>.', en: 'Clear prices,<br /><em>no small print</em>.', tr: 'Net fiyatlar,<br /><em>gizli şart yok</em>.' },
  'ga.plans.sub': {
    de: 'Einmal für Einrichtung und Gestaltung, danach ein kleiner Monatsbetrag für Hosting, Kundenbereich und Änderungen.',
    en: 'Once for setup and design, then a small monthly amount for hosting, the customer area and changes.',
    tr: 'Kurulum ve tasarım için bir kez, sonra barındırma, müşteri alanı ve değişiklikler için küçük bir aylık tutar.',
  },
  'ga.badge': { de: 'Für Imbisse', en: 'For takeaways', tr: 'Imbiss’ler için' },
  'ga.price': { de: '{p} €', en: '€{p}', tr: '{p} €' },
  'ga.once': { de: 'einmalig', en: 'one-off', tr: 'tek seferlik' },
  'ga.monthly': { de: 'danach {p} € im Monat', en: 'then €{p} a month', tr: 'sonra aylık {p} €' },
  'ga.term': { de: 'Monatlich kündbar', en: 'Cancel monthly', tr: 'Her ay iptal edilebilir' },
  'ga.cta.request': { de: 'Paket anfragen', en: 'Request this package', tr: 'Paketi talep et' },

  'ga.plan.karte.name': { de: 'QR-Karte', en: 'QR menu', tr: 'QR Menü' },
  'ga.plan.karte.for': {
    de: 'Für Restaurants und Cafés, deren Gäste am Tisch bestellen.',
    en: 'For restaurants and cafés where guests order at the table.',
    tr: 'Misafirlerin masada sipariş verdiği restoran ve kafeler için.',
  },
  'ga.plan.karte.p1': { de: 'Digitale Speisekarte im Look Ihres Hauses, aus Ihrer Papierkarte', en: 'Digital menu in the look of your place, made from your paper menu', tr: 'Kâğıt menünüzden, mekânınızın tarzında dijital menü' },
  'ga.plan.karte.p2': { de: '14 Sprachen, mit Ihren Fotos, Nummern und Allergenen', en: '14 languages, with your photos, numbers and allergens', tr: '14 dil, fotoğraflarınız, numaralarınız ve alerjenlerle' },
  'ga.plan.karte.p3': { de: 'QR-Code-Aufkleber für alle Tische', en: 'QR code stickers for every table', tr: 'Tüm masalar için QR kod etiketleri' },
  'ga.plan.karte.p4': { de: 'Kundenbereich: Preise und Gerichte selbst ändern', en: 'Customer area: change prices and dishes yourself', tr: 'Müşteri alanı: fiyat ve yemekleri kendiniz değiştirin' },
  'ga.plan.karte.p5': { de: 'Link für Google-Profil, Instagram und Website', en: 'Link for your Google profile, Instagram and website', tr: 'Google profili, Instagram ve web sitesi için link' },

  'ga.plan.theke.name': { de: 'Theke', en: 'Counter', tr: 'Tezgâh' },
  'ga.plan.theke.for': {
    de: 'Für Imbisse und Schnellrestaurants, in denen an der Theke bestellt wird.',
    en: 'For takeaways and quick-service restaurants where people order at the counter.',
    tr: 'Tezgâhta sipariş verilen Imbiss ve hızlı servis restoranları için.',
  },
  'ga.plan.theke.p1': { de: 'Alles aus QR-Karte', en: 'Everything in QR menu', tr: 'QR Menü paketindeki her şey' },
  'ga.plan.theke.p2': { de: 'TV-Menüboard für bis zu 2 Bildschirme, mit Fotos und Videos', en: 'TV menu board for up to 2 screens, with photos and videos', tr: '2 ekrana kadar TV menü panosu, fotoğraf ve videolarla' },
  'ga.plan.theke.p3': { de: 'TV-App für Android TV und Fire TV – startet von selbst', en: 'TV app for Android TV and Fire TV – starts on its own', tr: 'Android TV ve Fire TV için uygulama – kendiliğinden açılır' },
  'ga.plan.theke.p4': { de: 'Preise einmal ändern: Bildschirm und QR-Karte sind sofort gleich', en: 'Change a price once: screens and QR menu match at once', tr: 'Fiyatı bir kez değiştirin: ekran ve QR menü hemen aynı' },
  'ga.plan.theke.p5': { de: 'Gedruckte Speisekarte neu gestaltet, druckfertig als PDF', en: 'Printed menu redesigned, print-ready as a PDF', tr: 'Basılı menü yeniden tasarlanır, baskıya hazır PDF' },

  'ga.plan.komplett.name': { de: 'Komplett', en: 'Complete', tr: 'Komple' },
  'ga.plan.komplett.for': {
    de: 'Für Betriebe, die bei Google gefunden werden wollen.',
    en: 'For businesses that want to be found on Google.',
    tr: 'Google’da bulunmak isteyen işletmeler için.',
  },
  'ga.plan.komplett.p1': { de: 'Alles aus Theke', en: 'Everything in Counter', tr: 'Tezgâh paketindeki her şey' },
  'ga.plan.komplett.p2': { de: 'Eigene Website mit Speisekarte, Öffnungszeiten und Anfahrt', en: 'Your own website with menu, opening hours and directions', tr: 'Menü, çalışma saatleri ve yol tarifiyle kendi web siteniz' },
  'ga.plan.komplett.p3': { de: 'Google-Unternehmensprofil eingerichtet und mit der Website verbunden', en: 'Google Business Profile set up and linked to the website', tr: 'Google İşletme Profili kurulur ve web sitesine bağlanır' },
  'ga.plan.komplett.p4': { de: 'Für die lokale Suche optimiert, z. B. „Pizza Freiburg“', en: 'Optimised for local search, e.g. “Pizza Freiburg”', tr: 'Yerel arama için optimize, ör. „Pizza Freiburg“' },
  'ga.plan.komplett.p5': { de: 'Hosting und SSL inklusive', en: 'Hosting and SSL included', tr: 'Barındırma ve SSL dahil' },

  'ga.extras.title': { de: 'Extras', en: 'Extras', tr: 'Ekstralar' },
  'ga.extra.screen.t': { de: 'Weiterer Bildschirm', en: 'Additional screen', tr: 'Ek ekran' },
  'ga.extra.screen.d': { de: 'Für jeden Bildschirm über zwei hinaus.', en: 'For each screen beyond two.', tr: 'İkinciden sonraki her ekran için.' },
  'ga.extra.druck.t': { de: 'Gedruckte Speisekarte', en: 'Printed menu', tr: 'Basılı menü' },
  'ga.extra.druck.d': { de: 'Gestaltung als druckfertiges PDF, einzeln gebucht. In „Theke“ und „Komplett“ enthalten.', en: 'Design as a print-ready PDF, booked on its own. Included in “Counter” and “Complete”.', tr: 'Baskıya hazır PDF tasarımı, ayrı olarak. „Tezgâh“ ve „Komple“ paketlerinde dahil.' },
  'ga.extra.google.t': { de: 'Google-Unternehmensprofil', en: 'Google Business Profile', tr: 'Google İşletme Profili' },
  'ga.extra.google.d': { de: 'Einrichten oder aufräumen: Fotos, Öffnungszeiten, Speisekarte. In „Komplett“ enthalten.', en: 'Set up or tidy up: photos, opening hours, menu. Included in “Complete”.', tr: 'Kurulum veya düzenleme: fotoğraflar, çalışma saatleri, menü. „Komple“ pakette dahil.' },
  'ga.extra.per': { de: '+ {p} € im Monat', en: '+ €{p} a month', tr: '+ aylık {p} €' },

  'ga.note.label': { de: 'Gut zu wissen', en: 'Good to know', tr: 'Bilmekte fayda var' },
  'ga.note.text': {
    de: 'Endpreise ohne Umsatzsteuer (Kleinunternehmer, § 19 UStG). Fernseher und TV-Stick stellen Sie; auf Wunsch besorgen wir beides zum Einkaufspreis. Die Domain läuft auf Ihren Namen (meist 10 bis 20 € im Jahr).',
    en: 'Final prices without VAT (small business, § 19 UStG). You provide the TV and the streaming stick; if you like, we buy both for you at cost. The domain is registered in your name (usually €10 to €20 a year).',
    tr: 'Nihai fiyatlar, KDV yok (Kleinunternehmer, § 19 UStG). Televizyon ve TV çubuğu sizden; isterseniz ikisini de alış fiyatına biz temin ederiz. Alan adı sizin adınıza kayıtlı olur (genelde yılda 10–20 €).',
  },

  'ga.ref.label': { de: 'Referenzen', en: 'Our work', tr: 'Referanslar' },
  'ga.ref.title': { de: 'Schon im Einsatz<br /><em>in Freiburg</em>.', en: 'Already in use<br /><em>in Freiburg</em>.', tr: 'Freiburg’da<br /><em>şimdiden kullanımda</em>.' },
  'ga.ref.open': { de: 'Karte ansehen', en: 'View menu', tr: 'Menüyü gör' },
  'ga.ref.site': { de: 'Website ansehen', en: 'View website', tr: 'Siteyi gör' },
  'ga.ref.divan.t': { de: 'Divan Ocakbaşı', en: 'Divan Ocakbaşı', tr: 'Divan Ocakbaşı' },
  'ga.ref.divan.tag': { de: 'Website · QR-Speisekarte', en: 'Website · QR menu', tr: 'Web sitesi · QR menü' },
  'ga.ref.divan.d': {
    de: 'Die Homepage in 15 Sprachen, mit Feuer-Effekten und den Fotos des Hauses – dazu die QR-Karte mit über 200 Gerichten und Getränken.',
    en: 'The homepage in 15 languages, with fire effects and the restaurant’s own photos – plus the QR menu with more than 200 dishes and drinks.',
    tr: '15 dilde, ateş efektli ve restoranın kendi fotoğraflarıyla web sitesi – ayrıca 200’den fazla yemek ve içecekli QR menü.',
  },
  'ga.ref.palace.t': { de: 'Palace Food', en: 'Palace Food', tr: 'Palace Food' },
  'ga.ref.palace.tag': { de: 'TV-Menüboard · QR-Speisekarte', en: 'TV menu board · QR menu', tr: 'TV menü panosu · QR menü' },
  'ga.ref.palace.d': {
    de: 'Hochkant-Bildschirme über der Theke und die QR-Karte am Tisch – aus denselben Daten.',
    en: 'Portrait screens above the counter and the QR menu on the table – from the same data.',
    tr: 'Tezgâhın üstünde dikey ekranlar ve masada QR menü – aynı veriden.',
  },
  'ga.ref.fk.t': { de: 'Freiburger Kebap', en: 'Freiburger Kebap', tr: 'Freiburger Kebap' },
  'ga.ref.fk.tag': { de: 'Druckkarte · TV · QR-Speisekarte', en: 'Printed menu · TV · QR menu', tr: 'Basılı menü · TV · QR menü' },
  'ga.ref.fk.d': {
    de: 'Die Papierkarte neu gesetzt, dazu Menüvideos für die Bildschirme und die QR-Karte.',
    en: 'The paper menu redesigned, plus menu videos for the screens and the QR menu.',
    tr: 'Kâğıt menü yeniden düzenlendi; ekranlar için menü videoları ve QR menü.',
  },
  'ga.ref.sichel.t': { de: 'Sichelschmiede', en: 'Sichelschmiede', tr: 'Sichelschmiede' },
  'ga.ref.sichel.tag': { de: 'QR-Speisekarte im Stil des Hauses', en: 'QR menu in the house style', tr: 'Mekânın tarzında QR menü' },
  'ga.ref.sichel.d': {
    de: 'Hotel und Restaurant in der Altstadt: Hauskarte, Herbst- und Wildkarte mit den Nummern der Papierkarte.',
    en: 'Hotel and restaurant in the old town: house menu, autumn and game menus with the paper menu’s numbers.',
    tr: 'Eski şehirde otel ve restoran: kâğıt menünün numaralarıyla ev menüsü, sonbahar ve av menüsü.',
  },

  'ga.steps.label': { de: 'Ablauf', en: 'How it works', tr: 'Süreç' },
  'ga.steps.title': { de: 'Von der Papierkarte<br /><em>auf alle Kanäle</em>.', en: 'From the paper menu<br /><em>to every channel</em>.', tr: 'Kâğıt menüden<br /><em>tüm kanallara</em>.' },
  'ga.step1.t': { de: 'Karte schicken', en: 'Send your menu', tr: 'Menünüzü gönderin' },
  'ga.step1.d': { de: 'Ein Foto oder PDF Ihrer Karte genügt – gern auch per WhatsApp.', en: 'A photo or PDF of your menu is enough – WhatsApp is fine too.', tr: 'Menünüzün bir fotoğrafı veya PDF’i yeterli – WhatsApp’tan da olur.' },
  'ga.step2.t': { de: 'Wir gestalten', en: 'We design it', tr: 'Biz tasarlarız' },
  'ga.step2.d': { de: 'QR-Karte, Bildschirme, Druckkarte und Website im Look Ihres Hauses.', en: 'QR menu, screens, printed menu and website in the look of your place.', tr: 'QR menü, ekranlar, basılı menü ve web sitesi mekânınızın tarzında.' },
  'ga.step3.t': { de: 'Sie prüfen', en: 'You review', tr: 'Siz kontrol edin' },
  'ga.step3.d': { de: 'Sie bekommen einen Vorschau-Link und sagen uns, was noch fehlt.', en: 'You get a preview link and tell us what is still missing.', tr: 'Bir önizleme linki alırsınız ve eksikleri söylersiniz.' },
  'ga.step4.t': { de: 'Wir richten ein', en: 'We set it up', tr: 'Biz kurarız' },
  'ga.step4.d': { de: 'QR-Codes auf die Tische, App auf die Fernseher, Zugang zum Kundenbereich.', en: 'QR codes on the tables, app on the TVs, access to the customer area.', tr: 'Masalara QR kodlar, televizyonlara uygulama, müşteri alanına erişim.' },

  'ga.faq.label': { de: 'Häufige Fragen', en: 'FAQ', tr: 'Sık sorulanlar' },
  'ga.faq.title': { de: 'Gut zu <em>wissen</em>.', en: 'Good to <em>know</em>.', tr: 'Bilmekte <em>fayda var</em>.' },
  'ga.faq1.q': { de: 'Welche Fernseher brauche ich?', en: 'Which TVs do I need?', tr: 'Hangi televizyonlar gerekiyor?' },
  'ga.faq1.a': {
    de: 'Jeder Fernseher mit HDMI-Anschluss reicht, quer oder hochkant montiert. Dazu ein Android-TV- oder Fire-TV-Stick; die App startet beim Einschalten von selbst.',
    en: 'Any TV with an HDMI port will do, mounted landscape or portrait. Add an Android TV or Fire TV stick; the app starts on its own when switched on.',
    tr: 'HDMI girişi olan her televizyon yeterli, yatay ya da dikey. Yanında bir Android TV veya Fire TV çubuğu; uygulama açılışta kendiliğinden başlar.',
  },
  'ga.faq2.q': { de: 'Kann ich Preise selbst ändern?', en: 'Can I change prices myself?', tr: 'Fiyatları kendim değiştirebilir miyim?' },
  'ga.faq2.a': {
    de: 'Ja. Im Kundenbereich ändern Sie Preise, Namen und Gerichte, auf Deutsch oder Türkisch. Bildschirme und QR-Karte zeigen die Änderung sofort. Wer lieber nichts selbst macht, schickt uns eine Nachricht.',
    en: 'Yes. In the customer area you change prices, names and dishes, in German or Turkish. Screens and QR menu show the change at once. If you prefer not to do it yourself, just message us.',
    tr: 'Evet. Müşteri alanında fiyatları, isimleri ve yemekleri Almanca ya da Türkçe değiştirirsiniz. Ekranlar ve QR menü değişikliği hemen gösterir. Kendiniz uğraşmak istemezseniz bize mesaj atın.',
  },
  'ga.faq3.q': { de: 'Was ist im Monatsbetrag enthalten?', en: 'What does the monthly amount cover?', tr: 'Aylık tutara neler dahil?' },
  'ga.faq3.a': {
    de: 'Hosting, der Kundenbereich, Updates der TV-App und kleine Änderungen auf Zuruf. Sie können monatlich kündigen.',
    en: 'Hosting, the customer area, TV app updates and small changes on request. You can cancel monthly.',
    tr: 'Barındırma, müşteri alanı, TV uygulaması güncellemeleri ve istek üzerine küçük değişiklikler. Her ay iptal edebilirsiniz.',
  },
  'ga.faq4.q': { de: 'Ich habe schon eine Website. Geht das trotzdem?', en: 'I already have a website. Does this still work?', tr: 'Zaten bir web sitem var. Yine de olur mu?' },
  'ga.faq4.a': {
    de: 'Ja. QR-Karte und Bildschirme funktionieren ohne neue Website; Ihre Seite bekommt einfach einen Link zur Karte. Ist die Seite in die Jahre gekommen, bringen wir sie mit einem Homepage-Update auf Stand.',
    en: 'Yes. The QR menu and screens work without a new website; your site simply gets a link to the menu. If your site is showing its age, a homepage update brings it up to date.',
    tr: 'Evet. QR menü ve ekranlar yeni bir site olmadan çalışır; sitenize menünün linki eklenir. Siteniz eskidiyse bir homepage güncellemesiyle yenileriz.',
  },
  'ga.faq5.q': { de: 'Brauchen meine Gäste eine App?', en: 'Do my guests need an app?', tr: 'Misafirlerimin uygulamaya ihtiyacı var mı?' },
  'ga.faq5.a': {
    de: 'Nein. Kamera auf den QR-Code halten – die Karte öffnet sich im Browser, in der Sprache des Handys.',
    en: 'No. Point the camera at the QR code – the menu opens in the browser, in the phone’s language.',
    tr: 'Hayır. Kamerayı QR koda tutmak yeterli – menü tarayıcıda, telefonun dilinde açılır.',
  },

  'ga.final.title': { de: 'Ihre Karte<br /><em>auf allen Kanälen</em>?', en: 'Your menu<br /><em>on every channel</em>?', tr: 'Menünüz<br /><em>tüm kanallarda</em> olsun mu?' },
  'ga.final.text': {
    de: 'Schicken Sie uns ein Foto Ihrer Speisekarte – wir zeigen Ihnen, wie sie am Tisch und auf dem Bildschirm aussieht.',
    en: 'Send us a photo of your menu – we will show you how it looks on the table and on screen.',
    tr: 'Menünüzün bir fotoğrafını gönderin – masada ve ekranda nasıl göründüğünü size gösterelim.',
  },

  'seo.ga.title': {
    de: 'QR-Speisekarte, TV-Menüboard & Website für Gastronomie | Freiburg',
    en: 'QR menu, TV menu board & website for restaurants | Freiburg',
    tr: 'Gastronomi için QR menü, TV menü panosu ve web sitesi | Freiburg',
  },
  'seo.ga.desc': {
    de: 'Pakete für Restaurants und Imbisse in Freiburg: QR-Speisekarte in 14 Sprachen, TV-Menüboard, gedruckte Karte und Website – Preise einmal ändern, überall aktuell. Ab {p} €.',
    en: 'Packages for restaurants and takeaways in Freiburg: QR menu in 14 languages, TV menu board, printed menu and website – change prices once, up to date everywhere. From €{p}.',
    tr: 'Freiburg’daki restoran ve Imbiss’ler için paketler: 14 dilde QR menü, TV menü panosu, basılı menü ve web sitesi – fiyatı bir kez değiştirin, her yerde güncel. {p} €’dan başlayan fiyatlarla.',
  },
};
