/**
 * Ortsseiten /de/webdesign/<slug> für das Einzugsgebiet.
 *
 * Nur Deutsch: gesucht wird „Webdesign Emmendingen", nicht „web design
 * Emmendingen". Jede Seite hat eigenen Text zum Ort (Branchen, Anfahrt,
 * passende Leistungen) — reine Vorlagen mit getauschtem Ortsnamen wertet
 * Google als Doorway-Pages ab.
 *
 * Fahrzeiten sind gerundete Richtwerte ab Freiburg-Stühlinger.
 */
export type ProductFocus = 'cards' | 'web' | 'sh' | 'abo';

export interface Town {
  slug: string;
  name: string;
  /** Kurzform für Überschriften, z. B. „Breisach" statt „Breisach am Rhein". */
  short: string;
  district: string;
  region: string;
  km: number;
  minutes: number;
  lat: number;
  lng: number;
  /** Einleitung unter der H1. */
  intro: string;
  /** Absatz „Betriebe vor Ort" — was dort typisch ist und was hilft. */
  local: string;
  /** Eigene H1 in zwei Zeilen, wo der Suchbegriff vorn stehen soll. */
  h1?: [string, string];
  /** Referenzen aus dem Ort (Slugs aus project.data.ts). */
  references?: string[];
  /** Preise und Ablauf ausführlich zeigen — nur auf der Seite des eigenen Standorts. */
  detail?: boolean;
  /** Ortsteile der Stadt — dort machen wir ebenso Termine wie in der Kernstadt. */
  districts?: string[];
  /** Reihenfolge der Produkte auf der Seite. */
  focus: ProductFocus[];
  /** Kurzer Satz je Produkt, auf den Ort bezogen. */
  angles: Partial<Record<ProductFocus, string>>;
  faqs: { q: string; a: string }[];
  /** Nachbarorte (Slugs) für interne Links. */
  near: string[];
  /** Regionsseite (Landkreis) statt einer einzelnen Stadt. */
  isRegion?: boolean;
  /** Ausdehnung der Region für den Hinweis im Kopf, z. B. „Von Kehl bis Hausach". */
  span?: string;
  /** Eigener <title>, wo die Suchanfragen von der Vorlage abweichen (Agentur, Region …). */
  seoTitle?: string;
}

/**
 * Freiburg hat wieder eine eigene Ortsseite (seit 15.11.2026). Sie war vom
 * 23.10. bis dahin per 301 in die Startseite aufgegangen — laut Search Console
 * stand die Ortsseite für „Webdesign Freiburg" aber um Platz 26, die
 * Startseite um Platz 62, und der Rang ging mit der Weiterleitung verloren.
 */
