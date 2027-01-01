import { WEBSITE_PRICE_FROM, formatAmount } from './company.data';
import { UPDATE_PACKAGES } from './homepage-update.data';
import { MAINTENANCE_PLANS } from './maintenance.data';

/**
 * Eigene Seiten für einzelne Leistungen in Freiburg, nur auf Deutsch:
 * /de/seo-freiburg, /de/webentwicklung-freiburg, /de/online-shop-erstellen-freiburg,
 * /de/website-relaunch-freiburg.
 *
 * Seit 15.11.2026: vorher stand alles auf /leistungen, und wer „Website
 * Relaunch Freiburg" oder „SEO Freiburg" suchte, fand keine Seite, die genau
 * das sagt. Jede Seite hat eigene Texte aus eigener Arbeit — keine Vorlage mit
 * getauschtem Stichwort. Preise nur, wo der Katalog sie kennt; für Shops und
 * SEO gibt es keinen Katalogpreis, also steht dort „nach dem Erstgespräch".
 */

export interface DienstSection {
  h: string;
  p: string[];
  list?: string[];
}

export interface Dienst {
  slug: 'seo-freiburg' | 'webentwicklung-freiburg' | 'online-shop-erstellen-freiburg' | 'website-relaunch-freiburg';
  /** Kurzer Name für Verweise und Breadcrumb. */
  name: string;
  seoTitle: string;
  description: string;
  /** H1 in zwei Zeilen: erst der Suchbegriff, dann das Versprechen. */
  h1: [string, string];
  intro: string;
  sections: DienstSection[];
  faqs: { q: string; a: string }[];
  /** Ratgeber-Artikel und Referenzen, auf die die Seite verweist. */
  articles: string[];
  projects: string[];
  keywords: string[];
}

const eur = (n: number) => `${formatAmount(n, 'de')} €`;
const upd = (id: string) => UPDATE_PACKAGES.find((u) => u.id === id)!;
const wart = (id: string) => MAINTENANCE_PLANS.find((m) => m.id === id)!;

