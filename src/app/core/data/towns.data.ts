import { WEBSITE_PRICE_FROM, formatAmount } from './company.data';
import { UPDATE_PACKAGES } from './homepage-update.data';
import { MAINTENANCE_PLANS } from './maintenance.data';

/**
 * Ortsseiten /de/webdesign/<slug> für das Einzugsgebiet.
 *
 * Nur Deutsch: gesucht wird „Webdesign Emmendingen", nicht „web design
 * Emmendingen". Jede Seite hat eigenen Text zum Ort (Branchen, Anfahrt,
 * passende Leistungen) — reine Vorlagen mit getauschtem Ortsnamen wertet
 * Google als Doorway-Pages ab. Preise nie eintippen, sondern über `eur()`.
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
  /** Absätze „Betriebe vor Ort“ — was dort typisch ist und was hilft. */
  local: string[];
  /** Abschnitte, die es nur auf dieser Ortsseite gibt. */
  sections: { h: string; p: string[]; list?: string[] }[];
  /** Referenzen von anderswo, die zu den Betrieben dieses Ortes passen (Slugs). */
  examples?: string[];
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
const eur = (n: number) => `${formatAmount(n, 'de')} €`;
const upd = (id: string) => UPDATE_PACKAGES.find((u) => u.id === id)!;
const wart = (id: string) => MAINTENANCE_PLANS.find((m) => m.id === id)!;