export const TOWNS: Town[] = [
  {
    slug: 'freiburg',
    h1: ['Webdesign Freiburg', 'Websites zum Festpreis, persönlich vor Ort'],
    references: ['bikehaus-freiburg', 'zerin-gold', 'gkn-portraits', 'kulturplattform-freiburg'],
    detail: true,
    name: 'Freiburg im Breisgau',
    short: 'Freiburg',
    district: 'Stadtkreis Freiburg',
    region: 'Breisgau',
    km: 0,
    minutes: 0,
    lat: 47.999,
    lng: 7.842,
    intro:
      'Breisgau Digital sitzt in Freiburg. Wir bauen Websites für Betriebe aus der Stadt, sorgen dafür, dass sie bei Google gefunden werden, und halten sie aktuell — persönlich, meist direkt bei Ihnen im Laden, in der Praxis oder im Büro.',
    local:
      'Ob Café in der Altstadt, Friseur in der Wiehre, Physiopraxis in Herdern, Werkstatt in Haslach oder Ferienwohnung in St. Georgen: In Freiburg entscheidet Google oft darüber, wer angerufen wird. Viele Suchen enden in der Karte mit drei Einträgen — dort stehen die Betriebe mit gepflegtem Profil, aktuellen Fotos und vielen frischen Bewertungen. Genau da setzen wir an. Termine vor Ort machen wir im ganzen Stadtgebiet, von Zähringen bis Vauban, von Littenweiler bis Landwasser.',
    focus: ['cards', 'web', 'abo', 'sh'],
    angles: {
      cards: 'Karte auf den Tresen, Gäste halten das Handy dran — so kommen in der Innenstadt schnell neue Google-Bewertungen zusammen.',
      web: 'Eine Website, die auf dem Handy in Sekunden lädt und bei „… in Freiburg" gefunden wird, mit Ortsbezug statt Baukasten-Vorlage.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      sh: 'Heizung nach Öffnungszeiten, Self-Check-in für Ferienwohnungen, Licht fürs Schaufenster.',
    },
    faqs: [
      {
        q: 'Kommen Sie für ein Gespräch zu uns in den Betrieb?',
        a: 'Ja. In Freiburg kommen wir grundsätzlich vorbei — das Erstgespräch ist kostenlos und dauert meist 30 bis 45 Minuten.',
      },
      {
        q: 'Wie schnell steht eine Website für einen Freiburger Betrieb?',
        a: 'Eine übersichtliche Website mit bis zu fünf Seiten ist in der Regel in drei bis vier Wochen online, abhängig davon, wie schnell Texte und Fotos vorliegen.',
      },
      {
        q: 'Was kostet eine Website für einen Betrieb in Freiburg?',
        a: 'Eine Firmen-Website gibt es bei uns zum Festpreis, schriftlich vor Projektstart. Shop, Online-Buchung oder mehrere Sprachen kalkulieren wir nach dem kostenlosen Erstgespräch. Nach dem Start fallen nur Domain und Hosting an; Wartung ist ein Angebot, keine Pflicht.',
      },
      {
        q: 'Arbeiten Sie mit einem Baukasten oder programmieren Sie selbst?',
        a: 'Wir programmieren jede Website selbst. Sie lädt dadurch nur, was sie braucht, und Sie bleiben unabhängig: Domain, Zugänge und Inhalte laufen auf Ihren Namen.',
      },
      {
        q: 'In welchen Sprachen beraten Sie?',
        a: 'Auf Deutsch, Türkisch und Englisch. Die Websites selbst liefern wir auf Wunsch mehrsprachig aus, mit eigener Adresse je Sprache.',
      },
      {
        q: 'Machen Sie auch SEO in Freiburg?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Im kostenlosen Erstgespräch schauen wir uns Ihre bestehende Website und Ihr Google-Profil an und sagen Ihnen, was zuerst lohnt.',
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung?',
        a: 'Ja, auf Wunsch. Domain, Hosting und laufende Pflege kommen aus einer Hand — Domain und Zugänge laufen aber auf Ihren Namen, damit Sie unabhängig bleiben.',
      },
    ],
    near: ['emmendingen', 'bad-krozingen', 'waldkirch', 'breisach'],
    seoTitle: 'Webdesign & Webagentur Freiburg – Website erstellen lassen | Breisgau Digital',
  },
  {
    slug: 'emmendingen',
    districts: ['Kollmarsreute', 'Maleck', 'Mundingen', 'Wasser', 'Windenreute'],
    name: 'Emmendingen',
    short: 'Emmendingen',
    district: 'Landkreis Emmendingen',
    region: 'Breisgau',
    km: 18,
    minutes: 20,
    lat: 48.121,
    lng: 7.849,
    intro:
      'Webdesign, Webentwicklung und SEO für Betriebe in Emmendingen und im Landkreis — von Freiburg aus in rund 20 Minuten bei Ihnen.',
    local:
      'Emmendingen lebt vom Handel in der Innenstadt, von Handwerksbetrieben und Praxen, die ihre Kundschaft aus dem ganzen Landkreis holen — aus Teningen, Denzlingen, Kenzingen oder Herbolzheim. Wer dort sucht, tippt oft „in der Nähe" statt eines Ortsnamens. Damit Sie dann oben erscheinen, braucht es ein vollständiges Google-Profil, eine Website mit klaren Angaben zu Ort und Leistungen und regelmäßig neue Bewertungen.',
    focus: ['cards', 'web', 'abo', 'sh'],
    angles: {
      cards: 'Für Handwerker als Schlüsselanhänger: nach dem Auftrag kurz hinhalten, der Kunde bewertet direkt vor Ort.',
      web: 'Eine Website, die Ihre Leistungen und Ihr Einzugsgebiet im Landkreis klar benennt — so findet Google Sie auch in Teningen oder Kenzingen.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      sh: 'Smarte Heizung und Zutritt für Praxen und Büros, funkbasiert nachgerüstet.',
    },
    faqs: [
      {
        q: 'Betreuen Sie auch Betriebe in Teningen, Denzlingen oder Kenzingen?',
        a: 'Ja, den ganzen Landkreis Emmendingen. Termine vor Ort sind ohne Anfahrtspauschale möglich.',
      },
      {
        q: 'Machen Sie auch SEO in Emmendingen?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Im kostenlosen Erstgespräch schauen wir uns Ihre bestehende Website und Ihr Google-Profil an und sagen Ihnen, was zuerst lohnt.',
      },
    ],
    near: ['freiburg', 'waldkirch', 'lahr'],
    seoTitle: 'Webdesign & SEO Emmendingen – Webagentur | Breisgau Digital',
  },
  {
    slug: 'waldkirch',
    districts: ['Buchholz', 'Kollnau', 'Siensbach', 'Suggental'],
    name: 'Waldkirch',
    short: 'Waldkirch',
    district: 'Landkreis Emmendingen',
    region: 'Elztal',
    km: 18,
    minutes: 25,
    lat: 48.093,
    lng: 7.962,
    intro:
      'Digitale Sichtbarkeit für Betriebe in Waldkirch und im Elztal: Websites und lokale SEO — persönlich betreut aus Freiburg.',
    local:
      'Im Elztal treffen Handwerk und Tourismus aufeinander: Gastgeber am Kandel und im Simonswälder Tal, Gasthäuser, Werkstätten und Läden in der Waldkircher Altstadt. Gäste planen ihren Ausflug auf dem Handy und wählen nach Bewertungen und Fotos. Ein aktuelles Google-Profil mit Öffnungszeiten, Bildern und ehrlichen Bewertungen ist hier oft wichtiger als jede Anzeige.',
    focus: ['cards', 'web', 'sh', 'abo'],
    angles: {
      cards: 'Tischaufsteller im Gasthaus oder Karte an der Rezeption — Gäste bewerten noch am Tisch.',
      web: 'Eine Website, die auch Ausflügler und Wanderer abholt: Anfahrt, Öffnungszeiten und Angebote auf einen Blick.',
      sh: 'Self-Check-in und Heizung nach Belegung für Ferienwohnungen im Elztal — keine Schlüsselübergabe, keine Heizkosten für leere Zimmer.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
    },
    faqs: [
      {
        q: 'Richten Sie Self-Check-in für Ferienwohnungen ein?',
        a: 'Ja. Wir bauen funkbasierte Türschlösser und Heizungsthermostate ein und verbinden sie mit Ihrem Belegungskalender. Alles, was fest an 230 V angeschlossen wird, übernimmt ein Elektrofachbetrieb.',
      },
      {
        q: 'Kommen Sie auch ins Simonswälder Tal oder nach Elzach?',
        a: 'Ja, das ganze Elztal gehört zu unserem Einzugsgebiet für Termine vor Ort.',
      },
      {
        q: 'Machen Sie auch SEO in Waldkirch?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Im kostenlosen Erstgespräch schauen wir uns Ihre bestehende Website und Ihr Google-Profil an und sagen Ihnen, was zuerst lohnt.',
      },
    ],
    near: ['emmendingen', 'freiburg', 'titisee-neustadt'],
  },
  {
    slug: 'breisach',
    districts: ['Gündlingen', 'Hochstetten', 'Niederrimsingen', 'Oberrimsingen'],
    name: 'Breisach am Rhein',
    short: 'Breisach',
    district: 'Landkreis Breisgau-Hochschwarzwald',
    region: 'Kaiserstuhl',
    km: 27,
    minutes: 30,
    lat: 48.029,
    lng: 7.583,
    intro:
      'Webdesign, Webentwicklung und SEO für Betriebe in Breisach und am Kaiserstuhl — mehrsprachig, damit auch Gäste aus Frankreich Sie finden.',
    local:
      'Breisach liegt direkt an der Grenze, Colmar ist näher als Karlsruhe. Weingüter, Straußwirtschaften, Hotels und Läden rund um das Münster haben viele Gäste aus dem Elsass und aus der Schweiz. Wer seine Website auch auf Französisch anbietet und auf Google gute Bewertungen in mehreren Sprachen sammelt, gewinnt diese Gäste. Genau das richten wir ein — vom Weingut in Ihringen bis zur Pension in Vogtsburg.',
    focus: ['web', 'cards', 'abo', 'sh'],
    angles: {
      web: 'Website auf Deutsch und Französisch, mit Weinverkauf, Öffnungszeiten der Straußi oder Zimmeranfrage.',
      cards: 'Bewertungskarte auf dem Probiertisch — Gäste aus dem Elsass bewerten in ihrer Sprache, das hilft bei der Suche von drüben.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      sh: 'Smarte Heizung und Zutritt für Ferienwohnungen und Gästezimmer am Kaiserstuhl.',
    },
    faqs: [
      {
        q: 'Können Sie die Website auch auf Französisch umsetzen?',
        a: 'Ja. Unsere Websites sind von Grund auf mehrsprachig gebaut; Französisch, Englisch oder weitere Sprachen lassen sich ergänzen, jeweils mit eigener Adresse für Google.',
      },
      {
        q: 'Betreuen Sie Weingüter am ganzen Kaiserstuhl?',
        a: 'Ja, von Ihringen und Vogtsburg bis Endingen und Sasbach — Termine vor Ort sind kein Problem.',
      },
    ],
    near: ['freiburg', 'bad-krozingen', 'emmendingen'],
  },
  {
    slug: 'bad-krozingen',
    districts: ['Biengen', 'Hausen an der Möhlin', 'Schlatt', 'Tunsel'],
    name: 'Bad Krozingen',
    short: 'Bad Krozingen',
    district: 'Landkreis Breisgau-Hochschwarzwald',
    region: 'Markgräflerland',
    km: 20,
    minutes: 25,
    lat: 47.917,
    lng: 7.702,
    intro:
      'Webdesign, Webentwicklung und SEO für Praxen, Kurbetriebe, Gastgeber und Handel in Bad Krozingen.',
    local:
      'Als Kurort hat Bad Krozingen viele Praxen, Therapie- und Gesundheitsbetriebe, dazu Cafés, Hotels und Ferienwohnungen für Kurgäste. Wer neu in der Stadt ist, sucht auf dem Handy nach „Physiotherapie in der Nähe" oder „Café Bad Krozingen" und entscheidet nach Bewertungen. Eine klare Website mit Terminhinweisen und ein gepflegtes Google-Profil bringen hier direkt Anrufe.',
    focus: ['cards', 'web', 'sh', 'abo'],
    angles: {
      cards: 'Karte am Empfang der Praxis — Patienten bewerten nach dem Termin, ohne zu suchen.',
      web: 'Eine Website mit Leistungen, Terminhinweisen und Anfahrt, barrierearm und auf dem Handy schnell.',
      sh: 'Heizung nach Sprechzeiten und Self-Check-in für Ferienwohnungen von Kurgästen.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
    },
    faqs: [
      {
        q: 'Betreuen Sie auch Hartheim, Ehrenkirchen oder Heitersheim?',
        a: 'Ja, das ganze südliche Breisgau und das Markgräflerland gehören zu unserem Gebiet.',
      },
    ],
    near: ['staufen', 'muellheim', 'freiburg', 'breisach'],
  },
  {
    slug: 'staufen',
    districts: ['Grunern', 'Wettelbrunn'],
    name: 'Staufen im Breisgau',
    short: 'Staufen',
    district: 'Landkreis Breisgau-Hochschwarzwald',
    region: 'Markgräflerland',
    km: 22,
    minutes: 30,
    lat: 47.882,
    lng: 7.731,
    intro:
      'Digitale Sichtbarkeit für Cafés, Weingüter, Läden und Gastgeber in Staufen und im Münstertal — Websites und lokale SEO aus einer Hand.',
    local:
      'Die Fauststadt mit ihrer Altstadt und der Burgruine zieht Tagesgäste und Wanderer an, dazu kommen Weingüter und Gastgeber im Münstertal. Die meisten Besucher planen spontan auf dem Handy: Wo gibt es Kaffee, wo ist heute geöffnet, wo schmeckt es? Wer dort mit Fotos, Öffnungszeiten und vielen Bewertungen auftaucht, bekommt die Gäste.',
    focus: ['cards', 'web', 'sh', 'abo'],
    angles: {
      cards: 'Tischaufsteller im Café oder Weinstube — Tagesgäste bewerten, bevor sie weiterziehen.',
      web: 'Eine schlanke Website mit Öffnungszeiten, Karte und Anfahrt, die auch im Funkloch am Berg schnell lädt.',
      sh: 'Self-Check-in und Heizung nach Belegung für Ferienwohnungen im Münstertal.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
    },
    faqs: [
      {
        q: 'Kommen Sie auch ins Münstertal?',
        a: 'Ja, Staufen, Münstertal und das Umland besuchen wir regelmäßig vor Ort.',
      },
      {
        q: 'Machen Sie auch SEO in Staufen?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Im kostenlosen Erstgespräch schauen wir uns Ihre bestehende Website und Ihr Google-Profil an und sagen Ihnen, was zuerst lohnt.',
      },
    ],
    near: ['bad-krozingen', 'muellheim', 'freiburg'],
  },
  {
    slug: 'muellheim',
    districts: ['Britzingen', 'Dattingen', 'Feldberg', 'Hügelheim', 'Niederweiler', 'Vögisheim', 'Zunzingen'],
    name: 'Müllheim',
    short: 'Müllheim',
    district: 'Landkreis Breisgau-Hochschwarzwald',
    region: 'Markgräflerland',
    km: 32,
    minutes: 30,
    lat: 47.808,
    lng: 7.63,
    intro:
      'Webdesign, Webentwicklung und SEO für Betriebe in Müllheim und im Markgräflerland — Weingüter, Handwerk, Praxen und Handel.',
    local:
      'Das Markgräflerland ist Weinland, und Müllheim ist sein Mittelpunkt: Weingüter mit Hofverkauf, Gasthäuser, dazu Handwerk und Handel für die Orte ringsum bis Neuenburg am Rhein. Viele Kunden kommen aus der Schweiz und aus Frankreich. Eine Website mit Onlineshop oder Weinbestellung, mehrsprachig und mit klaren Öffnungszeiten, holt diese Kunden ab — ein gepflegtes Google-Profil und lokale SEO sorgen dafür, dass man Sie wiederfindet.',
    focus: ['web', 'cards', 'abo', 'sh'],
    angles: {
      web: 'Website mit Weinbestellung oder Onlineshop, auf Wunsch auf Deutsch, Französisch und Englisch.',
      cards: 'Karte im Hofladen oder auf der Weinprobe — Gäste bewerten, solange der Eindruck frisch ist.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      sh: 'Smarte Heizung und Zutritt für Gästezimmer und Ferienwohnungen.',
    },
    faqs: [
      {
        q: 'Können Kunden über die Website Wein bestellen?',
        a: 'Ja. Wir bauen einen einfachen Shop mit Bezahlung, Abholung oder Versand — und Sie pflegen Sortiment und Preise selbst.',
      },
      {
        q: 'Betreuen Sie auch Neuenburg, Auggen oder Badenweiler?',
        a: 'Ja, das ganze Markgräflerland gehört zu unserem Gebiet für Termine vor Ort.',
      },
    ],
    near: ['bad-krozingen', 'staufen', 'loerrach'],
  },
  {
    slug: 'loerrach',
    districts: ['Brombach', 'Haagen', 'Hauingen', 'Stetten', 'Tumringen', 'Tüllingen'],
    name: 'Lörrach',
    short: 'Lörrach',
    district: 'Landkreis Lörrach',
    region: 'Dreiländereck',
    km: 65,
    minutes: 50,
    lat: 47.614,
    lng: 7.664,
    intro:
      'Webdesign, Webentwicklung und SEO für Betriebe in Lörrach und im Dreiländereck — sichtbar für Kunden aus Deutschland, der Schweiz und Frankreich.',
    local:
      'In Lörrach, Weil am Rhein und Rheinfelden kaufen viele Kunden aus Basel und dem Elsass ein. Sie suchen auf Google, oft auf Französisch oder Englisch, und vergleichen Bewertungen, Preise und Öffnungszeiten. Handel, Gastronomie und Dienstleister, die dort mehrsprachig und mit vielen guten Bewertungen auftauchen, holen sich diese Kunden. Termine in Lörrach machen wir gern vor Ort, alles Weitere läuft per Video und Telefon.',
    focus: ['web', 'cards', 'abo', 'sh'],
    angles: {
      web: 'Mehrsprachige Website für Kunden aus drei Ländern, mit eigener Adresse je Sprache für Google.',
      cards: 'Bewertungskarte an der Kasse — auch Schweizer und französische Kunden bewerten mit einem Handgriff.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      sh: 'Heizung nach Öffnungszeiten und Energieübersicht für Läden und Büros.',
    },
    faqs: [
      {
        q: 'Kommen Sie für Termine bis nach Lörrach?',
        a: 'Ja. Erstgespräch und Einrichtung machen wir gern vor Ort, die laufende Betreuung meist per Video und Telefon.',
      },
      {
        q: 'Hilft eine französische Seite wirklich bei Kunden aus dem Elsass?',
        a: 'Ja: Google zeigt Nutzern bevorzugt Seiten in ihrer Sprache. Eine eigene französische Version mit passenden Suchbegriffen macht Sie für diese Kunden erst sichtbar.',
      },
      {
        q: 'Machen Sie auch SEO in Lörrach?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Wir denken dabei auch an Kundschaft aus dem Dreiländereck, etwa mit mehrsprachigen Seiten. Im kostenlosen Erstgespräch schauen wir uns Ihre bestehende Website und Ihr Google-Profil an und sagen Ihnen, was zuerst lohnt.',
      },
    ],
    near: ['muellheim', 'bad-krozingen'],
    seoTitle: 'Webdesign & SEO Lörrach – Webdesigner | Breisgau Digital',
  },
  {
    slug: 'offenburg',
    districts: ['Bohlsbach', 'Bühl', 'Elgersweier', 'Fessenbach', 'Griesheim', 'Rammersweier', 'Waltersweier', 'Weier', 'Windschläg', 'Zell-Weierbach', 'Zunsweier'],
    name: 'Offenburg',
    short: 'Offenburg',
    district: 'Ortenaukreis',
    region: 'Ortenau',
    km: 70,
    minutes: 45,
    lat: 48.473,
    lng: 7.944,
    intro:
      'Webdesign, Webentwicklung und SEO für Mittelstand, Handwerk und Handel in Offenburg und Umgebung.',
    local:
      'Offenburg ist stark im Mittelstand: Handwerksbetriebe, Dienstleister und Einzelhandel mit Kundschaft aus dem ganzen Kreis zwischen Kehl und Gengenbach. Viele haben eine Website, die seit Jahren nicht angepasst wurde, langsam lädt und auf dem Handy schwer zu bedienen ist. Ein Relaunch mit klaren Leistungen, Referenzen und Kontaktwegen bringt hier oft schnell mehr Anfragen.',
    focus: ['web', 'cards', 'abo', 'sh'],
    angles: {
      web: 'Relaunch der bestehenden Website: moderner, schneller, mit Ihren Referenzen — ohne Ihre bisherigen Google-Platzierungen zu verlieren.',
      cards: 'Schlüsselanhänger für Monteure und Außendienst: Bewertung direkt nach dem Auftrag.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      sh: 'Heizung, Licht und Zutritt für Büros und Werkstätten, nachgerüstet ohne Umbau.',
    },
    faqs: [
      {
        q: 'Verlieren wir bei einem Relaunch unsere Google-Platzierungen?',
        a: 'Nicht, wenn man es richtig macht: Wir übernehmen bestehende Adressen oder leiten sie sauber weiter und behalten gut rankende Inhalte.',
      },
      {
        q: 'Betreuen Sie auch Lahr, Kehl oder Gengenbach?',
        a: 'Ja, die ganze Ortenau. Erstgespräche machen wir vor Ort, laufende Abstimmung meist per Video.',
      },
      {
        q: 'Machen Sie auch SEO in Offenburg?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Gesucht wird hier meist „… Offenburg“, dafür bekommt Ihre Seite eigene Texte mit Ortsbezug. Im kostenlosen Erstgespräch schauen wir uns Ihre bestehende Website und Ihr Google-Profil an und sagen Ihnen, was zuerst lohnt.',
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung?',
        a: 'Ja, auf Wunsch. Domain, Hosting und laufende Pflege kommen aus einer Hand — Domain und Zugänge laufen aber auf Ihren Namen, damit Sie unabhängig bleiben.',
      },
    ],
    near: ['lahr', 'ortenau', 'emmendingen'],
    seoTitle: 'Webdesign & SEO Offenburg – Webagentur | Breisgau Digital',
  },
  {
    slug: 'lahr',
    districts: ['Hugsweier', 'Kippenheimweiler', 'Kuhbach', 'Langenwinkel', 'Mietersheim', 'Reichenbach', 'Sulz'],
    name: 'Lahr/Schwarzwald',
    short: 'Lahr',
    district: 'Ortenaukreis',
    region: 'Ortenau',
    km: 50,
    minutes: 40,
    lat: 48.339,
    lng: 7.873,
    intro:
      'Webdesign, Webentwicklung und SEO für Betriebe in Lahr und der südlichen Ortenau — persönlich betreut, auch vor Ort.',
    local:
      'Lahr verbindet eine lebendige Innenstadt mit Handel und Gastronomie mit vielen Handwerks- und Dienstleistungsbetrieben im Umland, von Friesenheim bis Seelbach. Hier zählt, wer bei Google zuerst mit guten Bewertungen erscheint, und wer eine Website hat, die auf dem Handy in Sekunden die wichtigsten Fragen beantwortet: Was bieten Sie an, wann haben Sie geöffnet, wie erreicht man Sie?',
    focus: ['cards', 'web', 'abo', 'sh'],
    angles: {
      cards: 'Karte oder Aufkleber an der Kasse — so wachsen Ihre Google-Bewertungen ohne Nachfragen.',
      web: 'Eine Website, die Leistungen, Öffnungszeiten und Kontakt auf dem Handy sofort zeigt.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      sh: 'Smarte Heizung und Energieübersicht für Läden und Büros.',
    },
    faqs: [
      {
        q: 'Wie viel kostet eine Website für einen kleinen Betrieb in Lahr?',
        a: 'Eine Firmen-Website gibt es bei uns zum Festpreis, schriftlich vor Projektstart. Hosting, Updates und kleine Änderungen übernehmen wir danach auf Wunsch zum festen Monatspreis — monatlich kündbar.',
      },
      {
        q: 'Machen Sie Termine vor Ort in Lahr?',
        a: 'Ja, Erstgespräch und Einrichtung gern bei Ihnen im Betrieb.',
      },
      {
        q: 'Machen Sie auch SEO in Lahr?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Ob Handwerk, Handel oder Dienstleistung: Gesucht wird meist „… Lahr“ oder „… Ortenau“, genau darauf bauen wir die Seiten. Im kostenlosen Erstgespräch schauen wir uns Ihre bestehende Website und Ihr Google-Profil an und sagen Ihnen, was zuerst lohnt.',
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung?',
        a: 'Ja, auf Wunsch. Domain, Hosting und laufende Pflege kommen aus einer Hand — Domain und Zugänge laufen aber auf Ihren Namen, damit Sie unabhängig bleiben.',
      },
    ],
    near: ['offenburg', 'ortenau', 'emmendingen'],
    seoTitle: 'Webdesign & SEO Lahr – Webagentur mit Hosting | Breisgau Digital',
  },
  {
    slug: 'titisee-neustadt',
    h1: ['Webdesigner Titisee-Neustadt', 'Websites für Gastgeber im Hochschwarzwald'],
    districts: ['Langenordnach', 'Rudenberg', 'Schwärzenbach', 'Waldau'],
    name: 'Titisee-Neustadt',
    short: 'Titisee-Neustadt',
    district: 'Landkreis Breisgau-Hochschwarzwald',
    region: 'Hochschwarzwald',
    km: 32,
    minutes: 35,
    lat: 47.918,
    lng: 8.214,
    intro:
      'Webdesign, Webentwicklung und SEO für Gastgeber, Gastronomie und Handel in Titisee-Neustadt und im Hochschwarzwald.',
    local:
      'Am Titisee und im Hochschwarzwald hängt fast alles am Tourismus: Hotels, Pensionen, Ferienwohnungen, Restaurants und Läden an der Seestraße. Gäste buchen und wählen nach Bewertungen auf Google und Buchungsportalen. Wer selbst eine gute Website mit Direktanfrage hat, spart Provisionen — und wer seine Ferienwohnung mit Self-Check-in betreibt, spart sich die Schlüsselübergabe am Abend.',
    focus: ['sh', 'cards', 'web', 'abo'],
    angles: {
      sh: 'Self-Check-in per Code, Heizung nach Belegung und Meldungen bei offenem Fenster — für Ferienwohnungen ohne Anreise am Abend.',
      cards: 'Karte in der Ferienwohnung oder am Tisch — Gäste bewerten noch während des Urlaubs.',
      web: 'Eigene Website mit Zimmern, Preisen und Direktanfrage — weniger Provision an Buchungsportale.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
    },
    faqs: [
      {
        q: 'Funktioniert Self-Check-in auch bei schwachem Internet?',
        a: 'Ja. Wir setzen Schlösser ein, die Codes auch ohne dauerhafte Internetverbindung prüfen; Internet braucht es nur zum Übertragen neuer Codes.',
      },
      {
        q: 'Betreuen Sie auch Hinterzarten, Schluchsee oder Lenzkirch?',
        a: 'Ja, der Hochschwarzwald gehört zu unserem Gebiet für Termine vor Ort.',
      },
      {
        q: 'Was kostet eine Website für eine Ferienwohnung oder ein Gasthaus im Hochschwarzwald?',
        a: 'Eine Firmen-Website gibt es bei uns zum Festpreis, schriftlich vor Projektstart — mit Zimmern oder Speisekarte, Bildern, Anfahrt und Direktanfrage. Mehrsprachig für Gäste aus der Schweiz, Frankreich und den Niederlanden kalkulieren wir im kostenlosen Erstgespräch.',
      },
      {
        q: 'Machen Sie auch SEO in Titisee-Neustadt?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Gesucht wird hier oft „Ferienwohnung Titisee“ oder „Restaurant Hinterzarten“ — genau darauf richten wir die Seiten aus.',
      },
    ],
    near: ['schwarzwald', 'waldkirch', 'staufen'],
    seoTitle: 'Webdesigner Titisee-Neustadt & Hochschwarzwald | Breisgau Digital',
  },
  {
    slug: 'schwarzwald',
    name: 'Schwarzwald',
    short: 'Schwarzwald',
    district: 'Hochschwarzwald & Schwarzwald-Baar',
    region: 'Südbaden',
    isRegion: true,
    span: 'Von Titisee bis St. Georgen',
    h1: ['Webagentur Schwarzwald', 'Webdesign von Titisee bis St. Georgen'],
    km: 45,
    minutes: 45,
    lat: 48.02,
    lng: 8.25,
    intro:
      'Webdesign, Webentwicklung und SEO für Gastgeber, Handwerk und Industrie im Schwarzwald — vom Hochschwarzwald bis Furtwangen, Triberg, St. Georgen und Königsfeld. Individuell programmiert statt Baukasten, zum Festpreis.',
    local:
      'Im Schwarzwald leben viele Betriebe von zwei Dingen: Gästen und Präzision. Hotels, Ferienwohnungen und Gasthäuser rund um Titisee, Schluchsee und Triberg werden auf dem Handy gefunden, verglichen und gebucht — wer eine eigene Website mit Direktanfrage hat, zahlt weniger Provision an Portale. Und zwischen Furtwangen, St. Georgen und Schramberg sitzen Feinmechanik, Uhren- und Zulieferbetriebe, die Fachkräfte und Kunden weit über die Region hinaus erreichen müssen: mit einer Website, die Leistungen, Referenzen und Stellenangebote klar zeigt. Im Hochschwarzwald kommen wir persönlich vorbei; im Schwarzwald-Baar-Kreis starten wir meist per Video und kommen zu Terminen, wenn es sinnvoll ist.',
    focus: ['web', 'abo', 'cards'],
    angles: {
      web: 'Website, Relaunch oder Online-Shop — mehrsprachig für Gäste oder mit Karriereseite für Fachkräfte, gebaut für die Suchbegriffe Ihrer Region.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      cards: 'Bewertungskarten für Rezeption, Tisch oder Theke: Gäste bewerten noch während des Aufenthalts.',
    },
    faqs: [
      {
        q: 'Sind Sie eine Webagentur für den Schwarzwald?',
        a: 'Wir sind ein kleines Team aus Freiburg. Im Hochschwarzwald — Titisee-Neustadt, Hinterzarten, Schluchsee, Lenzkirch — machen wir Termine vor Ort. Betriebe in Furtwangen, Triberg, St. Georgen, Königsfeld, Donaueschingen oder Blumberg betreuen wir per Video und kommen nach Absprache vorbei.',
      },
      {
        q: 'Was kostet eine Website im Schwarzwald?',
        a: 'Eine Firmen-Website gibt es bei uns zum Festpreis, schriftlich vor Projektstart. Mehrsprachigkeit, Buchungsanfrage oder Online-Shop kalkulieren wir nach dem kostenlosen Erstgespräch — ebenfalls schriftlich und bevor wir anfangen.',
      },
      {
        q: 'Machen Sie auch SEO im Schwarzwald?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Gesucht wird meist mit Ortsnamen — „Ferienwohnung Triberg“, „Schreinerei St. Georgen“ — genau darauf bauen wir die Seiten.',
      },
      {
        q: 'Können Sie eine bestehende Website modernisieren?',
        a: 'Ja. Viele Seiten im Schwarzwald sind zehn Jahre alt und auf dem Handy kaum lesbar. Je nach Zustand reicht ein Homepage-Update zum Festpreis, oder wir bauen neu — das sagen wir Ihnen ehrlich im Erstgespräch.',
      },
    ],
    near: ['titisee-neustadt', 'waldkirch', 'ortenau'],
    seoTitle: 'Webagentur Schwarzwald – Webdesign & SEO | Breisgau Digital',
  },
  {
    slug: 'ortenau',
    name: 'Ortenau',
    short: 'Ortenau',
    district: 'Ortenaukreis',
    region: 'Mittelbaden',
    isRegion: true,
    span: 'Von Kehl bis Hausach',
    km: 60,
    minutes: 40,
    lat: 48.4,
    lng: 7.92,
    intro: 'Webdesign, Webentwicklung und SEO für Betriebe im ganzen Ortenaukreis — von Kehl bis Hausach, von Offenburg bis Lahr. Individuelle Websites, Online-Shops und Web-Apps zum Festpreis, persönlich vor Ort.',
    local: 'Die Ortenau ist ein Landkreis mit vielen kleinen und mittleren Betrieben: Handwerk im Kinzigtal, Handel und Dienstleister in Offenburg und Lahr, Gastronomie und Ferienunterkünfte am Schwarzwaldrand. Wer hier nach einer Webagentur sucht, findet oft Anbieter aus Stuttgart oder Freiburg, die den Landkreis nur auf dem Papier bedienen. Wir kommen für das Erstgespräch zu Ihnen, bauen die Website individuell statt aus einem Baukasten und sorgen dafür, dass sie bei Suchen wie „Webdesign Ortenau“ oder „Webagentur Ortenaukreis“ überhaupt auftaucht: mit eigener Seitenstruktur, Texten mit Ortsbezug und einem gepflegten Google-Unternehmensprofil.',
    focus: ['web', 'abo', 'cards'],
    angles: {
      web: 'Neue Website, Relaunch oder Online-Shop — entwickelt für Ihren Betrieb und für die Suchbegriffe, nach denen in der Ortenau tatsächlich gesucht wird.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
      cards: 'Bewertungskarten für Betriebe mit Kundenkontakt: Wer zufrieden ist, bewertet in 30 Sekunden, solange Sie noch vor Ort sind.',
    },
    faqs: [
      {
        q: 'Sind Sie eine Webagentur für die Ortenau?',
        a: 'Wir sind ein kleines Team aus Freiburg und betreuen Betriebe in der ganzen Ortenau — Offenburg, Lahr, Kehl, Gengenbach, Hausach und Umgebung. Erstgespräche machen wir vor Ort, die laufende Abstimmung meist per Video.',
      },
      {
        q: 'Machen Sie auch SEO in der Ortenau?',
        a: 'Ja. Zu jeder Website gehört bei uns Local SEO: saubere Seitenstruktur, Texte mit Ortsbezug, schnelle Ladezeiten und ein gepflegtes Google-Unternehmensprofil. Im kostenlosen Erstgespräch schauen wir uns Ihre bestehende Website und Ihr Google-Profil an und sagen Ihnen, was zuerst lohnt.',
      },
      {
        q: 'Können Sie einen Online-Shop für meinen Betrieb bauen?',
        a: 'Ja. Ob kleiner Shop mit wenigen Produkten oder Anbindung an Ihre Warenwirtschaft — Umfang und Festpreis nennen wir schriftlich, bevor wir anfangen.',
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung?',
        a: 'Ja, auf Wunsch. Domain, Hosting und laufende Pflege kommen aus einer Hand — Domain und Zugänge laufen aber auf Ihren Namen, damit Sie unabhängig bleiben.',
      },
    ],
    near: ['offenburg', 'lahr', 'emmendingen'],
    seoTitle: 'Webdesign & SEO Ortenau – Webagentur & Webentwicklung | Breisgau Digital',
  },
];

export function townBySlug(slug: string): Town | undefined {
  return TOWNS.find((t) => t.slug === slug);
}