export const DIENSTE: Dienst[] = [
  {
    slug: 'seo-freiburg',
    name: 'SEO Freiburg',
    seoTitle: 'SEO Freiburg: lokal bei Google gefunden werden | Breisgau Digital',
    description:
      'Lokale Suchmaschinenoptimierung für Betriebe in Freiburg: Website, Google-Unternehmensprofil, Ortsseiten und Bewertungen. Ehrlich, ohne Ranking-Versprechen.',
    h1: ['SEO Freiburg', 'damit Sie gefunden werden, wenn man in der Nähe sucht'],
    intro:
      'Wer „Friseur Freiburg" oder „Steuerberater in der Nähe" sucht, entscheidet in Sekunden. Lokales SEO sorgt dafür, dass Ihr Betrieb dann auftaucht — mit einer Website, die Google versteht, einem gepflegten Google-Unternehmensprofil und Bewertungen, die echt sind. Wir sitzen in Freiburg und kommen für das Erstgespräch gern vorbei.',
    sections: [
      {
        h: 'Was lokales SEO für einen Betrieb bedeutet',
        p: [
          'Es gibt drei Stellen, an denen ein Betrieb bei der lokalen Suche sichtbar wird: die Karte mit den drei Einträgen, die normalen Suchergebnisse und — immer öfter — die Antworten, die Google und KI-Assistenten direkt anzeigen. Alle drei hängen an denselben Dingen.',
        ],
        list: [
          'Eine Website, die schnell lädt, sich auf dem Handy bedienen lässt und klar sagt, was Sie anbieten und wo.',
          'Ein vollständiges Google-Unternehmensprofil: Leistungen, Öffnungszeiten, Fotos, Antworten auf Bewertungen — und alle Angaben stimmen mit der Website überein.',
          'Einheitliche Einträge in Verzeichnissen: Name, Adresse und Telefonnummer überall gleich geschrieben.',
          'Echte Bewertungen von Kunden, die man im richtigen Moment fragt.',
          'Eigene Seiten für die Orte, in denen Sie arbeiten, mit Text zu diesem Ort und nicht mit einem Muster, in dem nur der Name getauscht wurde.',
        ],
      },
      {
        h: 'Was bei uns zu jeder Website gehört',
        p: [
          'Local SEO ist bei uns kein Zusatzpaket, das man nachträglich bucht. Es steckt in der Arbeit: saubere Seitenstruktur, Titel und Beschreibungen für jede Seite, Texte mit Ortsbezug, schnelle Ladezeiten, korrekt ausgezeichnete Firmendaten und eine Website, die Google ohne Umwege lesen kann.',
          'Alle unsere Seiten werden vorab fertig erzeugt. Google bekommt den vollständigen Inhalt, ohne dass erst Skripte laufen müssen — und Besucher sehen die Seite sofort.',
        ],
      },
      {
        h: 'SEO für eine bestehende Website',
        p: [
          'Wenn Sie schon eine Website haben, fangen wir nicht von vorn an. Wir sehen uns im Erstgespräch an, was Google von Ihrer Seite sieht, wie Ihr Profil dasteht und wo die größte Lücke ist. Dafür gibt es zwei Wege:',
        ],
        list: [
          `Homepage-Update Standard, ${eur(upd('standard').price)}: bis zu fünf Seiten neu gestaltet, Basis-SEO, Google-Unternehmensprofil geprüft und aktualisiert. Fertig in ${upd('standard').days} Werktagen.`,
          `Homepage-Update Komplett, ${eur(upd('komplett').price)}: Relaunch mit bis zu zehn Seiten, Ratgeber-Bereich, zwei Orts-Landingpages und Abstimmung von Google-Profil und Verzeichniseinträgen.`,
          `Laufend: im Wartungspaket Plus (${eur(wart('plus').monthly)} im Monat) gehören eine SEO-Verbesserung pro Monat und die Pflege Ihres Google-Unternehmensprofils dazu.`,
        ],
      },
      {
        h: 'Was wir nicht versprechen',
        p: [
          'Niemand außer Google entscheidet über Platz eins, und wer Ihnen einen Platz garantiert, verkauft Ihnen etwas, das er nicht halten kann. Was wir zusagen: dass Ihre Website die Voraussetzungen erfüllt, dass Ihr Profil vollständig ist und dass Sie vor und nach der Arbeit nachlesen können, was sich geändert hat.',
          'Ergebnisse brauchen Zeit. Eine neue Seite wird in Wochen bis Monaten sichtbar, nicht in Tagen. Dafür bleibt sie, wenn sie sauber gebaut ist.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Was kostet SEO in Freiburg?',
        a: `Es gibt keinen Pauschalpreis für „SEO". Bei einer neuen Website ist Local SEO im Festpreis enthalten (Website ab ${eur(WEBSITE_PRICE_FROM)}). Für eine bestehende Website gibt es die Homepage-Updates ab ${eur(upd('start').price)}; laufende Betreuung mit SEO-Verbesserungen kostet im Paket Plus ${eur(wart('plus').monthly)} im Monat.`,
      },
      {
        q: 'Wie lange dauert es, bis ich bei Google besser stehe?',
        a: 'Bei einer neuen oder überarbeiteten Seite meist einige Wochen bis wenige Monate. Das hängt davon ab, wie umkämpft Ihr Begriff ist und wie viele echte Bewertungen Ihr Profil hat. Eine feste Zusage geben wir nicht.',
      },
      {
        q: 'Brauche ich ein Google-Unternehmensprofil?',
        a: 'Für die Karte mit den drei Einträgen ja. Es ist kostenlos, braucht aber Pflege: aktuelle Öffnungszeiten, Fotos, Leistungen und Antworten auf Bewertungen. Wir richten es ein oder prüfen es und gleichen es mit Ihrer Website ab.',
      },
      {
        q: 'Machen Sie auch SEO für Betriebe außerhalb von Freiburg?',
        a: 'Ja, im Breisgau, in der Ortenau, im Markgräflerland und im Schwarzwald persönlich, im übrigen Baden-Württemberg per Video. Ortsseiten gibt es zum Beispiel für Emmendingen, Lahr, Offenburg und Lörrach.',
      },
      {
        q: 'Schreiben Sie auch die Texte?',
        a: 'Ja. Bei einer neuen Website ist das im Festpreis enthalten, bei den Update-Paketen kostet es einen Aufpreis, den wir vorher nennen. Die Inhalte kommen von Ihnen, denn Sie kennen Ihre Kundschaft: Stichpunkte genügen. Wir bringen sie in die Form, die bei Google und auf dem Handy funktioniert.',
      },
    ],
    articles: ['local-seo-suedbaden', 'website-kosten-freiburg', 'fallstudie-bikehaus-freiburg'],
    projects: ['bikehaus-freiburg', 'dj-veys', 'praxis-gueltekin'],
    keywords: ['SEO Freiburg', 'Local SEO Freiburg', 'Suchmaschinenoptimierung Freiburg', 'Google Unternehmensprofil Freiburg', 'SEO Agentur Freiburg'],
  },
  {
    slug: 'webentwicklung-freiburg',
    name: 'Webentwicklung Freiburg',
    seoTitle: 'Webentwicklung Freiburg: Web-Apps und Software',
    description:
      'Webentwicklung in Freiburg: Web-Apps, Kundenbereiche, Buchung und Warenwirtschaft, selbst programmiert mit Angular und .NET. Mit Beispielen aus der Praxis.',
    h1: ['Webentwicklung Freiburg', 'Software im Browser, die zu Ihrem Ablauf passt'],
    intro:
      'Manchmal reicht eine Website nicht. Dann geht es um Bestand, Buchungen, Arbeitszeiten oder Kundendaten und um die Excel-Liste, die inzwischen drei Leute gleichzeitig öffnen wollen. Wir programmieren Web-Anwendungen für Betriebe in Freiburg und Südbaden: im Browser bedienbar, ohne Installation, auf Ihren Ablauf zugeschnitten.',
    sections: [
      {
        h: 'Was wir entwickeln',
        p: ['Webentwicklung ist ein weites Wort. Diese Dinge haben wir gebaut und betreuen sie zum Teil bis heute:'],
        list: [
          'Warenwirtschaft und Verleih: Ankauf, Bestand, Verkauf, Mietvertrag und Online-Zahlung in einem System, bei Bikehaus Freiburg.',
          'Online-Showroom: rund 90 Räder mit echtem Bestand auf der Website, gepflegt in einer eigenen Verwaltung, bei Karaarslan Bike in Lünen.',
          'Rechner und Live-Daten: aktuelle Edelmetallpreise und vier Rechner für Gold und Silber, bei Zerin Gold in Freiburg.',
          'Redaktionssystem: Veranstaltungen, Kurse und Newsletter mit doppelter Anmeldebestätigung, bei der Kulturplattform Freiburg.',
          'Zeiterfassung: Prüfung von Pausen, Höchstarbeitszeit und Jugendschutz, im Team bei der Dicom GmbH entwickelt.',
        ],
      },
      {
        h: 'Wann sich eigene Software lohnt und wann nicht',
        p: [
          'Für Buchhaltung, E-Mail oder eine einfache Terminbuchung gibt es gute fertige Programme. Die nachzubauen wäre Geldverschwendung, und das sagen wir dann auch. Eigene Software lohnt sich, wenn einer dieser Sätze auf Sie zutrifft:',
        ],
        list: [
          'Wir tippen dieselben Daten in zwei oder drei Programme.',
          'Nur eine Person weiß, wie die Liste funktioniert.',
          'Das fertige Programm kann achtzig Prozent, und um den Rest arbeiten wir jeden Tag herum.',
          'Kunden rufen an, um etwas zu erfragen, das sie selbst nachsehen könnten.',
        ],
      },
      {
        h: 'Womit wir programmieren',
        p: [
          'Im Browser arbeiten wir meist mit Angular und TypeScript, auf dem Server mit .NET oder Node.js, dahinter eine SQL-Datenbank. Das sind verbreitete Werkzeuge. Ein anderer Entwickler findet sich darin zurecht, falls Sie eines Tages wechseln möchten.',
          'Öffentliche Seiten liefern wir fertig aus, damit Google den ganzen Inhalt sieht. Interne Bereiche liegen hinter einer Anmeldung und haben in der Suche nichts verloren.',
        ],
      },
      {
        h: 'So läuft ein Projekt ab',
        p: ['Bei Software ist das Risiko größer als bei einer Website, weil man vorher nicht alles weiß. Deshalb bauen wir in Stufen:'],
        list: [
          'Wir sehen uns den Ablauf bei Ihnen im Betrieb an, am besten an einem normalen Arbeitstag.',
          'Sie bekommen ein schriftliches Angebot für die erste Stufe, die für sich allein schon nützlich ist.',
          'Sie probieren früh aus, mit echten Daten und nicht mit einer Präsentation.',
          'Erst wenn die erste Stufe im Alltag läuft, entscheiden Sie über die nächste.',
        ],
      },
      {
        h: 'Schnittstellen zu dem, was Sie schon haben',
        p: [
          'Selten fängt ein Betrieb bei null an. Bei Bikehaus Freiburg laufen Zahlungen über Mollie, und der Bestand wird alle vier Stunden mit Kleinanzeigen abgeglichen. Ob sich Ihr Kassensystem, Ihre Buchhaltung oder Ihr Lieferant anbinden lässt, hängt davon ab, ob es dort eine Schnittstelle gibt. Das prüfen wir vor dem Angebot, damit es nachher keine Überraschung gibt.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Was ist der Unterschied zwischen Webdesign und Webentwicklung?',
        a: 'Webdesign legt fest, wie eine Seite aussieht und wie man sich darin zurechtfindet. Webentwicklung ist die Programmierung dahinter: Datenbank, Anmeldung, Berechnungen, Schnittstellen. Bei uns kommt beides aus einer Hand.',
      },
      {
        q: 'Was kostet eine Web-App?',
        a: `Dafür gibt es keinen Listenpreis, weil der Umfang sehr verschieden ist. Eine Firmen-Website beginnt bei ${eur(WEBSITE_PRICE_FROM)}, eine Anwendung mit Datenbank und Anmeldung liegt darüber. Nach dem kostenlosen Erstgespräch bekommen Sie ein schriftliches Angebot mit Festpreis.`,
      },
      {
        q: 'Wem gehört der Quellcode?',
        a: 'Ihnen. Domain, Konten, Daten und Quellcode laufen auf Ihren Namen. Wenn Sie zu jemand anderem wechseln, nehmen Sie alles mit.',
      },
      {
        q: 'Übernehmen Sie eine Anwendung, die jemand anderes programmiert hat?',
        a: 'Oft ja, nach einem Blick in den Code. Wenn sich eine Anwendung nicht sinnvoll weiterführen lässt, sagen wir das, bevor Kosten entstehen.',
      },
      {
        q: 'Arbeiten Sie auch mit anderen Agenturen zusammen?',
        a: 'Ja. Wenn eine Werbeagentur das Design liefert und jemanden für die Programmierung sucht, übernehmen wir diesen Teil.',
      },
    ],
    articles: ['fallstudie-bikehaus-freiburg', 'wordpress-baukasten-oder-individuell', 'homepage-erstellen-lassen-ablauf'],
    projects: ['bikehaus-freiburg', 'di-flux', 'kulturplattform-freiburg', 'karaarslan-bike'],
    keywords: ['Webentwicklung Freiburg', 'Web-App entwickeln lassen', 'Programmierer Freiburg', 'Softwareentwicklung Freiburg', 'Webentwicklung Agentur'],
  },
  {
    slug: 'online-shop-erstellen-freiburg',
    name: 'Online-Shop erstellen',
    seoTitle: 'Online-Shop erstellen lassen in Freiburg | Breisgau Digital',
    description:
      'Online-Shop, Showroom und Buchungssystem für Betriebe in Freiburg: selbst programmiert, mit Bezahlung und Verwaltung. Persönlich vor Ort.',
    h1: ['Online-Shop erstellen lassen in Freiburg', 'passend zu Ihrem Betrieb, nicht zum Baukasten'],
    intro:
      'Ein Shop ist mehr als Produktseiten mit Warenkorb. Er muss mit dem zusammenarbeiten, was im Betrieb ohnehin passiert: Bestand, Preise, Abholung, Versand, Rechnungen. Wir bauen Shops, Online-Showrooms und Buchungssysteme für Betriebe in Freiburg und Südbaden — und erklären vorher, was davon Sie wirklich brauchen.',
    sections: [
      {
        h: 'Shop, Showroom oder Buchung?',
        p: [
          'Nicht jeder Betrieb will online verkaufen. Manche wollen zeigen, was da ist, und im Laden verkaufen. Andere wollen Termine oder Mieten online annehmen. Wir fangen mit der Frage an, was der Kunde am Ende tun soll:',
        ],
        list: [
          'Online-Showroom: Der echte Bestand steht ohne Zwischenschritt online. Was im Laden eingebucht wird, ist auf der Website zu sehen — so bei Karaarslan Bike in Lünen.',
          'Shop mit Bezahlung: Kunden bestellen und zahlen online, Sie liefern oder halten zur Abholung bereit.',
          'Buchung und Verleih: Verfügbarkeit prüfen, Zubehör wählen, online bezahlen. Die Buchung landet in Ihrer Verwaltung zur Freigabe — so beim Online-Verleih von Bikehaus Freiburg.',
          'Termine: ein Kalender, in dem nie ein Termin doppelt vergeben wird.',
        ],
      },
      {
        h: 'Warum nicht einfach ein Baukasten?',
        p: [
          'Ein Baukasten ist im ersten Jahr billig. Er wird teuer, sobald der Betrieb etwas braucht, das er nicht kann: einen Bestand, der sich mit der Kasse abgleicht, mehrere Sprachen mit eigenen Adressen, eine Rechnung im richtigen Format. Und wer umziehen will, stellt fest, dass die Seite dem Anbieter gehört.',
          'Wir programmieren jede Seite selbst. Domain, Zugänge und Inhalte laufen auf Ihren Namen, und Sie zahlen keine Gebühr pro Verkauf an einen Plattformbetreiber.',
        ],
      },
      {
        h: 'Was ein Shop bei uns umfasst',
        p: ['Die Bausteine, die wir je nach Betrieb zusammenstellen:'],
        list: [
          'Produkt- oder Bestandsseiten, die bei Google gefunden werden: eigene Adresse, eigener Titel, Fotos, Beschreibung.',
          'Bezahlung über einen etablierten Anbieter, Abholung oder Versand.',
          'Eine Verwaltung, in der Sie Sortiment, Preise und Bestellungen selbst pflegen — ohne uns für jede Änderung anzurufen.',
          'Mehrere Sprachen, wenn Ihre Kundschaft sie braucht; jede mit eigener Adresse.',
          'Impressum, Datenschutz, AGB und Widerrufsbelehrung in der Form, die der Gesetzgeber verlangt.',
        ],
      },
      {
        h: 'Was es kostet',
        p: [
          `Eine kompakte Firmen-Website beginnt bei ${eur(WEBSITE_PRICE_FROM)} zum Festpreis. Ein Shop, eine Buchung oder ein Verleih ist darüber hinaus eigene Software, deren Umfang sehr verschieden sein kann. Deshalb kalkulieren wir ihn erst nach dem kostenlosen Erstgespräch einzeln — schriftlich und bevor wir anfangen.`,
          'Danach fallen Domain und Hosting an, meist wenige Euro im Monat. Wartung gibt es auf Wunsch zum festen Monatspreis, Laufzeit 12 Monate.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Was kostet ein Online-Shop in Freiburg?',
        a: `Das hängt vom Umfang ab: Zahl der Produkte, Bezahlarten, Versand oder Abholung, Sprachen, Anbindung an Ihre Kasse oder Warenwirtschaft. Die Basis ist eine Firmen-Website ab ${eur(WEBSITE_PRICE_FROM)}; den Shop selbst kalkulieren wir nach dem kostenlosen Erstgespräch schriftlich zum Festpreis.`,
      },
      {
        q: 'Kann ich Produkte und Preise selbst ändern?',
        a: 'Ja. Sie bekommen eine Verwaltung, in der Sie Sortiment, Preise, Fotos und Bestellungen pflegen. Wie viel Sie selbst machen wollen, entscheiden Sie; auf Wunsch übernehmen wir es im Wartungspaket.',
      },
      {
        q: 'Welche Zahlungsarten sind möglich?',
        a: 'Über einen etablierten Zahlungsanbieter lassen sich je nach Betrieb Karte, PayPal, SEPA und Sofortüberweisung einbinden. Beim Verleih von Bikehaus Freiburg läuft die Bezahlung über Mollie. Welche Anbieter passen, klären wir im Erstgespräch.',
      },
      {
        q: 'Muss ich mich um Recht und Datenschutz kümmern?',
        a: 'Wir richten die Pflichtseiten und die Einwilligung für die Besucherstatistik ein. Die Texte für AGB und Widerruf lässt man am besten einmal juristisch prüfen — das sagen wir Ihnen ehrlich dazu.',
      },
      {
        q: 'Kann ich meinen bestehenden Bestand übernehmen?',
        a: 'In der Regel ja. Wenn Ihre Daten in einer Tabelle oder Kassensoftware liegen, schauen wir im Erstgespräch an, wie sie sich einlesen oder abgleichen lassen.',
      },
    ],
    articles: ['fallstudie-bikehaus-freiburg', 'barrierefreie-website-freiburg', 'website-kosten-freiburg'],
    projects: ['bikehaus-freiburg', 'karaarslan-bike'],
    keywords: ['Online-Shop erstellen lassen Freiburg', 'Shop erstellen Freiburg', 'Online-Verleih Website', 'Webshop Freiburg', 'Buchungssystem Website'],
  },
  {
    slug: 'website-relaunch-freiburg',
    name: 'Website-Relaunch',
    seoTitle: 'Website-Relaunch in Freiburg zum Festpreis | Breisgau Digital',
    description: `Website überarbeiten oder neu bauen: Update ab ${eur(UPDATE_PACKAGES[0].price)}, Relaunch zum Festpreis, ohne Ihre Google-Platzierungen zu verlieren.`,
    h1: ['Website-Relaunch in Freiburg', 'zum Festpreis, ohne Ihre Google-Platzierungen zu verlieren'],
    intro:
      'Ihre Website ist da, aber sie lädt langsam, lässt sich auf dem Handy schlecht bedienen oder sieht aus wie vor zehn Jahren? Dann ist ein Relaunch der richtige Schritt — oder ein Update, das weniger kostet. Wir sagen Ihnen im Erstgespräch ehrlich, welches von beiden sich bei Ihnen lohnt.',
    sections: [
      {
        h: 'Update oder Neubau?',
        p: [
          'Die meisten Seiten müssen nicht komplett neu. Wenn das Grundgerüst trägt, überarbeiten wir, was Besucher und Google sehen: Texte, Bilder, Handy-Ansicht, Titel und Beschreibungen. Drei Pakete, alle zum Festpreis und kein Abo:',
        ],
        list: [
          `Update Start, ${eur(upd('start').price)}, fertig in ${upd('start').days} Werktagen: bis zu drei Seiten inhaltlich aktualisiert, Handy-Ansicht geprüft, SSL, Impressum und Datenschutz auf Stand.`,
          `Update Standard, ${eur(upd('standard').price)}, fertig in ${upd('standard').days} Werktagen: bis zu fünf Seiten neu gestaltet, schnell und mobil, Basis-SEO, Google-Profil geprüft, zwei Korrekturrunden.`,
          `Update Komplett, ${eur(upd('komplett').price)}, fertig in ${upd('komplett').days} Werktagen: bis zu zehn Seiten, Ratgeber-Bereich, zwei Ortsseiten, vier Wochen Nachbetreuung.`,
          `Neue Website: ab ${eur(WEBSITE_PRICE_FROM)}, wenn das Alte nicht mehr trägt.`,
        ],
      },
      {
        h: 'Wann wir zum Neubau raten',
        p: ['Es gibt Fälle, in denen ein Update Geld verbrennt. Dann sagen wir das:'],
        list: [
          'Die Seite hängt an einem Baukasten, der das Gewünschte nicht kann: Buchung, Shop, mehrere Sprachen.',
          'Niemand hat mehr Zugang zum System, oder es bekommt seit Jahren keine Sicherheitsupdates.',
          'Der Betrieb hat sich verändert: neue Leistungen, neuer Standort, anderer Schwerpunkt.',
          'Die Seite soll mit dem Betrieb arbeiten, etwa Bestand anzeigen oder Termine annehmen.',
        ],
      },
      {
        h: 'Was bei einem Relaunch nicht verloren gehen darf',
        p: [
          'Der häufigste Fehler bei einem Relaunch ist ein unsichtbarer: Adressen ändern sich, und alles, was Google über Jahre aufgebaut hat, geht verloren. Deshalb gehen wir in dieser Reihenfolge vor.',
        ],
        list: [
          'Bestandsaufnahme: Welche Seiten ranken heute, welche bringen Anfragen?',
          'Adressen übernehmen oder sauber per Weiterleitung auf die neue Seite führen.',
          'Gut rankende Inhalte behalten und verbessern, statt sie zu ersetzen.',
          'Nach dem Start prüfen wir in der Google Search Console, ob die neue Seite verarbeitet wird und ob Fehler auftauchen.',
        ],
      },
      {
        h: 'Wie ein Relaunch bei uns abläuft',
        p: [
          'Erstgespräch bei Ihnen im Betrieb, kostenlos, meist 30 bis 45 Minuten. Danach ein schriftliches Angebot zum Festpreis. Wir brauchen von Ihnen Zugänge, Texte und Fotos; die Werktage zählen ab dem Moment, in dem alles bei uns ist. Texten und Fotos übernehmen wir auf Wunsch gegen Aufpreis. Domain und Zugänge bleiben auf Ihren Namen.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Was kostet ein Website-Relaunch in Freiburg?',
        a: `Das kleinste Update beginnt bei ${eur(upd('start').price)}, der Relaunch mit bis zu zehn Seiten, Ratgeber und Ortsseiten bei ${eur(upd('komplett').price)}. Eine ganz neue Website beginnt bei ${eur(WEBSITE_PRICE_FROM)}. Alle Preise sind Festpreise und Endpreise.`,
      },
      {
        q: 'Verliere ich bei einem Relaunch meine Google-Platzierungen?',
        a: 'Nicht, wenn man es richtig macht: Wir übernehmen bestehende Adressen oder leiten sie sauber weiter und behalten gut rankende Inhalte. Nach dem Start kontrollieren wir die Google Search Console.',
      },
      {
        q: 'Wie lange dauert ein Relaunch?',
        a: `Je nach Paket ${upd('start').days} bis ${upd('komplett').days} Werktage, gezählt ab dem Moment, in dem Zugänge, Texte und Fotos bei uns sind. Eine ganz neue Firmen-Website steht meist nach zwei bis vier Wochen.`,
      },
      {
        q: 'Kann ich meine Domain behalten?',
        a: 'Ja, und sie bleibt auf Ihren Namen. Wir ziehen Ihre Seite um oder bauen sie neu, ohne dass die Adresse wechselt.',
      },
      {
        q: 'Übernehmen Sie auch Hosting und Betreuung nach dem Relaunch?',
        a: `Auf Wunsch ja, ab ${eur(wart('basis').monthly)} im Monat, Laufzeit 12 Monate. Pflicht ist das nicht.`,
      },
    ],
    articles: ['homepage-update-oder-neue-website', 'wordpress-baukasten-oder-individuell', 'homepage-erstellen-lassen-ablauf'],
    projects: ['zerin-gold', 'praxis-gueltekin', 'kulturplattform-freiburg'],
    keywords: ['Website Relaunch Freiburg', 'Homepage Update Freiburg', 'Website überarbeiten lassen', 'Website erneuern Freiburg', 'Relaunch Festpreis'],
  },
];

export function dienstBySlug(slug: string): Dienst | undefined {
  return DIENSTE.find((d) => d.slug === slug);
}