export const TOWNS: Town[] = [
  {
    slug: 'freiburg',
    h1: ['Webdesign Freiburg', 'Websites zum Festpreis, persönlich vor Ort'],
    references: ['bikehaus-freiburg', 'zerin-gold', 'kulturplattform-freiburg'],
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
    local: [
      'Ob Café in der Altstadt, Friseur in der Wiehre, Physiopraxis in Herdern, Werkstatt in Haslach oder Ferienwohnung in St. Georgen: In Freiburg entscheidet Google oft darüber, wer angerufen wird.',
      'Viele Suchen enden in der Karte mit drei Einträgen — dort stehen die Betriebe mit gepflegtem Profil, aktuellen Fotos und vielen frischen Bewertungen. Genau da setzen wir an.',
      'Termine vor Ort machen wir im ganzen Stadtgebiet, von Zähringen bis Vauban, von Littenweiler bis Landwasser.',
    ],
    sections: [
      {
        h: 'Webagentur in Freiburg: mit wem Sie es zu tun haben',
        p: [
          'Breisgau Digital ist ein kleiner Betrieb in Littenweiler. Wer das Erstgespräch führt, schreibt auch den Code: Hamza Öztürk, Fachinformatiker (IHK) und Full-Stack-Entwickler. Es gibt keinen Vertrieb, der etwas verspricht, das die Technik später ausbaden muss.',
          'Das hat auch Grenzen. Für eine Kampagne mit Plakat, Radio und Filmdreh sind wir die Falschen. Für eine Website, einen Shop oder eine Software, die zu Ihrem Betrieb passt, sind kurze Wege ein Vorteil.',
        ],
      },
      {
        h: 'Sieben Fragen, die Sie jeder Webagentur stellen sollten',
        p: [
          'In Freiburg gibt es viele Agenturen und Freiberufler. Mit diesen Fragen vergleichen Sie Angebote, auch unseres:',
        ],
        list: [
          'Auf wessen Namen läuft die Domain?',
          'Was genau ist im Preis enthalten: Texte, Fotos, Impressum, Google-Profil?',
          'Ist der Preis fest oder eine Schätzung nach Stunden?',
          'Womit wird gebaut, und kann jemand anderes die Seite später weiterführen?',
          'Was kostet eine kleine Änderung nach dem Start?',
          'Welche laufenden Kosten fallen an, und wie lange bin ich gebunden?',
          'Darf ich mit einem Kunden sprechen, für den Sie gearbeitet haben?',
        ],
      },
      {
        h: 'Was wir in Freiburg gebaut haben',
        p: [
          'Bikehaus Freiburg verwaltet Ankauf, Verkauf und Verleih in einer Plattform, die wir programmiert haben, samt Website in zwölf Sprachen. Zerin Gold zeigt auf der Website laufend aktuelle Edelmetallpreise und rechnet Altgold um. Die Kulturplattform Freiburg pflegt Veranstaltungen, Kurse und Newsletter selbst. Und im Divan in der Bertoldstraße wählen die Gäste ihr Essen auf einer digitalen Karte in 14 Sprachen.',
        ],
      },
    ],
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
        a: `Eine Firmen-Website steht meist nach zwei bis vier Wochen, gerechnet ab dem Tag, an dem Texte und Fotos vorliegen. Kleinere Updates sind nach ${upd('start').days} bis ${upd('komplett').days} Werktagen fertig.`,
      },
      {
        q: 'Was kostet eine Website für einen Betrieb in Freiburg?',
        a: `Eine neue Firmen-Website kostet ab ${eur(WEBSITE_PRICE_FROM)}, zum Festpreis und schriftlich vor Projektstart. Eine bestehende Seite überarbeiten wir ab ${eur(upd('start').price)}. Shop, Online-Buchung oder mehrere Sprachen kalkulieren wir nach dem kostenlosen Erstgespräch. Wartung ist ein Angebot, keine Pflicht.`,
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
        a: `Ja. Local SEO gehört zu jeder neuen Website. Für eine bestehende Seite gibt es das Update Standard für ${eur(upd('standard').price)} mit Basis-SEO und geprüftem Google-Profil. Mehr dazu steht auf unserer Seite SEO Freiburg.`,
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung?',
        a: 'Ja, auf Wunsch. Domain, Hosting und laufende Pflege kommen aus einer Hand — Domain und Zugänge laufen aber auf Ihren Namen, damit Sie unabhängig bleiben.',
      },
    ],
    near: ['emmendingen', 'bad-krozingen', 'waldkirch', 'breisach'],
    seoTitle: 'Webdesign & Webagentur Freiburg – Website erstellen lassen',
  },
  {
    slug: 'emmendingen',
    h1: ['Webdesign Emmendingen', 'Websites & SEO für Betriebe im Landkreis'],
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
    local: [
      'Emmendingen ist die Kreisstadt zwischen Freiburg und Lahr, an der Elz und am Fuß der Hochburg. Der Handel rund um Marktplatz und Fußgängerzone, Handwerksbetriebe in den Gewerbegebieten, Arztpraxen, Pflege- und Gesundheitsbetriebe holen ihre Kundschaft aus dem ganzen Landkreis — aus Teningen, Denzlingen, Sexau, Freiamt, Kenzingen oder Herbolzheim.',
      'Wer dort sucht, tippt oft „Elektriker in der Nähe“ oder „Physiotherapie Emmendingen“ und entscheidet nach Karte, Bewertungen und der ersten Website, die auf dem Handy sauber lädt. Für diese Suchen bauen wir Websites: individuell programmiert statt Baukasten, mit eigenen Seiten für Ihre Leistungen und dem Einzugsgebiet, das Sie wirklich bedienen.',
      'Dazu gehört Local SEO — eine klare Seitenstruktur, Texte mit Ortsbezug und ein Google-Unternehmensprofil, das zu Ihrer Website passt.',
      'Und weil viele Emmendinger Betriebe schon eine ältere Seite haben, prüfen wir im Erstgespräch auch, ob ein Relaunch oder ein kleineres Update reicht.',
    ],
    sections: [
      {
        h: 'SEO in Emmendingen: wo wir ansetzen',
        p: [
          'Emmendingen liegt zwischen zwei größeren Städten. Wer hier „Zahnarzt“ oder „Maler“ ohne Ort eintippt, bekommt schnell Treffer aus Freiburg. Damit Google Sie zuordnen kann, muss der Ort eindeutig sein: auf der Website, im Google-Unternehmensprofil und in den Verzeichnissen, überall gleich geschrieben.',
          'Bei einer bestehenden Seite gehen wir in dieser Reihenfolge vor:',
        ],
        list: [
          'Google-Profil: richtige Hauptkategorie, Öffnungszeiten, Leistungen, aktuelle Fotos.',
          'Eine eigene Seite für jede Leistung, nach der wirklich gesucht wird, statt einer Sammelseite „Leistungen“.',
          'Ladezeit und Bedienung auf dem Handy.',
          'Ein fester Moment im Ablauf, in dem Sie zufriedene Kunden um eine Bewertung bitten.',
        ],
      },
      {
        h: 'Herbolzheim, Kenzingen, Endingen: gefunden werden im nördlichen Breisgau',
        p: [
          'Im Norden des Landkreises orientieren sich viele Kunden nach Lahr oder Emmendingen, je nachdem, was näher liegt. Ein Betrieb in Herbolzheim, Kenzingen, Riegel oder Endingen hat in der Google-Karte vor Ort gute Karten, weil dort die Entfernung zählt. In den normalen Treffern der Nachbarorte braucht es dagegen eine Website, die diese Orte glaubwürdig nennt.',
          'Glaubwürdig heißt: mit Aufträgen, die Sie dort hatten, mit Anfahrt und Zeiten. Eine Liste mit zwanzig Ortsnamen am Seitenende bringt nichts.',
        ],
      },
    ],
    examples: ['bikehaus-freiburg', 'praxis-gueltekin'],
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
        a: `Ja, für neue und bestehende Websites. Im kostenlosen Erstgespräch sehen wir uns Ihr Google-Profil und Ihre Seite an und sagen, was zuerst lohnt. Laufend betreuen wir SEO im Wartungspaket Plus für ${eur(wart('plus').monthly)} im Monat.`,
      },
      {
        q: 'Was kostet es, eine Homepage in Emmendingen erstellen zu lassen?',
        a: `Eine neue Firmen-Website kostet ab ${eur(WEBSITE_PRICE_FROM)} zum Festpreis, ein Update Ihrer bestehenden Seite ab ${eur(upd('start').price)}. Was hineingehört, klären wir im kostenlosen Erstgespräch. Danach fallen Domain und Hosting an, Wartung nur auf Wunsch.`,
      },
      {
        q: 'Warum keine Website aus dem Baukasten?',
        a: 'Baukästen sind günstig für den Anfang, laden aber oft viel unnötigen Code, binden Sie an einen Anbieter und lassen bei Seitenstruktur und Ladezeit wenig Spielraum — beides zählt für Google. Wir programmieren jede Seite selbst; Domain, Zugänge und Inhalte laufen auf Ihren Namen.',
      },
      {
        q: 'Kommen Sie auch nach Herbolzheim und Kenzingen?',
        a: 'Ja. Beide Orte liegen an der A5 und gehören zu unserem Gebiet für Termine vor Ort, ebenso Endingen, Riegel und Rheinhausen.',
      },
    ],
    near: ['freiburg', 'waldkirch', 'lahr'],
    seoTitle: 'Webdesign & SEO Emmendingen – Webagentur | Breisgau Digital',
  },
  {
    slug: 'waldkirch',
    h1: ['Webdesign Waldkirch', 'Websites & SEO für Betriebe im Elztal'],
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
    local: [
      'Im Elztal treffen Handwerk und Tourismus aufeinander: Gastgeber am Kandel und im Simonswälder Tal, Gasthäuser, Werkstätten und Läden in der Waldkircher Altstadt. Gäste planen ihren Ausflug auf dem Handy und wählen nach Bewertungen und Fotos. Ein aktuelles Google-Profil mit Öffnungszeiten, Bildern und ehrlichen Bewertungen ist hier oft wichtiger als jede Anzeige.',
    ],
    sections: [
      {
        h: 'SEO in Waldkirch und im Elztal',
        p: [
          'Im Elztal sind die Orte klein und die Wege kurz. Wer „Schreiner“ oder „Friseur“ sucht, meint oft das ganze Tal. Für Google ist Waldkirch aber ein anderer Ort als Gutach, Winden oder Elzach. Eine gute Website löst das, indem sie klar sagt, wo Sie sitzen und wohin Sie fahren.',
          'Womit wir bei einem Betrieb im Elztal anfangen:',
        ],
        list: [
          'Google-Unternehmensprofil mit richtiger Adresse oder, bei Handwerkern ohne Laden, mit Einzugsgebiet.',
          'Je Leistung eine Seite, mit Beispielen aus dem Tal.',
          'Öffnungszeiten, Ruhetage und Betriebsferien, die auf Website und Profil gleich sind.',
          'Fotos von Ihnen und Ihrer Arbeit statt gekaufter Bilder.',
        ],
      },
      {
        h: 'Elzach, Simonswald, Gutach: Websites für das obere Tal',
        p: [
          'Je weiter man das Tal hinauffährt, desto wichtiger werden Gäste: Wanderer am Kandel, Motorradfahrer, Familien im Ferienhaus. Sie entscheiden unterwegs und haben nicht überall guten Empfang. Eine Seite, die erst fünf große Bilder lädt, verliert sie.',
          'Wir bauen Websites, die auch mit schwachem Netz schnell stehen und oben das zeigen, was Gäste wissen wollen: heute geöffnet oder nicht, Karte, Zimmer, Telefonnummer, Parkplatz. Gastgeber bekommen ein Anfrageformular, mit dem Gäste direkt buchen können statt über ein Portal.',
        ],
      },
      {
        h: 'Für Handwerk und Industrie zählt etwas anderes',
        p: [
          'Waldkirch ist auch eine Stadt der Technik und des Handwerks, vom Orgelbau bis zur Sensorik. Zulieferer und Werkstätten brauchen selten viele Besucher, dafür die richtigen: Einkäufer, die prüfen, ob Sie ein Teil fertigen können, und Fachkräfte, die überlegen, ob sie sich bewerben. Dafür gehören Maschinenpark, Verfahren, Referenzen und offene Stellen auf die Seite, jeweils mit einem Ansprechpartner.',
        ],
      },
    ],
    examples: ['bikehaus-freiburg', 'kulturplattform-freiburg'],
    focus: ['cards', 'web', 'sh', 'abo'],
    angles: {
      cards: 'Tischaufsteller im Gasthaus oder Karte an der Rezeption — Gäste bewerten noch am Tisch.',
      web: 'Eine Website, die auch Ausflügler und Wanderer abholt: Anfahrt, Öffnungszeiten und Angebote auf einen Blick.',
      sh: 'Self-Check-in und Heizung nach Belegung für Ferienwohnungen im Elztal — keine Schlüsselübergabe, keine Heizkosten für leere Zimmer.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
    },
    faqs: [
      {
        q: 'Kommen Sie auch ins Simonswälder Tal oder nach Elzach?',
        a: 'Ja, das ganze Elztal gehört zu unserem Einzugsgebiet für Termine vor Ort.',
      },
      {
        q: 'Machen Sie auch SEO in Waldkirch?',
        a: `Ja. Local SEO gehört zu jeder neuen Website. Für bestehende Seiten gibt es das Update Standard für ${eur(upd('standard').price)}, mit Basis-SEO und geprüftem Google-Unternehmensprofil.`,
      },
      {
        q: 'Was kostet eine Website für einen Betrieb in Waldkirch?',
        a: `Eine neue Firmen-Website kostet ab ${eur(WEBSITE_PRICE_FROM)} zum Festpreis. Ist Ihre Seite nur in die Jahre gekommen, beginnt ein Homepage-Update bei ${eur(upd('start').price)}. Was reicht, sagen wir Ihnen im kostenlosen Erstgespräch.`,
      },
      {
        q: 'Kann ich Öffnungszeiten und Ruhetage selbst ändern?',
        a: 'Ja. Für alles, was sich oft ändert, bekommen Sie auf Wunsch einen einfachen Zugang. Oder Sie schicken uns eine Nachricht, im Wartungspaket Pflege sind kleine Änderungen enthalten.',
      },
    ],
    near: ['emmendingen', 'freiburg', 'titisee-neustadt'],
    seoTitle: 'Webdesign & SEO Waldkirch und Elztal | Breisgau Digital',
  },
  {
    slug: 'breisach',
    h1: ['Webdesign Breisach', 'Websites & SEO am Kaiserstuhl, auch auf Französisch'],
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
    local: [
      'Breisach liegt direkt am Rhein, gegenüber von Neuf-Brisach — Colmar ist näher als Karlsruhe. Weingüter und Winzergenossenschaften, Straußwirtschaften, Hotels, Radler-Pensionen und Läden rund um den Münsterberg leben von Gästen aus dem Elsass, der Schweiz und von Rhein-Radtouristen; in Gündlingen, Niederrimsingen und Oberrimsingen am Tuniberg kommen Handwerk und landwirtschaftliche Betriebe dazu.',
      'Diese Gäste suchen auf Französisch oder Deutsch, oft unterwegs auf dem Handy: „Weingut Kaiserstuhl“, „chambre d’hôte Breisach“, „Straußi geöffnet“. Wir bauen dafür mehrsprachige Websites mit eigener Adresse je Sprache, damit Google die französische Seite auch französischen Suchenden zeigt — mit Weinverkauf, Öffnungszeiten oder Zimmeranfrage, schnell auch bei schwachem Netz in den Reben.',
      'Dazu kommt Local SEO: Texte mit Ortsbezug von Ihringen über Merdingen bis Vogtsburg und ein Google-Unternehmensprofil, das mit der Website übereinstimmt.',
    ],
    sections: [
      {
        h: 'SEO in Breisach und Vogtsburg',
        p: [
          'Am Kaiserstuhl heißt der Ort selten so, wie Gäste ihn suchen. Ein Weingut in Burkheim, Achkarren oder Oberrotweil gehört zur Stadt Vogtsburg, gesucht wird aber nach dem Dorf, nach „Kaiserstuhl“ oder nach der Lage. Auf die Seite gehören deshalb alle drei: das Dorf für die Stammkunden, Vogtsburg für Adresse und Navi, Kaiserstuhl für alle anderen.',
          'Ähnlich ist es in Breisach. „Breisach“, „Breisach am Rhein“ und „Vieux-Brisach“ meinen dieselbe Stadt. Wir prüfen vor dem Schreiben, welche Begriffe Menschen wirklich benutzen, und bauen die Seiten danach.',
        ],
      },
      {
        h: 'Was eine gute Website für Weingut und Straußi leisten muss',
        p: [
          'Gäste wollen vor der Fahrt wissen, ob sich der Weg lohnt. Diese Fragen sollte die Startseite beantworten, ohne dass jemand scrollt:',
        ],
        list: [
          'Ist heute geöffnet, und bis wann ist Saison?',
          'Gibt es warme Küche, und muss man reservieren?',
          'Kann man Wein probieren und mitnehmen oder bestellen?',
          'Wo kann man parken, das Rad abstellen oder mit dem Zug ankommen?',
        ],
      },
    ],
    examples: ['praxis-gueltekin', 'zerin-gold'],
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
      {
        q: 'Machen Sie auch SEO in Breisach?',
        a: 'Ja, Local SEO gehört zu jeder Website: saubere Seitenstruktur, schnelle Ladezeiten, Texte mit Ortsbezug und ein gepflegtes Google-Unternehmensprofil. Bei Betrieben am Kaiserstuhl richten wir die französische Version auf die Suchbegriffe aus, die Gäste aus dem Elsass tatsächlich verwenden.',
      },
      {
        q: 'Was kostet eine Website für ein Weingut oder eine Pension in Breisach?',
        a: `Eine neue Website kostet ab ${eur(WEBSITE_PRICE_FROM)} zum Festpreis. Zusätzliche Sprachen, ein Weinshop oder eine Zimmeranfrage stehen im Angebot einzeln, damit Sie sehen, was welcher Teil kostet.`,
      },
      {
        q: 'Kümmern Sie sich auch um Hosting und Domain?',
        a: 'Auf Wunsch ja: Domain, Hosting, Updates und Backups aus einer Hand. Domain und Zugänge laufen auf Ihren Namen, damit Sie jederzeit unabhängig bleiben.',
      },
      {
        q: 'Arbeiten Sie auch in Vogtsburg, Ihringen und Merdingen?',
        a: 'Ja, am ganzen Kaiserstuhl und am Tuniberg. Zum Erstgespräch kommen wir zu Ihnen auf den Hof.',
      },
    ],
    near: ['freiburg', 'bad-krozingen', 'emmendingen'],
    seoTitle: 'Webdesign Breisach & Kaiserstuhl – SEO | Breisgau Digital',
  },
  {
    slug: 'bad-krozingen',
    h1: ['Webdesign Bad Krozingen', 'Websites & SEO für Praxen, Gastgeber und Handel'],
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
    local: [
      'Bad Krozingen ist Kur- und Gesundheitsstadt: Thermalbad, Kurpark, Reha-Kliniken und das Herzzentrum ziehen Patienten und Angehörige aus ganz Deutschland an. Davon leben viele Praxen, Physio- und Ergotherapie, Pflegedienste, Apotheken, dazu Cafés, Hotels und Ferienwohnungen.',
      'Wer für ein paar Wochen in der Stadt ist, kennt hier niemanden und sucht auf dem Handy: „Physiotherapie Bad Krozingen“, „Ferienwohnung Kurpark“, „Friseur in der Nähe“. Entscheidend sind dann eine Website, die Leistungen, Sprechzeiten und Anfahrt sofort zeigt, und ein Google-Profil mit aktuellen Angaben.',
      'Weil ein Teil der Kundschaft älter ist oder eingeschränkt sieht, achten wir besonders auf gut lesbare Schrift, klare Kontraste und Bedienbarkeit nach WCAG. Dazu kommt das Umland von Hartheim über Ehrenkirchen und Schallstadt bis Heitersheim, wo Handwerk und Weinbau den Ton angeben.',
    ],
    sections: [
      {
        h: 'SEO in Bad Krozingen: zwei Arten von Suchenden',
        p: [
          'Einheimische suchen nach dem Namen oder nach „Hausarzt Bad Krozingen“. Kurgäste und Angehörige kennen keine Namen. Sie suchen nach dem Problem und nach der Nähe, oft zu Fuß vom Hotel oder von der Klinik aus. Für beide Gruppen muss klar sein, was Sie anbieten, ob neue Patienten angenommen werden und wie man Sie ohne Auto erreicht.',
          'Diese Angaben gehören als Text auf die Seite und nicht nur in ein Bild oder PDF, sonst kann Google sie schlecht zuordnen.',
        ],
      },
      {
        h: 'Was auf die Website einer Praxis gehört',
        p: [
          'Wir haben für eine Hausarztpraxis eine Website in zehn Sprachen gebaut und dabei gesehen, welche Fragen am Telefon die meiste Zeit kosten. Das hilft am meisten:',
        ],
        list: [
          'Sprechzeiten und Vertretung im Urlaub, immer an derselben Stelle.',
          'Terminbuchung und Rezeptbestellung mit einem Klick erreichbar.',
          'Was Patienten zum ersten Termin mitbringen sollen.',
          'Anfahrt, Parken und ob der Zugang stufenlos ist.',
          'Schrift und Kontraste, die auch ohne Lesebrille funktionieren.',
        ],
      },
    ],
    examples: ['praxis-gueltekin', 'seelenfreunde-coaching'],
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
      {
        q: 'Machen Sie auch SEO in Bad Krozingen?',
        a: 'Ja. Zu jeder Website gehört Local SEO: eigene Seiten für Ihre Leistungen, Texte mit Ortsbezug, schnelle Ladezeiten und ein Google-Unternehmensprofil, das zur Website passt. Gerade Kurgäste suchen mit „… Bad Krozingen“ oder „in der Nähe“ — genau darauf richten wir die Seiten aus.',
      },
      {
        q: 'Bauen Sie barrierefreie Websites, zum Beispiel für Praxen?',
        a: 'Ja. Wir bauen nach den Richtlinien der WCAG: ausreichende Kontraste, skalierbare Schrift, Bedienung per Tastatur, Alternativtexte für Bilder und eine saubere Struktur für Screenreader. Seit Juni 2025 gilt außerdem das Barrierefreiheitsstärkungsgesetz für bestimmte Online-Angebote; ob es Ihren Betrieb betrifft, sprechen wir im Erstgespräch an — eine Rechtsberatung ersetzt das nicht.',
      },
      {
        q: 'Was kostet eine Website für eine Praxis in Bad Krozingen?',
        a: `Eine neue Website kostet ab ${eur(WEBSITE_PRICE_FROM)} zum Festpreis, schriftlich vor Projektstart. Online-Terminbuchung oder mehrere Sprachen kalkulieren wir nach dem kostenlosen Erstgespräch einzeln.`,
      },
      {
        q: 'Unsere Praxis hat schon eine Website. Lohnt sich ein Update?',
        a: `Oft ja. Ein Homepage-Update beginnt bei ${eur(upd('start').price)}. Wenn Leistungen und Texte noch stimmen, aber die Seite auf dem Handy schwer lesbar ist, reicht das meistens.`,
      },
    ],
    near: ['staufen', 'muellheim', 'freiburg', 'breisach'],
    seoTitle: 'Webdesign Bad Krozingen – Website & SEO | Breisgau Digital',
  },
  {
    slug: 'staufen',
    h1: ['Webdesign Staufen', 'Websites & SEO für Staufen und das Münstertal'],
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
    local: [
      'Die Fauststadt mit ihrer Altstadt, der Burgruine über den Reben und den Töpfereien zieht Tagesgäste aus Freiburg, Basel und dem Elsass an; dahinter beginnt das Münstertal mit dem Belchen, Ferienwohnungen, Gasthäusern und Hofläden. Dazu kommen Weingüter am Schlossberg und in Grunern und Wettelbrunn, Handwerksbetriebe und kleine Läden in der Hauptstraße.',
      'Die meisten Besucher planen spontan auf dem Handy: Wo gibt es Kaffee, was hat heute geöffnet, wo kann ich übernachten? Gefunden wird, wer eine schlanke, schnelle Website mit Öffnungszeiten, Angebot und Anfahrt hat und bei Google mit Fotos und Bewertungen auftaucht.',
      'Wir bauen solche Websites individuell — auch mit Zimmeranfrage, Weinverkauf oder Kursbuchung für Werkstätten — und kümmern uns um Local SEO für Suchen wie „Café Staufen“ oder „Ferienwohnung Münstertal“. Für Betriebe in Sulzburg, Ballrechten-Dottingen oder Ehrenkirchen gilt dasselbe.',
    ],
    sections: [
      {
        h: 'SEO in Staufen und im Münstertal',
        p: [
          'In Staufen suchen fast alle, die etwas suchen, mit dem Handy in der Hand und wenigen Minuten Zeit. Die Karte entscheidet mit: Wer dort mit falschen Öffnungszeiten steht, verliert Gäste an das Café nebenan und bekommt dazu noch eine schlechte Bewertung.',
          'Wir fangen deshalb mit dem Google-Unternehmensprofil an: Sonderzeiten für Feiertage, aktuelle Fotos, Speisekarte oder Sortiment. Danach kommt die Website. Beide müssen dasselbe sagen.',
        ],
      },
      {
        h: 'Ferienwohnungen im Münstertal: direkt gefunden statt nur im Portal',
        p: [
          'Portale bringen Gäste, verlangen dafür aber eine Provision, und die Stammgäste gehören am Ende dem Portal. Eine eigene Seite ersetzt das Portal nicht sofort. Sie fängt aber alle auf, die Ihre Unterkunft dort gesehen haben und dann bei Google nach dem Namen suchen.',
        ],
        list: [
          'Ausstattung, Lage, Preise und freie Zeiten auf einer Seite.',
          'Eine Anfrage, die in einer Minute ausgefüllt ist.',
          'Wandern, Bergbau, Belchen: eigene Tipps, die kein Portal hat.',
        ],
      },
    ],
    examples: ['kulturplattform-freiburg', 'seelenfreunde-coaching'],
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
        a: `Ja. Bei einer neuen Website ist Local SEO enthalten. Für eine bestehende Seite beginnen wir mit Google-Profil, Öffnungszeiten und Texten, zum Beispiel im Update Standard für ${eur(upd('standard').price)}.`,
      },
      {
        q: 'Was kostet eine Website für ein Café oder eine Ferienwohnung in Staufen?',
        a: `Eine neue Website kostet ab ${eur(WEBSITE_PRICE_FROM)} zum Festpreis. Ob Speisekarte, Zimmeranfrage oder kleiner Shop dazugehören, besprechen wir im kostenlosen Erstgespräch. Eine vorhandene Seite frischen wir ab ${eur(upd('start').price)} auf.`,
      },
      {
        q: 'Kann ich Öffnungszeiten und Angebote selbst ändern?',
        a: 'Ja. Wo es sinnvoll ist, bekommen Sie einen einfachen Zugang, über den Sie Öffnungszeiten, Tagesangebote oder Bilder selbst anpassen. Wer das nicht selbst machen möchte, gibt uns kurz Bescheid — im Wartungspaket Pflege sind kleine Änderungen enthalten.',
      },
    ],
    near: ['bad-krozingen', 'muellheim', 'freiburg'],
    seoTitle: 'Webdesign Staufen & Münstertal – SEO | Breisgau Digital',
  },
  {
    slug: 'muellheim',
    h1: ['Webdesign Müllheim', 'Websites & SEO im Markgräflerland'],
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
    local: [
      'Das Markgräflerland ist Gutedel-Land, und Müllheim ist sein Mittelpunkt: Weingüter mit Hofverkauf in Britzingen, Zunzingen oder Hügelheim, Gasthäuser, dazu Handwerk, Handel und Dienstleister für die Orte ringsum — Neuenburg am Rhein, Auggen, Badenweiler, Sulzburg.',
      'Über die Rheinbrücke bei Neuenburg und die A5 kommen viele Kunden aus dem Elsass und aus der Region Basel. Für diese Betriebe bauen wir Websites mit Weinbestellung oder Onlineshop, auf Wunsch auf Französisch und Englisch, und mit Öffnungszeiten, die man nicht suchen muss.',
      'Kurgäste aus Badenweiler und Ausflügler auf der Badischen Weinstraße finden Sie dann über Google, wenn Website und Google-Unternehmensprofil dieselben Angaben machen und die Seiten auf Suchen wie „Weingut Müllheim“ oder „Handwerker Markgräflerland“ ausgerichtet sind — das ist Local SEO, und es gehört bei uns zu jeder Website.',
    ],
    sections: [
      {
        h: 'SEO in Müllheim und Neuenburg',
        p: [
          'Müllheim hat einen Namensvetter: Mülheim an der Ruhr ist um ein Vielfaches größer und steht bei vielen Suchen davor, schon wegen der Schreibweise. „Müllheim Baden“, „Müllheim im Markgräflerland“ und die Postleitzahl helfen Google, Sie richtig einzuordnen. Auf vielen älteren Websites fehlt genau das.',
          'Neuenburg am Rhein hat ein ähnliches Problem, denn Neuenburg gibt es mehrfach, auch in der Schweiz. Wir achten darauf, dass Ort, Region und Adresse auf jeder wichtigen Seite stehen und mit dem Google-Profil übereinstimmen.',
        ],
      },
      {
        h: 'Kundschaft von drüben',
        p: [
          'Zwischen Müllheim, Mulhouse und Basel liegen keine Stunde Fahrt. Wer französischsprachige Kunden möchte, braucht mehr als einen Übersetzungsknopf: eigene Seiten mit eigener Adresse, in normalem Französisch geschrieben, mit den Fragen, die diese Kunden haben. Wird Französisch gesprochen? Kann man mit Karte zahlen? Sind Sie am deutschen oder am französischen Feiertag geschlossen?',
        ],
      },
      {
        h: 'Weinverkauf über die eigene Seite',
        p: [
          'Für ein Weingut mit zwanzig Weinen lohnt sich selten ein großes Shopsystem. Oft genügt eine übersichtliche Liste mit Bestellung, Abholung und Versand, in der Sie Jahrgänge und Preise selbst ändern. Wichtig sind Jugendschutz, Grundpreis und Pflichtangaben zum Wein. Das planen wir von Anfang an mit ein, und die rechtlichen Texte lassen Sie prüfen.',
        ],
      },
    ],
    examples: ['zerin-gold', 'bikehaus-freiburg'],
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
      {
        q: 'Machen Sie auch SEO in Müllheim und Neuenburg?',
        a: 'Ja, auch für bestehende Websites. Zuerst sorgen wir dafür, dass Google Ort und Region nicht verwechselt, danach kommen Leistungsseiten, Ladezeit und Google-Profil.',
      },
      {
        q: 'Was kostet eine Website mit Weinshop?',
        a: `Eine Website ohne Shop beginnt bei ${eur(WEBSITE_PRICE_FROM)}. Für den Shop nennen wir einen Festpreis nach dem kostenlosen Erstgespräch, weil er von Sortiment, Versand und Bezahlarten abhängt.`,
      },
    ],
    near: ['bad-krozingen', 'staufen', 'loerrach'],
    seoTitle: 'Webdesign & SEO Müllheim – Webagentur | Breisgau Digital',
  },
  {
    slug: 'loerrach',
    h1: ['Webdesign Lörrach', 'Websites & SEO für Betriebe im Dreiländereck'],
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
    local: [
      'Lörrach liegt am Ausgang des Wiesentals, Basel und Riehen beginnen direkt hinter der Stadtgrenze. Die Innenstadt mit Fußgängerzone und Wochenmarkt lebt auch von Kundschaft aus der Schweiz und dem Elsass, dazu kommen Handwerk und Industrie im Wiesental bis Steinen und Schopfheim, Praxen und Dienstleister, die viele Grenzgänger zu ihren Kunden zählen.',
      'Gesucht wird hier in drei Sprachen — „Webdesign Lörrach“ ebenso wie „coiffeur Lörrach“ oder „dentist near Basel“ —, und verglichen werden Bewertungen, Öffnungszeiten und der erste Eindruck auf dem Handy. Wir bauen dafür individuelle Websites mit eigener Adresse je Sprache, damit Google jede Version den passenden Suchenden zeigt, und kümmern uns um Local SEO: eigene Seiten für Ihre Leistungen, Texte mit Bezug zu Lörrach, Weil am Rhein, Rheinfelden oder Grenzach-Wyhlen und ein Google-Unternehmensprofil, das zur Website passt.',
      'Erstgespräch und Start machen wir gern bei Ihnen vor Ort, die laufende Abstimmung meist per Video und Telefon.',
    ],
    sections: [
      {
        h: 'SEO in Lörrach: drei Länder, drei Suchgewohnheiten',
        p: [
          'Wer in Riehen wohnt, sucht auf Deutsch, aber mit anderen Wörtern. Wer in Saint-Louis wohnt, sucht auf Französisch. Und wer in Lörrach sucht, bekommt in der Karte auch Betriebe aus Basel angezeigt, weil die Entfernung zählt und nicht die Grenze. Eine einzige deutsche Seite deckt das schlecht ab.',
          'Das gehen wir bei einem Betrieb in Lörrach zuerst an:',
        ],
        list: [
          'Ein Google-Unternehmensprofil mit genauer Kategorie, Telefonnummer mit +49 und Zeiten, die auch an Schweizer Feiertagen stimmen.',
          'Leistungsseiten mit den Begriffen, die Ihre Kunden benutzen, auch den schweizerischen.',
          'Französische oder englische Seiten nur für das, was diese Kunden wirklich kaufen, mit eigener Adresse und korrekter Sprachauszeichnung.',
          'Antworten auf die Grenzfragen: Ausfuhrschein, Lieferung, Zahlung, Parken.',
        ],
      },
      {
        h: 'Webdesign für Weil am Rhein, Rheinfelden und das Wiesental',
        p: [
          'Weil am Rhein lebt vom Einkauf über die Grenze, Rheinfelden und Grenzach-Wyhlen von Industrie und Pendlern, Schopfheim und Steinen vom Handwerk im Tal. Die Aufgaben sind verschieden. Ein Geschäft in Weil braucht Öffnungszeiten und Sortiment auf den ersten Blick, ein Zulieferer in Rheinfelden eine Seite, auf der Einkäufer und Bewerber schnell fündig werden.',
          'Wir bauen deshalb keine Vorlage, die wir von Ort zu Ort weiterreichen. Im Erstgespräch fragen wir, wer heute bei Ihnen anruft und wer anrufen sollte. Daraus ergibt sich, welche Seiten nötig sind.',
        ],
      },
      {
        h: 'Ehrlich zur Entfernung',
        p: [
          'Lörrach ist von uns aus knapp eine Stunde entfernt. Zum Erstgespräch und zum Start kommen wir gern. Änderungen, Fragen und Abstimmung laufen per Telefon und Video, meist schneller als ein Termin. Wenn Sie jemanden brauchen, der jede Woche im Laden steht, ist ein Büro in Lörrach besser für Sie.',
        ],
      },
    ],
    examples: ['bikehaus-freiburg', 'zerin-gold', 'praxis-gueltekin'],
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
        a: `Ja, für neue und bestehende Websites, auf Wunsch mehrsprachig. Im Paket Plus für ${eur(wart('plus').monthly)} im Monat gehören eine SEO-Verbesserung pro Monat und die Pflege Ihres Google-Profils dazu.`,
      },
      {
        q: 'Was kostet Webdesign in Lörrach bei Ihnen?',
        a: `Eine neue Firmen-Website kostet ab ${eur(WEBSITE_PRICE_FROM)}, ein Update Ihrer bestehenden Seite ab ${eur(upd('start').price)}, beides zum Festpreis. Sprachen, Shop oder Terminbuchung stehen im Angebot einzeln.`,
      },
      {
        q: 'Bauen Sie mit WordPress oder einem Baukasten?',
        a: 'Weder noch: Wir programmieren jede Website selbst. Sie lädt dadurch schnell, braucht keine ständigen Plugin-Updates und ist weniger anfällig für typische Sicherheitslücken. Wenn Sie Inhalte selbst pflegen möchten, bekommen Sie dafür einen einfachen Redaktionszugang.',
      },
      {
        q: 'Arbeiten Sie auch für Betriebe in Weil am Rhein und Rheinfelden?',
        a: 'Ja, im ganzen Landkreis Lörrach, auch in Schopfheim, Steinen und Grenzach-Wyhlen.',
      },
    ],
    near: ['muellheim', 'bad-krozingen'],
    seoTitle: 'Webdesign & SEO Lörrach – Webdesigner | Breisgau Digital',
  },
  {
    slug: 'offenburg',
    h1: ['Webdesign Offenburg', 'Websites, Relaunch & SEO für die Ortenau'],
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
    local: [
      'Offenburg ist Kreisstadt der Ortenau und Messestadt an der Kinzig, mit Medien- und Industriebetrieben, einer Hochschule und einem breiten Mittelstand: Handwerk, Maschinenbau-Zulieferer, Steuerberater, Kanzleien, Autohäuser und Einzelhandel mit Kundschaft aus dem ganzen Kreis zwischen Kehl und Gengenbach. In den Weinorten Zell-Weierbach, Fessenbach und Rammersweier und im benachbarten Durbach kommen Weingüter, Gasthäuser und Gastgeber dazu.',
      'Viele dieser Betriebe haben eine Website, die seit Jahren nicht angepasst wurde, langsam lädt und auf dem Handy schwer zu bedienen ist — und landen bei Suchen wie „Elektriker Offenburg“ oder „Steuerberater Offenburg“ entsprechend weit hinten. Wir bauen neu oder machen einen Relaunch: individuell programmiert, mit klaren Leistungsseiten, Referenzen, Stellenangeboten und kurzen Kontaktwegen, und so umgezogen, dass bestehende Google-Platzierungen erhalten bleiben.',
      'Local SEO mit Ortsbezug für Offenburg, Ortenberg, Schutterwald, Appenweier oder Hohberg gehört dazu.',
    ],
    sections: [
      {
        h: 'Relaunch in Offenburg: Platzierungen mitnehmen',
        p: [
          'Viele Betriebe in Offenburg haben eine Website, die seit Jahren gefunden wird, auch wenn sie nicht mehr schön ist. Beim Umbau geht dieser Vorsprung leicht verloren. Deshalb machen wir vor dem ersten Entwurf eine Bestandsaufnahme:',
        ],
        list: [
          'Welche Seiten bringen heute Besucher aus Google? Die bleiben inhaltlich erhalten.',
          'Welche Adressen ändern sich? Jede wird einzeln auf die passende neue Seite geleitet.',
          'Welche Texte sind veraltet, welche noch gut?',
          'Was fehlt, zum Beispiel Stellenangebote oder eine Seite je Leistung?',
        ],
      },
      {
        h: 'Websites für Mittelstand und Zulieferer',
        p: [
          'Ein Maschinenbauer wird selten spontan gebucht. Die Website hat trotzdem Arbeit: Sie muss einen Einkäufer in wenigen Minuten überzeugen, dass Sie das Teil fertigen können, und einen Bewerber davon, dass er bei Ihnen gut aufgehoben ist. Dafür braucht es Maße, Werkstoffe, Verfahren, Zertifikate und echte Bilder aus der Halle.',
          'Auch Software gehört dazu. Wir haben an einer Zeiterfassung mitgearbeitet, die Pausen und Höchstarbeitszeiten automatisch prüft, und für ein Fahrradgeschäft die Warenwirtschaft gebaut. Wenn bei Ihnen eine Excel-Liste zu groß geworden ist, sprechen Sie uns an.',
        ],
      },
    ],
    examples: ['di-flux', 'bikehaus-freiburg', 'zerin-gold'],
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
        a: `Ja. Gesucht wird hier meist Leistung plus „Offenburg“. Dafür bekommt jede wichtige Leistung eine eigene Seite. Bei bestehenden Websites beginnen wir mit dem Update Standard für ${eur(upd('standard').price)} oder mit einem Relaunch.`,
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung?',
        a: 'Ja, auf Wunsch. Domain, Hosting und laufende Pflege kommen aus einer Hand — Domain und Zugänge laufen aber auf Ihren Namen, damit Sie unabhängig bleiben.',
      },
      {
        q: 'Sind Sie eine Internetagentur aus Offenburg?',
        a: 'Wir sitzen in Freiburg, rund 45 Minuten entfernt, und betreuen Betriebe in Offenburg und der ganzen Ortenau. Das Erstgespräch machen wir bei Ihnen vor Ort; danach stimmen wir uns meist per Video und Telefon ab und kommen vorbei, wenn es sinnvoll ist.',
      },
      {
        q: 'Was kostet eine neue Website oder ein Relaunch in Offenburg?',
        a: `Eine neue Website kostet ab ${eur(WEBSITE_PRICE_FROM)}. Der Relaunch einer bestehenden Seite mit bis zu zehn Seiten kostet im Paket Komplett ${eur(upd('komplett').price)} und ist nach ${upd('komplett').days} Werktagen fertig. Manchmal reicht ein kleineres Update ab ${eur(upd('start').price)}.`,
      },
    ],
    near: ['lahr', 'ortenau', 'emmendingen'],
    seoTitle: 'Webdesign & SEO Offenburg – Webagentur | Breisgau Digital',
  },
  {
    slug: 'lahr',
    h1: ['Webdesign Lahr', 'Webagentur für Websites & SEO in der südlichen Ortenau'],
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
    local: [
      'Lahr liegt dort, wo das Schuttertal in die Rheinebene öffnet: eine lebendige Innenstadt mit Handel und Gastronomie, die zur Chrysanthema im Herbst voller Besucher ist, Gewerbe und Logistik auf dem früheren Flugplatzgelände und viele Handwerks- und Dienstleistungsbetriebe im Umland — von Friesenheim und Kippenheim bis Seelbach, Schuttertal und Ettenheim. Mit dem Europa-Park in der Nachbarschaft kommen Hotels, Pensionen und Ferienwohnungen dazu, deren Gäste meist übers Handy suchen.',
      'Hier zählt, wer bei Google zuerst mit guten Bewertungen erscheint und wessen Website in Sekunden die wichtigsten Fragen beantwortet: Was bieten Sie an, wann haben Sie geöffnet, wie erreicht man Sie? Wir bauen dafür keine Baukasten- oder WordPress-Vorlagen, sondern programmieren jede Website selbst — schnell, sicher und mit Seiten, die auf Suchen wie „Schreiner Lahr“ oder „Homepage erstellen lassen Lahr“ ausgerichtet sind.',
      'Hosting, Updates und kleine Änderungen übernehmen wir auf Wunsch gleich mit, damit Sie sich um nichts kümmern müssen.',
    ],
    sections: [
      {
        h: 'SEO in Lahr: womit wir anfangen',
        p: [
          'Lahr ist groß genug, dass es für die meisten Branchen mehrere Anbieter gibt, und klein genug, dass man sich mit sorgfältiger Arbeit nach vorn schieben kann. Ein Platz lässt sich nicht versprechen. Die Voraussetzungen kann man aber schaffen, und bei vielen Betrieben fehlen sie.',
          'Unsere Reihenfolge für einen Betrieb in Lahr:',
        ],
        list: [
          'Google-Unternehmensprofil prüfen: Kategorie, Zeiten, Leistungen, Fotos, Antworten auf Bewertungen.',
          'Ort eindeutig machen. „Lahr“ gibt es mehrfach, „Lahr/Schwarzwald“ und die Postleitzahl 77933 nur hier.',
          'Aus einer Sammelseite mit allen Leistungen einzelne Seiten machen, für jede wichtige Leistung eine.',
          'Ladezeit auf dem Handy messen und verbessern.',
          'Umlandorte wie Friesenheim, Ettenheim oder Seelbach nennen, wenn Sie dort wirklich arbeiten, am besten mit einem Beispiel.',
        ],
      },
      {
        h: 'Webagentur mit Hosting: was Sie dann nicht mehr selbst tun',
        p: [
          'Viele Betriebe suchen jemanden, der nach dem Start nicht verschwindet. Deshalb gibt es Hosting und Betreuung bei uns in drei Paketen, Laufzeit 12 Monate, ohne Einrichtungsgebühr:',
        ],
        list: [
          `Basis, ${eur(wart('basis').monthly)} im Monat: Hosting auf einem deutschen Server mit SSL, tägliche Backups, Updates und eine Überwachung, die uns bei Ausfällen alarmiert.`,
          `Pflege, ${eur(wart('pflege').monthly)} im Monat: dazu bis zu 30 Minuten Änderungen und ein Bericht zu Besuchern und Suchanfragen.`,
          `Plus, ${eur(wart('plus').monthly)} im Monat: dazu bis zu zwei Stunden Änderungen, eine SEO-Verbesserung im Monat und die Pflege Ihres Google-Profils.`,
        ],
      },
      {
        h: 'Sie haben schon eine WordPress-Seite oder einen Baukasten?',
        p: [
          'Dann muss nicht alles neu. Wir sehen uns im Erstgespräch an, wie die Seite gebaut ist. Läuft WordPress sauber und pflegen Sie dort selbst Inhalte, übernehmen wir nach einem kurzen Check die Wartung. Ist die Seite langsam, voller alter Plugins oder bei einem Baukasten eingesperrt, bauen wir neu und nehmen Texte, Bilder und Adressen mit.',
          'Neue WordPress-Seiten bauen wir nicht. Wer ausdrücklich WordPress möchte, ist bei einer Agentur besser aufgehoben, die jeden Tag damit arbeitet.',
        ],
      },
    ],
    examples: ['bikehaus-freiburg', 'zerin-gold', 'kulturplattform-freiburg'],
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
        a: `Eine neue Firmen-Website kostet ab ${eur(WEBSITE_PRICE_FROM)} zum Festpreis, schriftlich vor Projektstart. Ein Update Ihrer bestehenden Seite beginnt bei ${eur(upd('start').price)}. Hosting mit Betreuung gibt es ab ${eur(wart('basis').monthly)} im Monat.`,
      },
      {
        q: 'Machen Sie Termine vor Ort in Lahr?',
        a: 'Ja, Erstgespräch und Einrichtung gern bei Ihnen im Betrieb.',
      },
      {
        q: 'Machen Sie auch SEO in Lahr?',
        a: `Ja, für neue und bestehende Websites. Bei einer neuen Website ist Local SEO enthalten. Für eine bestehende Seite passt meist das Update Standard für ${eur(upd('standard').price)}, mit Basis-SEO und geprüftem Google-Profil.`,
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung?',
        a: `Ja, ab ${eur(wart('basis').monthly)} im Monat mit Hosting, SSL, täglichen Backups und Updates. Domain und Zugänge laufen auf Ihren Namen, damit Sie unabhängig bleiben.`,
      },
      {
        q: 'Arbeiten Sie als WordPress-Agentur?',
        a: 'Nein. Neue Websites programmieren wir selbst, das spart Plugin-Updates und macht die Seite schneller. Eine bestehende WordPress-Seite übernehmen wir nach einem kurzen Check in die Wartung oder bauen sie neu auf und leiten alte Adressen sauber weiter.',
      },
      {
        q: 'Lohnt sich ein Website-Baukasten für meinen Betrieb in Lahr?',
        a: 'Für einen ersten Auftritt kann ein Baukasten reichen. Wer aber bei Google vor der Konkurrenz aus Lahr und der Ortenau stehen will, stößt schnell an Grenzen: Ladezeit, Seitenstruktur und Ortsbezug lassen sich dort nur begrenzt steuern, und die Seite bleibt an den Anbieter gebunden. Im Erstgespräch sagen wir Ihnen ehrlich, was für Ihren Betrieb sinnvoll ist.',
      },
      {
        q: 'Bauen Sie barrierefreie Websites?',
        a: 'Ja. Wir bauen nach den WCAG-Richtlinien: gute Kontraste, skalierbare Schrift, Tastaturbedienung, Alternativtexte und eine saubere Struktur für Screenreader. Für Online-Shops und bestimmte digitale Dienstleistungen gilt seit Juni 2025 das Barrierefreiheitsstärkungsgesetz; ob und wie es Sie betrifft, besprechen wir im Erstgespräch — ohne Rechtsberatung zu ersetzen.',
      },
      {
        q: 'Betreuen Sie auch Friesenheim, Ettenheim oder Seelbach?',
        a: 'Ja, die ganze südliche Ortenau, auch Kippenheim, Mahlberg, Schwanau, Meißenheim und das Schuttertal.',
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
    local: [
      'Am Titisee und im Hochschwarzwald hängt fast alles am Tourismus: Hotels, Pensionen, Ferienwohnungen, Restaurants und Läden an der Seestraße. Gäste wählen nach Bildern und Bewertungen, auf Google und in Buchungsportalen.',
      'In Neustadt, der Kernstadt an der Gutach, sieht es anders aus. Hier versorgen Handel, Handwerk, Praxen und Dienstleister die Orte ringsum. Ihre Kundschaft sucht nicht nach Ausflugszielen, sondern nach einem Termin in den nächsten Tagen.',
      'Für beide bauen wir Websites: schnell auch bei schwachem Empfang, klar gegliedert und so, dass die Anfrage direkt bei Ihnen ankommt.',
    ],
    sections: [
      {
        h: 'Direkt gebucht: was eine eigene Website für Gastgeber bringt',
        p: [
          'Die meisten Gäste entdecken eine Unterkunft auf einem Portal. Viele suchen danach aber den Namen bei Google, um mehr Bilder zu sehen oder günstiger zu buchen. Finden sie dann keine eigene Website, buchen sie eben über das Portal, und Sie zahlen Provision für einen Gast, der Sie schon gefunden hatte.',
          'Eine gute Gastgeber-Seite braucht nicht viel, das aber vollständig:',
        ],
        list: [
          'Zimmer oder Wohnungen mit echten Fotos, Größe, Betten und Ausstattung.',
          'Preise nach Saison, Kurtaxe und was im Preis enthalten ist.',
          'Eine Anfrage mit Datum und Personenzahl, die auf dem Handy in einer Minute ausgefüllt ist.',
          'Anreise mit dem Zug und mit dem Auto, auch bei Schnee.',
          'Antworten auf die häufigsten Fragen: Hund, Kinderbett, Skikeller, Ladestation.',
        ],
      },
      {
        h: 'SEO in Titisee-Neustadt: für Gäste und für Einheimische',
        p: [
          'Der Ort hat zwei Gesichter. In Titisee suchen Urlauber, die den Ort kaum kennen: „Restaurant Titisee“, „Ferienwohnung am See“. In Neustadt suchen Leute, die hier wohnen: Friseur, Autowerkstatt, Steuerberater. Wer beide erreichen will, braucht Seiten für beide.',
          'Dazu kommt die Jahreszeit. Was im Januar gesucht wird, ist im Juli uninteressant. Winter- und Sommerangebote gehören auf eigene Seiten, die das ganze Jahr online bleiben. Wer sie jedes Jahr neu anlegt, fängt bei Google jedes Mal von vorn an.',
        ],
      },
      {
        h: 'Löffingen, Hinterzarten, Schluchsee: unterwegs im Hochschwarzwald',
        p: [
          'Termine machen wir im ganzen Hochschwarzwald, auch in Löffingen, Lenzkirch, Breitnau, Feldberg, Eisenbach und Friedenweiler. Für Handwerker, die in all diesen Orten arbeiten, bauen wir eine Website, die das Einzugsgebiet deutlich zeigt, mit Aufträgen und Bildern aus der Gegend.',
        ],
      },
    ],
    examples: ['kulturplattform-freiburg', 'praxis-gueltekin'],
    focus: ['sh', 'cards', 'web', 'abo'],
    angles: {
      sh: 'Self-Check-in per Code, Heizung nach Belegung und Meldungen bei offenem Fenster — für Ferienwohnungen ohne Anreise am Abend.',
      cards: 'Karte in der Ferienwohnung oder am Tisch — Gäste bewerten noch während des Urlaubs.',
      web: 'Eigene Website mit Zimmern, Preisen und Direktanfrage — weniger Provision an Buchungsportale.',
      abo: 'Hosting, Updates, Backups und kleine Änderungen zum festen Monatspreis — Ihre Website bleibt aktuell und sicher.',
    },
    faqs: [
      {
        q: 'Betreuen Sie auch Hinterzarten, Schluchsee oder Lenzkirch?',
        a: 'Ja, der Hochschwarzwald gehört zu unserem Gebiet für Termine vor Ort.',
      },
      {
        q: 'Was kostet eine Website für eine Ferienwohnung oder ein Gasthaus im Hochschwarzwald?',
        a: `Eine neue Website kostet ab ${eur(WEBSITE_PRICE_FROM)} zum Festpreis, mit Zimmern oder Speisekarte, Bildern, Anfahrt und Direktanfrage. Weitere Sprachen für Gäste aus Frankreich oder den Niederlanden kalkulieren wir nach dem kostenlosen Erstgespräch.`,
      },
      {
        q: 'Machen Sie auch SEO in Titisee-Neustadt?',
        a: 'Ja. Wir klären zuerst, ob Sie Urlauber, Einheimische oder beide erreichen möchten, und richten Texte und Google-Profil danach aus. Bei einer neuen Website ist das im Preis enthalten.',
      },
      {
        q: 'Sind Sie Webdesigner aus Titisee-Neustadt?',
        a: 'Wir sitzen in Freiburg, gut 35 Minuten entfernt, und kommen zum Erstgespräch zu Ihnen. Danach geht das meiste per Telefon und Video.',
      },
      {
        q: 'Kann ich Preise und freie Zeiten selbst eintragen?',
        a: 'Ja. Auf Wunsch bekommen Sie einen einfachen Zugang, über den Sie Preise, Zeiten und Bilder selbst ändern.',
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
    local: [
      'Im Schwarzwald leben viele Betriebe von zwei Dingen: Gästen und Präzision. Hotels, Ferienwohnungen und Gasthäuser rund um Titisee, Schluchsee und Triberg werden auf dem Handy gefunden, verglichen und gebucht — wer eine eigene Website mit Direktanfrage hat, zahlt weniger Provision an Portale.',
      'Und zwischen Furtwangen, St. Georgen und Schramberg sitzen Feinmechanik, Uhren- und Zulieferbetriebe, die Fachkräfte und Kunden weit über die Region hinaus erreichen müssen: mit einer Website, die Leistungen, Referenzen und Stellenangebote klar zeigt.',
      'Im Hochschwarzwald kommen wir persönlich vorbei; im Schwarzwald-Baar-Kreis starten wir meist per Video und kommen zu Terminen, wenn es sinnvoll ist.',
    ],
    sections: [
      {
        h: 'St. Georgen, Furtwangen, Triberg: Websites für Technik und Uhrenregion',
        p: [
          'Rund um Furtwangen und St. Georgen sitzen Betriebe, die weltweit liefern und in der eigenen Stadt kaum jemandem auffallen. Ihre Website wird von Einkäufern gelesen, oft auf Englisch, und von Absolventen der Hochschule Furtwangen, die eine Stelle suchen. Diese Leute brauchen Fakten: Verfahren, Toleranzen, Stückzahlen, Ansprechpartner.',
          'In Triberg und Schonach ist es umgekehrt. Dort kommen Gäste wegen Wasserfall und Kuckucksuhr und bleiben vielleicht eine Stunde. Läden und Gasthäuser müssen in dieser Stunde auf dem Handy gefunden werden.',
        ],
      },
      {
        h: 'Königsfeld, Blumberg, Donaueschingen: gefunden werden auf der Baar',
        p: [
          'Königsfeld ist Kurort, Blumberg kennt man wegen der Sauschwänzlebahn, Donaueschingen wegen der Donauquelle. Die Betriebe dort leben trotzdem überwiegend von Kunden aus der Umgebung. Für sie lohnt sich eine Website, die Leistung und Ort verbindet, zum Beispiel „Heizungsbau Blumberg“ oder „Physiotherapie Königsfeld“, und die auch Villingen-Schwenningen als nächstes Zentrum mitdenkt.',
          'Hier arbeiten wir meist per Video. Das hat sich bewährt: Wir teilen den Bildschirm, Sie sehen den Entwurf und sagen, was nicht passt.',
        ],
      },
      {
        h: 'Eine Website für mehrere Täler',
        p: [
          'Im Schwarzwald liegen zwischen zwei Aufträgen schnell vierzig Kilometer. Ob Ihre Website in einem Ort erscheint, hängt davon ab, ob sie etwas über Ihre Arbeit dort sagt. So gehen wir vor:',
        ],
        list: [
          'Zuerst die zwei, drei Orte, aus denen heute schon Kunden kommen.',
          'Für jeden davon eine Seite mit eigenem Text, Bildern und einem Auftrag von dort.',
          'Weitere Orte erst, wenn es etwas zu erzählen gibt. Seiten, auf denen nur der Name wechselt, wertet Google als Spam.',
        ],
      },
    ],
    examples: ['di-flux', 'bikehaus-freiburg', 'kulturplattform-freiburg'],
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
        a: `Eine neue Firmen-Website kostet ab ${eur(WEBSITE_PRICE_FROM)}, ein Homepage-Update ab ${eur(upd('start').price)}, beides zum Festpreis. Sprachen, Buchungsanfrage oder Shop kalkulieren wir nach dem kostenlosen Erstgespräch.`,
      },
      {
        q: 'Machen Sie auch SEO im Schwarzwald?',
        a: 'Ja. Gesucht wird meist mit Ortsnamen, etwa „Ferienwohnung Triberg“ oder „Schreinerei St. Georgen“. Darauf richten wir Seiten und Google-Profil aus.',
      },
      {
        q: 'Können Sie eine bestehende Website modernisieren?',
        a: 'Ja. Viele Seiten im Schwarzwald sind zehn Jahre alt und auf dem Handy kaum lesbar. Je nach Zustand reicht ein Homepage-Update zum Festpreis, oder wir bauen neu — das sagen wir Ihnen ehrlich im Erstgespräch.',
      },
      {
        q: 'Wie läuft die Zusammenarbeit per Video ab?',
        a: 'Nach einem ersten Telefonat treffen wir uns per Video, sehen gemeinsam Ihre Website an und klären, was sie leisten soll. Angebot und Entwurf bekommen Sie schriftlich und als Link zum Ausprobieren.',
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
    local: [
      'Die Ortenau ist ein Landkreis mit vielen kleinen und mittleren Betrieben: Handwerk im Kinzigtal, Handel und Dienstleister in Offenburg und Lahr, Gastronomie und Ferienunterkünfte am Schwarzwaldrand.',
      'Wer hier nach einer Webagentur sucht, findet oft Anbieter aus Stuttgart oder Freiburg, die den Landkreis nur auf dem Papier bedienen. Wir kommen für das Erstgespräch zu Ihnen, bauen die Website individuell statt aus einem Baukasten und sorgen dafür, dass sie bei Suchen wie „Webdesign Ortenau“ oder „Webagentur Ortenaukreis“ überhaupt auftaucht: mit eigener Seitenstruktur, Texten mit Ortsbezug und einem gepflegten Google-Unternehmensprofil.',
    ],
    sections: [
      {
        h: 'SEO in der Ortenau: ein Landkreis, viele Orte',
        p: [
          'Kaum jemand sucht „Schreiner Ortenaukreis“. Gesucht wird mit dem Ort: Offenburg, Lahr, Kehl, Achern, Oberkirch. Eine Website für die ganze Ortenau braucht deshalb einen klaren Hauptort und dazu Seiten für die Orte, in denen Sie wirklich arbeiten.',
          'So teilt sich der Kreis aus unserer Sicht auf:',
        ],
        list: [
          'Offenburg und Umgebung: viel Wettbewerb, hier zählen Leistungsseiten und Bewertungen.',
          'Lahr und der Süden: weniger Anbieter, mit guten Inhalten eher erreichbar.',
          'Kehl: Kundschaft aus Straßburg, hier lohnt sich eine französische Version.',
          'Kinzigtal mit Gengenbach, Haslach und Hausach: Handwerk und Gäste, oft mit schwachem Empfang unterwegs.',
          'Achern, Oberkirch und das Renchtal: Obst, Wein, Brennereien, Direktverkauf.',
        ],
      },
      {
        h: 'Online-Shop für Betriebe in der Ortenau',
        p: [
          'Hofladen, Brennerei, Weingut oder Fachgeschäft: Ein Shop lohnt sich, wenn Kunden heute schon anrufen und fragen, ob Sie verschicken. Wir klären zuerst drei Fragen. Wer packt die Pakete? Woher kommt der Bestand? Und wie bekommt der Kunde seine Rechnung?',
          'Danach bauen wir nur, was Sie brauchen. Bei einem Fahrradgeschäft waren das Bestand, Verleih und Bezahlung in einem System, bei einem anderen reichte ein Schaufenster mit rund 90 Rädern, die man ansehen und vor Ort kaufen kann.',
        ],
      },
    ],
    examples: ['karaarslan-bike', 'bikehaus-freiburg', 'zerin-gold'],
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
        a: `Ja. Wir beginnen mit dem Ort, an dem Sie sitzen, und bauen von dort aus. Laufend betreuen wir SEO und Google-Profil im Paket Plus für ${eur(wart('plus').monthly)} im Monat.`,
      },
      {
        q: 'Können Sie einen Online-Shop für meinen Betrieb bauen?',
        a: 'Ja. Ob kleiner Shop mit wenigen Produkten oder Anbindung an Ihre Warenwirtschaft — Umfang und Festpreis nennen wir schriftlich, bevor wir anfangen.',
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung?',
        a: `Ja, ab ${eur(wart('basis').monthly)} im Monat, Laufzeit 12 Monate. Domain und Zugänge laufen auf Ihren Namen, damit Sie unabhängig bleiben.`,
      },
      {
        q: 'Was kostet eine Website in der Ortenau?',
        a: `Eine neue Firmen-Website kostet ab ${eur(WEBSITE_PRICE_FROM)} zum Festpreis, ein Update Ihrer bestehenden Seite ab ${eur(upd('start').price)}. Für Online-Shops nennen wir den Preis nach dem kostenlosen Erstgespräch.`,
      },
    ],
    near: ['offenburg', 'lahr', 'emmendingen'],
    seoTitle: 'Webdesign & SEO Ortenau – Webagentur | Breisgau Digital',
  },
];

export function townBySlug(slug: string): Town | undefined {
  return TOWNS.find((t) => t.slug === slug);
}
