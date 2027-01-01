import { price } from './catalog';
import { WEBSITE_PRICE_FROM, formatAmount } from './company.data';
import { UPDATE_PACKAGES } from './homepage-update.data';
import { MAINTENANCE_PLANS, MAINTENANCE_PRICE_FROM } from './maintenance.data';

/**
 * Ratgeber unter /de/ratgeber — nur auf Deutsch, wie die Ortsseiten.
 *
 * Wenige Artikel, dafür aus eigener Arbeit: Fallstudien mit echten Zahlen
 * und Preise, die aus demselben Katalog kommen wie die übrige Website. Ein
 * Artikel, der „Webdesign ist wichtig" erklärt, gehört nicht hierher.
 *
 * Zahlen über Kunden nur mit deren Einverständnis. Preise nie als Zahl
 * eintippen, sondern über `eur()` aus dem Katalog — sonst steht im Ratgeber
 * ein anderer Preis als auf /leistungen, sobald sich im Admin etwas ändert.
 */

export interface RatgeberSection {
  h: string;
  p: string[];
  list?: string[];
  table?: { head: string[]; rows: string[][] };
}

export interface RatgeberArticle {
  slug: string;
  /** Überschrift auf der Seite (H1). */
  title: string;
  /** <title> — kürzer, mit Suchbegriff vorn. */
  seoTitle: string;
  description: string;
  /** ISO-Datum. */
  published: string;
  updated?: string;
  minutes: number;
  image: string;
  /** Referenz, zu der der Artikel gehört (verlinkt am Ende). */
  project?: string;
  /** Ortsseite, zu der der Artikel gehört. */
  town?: string;
  lead: string;
  /** Die Antwort vorweg: drei bis fünf Sätze, die auch ohne den Artikel stimmen. */
  points: string[];
  sections: RatgeberSection[];
  /** Häufige Fragen — sichtbar auf der Seite und als FAQPage ausgezeichnet. */
  faqs: { q: string; a: string }[];
  /** Belege für Aussagen, die nicht aus eigener Arbeit stammen (Gesetze, Google-Dokumentation). */
  sources?: { label: string; url: string }[];
}

const eur = (n: number) => `${formatAmount(n, 'de')} €`;
const upd = (id: string) => UPDATE_PACKAGES.find((u) => u.id === id)!;
const wart = (id: string) => MAINTENANCE_PLANS.find((m) => m.id === id)!;

export const RATGEBER: RatgeberArticle[] = [
  {
    slug: 'website-kosten-freiburg',
    title: 'Was kostet eine Website für einen kleinen Betrieb in Freiburg?',
    seoTitle: 'Website Kosten Freiburg: Festpreise für kleine Betriebe',
    description:
      `Neue Firmen-Website ab ${eur(WEBSITE_PRICE_FROM)}, Homepage-Update ab ${eur(upd('start').price)}, Wartung ab ${eur(MAINTENANCE_PRICE_FROM)} im Monat: was eine Website in Freiburg kostet und wovon der Preis abhängt.`,
    published: '2026-10-23',
    updated: '2027-01-01',
    minutes: 5,
    image: '/assets/images/stock/designer-laptop.webp',
    town: 'freiburg',
    lead:
      'Die ehrliche Antwort ist „kommt darauf an" — aber nicht so sehr, wie viele denken. Hier steht, was eine Website bei uns kostet, wovon der Preis abhängt und welche Kosten danach noch kommen. Alle Preise sind Endpreise; als Kleinunternehmer (§ 19 UStG) weisen wir keine Umsatzsteuer aus.',
    points: [
      `Eine neue Firmen-Website kostet bei uns ab ${eur(WEBSITE_PRICE_FROM)}, zum Festpreis und schriftlich vor dem Start.`,
      `Eine bestehende Seite überarbeiten wir ab ${eur(upd('start').price)}, den Relaunch mit bis zu zehn Seiten für ${eur(upd('komplett').price)}.`,
      `Danach fallen Domain und Hosting an. Wartung ist freiwillig und beginnt bei ${eur(MAINTENANCE_PRICE_FROM)} im Monat.`,
      'Teuer wird es selten durch mehr Seiten, sondern durch Funktionen wie Shop oder Buchung und durch weitere Sprachen.',
    ],
    sections: [
      {
        h: 'Die Preise auf einen Blick',
        p: [
          'Wir arbeiten zum Festpreis. Sie bekommen vor Projektstart ein schriftliches Angebot, und dabei bleibt es — auch wenn wir länger brauchen als geplant.',
        ],
        list: [
          `Neue Firmen-Website: ab ${eur(WEBSITE_PRICE_FROM)}`,
          `Homepage-Update Start (bis zu 3 Seiten aktualisiert, Handy-Ansicht, Impressum und Datenschutz auf Stand): ${eur(upd('start').price)}, fertig in ${upd('start').days} Werktagen`,
          `Homepage-Update Standard (bis zu 5 Seiten neu gestaltet, Basis-SEO, Google-Profil geprüft): ${eur(upd('standard').price)}, fertig in ${upd('standard').days} Werktagen`,
          `Homepage-Update Komplett (Relaunch mit bis zu 10 Seiten, Ratgeber-Bereich und zwei Ortsseiten): ${eur(upd('komplett').price)}, fertig in ${upd('komplett').days} Werktagen`,
          `Wartung und Pflege: ${eur(wart('basis').monthly)}, ${eur(wart('pflege').monthly)} oder ${eur(wart('plus').monthly)} im Monat, Laufzeit 12 Monate`,
        ],
      },
      {
        h: 'Welches Paket passt zu welchem Betrieb?',
        p: ['Die Tabelle ersetzt kein Gespräch, zeigt aber, wo die meisten Betriebe landen.'],
        table: {
          head: ['Ausgangslage', 'Was passt', 'Preis', 'Dauer'],
          rows: [
            ['Seite ist in Ordnung, aber veraltet', 'Update Start', eur(upd('start').price), `${upd('start').days} Werktage`],
            ['Auf dem Handy schlecht bedienbar, bei Google kaum zu finden', 'Update Standard', eur(upd('standard').price), `${upd('standard').days} Werktage`],
            ['Viele Inhalte, mehrere Orte, alte Technik', 'Update Komplett', eur(upd('komplett').price), `${upd('komplett').days} Werktage`],
            ['Noch keine Website, oder das System trägt nicht mehr', 'Neue Website', `ab ${eur(WEBSITE_PRICE_FROM)}`, 'meist 2 bis 4 Wochen'],
            ['Shop, Buchung, Verleih, Kundenbereich', 'Eigene Software', 'nach dem Erstgespräch', 'steht im Angebot'],
          ],
        },
      },
      {
        h: 'Was nach drei Jahren zusammenkommt',
        p: [
          'Der Startpreis ist nur ein Teil der Rechnung. So rechnet man es mit unseren Preisen für eine neue Firmen-Website durch, Domain und einfaches Hosting jeweils nicht mitgezählt:',
        ],
        list: [
          `Ohne Wartung: einmalig ab ${eur(WEBSITE_PRICE_FROM)}. Updates und Änderungen übernehmen Sie selbst.`,
          `Mit Wartung Basis: ${eur(WEBSITE_PRICE_FROM)} plus 36 × ${eur(wart('basis').monthly)}, zusammen ab ${eur(WEBSITE_PRICE_FROM + 36 * wart('basis').monthly)} in drei Jahren. Hosting ist dann schon enthalten.`,
          `Mit Wartung Pflege: ${eur(WEBSITE_PRICE_FROM)} plus 36 × ${eur(wart('pflege').monthly)}, zusammen ab ${eur(WEBSITE_PRICE_FROM + 36 * wart('pflege').monthly)}. Darin stecken auch bis zu 30 Minuten Änderungen im Monat.`,
        ],
      },
      {
        h: 'Wovon der Preis abhängt',
        p: [
          'Die Zahl der Seiten ist selten der große Posten. Teurer wird eine Website durch Funktionen, die mit Ihrem Betrieb zusammenarbeiten müssen, und durch weitere Sprachen.',
        ],
        list: [
          'Funktionen: Online-Terminbuchung, Shop, Verleih oder ein Kundenbereich sind eigene Software, kein Baustein. Das kalkulieren wir nach dem Erstgespräch einzeln.',
          'Sprachen: Jede weitere Sprache braucht eigene Adressen und übersetzte Texte, damit sie bei Google auch gefunden wird.',
          'Texte und Fotos: Liegen sie vor, geht es schnell. Bei einer neuen Website schreiben wir die Texte im Festpreis, Stichpunkte von Ihnen genügen. Bei den Update-Paketen kosten Texte einen Aufpreis. Fotografieren wir, kommt das als eigener Posten dazu.',
          'Anbindungen: Warenwirtschaft, Kalender, Zahlungsanbieter oder Kleinanzeigen — alles, was Daten mit einem anderen System austauscht.',
        ],
      },
      {
        h: 'Festpreis oder Stundensatz?',
        p: [
          'Beim Stundensatz trägt der Kunde das Risiko: Jede Rückfrage und jede Korrektur kostet. Beim Festpreis tragen wir es. Das zwingt uns, vorher genau zu klären, was gebaut wird — und genau das wollen Betriebe, die keine eigene IT haben.',
          'Größere Agenturen beginnen oft mit einer bezahlten Konzeptphase, bevor überhaupt eine Seite entsteht. Für einen Konzern ist das sinnvoll. Für ein Café, eine Praxis oder einen Handwerksbetrieb reicht meist ein ausführliches Erstgespräch vor Ort — und das ist bei uns kostenlos.',
        ],
      },
      {
        h: 'Was nach dem Start noch kostet',
        p: [
          'Domain und Hosting kosten meist wenige Euro im Monat. Eine Wartung ist kein Muss — aber eine Website, an der zwei Jahre niemand etwas tut, wird langsam, unsicher und bei Google schwächer.',
          `Unsere Wartungspakete beginnen bei ${eur(MAINTENANCE_PRICE_FROM)} im Monat: Hosting, Updates, Backups und kleine Änderungen sind je nach Paket darin enthalten. Die Laufzeit beträgt 12 Monate.`,
        ],
      },
      {
        h: 'Baukasten oder programmiert?',
        p: [
          'Ein Baukasten ist billig im ersten Jahr. Er wird teuer, wenn der Betrieb etwas braucht, das der Baukasten nicht kann — und wenn er umziehen will, denn die Seite gehört dem Anbieter, nicht Ihnen.',
          'Wir programmieren jede Website selbst. Sie ist danach schnell, weil sie nur lädt, was sie braucht. Und Sie bleiben unabhängig: Domain und Zugänge laufen auf Ihren Namen, nicht auf unseren.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Was kostet eine einfache Website für einen kleinen Betrieb?',
        a: `Bei uns ab ${eur(WEBSITE_PRICE_FROM)} als Festpreis. Dafür bekommen Sie eine programmierte Firmen-Website mit Texten, Handy-Ansicht und Grundlagen für die lokale Suche. Als Kleinunternehmer weisen wir keine Umsatzsteuer aus, der genannte Preis ist der Endpreis.`,
      },
      {
        q: 'Was kostet es, eine alte Website zu modernisieren?',
        a: `Das kleinste Update kostet ${eur(upd('start').price)}, der Relaunch mit bis zu zehn Seiten ${eur(upd('komplett').price)}. Welches Paket reicht, sehen wir im kostenlosen Erstgespräch an Ihrer jetzigen Seite.`,
      },
      {
        q: 'Welche Kosten kommen jedes Jahr dazu?',
        a: 'Die Domain kostet meist 10 bis 20 € im Jahr, einfaches Hosting wenige Euro im Monat. Eine Wartung ist ein Angebot und keine Pflicht.',
      },
      {
        q: 'Muss ich alles auf einmal bezahlen?',
        a: 'Nein. Die Hälfte wird bei Auftrag fällig, die andere Hälfte, wenn die Website online ist.',
      },
      {
        q: 'Warum sind die Preisunterschiede zwischen Anbietern so groß?',
        a: 'Weil sehr Verschiedenes verkauft wird: eine ausgefüllte Vorlage, eine WordPress-Seite mit gekauftem Theme oder eine Seite, die für den Betrieb geschrieben wird. Fragen Sie nach, wem Domain und Zugänge gehören, ob Texte enthalten sind und was eine Änderung nach dem Start kostet.',
      },
    ],
  },
  {
    slug: 'fallstudie-bikehaus-freiburg',
    title: 'Bikehaus Freiburg: von 30 auf über 250 Google-Bewertungen — und ein Verleih, der online läuft',
    seoTitle: 'Fallstudie Bikehaus Freiburg: Website mit Online-Verleih',
    description:
      'Wie ein Freiburger Fahrradgeschäft Ankauf, Verkauf und Verleih in einer Plattform bündelt: Website in zwölf Sprachen, Online-Buchung, über 250 Bewertungen.',
    published: '2026-10-23',
    updated: '2027-01-01',
    minutes: 3,
    image: '/assets/images/bikehaus.webp',
    project: 'bikehaus-freiburg',
    town: 'freiburg',
    lead:
      'Bikehaus Freiburg kauft gebrauchte Räder an, macht sie fertig, verkauft und vermietet sie. Für all das gibt es heute eine eigene Plattform. Seit Projektstart ist die Zahl der Google-Bewertungen von 30 auf über 250 gestiegen — und der Verleih wird online gebucht und bezahlt.',
    points: [
      'Bikehaus Freiburg kauft, verkauft und vermietet Fahrräder. Ankauf, Bestand, Verleih und Website laufen in einem System.',
      'Der Verleih wird online gebucht und über Mollie bezahlt, die Website gibt es in zwölf Sprachen.',
      'Seit Projektstart stieg die Zahl der Google-Bewertungen von 30 auf über 250.',
      'Dieselbe Plattform läuft heute, angepasst, auch bei Karaarslan Bike in Lünen.',
    ],
    sections: [
      {
        h: 'Die Ausgangslage',
        p: [
          'Ein Gebrauchtradladen hat mehr Papierkram, als man denkt: Jedes angekaufte Rad braucht einen Beleg mit Unterschrift, jeder Verkauf eine Rechnung, jede Vermietung einen Vertrag. Dazu kommen die Inserate auf Kleinanzeigen, die zum Bestand passen müssen, und Anfragen über mehrere Kanäle.',
          'Ein Shop-Baukasten hätte davon nur den Verkauf abgedeckt. Deshalb haben wir die Software um den Betrieb herum gebaut, nicht umgekehrt.',
        ],
      },
      {
        h: 'Was entstanden ist',
        p: ['Eine Plattform mit einer .NET-API in der Mitte und mehreren Oberflächen drumherum:'],
        list: [
          'Warenwirtschaft mit rund 28 Bereichen: Ankauf, Bestand, Verkauf, Rücknahme, Kunden, Rechnungen, Ausgaben, Statistik, Export und Backup — jeder Schritt mit eigener Belegnummer und PDF.',
          'Öffentliche Website mit Angular und Server-Side Rendering in zwölf Sprachen, rund 100 vorgerenderten Seiten und eigenen Stadt-Landingpages für die Umgebung.',
          'Online-Verleih: Verfügbarkeit prüfen, Zubehör wählen, per Mollie bezahlen. Die Buchung landet im Adminbereich zur Freigabe und wird dort zum Mietvertrag.',
          'Kleinanzeigen-Abgleich alle vier Stunden und eine Chrome-Erweiterung, mit der sich Inserate in Massen bearbeiten lassen.',
          'Eine Windows-Version für den Rechner im Laden, die die API gleich mitbringt.',
        ],
      },
      {
        h: 'Von 30 auf über 250 Bewertungen',
        p: [
          'Bewertungen kommen nicht von der Website allein. Sie kommen von zufriedenen Kunden, die im richtigen Moment gefragt werden — und die den Weg zum Google-Profil schnell finden. Beides lässt sich unterstützen: mit einem gepflegten Profil, mit einer Website, die auf das Profil verweist, und mit Abläufen, in denen die Frage nach der Bewertung nicht vergessen wird.',
          'Heute steht Bikehaus Freiburg mit über 250 Bewertungen bei Google. Für einen einzelnen Laden ist das ein Vorsprung, den die Konkurrenz in der Karte sieht — und den Kunden sehen, bevor sie anrufen.',
        ],
      },
      {
        h: 'Betrieb auf eigenem Server',
        p: [
          'Alles läuft auf einem eigenen Server: Docker Compose mit fünf Diensten, nginx davor, Zertifikate werden automatisch erneuert, eine tägliche Prüfung per GitHub Actions meldet, wenn etwas hakt. Der Betrieb zahlt keine Lizenzgebühren pro Nutzer.',
        ],
      },
      {
        h: 'Was andere Betriebe daraus mitnehmen können',
        p: [
          'Die Plattform läuft inzwischen auch bei Karaarslan Bike in Lünen — im eigenen Zuschnitt. Das zeigt den eigentlichen Wert: Software, die einmal sauber für einen Betrieb gebaut wurde, lässt sich auf den nächsten übertragen, ohne wieder bei null anzufangen.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Warum hat Bikehaus Freiburg keinen fertigen Shop genommen?',
        a: 'Ein Shop-Baukasten hätte nur den Verkauf abgedeckt. Ankauf mit Beleg und Unterschrift, Verleih mit Vertrag und der Abgleich mit Kleinanzeigen wären Handarbeit geblieben.',
      },
      {
        q: 'Lässt sich so eine Lösung auf andere Betriebe übertragen?',
        a: 'Ja. Karaarslan Bike in Lünen arbeitet mit derselben Grundlage, aber eigenem Zuschnitt. Was sich übertragen lässt, muss nicht noch einmal entwickelt werden.',
      },
      {
        q: 'Was kostet eine Plattform mit Verleih und Warenwirtschaft?',
        a: 'Dafür gibt es keinen Listenpreis, weil der Umfang sehr verschieden ist. Nach dem kostenlosen Erstgespräch bekommen Sie ein schriftliches Angebot mit Festpreis.',
      },
      {
        q: 'Wie kommt ein Laden zu mehr Google-Bewertungen?',
        a: 'Indem die Frage danach fester Teil des Ablaufs wird, etwa nach der Abholung, und der Weg zum Bewertungsformular kurz ist. Belohnungen für Bewertungen verbietet Google.',
      },
    ],
    sources: [
      { label: 'Google: Verbotene und eingeschränkt zulässige Inhalte (Rezensionen)', url: 'https://support.google.com/business/answer/7400114?hl=de' },
    ],
  },
  {
    slug: 'homepage-update-oder-neue-website',
    title: 'Homepage-Update oder neue Website? So entscheiden wir das im Erstgespräch',
    seoTitle: 'Homepage-Update oder neue Website? Kosten & Entscheidung',
    description: `Alte Website auffrischen oder neu bauen? Woran wir das festmachen, was ein Update kostet (ab ${eur(upd('start').price)}) und wann sich nur ein Neubau lohnt.`,
    published: '2026-11-15',
    updated: '2027-01-01',
    minutes: 4,
    image: '/assets/images/stock/designer-imac.webp',
    lead:
      'Die häufigste Frage im Erstgespräch ist nicht „Was kostet eine Website?“, sondern: „Muss ich wirklich alles neu machen?“ Meistens nicht. Aber manchmal doch — und dann ist es besser, das vorher zu wissen als nach dem dritten Flicken.',
    points: [
      'Ein Update reicht, wenn die Technik trägt und Sie an die Zugänge kommen.',
      'Ein Neubau lohnt sich, wenn niemand mehr Zugang hat, das System keine Updates bekommt oder der Betrieb sich geändert hat.',
      `Updates kosten bei uns ${eur(upd('start').price)} bis ${eur(upd('komplett').price)}, eine neue Website beginnt bei ${eur(WEBSITE_PRICE_FROM)}.`,
      'In beiden Fällen gilt: Bestehende Adressen behalten oder einzeln weiterleiten, sonst gehen Google-Platzierungen verloren.',
    ],
    sections: [
      {
        h: 'Vier Fragen, die wir zuerst stellen',
        p: [
          'Wir schauen uns die bestehende Seite gemeinsam an, am liebsten auf dem Handy des Inhabers. Dabei geht es um vier Dinge:',
        ],
        list: [
          'Lässt sich die Seite auf dem Handy bedienen, ohne zu zoomen? Wenn nein, ist das der erste Punkt — die meisten Besucher kommen vom Handy.',
          'Können Sie selbst etwas ändern, oder brauchen Sie dafür jemanden, den es nicht mehr gibt? Verlorene Zugänge sind der häufigste Grund für einen Neubau.',
          'Stimmt der Inhalt noch? Öffnungszeiten, Leistungen, Team, Preise. Eine technisch gute Seite mit falschen Öffnungszeiten schadet mehr, als sie nützt.',
          'Findet Google die Seite für das, was Sie anbieten — mit Ortsnamen? Oder nur, wenn man den Firmennamen eintippt?',
        ],
      },
      {
        h: 'Wann ein Update reicht',
        p: [
          'Wenn das Grundgerüst trägt: Die Seite lädt halbwegs schnell, die Technik ist nicht aus der Zeit gefallen, und Sie kommen an die Zugänge. Dann lohnt es nicht, alles wegzuwerfen. Wir überarbeiten, was Besucher und Google sehen — Texte, Bilder, Handy-Ansicht, Titel und Beschreibungen.',
          'Dafür gibt es drei Pakete zum Festpreis. Nichts davon ist ein Abo.',
        ],
        list: [
          `Update Start, ${eur(upd('start').price)}, fertig in ${upd('start').days} Werktagen: bis zu drei Seiten inhaltlich aktualisiert, Handy-Ansicht korrigiert, SSL, Impressum und Datenschutz auf Stand.`,
          `Update Standard, ${eur(upd('standard').price)}, fertig in ${upd('standard').days} Werktagen: bis zu fünf Seiten neu gestaltet, Basis-SEO, Google-Unternehmensprofil geprüft, zwei Korrekturrunden.`,
          `Update Komplett, ${eur(upd('komplett').price)}, fertig in ${upd('komplett').days} Werktagen: Relaunch mit bis zu zehn Seiten, Ratgeber-Bereich, zwei Ortsseiten und vier Wochen Nachbetreuung.`,
        ],
      },
      {
        h: 'Wann wir zum Neubau raten',
        p: [
          'Es gibt Fälle, in denen ein Update Geld verbrennt. Dann sagen wir das auch, selbst wenn das kleinere Paket schneller verkauft wäre.',
        ],
        list: [
          'Die Seite hängt an einem Baukasten, der das Gewünschte nicht kann — Terminbuchung, Shop, mehrere Sprachen mit eigenen Adressen.',
          'Niemand hat mehr Zugang zum System, oder es bekommt seit Jahren keine Sicherheitsupdates.',
          'Der Betrieb hat sich geändert: neue Leistungen, neuer Standort, anderer Schwerpunkt. Dann passt die Struktur nicht mehr, nicht nur der Text.',
          'Die Website soll mit dem Betrieb arbeiten — Bestand anzeigen, Buchungen annehmen, Rechnungen schreiben. Das ist Software und kein Anstrich.',
        ],
      },
      {
        h: 'Was beim Wechsel nicht verloren gehen darf',
        p: [
          'Egal ob Update oder Neubau: Adressen, die bei Google schon gefunden werden, bleiben bestehen oder werden sauber weitergeleitet. Wer das vergisst, fängt in der Suche wieder von vorn an.',
          'Google empfiehlt, solche Weiterleitungen so lange wie möglich stehen zu lassen, in der Regel mindestens ein Jahr, und jede alte Adresse auf die passende neue zu führen statt alles auf die Startseite. Genau so gehen wir vor.',
          'Wir haben das an der eigenen Website gelernt. Im Oktober 2026 haben wir unsere Freiburg-Seite in die Startseite überführt. Sie kam bis dahin auf rund 200 Einblendungen am Tag. Nachdem Google die Weiterleitung verarbeitet hatte, waren es null, und die Startseite stieg nicht nach. Drei Wochen später haben wir die Seite zurückgeholt. Seitdem gilt bei uns: erst in die Search Console schauen, dann Seiten zusammenlegen.',
          `Eine neue Firmen-Website beginnt bei uns bei ${eur(WEBSITE_PRICE_FROM)}. Was davon für Ihren Betrieb nötig ist, klären wir im Erstgespräch — das kostet nichts, und Sie bekommen danach ein schriftliches Angebot mit festem Preis.`,
        ],
      },
    ],
    faqs: [
      {
        q: 'Woran erkenne ich, dass meine Website veraltet ist?',
        a: 'Öffnen Sie sie auf dem Handy. Müssen Sie zoomen, dauert das Laden mehrere Sekunden oder warnt der Browser vor einer unsicheren Verbindung, ist sie veraltet. Auch falsche Öffnungszeiten oder ein Impressum mit alter Adresse sind klare Zeichen.',
      },
      {
        q: 'Wie lange dauert ein Homepage-Update?',
        a: `Je nach Paket ${upd('start').days} bis ${upd('komplett').days} Werktage. Gezählt wird ab dem Tag, an dem Zugänge, Texte und Fotos vorliegen.`,
      },
      {
        q: 'Verliere ich beim Neubau meine Platzierungen bei Google?',
        a: 'Nicht, wenn Adressen übernommen oder einzeln weitergeleitet werden und gute Inhalte erhalten bleiben. Kleine Schwankungen in den ersten Wochen sind normal.',
      },
      {
        q: 'Was passiert, wenn niemand mehr die Zugangsdaten hat?',
        a: 'Dann klären wir zuerst, auf wen die Domain läuft. Sie ist das Wichtigste, weil an ihr Adresse und E-Mail hängen. Die Website selbst lässt sich zur Not neu aufbauen.',
      },
    ],
    sources: [
      { label: 'Google Search Central: Website-Umzug mit URL-Änderungen', url: 'https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes?hl=de' },
    ],
  },
  {
    slug: 'website-wartung-kosten',
    title: 'Website-Wartung: was sie kostet und was passiert, wenn man sie weglässt',
    seoTitle: 'Website-Wartung: Kosten und was wirklich nötig ist',
    description:
      `Website-Wartung für kleine Betriebe ab ${eur(MAINTENANCE_PRICE_FROM)} im Monat: was darin steckt, was Sie selbst machen können und woran man eine liegen gebliebene Seite erkennt.`,
    published: '2026-11-15',
    updated: '2027-01-01',
    minutes: 3,
    image: '/assets/images/stock/einzelhandel.webp',
    lead:
      'Eine Website ist kein Schild, das man einmal anschraubt. Sie läuft auf einem Server, mit Software, die altert. Die gute Nachricht: Für einen kleinen Betrieb ist Wartung weder kompliziert noch teuer. Man muss nur wissen, was man bezahlt.',
    points: [
      `Wartung beginnt bei uns bei ${eur(MAINTENANCE_PRICE_FROM)} im Monat, Laufzeit 12 Monate, ohne Einrichtungsgebühr.`,
      'Nötig sind vier Dinge: Erreichbarkeit, Sicherungen, aktuelle Software und jemand, der Ausfälle bemerkt.',
      'Eine einfache statische Seite können Sie mit zehn Minuten im Quartal auch selbst im Blick behalten.',
      'Bei Shop, Buchung oder WordPress mit Plugins sind regelmäßige Updates Pflicht.',
    ],
    sections: [
      {
        h: 'Was Wartung eigentlich ist',
        p: [
          'Vier Dinge, mehr nicht: Die Seite muss erreichbar sein, es muss Sicherungen geben, die Software muss aktuell bleiben, und jemand muss merken, wenn etwas ausfällt. Alles Weitere — Texte ändern, Bilder tauschen, bei Google besser werden — ist Pflege und kommt obendrauf.',
        ],
      },
      {
        h: 'Was es bei uns kostet',
        p: ['Drei Pakete, Laufzeit 12 Monate, ohne Einrichtungsgebühr:'],
        list: [
          `Basis, ${eur(wart('basis').monthly)} im Monat: Hosting auf deutschem Server mit SSL, tägliche Backups, Sicherheits- und Software-Updates, Überwachung mit Alarm. Für alle, die ihre Inhalte selbst pflegen.`,
          `Pflege, ${eur(wart('pflege').monthly)} im Monat: alles aus Basis, dazu bis zu 30 Minuten Änderungen im Monat, ein monatlicher Bericht zu Besuchern und Suchanfragen und Antwort innerhalb eines Werktags.`,
          `Plus, ${eur(wart('plus').monthly)} im Monat: bis zu zwei Stunden Änderungen, eine SEO-Verbesserung pro Monat und die Pflege des Google-Unternehmensprofils, Antwort am selben Werktag.`,
        ],
      },
      {
        h: 'Woran man merkt, dass eine Seite zu lange lag',
        p: [
          'Die Anzeichen sind fast immer dieselben. Dem Inhaber fallen sie selten auf, weil er seine eigene Seite kaum besucht:',
        ],
        list: [
          'Der Browser warnt vor einer unsicheren Verbindung, weil das Zertifikat abgelaufen ist.',
          'Das Kontaktformular schickt nichts mehr ab — und niemand weiß, seit wann.',
          'Öffnungszeiten auf der Website und im Google-Profil widersprechen sich.',
          'Im Impressum steht eine alte Adresse.',
          'Die Seite braucht auf dem Handy mehrere Sekunden, bis überhaupt etwas erscheint.',
        ],
      },
      {
        h: 'Was Sie selbst machen können',
        p: [
          'Nicht jeder Betrieb braucht ein Paket. Wer eine einfache, statische Seite hat und sich einmal im Quartal zehn Minuten nimmt, kommt weit: Seite auf dem Handy öffnen, Formular testen, Öffnungszeiten mit dem Google-Profil vergleichen, nachsehen, ob die Domain bald verlängert werden muss.',
          'Schwierig wird es bei Systemen mit Erweiterungen, Shop oder Buchung. Dort sind Updates Pflicht, und ein Update ohne Sicherung davor ist ein Risiko, das wir niemandem empfehlen.',
        ],
      },
      {
        h: 'Auch für Seiten, die nicht von uns sind',
        p: [
          'Wir übernehmen bestehende Websites nach einem kurzen Check. Manche Systeme lassen sich nicht sauber betreuen — das sagen wir dann vorher und nennen eine Alternative. In jedem Fall bleiben Domain und Zugänge auf Ihren Namen. Wenn Sie kündigen, übergeben wir alles vollständig.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Was kostet Website-Wartung im Monat?',
        a: `Bei uns ${eur(wart('basis').monthly)}, ${eur(wart('pflege').monthly)} oder ${eur(wart('plus').monthly)}, je nachdem, ob nur die Technik oder auch Inhalte und SEO dazugehören.`,
      },
      {
        q: 'Kann ich die Wartung kündigen?',
        a: 'Ja, mit einem Monat Frist zum Ende der ersten 12 Monate und danach jederzeit mit einem Monat Frist. Domain und Zugänge laufen ohnehin auf Ihren Namen.',
      },
      {
        q: 'Was passiert, wenn ich auf Wartung verzichte?',
        a: 'Bei einer einfachen Seite zunächst wenig. Mit der Zeit veralten Inhalte und Software, Zertifikate laufen ab und Formulare fallen aus, ohne dass es jemand merkt.',
      },
      {
        q: 'Übernehmen Sie auch WordPress-Seiten?',
        a: 'Ja, nach einem kurzen Check. Wenn sich eine Seite nicht sauber betreuen lässt, sagen wir das vorher.',
      },
    ],
  },
  {
    slug: 'fallstudie-praxis-website-mehrsprachig',
    title: 'Eine Hausarztpraxis in zehn Sprachen: was eine Praxis-Website leisten muss',
    seoTitle: 'Website für die Arztpraxis: Fallstudie in zehn Sprachen',
    description:
      'Wie die Hausarztpraxis Gültekin die wichtigsten Fragen schon vor dem Anruf beantwortet — in zehn Sprachen, mit Statistik erst nach Einwilligung.',
    published: '2026-11-15',
    updated: '2027-01-01',
    minutes: 3,
    image: '/assets/images/praxis-gueltekin.webp',
    project: 'praxis-gueltekin',
    lead:
      'Eine Praxis-Website hat eine einzige Aufgabe: Fragen beantworten, bevor das Telefon klingelt. Wer behandelt hier, was wird angeboten, wann ist offen, wie komme ich an einen Termin? Bei der Hausarztpraxis Gültekin in Hofheim am Taunus kam eine Frage dazu: in welcher Sprache?',
    points: [
      'Eine Praxis-Website soll Fragen beantworten, bevor das Telefon klingelt: Leistungen, Sprechzeiten, Termin, Anfahrt.',
      'Die Hausarztpraxis Gültekin in Hofheim am Taunus macht das in zehn Sprachen, jede mit eigener Adresse.',
      'Statistik läuft erst nach Einwilligung, Schriften und Bilder liegen auf dem eigenen Server.',
      'Für die meisten Praxen reichen ein bis zwei Sprachen, aber Sprechzeiten und Terminlink gehören auf jede Seite.',
    ],
    sections: [
      {
        h: 'Die Ausgangslage',
        p: [
          'Die Praxis von Fazilet Gültekin betreut gesetzlich und privat Versicherte, auf Deutsch und Türkisch. In der Region leben viele Menschen, die Gesundheitsfragen lieber in ihrer eigenen Sprache nachlesen.',
        ],
      },
      {
        h: 'Was wir gebaut haben',
        p: ['Eine schlichte, schnelle Seite, die genau diese Fragen abbildet:'],
        list: [
          'Zehn Sprachen mit eigenen, übersetzten Adressen — Arabisch mit Rechts-nach-links-Layout.',
          'Eine Leistungsübersicht, die den Schwerpunkt Infektiologie und die Diagnostik in der Praxis herausstellt.',
          'Sprechzeiten, der Hinweis auf den Bereitschaftsdienst und der Link zur Terminvereinbarung auf jeder Seite, nicht versteckt im Menü.',
          'Ein Gesundheitsratgeber mit Fachartikeln und häufigen Fragen — also dem, was Patientinnen und Patienten ohnehin googeln.',
        ],
      },
      {
        h: 'Datenschutz, wenn es um Gesundheit geht',
        p: [
          'Bei einer Praxis schaut man genauer hin, zu Recht. Die Besucherstatistik läuft erst nach aktiver Einwilligung und lässt sich jederzeit widerrufen. Schriften und Bilder liegen auf dem eigenen Server statt bei Dritten.',
          'Technisch ist die Seite bewusst einfach gehalten: statisch, ohne Datenbank, fast ohne Skripte. Sie lädt auch auf dem Handy im Wartezimmer schnell.',
        ],
      },
      {
        h: 'Das Ergebnis',
        p: [
          'Gestartet ist die Seite mit 93 auffindbaren Seiten, heute sind es über 220. Ärztin, Praxis und Sprechzeiten sind darauf so ausgezeichnet, dass Suchmaschinen sie verstehen. Die Praxis wird damit auch dort gefunden, wo jemand nicht auf Deutsch sucht.',
          'Gewachsen ist sie mit dem Ratgeber: Jeder Artikel beantwortet eine Frage, die in der Praxis tatsächlich gestellt wird, und jeder steht in allen zehn Sprachen unter eigener Adresse.',
        ],
      },
      {
        h: 'Was andere Praxen daraus mitnehmen können',
        p: [
          'Zehn Sprachen braucht nicht jede Praxis. Aber die Reihenfolge stimmt fast immer: erst Sprechzeiten, Termin und Anfahrt auf jeder Seite, dann die Leistungen, dann alles andere. Und eine zweite Sprache lohnt sich überall dort, wo ein spürbarer Teil der Patienten sie spricht — als eigene Seite mit eigener Adresse, nicht als automatische Übersetzung per Knopf.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Was muss auf eine Praxis-Website?',
        a: 'Wer behandelt, was angeboten wird, wann geöffnet ist, wie man einen Termin bekommt und wo die Praxis liegt. Dazu ein vollständiges Impressum: Bei Ärztinnen und Ärzten gehören auch Kammer, Berufsbezeichnung und berufsrechtliche Regelungen hinein.',
      },
      {
        q: 'Lohnt sich eine mehrsprachige Praxis-Website?',
        a: 'Wenn ein spürbarer Teil der Patientinnen und Patienten die Sprache spricht, ja. Wichtig sind übersetzte Seiten mit eigener Adresse. Eine automatische Übersetzung per Knopf findet Google nicht.',
      },
      {
        q: 'Darf eine Praxis Google Analytics einsetzen?',
        a: 'Nur nach aktiver Einwilligung. Gerade bei Gesundheitsthemen sollte man sich fragen, ob man die Daten überhaupt braucht, und die Datenschutzerklärung prüfen lassen.',
      },
      {
        q: 'Was kostet eine Website für eine Arztpraxis?',
        a: `Eine Firmen-Website beginnt bei uns bei ${eur(WEBSITE_PRICE_FROM)}. Online-Terminbuchung und weitere Sprachen kalkulieren wir nach dem kostenlosen Erstgespräch einzeln.`,
      },
    ],
    sources: [
      { label: '§ 5 DDG: Allgemeine Informationspflichten', url: 'https://www.gesetze-im-internet.de/ddg/__5.html' },
      { label: '§ 25 TDDDG: Schutz der Privatsphäre bei Endeinrichtungen', url: 'https://www.gesetze-im-internet.de/ttdsg/__25.html' },
    ],
  },
  {
    slug: 'digitale-speisekarte-restaurant-freiburg',
    title: 'Digitale Speisekarte im Restaurant: so ist die Karte von Divan Ocakbaşı in Freiburg aufgebaut',
    seoTitle: 'Digitale Speisekarte im Restaurant: Beispiel aus Freiburg',
    description:
      'QR-Code am Tisch, 14 Sprachen, eigene Fotos: wie die digitale Speisekarte von Divan Ocakbaşı in Freiburg aufgebaut ist — und worauf Restaurants achten sollten.',
    published: '2026-11-15',
    updated: '2027-01-01',
    minutes: 3,
    image: '/assets/images/speisekarte/divan-2-start.webp',
    town: 'freiburg',
    lead:
      'Ein PDF hinter einem QR-Code ist keine digitale Speisekarte. Es ist die Papierkarte, nur kleiner und schwerer zu lesen. Für Divan Ocakbaşı in Freiburg haben wir es anders gebaut. Hier steht, wie — und was davon für andere Restaurants taugt.',
    points: [
      'Ein PDF hinter dem QR-Code ist keine digitale Speisekarte. Auf dem Handy muss man es zoomen und schieben.',
      'Bei Divan Ocakbaşı in Freiburg wählt der Gast auf einer Webseite, mit Fotos und in 14 Sprachen, ohne App.',
      'Ändert sich ein Preis, bleibt der QR-Code derselbe. Neu gedruckt wird nichts.',
      `Die Karte mit Tischkarten kostet bei uns einmalig ${eur(price('gastro.karte.setup'))}, ohne Monatsgebühr.`,
    ],
    sections: [
      {
        h: 'Warum das PDF nicht reicht',
        p: [
          'Auf dem Handy muss man ein PDF zoomen und schieben. Es lädt langsam, wenn der Empfang im Gastraum schwach ist. Und es spricht nur eine Sprache.',
        ],
      },
      {
        h: 'Wie die Karte bei Divan funktioniert',
        p: [
          'Der Gast scannt den QR-Code oder hält das Handy an den NFC-Aufsteller. Es öffnet sich eine Seite, keine App. Dann wählt er Schritt für Schritt, mit Fotos und in seiner Sprache.',
        ],
        list: [
          '14 Sprachen, von Arabisch bis Koreanisch, mit Rechts-nach-links-Darstellung. In der Auswahl steht zusätzlich der deutsche Name — der Service muss ja wissen, was gemeint ist.',
          'Die Nummern der gedruckten Karte bleiben. So findet das Personal jedes Gericht sofort.',
          'Rubriken erscheinen nur zu ihrer Zeit: das Mittagsmenü zum Beispiel von 11:30 bis 16:00 Uhr.',
          'Die Fotos stammen aus dem Haus. Farben, Muster und der Eingang mit den zwei Türen passen zum Restaurant.',
          'Am Anfang und am Ende stehen Knöpfe zu Instagram und zur Google-Bewertung.',
        ],
      },
      {
        h: 'Zwei Seiten statt einer',
        p: [
          'Am Tisch sieht der Gast die Auswahl, Schritt für Schritt. Wer von außen kommt — über die Website, das Google-Profil oder Instagram — bekommt die ganze Karte auf einen Blick. Das sind zwei verschiedene Situationen: Der eine sitzt schon und hat Hunger, der andere überlegt noch, ob er kommt.',
        ],
      },
      {
        h: 'Was sich im Alltag ändert',
        p: [
          'Ein Preis ändert sich, ein Gericht fällt weg: Eine kurze Nachricht genügt, und die neue Fassung steht sofort am Tisch. Die QR-Codes bleiben dieselben, es wird nichts neu gedruckt.',
          'Die Gäste stellen ihre Auswahl zusammen und zeigen sie dem Service. Auf Wunsch geht die Bestellung auch direkt vom Tisch ans Personal — das muss aber zum Ablauf im Haus passen.',
        ],
      },
      {
        h: 'Worauf Restaurants achten sollten',
        p: ['Unabhängig davon, wer die Karte baut:'],
        list: [
          'Eine Seite statt einer App. Niemand lädt für ein Abendessen etwas herunter.',
          'Eigene Fotos. Bilder von anderswo versprechen ein Gericht, das so nicht auf den Tisch kommt.',
          'Der Code führt auf eine feste Adresse, deren Inhalt sich ändern lässt. Sonst druckt man bei jeder Preisänderung neu.',
          'Die Papierkarte bleibt. Es gibt immer Gäste, die lieber blättern — und das ist in Ordnung.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Was kostet eine digitale Speisekarte?',
        a: `Bei uns einmalig ${eur(price('gastro.karte.setup'))} für die QR-Karte im Look des Hauses, mit Tischkarten und Hosting, ohne Monatsgebühr. Mit Menüboard für die Theke sind es ${eur(price('gastro.theke.setup'))}.`,
      },
      {
        q: 'Brauchen Gäste eine App?',
        a: 'Nein. Die Kamera liest den QR-Code, und die Karte öffnet sich im Browser. Mit einem NFC-Aufsteller genügt es, das Handy daranzuhalten.',
      },
      {
        q: 'Kann ich Preise selbst ändern?',
        a: 'Ja, im Kundenbereich, auf Deutsch oder Türkisch. Wer das nicht möchte, schickt uns eine kurze Nachricht.',
      },
      {
        q: 'Was ist mit Allergenen?',
        a: 'Sie lassen sich je Gericht hinterlegen. Die Angaben müssen vom Betrieb kommen und von ihm geprüft sein, denn er haftet dafür.',
      },
      {
        q: 'Muss es die gedruckte Karte weiter geben?',
        a: 'Wir empfehlen es. Manche Gäste blättern lieber, und ein leerer Akku soll niemanden vom Essen abhalten.',
      },
    ],
  },
  {
    slug: 'homepage-erstellen-lassen-ablauf',
    title: 'Homepage erstellen lassen: Ablauf, Dauer und was Sie vorbereiten sollten',
    seoTitle: 'Homepage erstellen lassen: Ablauf, Dauer, Checkliste',
    description:
      'Vom Erstgespräch über das Festpreis-Angebot bis zum Start: wie eine Homepage entsteht, wie lange es dauert und was Sie vorbereiten können. Mit Checkliste.',
    published: '2026-12-21',
    updated: '2027-01-01',
    minutes: 6,
    image: '/assets/images/stock/handwerk.webp',
    town: 'freiburg',
    lead:
      'Wer zum ersten Mal eine Homepage erstellen lässt, weiß oft nicht, was auf ihn zukommt: Wie viele Termine? Was muss ich liefern? Wann ist die Seite online? Hier steht der Ablauf, wie wir ihn mit Betrieben in Freiburg, Lahr und der Region gehen — Schritt für Schritt, mit einer Checkliste am Ende.',
    points: [
      'Sechs Schritte: Erstgespräch, Angebot, Struktur und Inhalte, Entwurf, Technik und Recht, Start.',
      'Eine Firmen-Website steht meist nach zwei bis vier Wochen. Am stärksten hängt das an Texten und Fotos.',
      `Bei uns kostet sie ab ${eur(WEBSITE_PRICE_FROM)}, bezahlt in zwei Hälften: bei Auftrag und wenn sie online ist.`,
      'Fertige Texte brauchen Sie nicht. Stichpunkte oder ein Gespräch reichen.',
    ],
    sections: [
      {
        h: 'Schritt 1: Das Erstgespräch',
        p: [
          'Am Anfang steht ein Gespräch, am liebsten bei Ihnen im Betrieb. Dort sehen wir, wie Sie arbeiten, wer Ihre Kunden sind und was die Website für Sie leisten soll. Ein Café braucht andere Dinge als eine Praxis oder ein Handwerksbetrieb, und das merkt man vor Ort schneller als am Telefon.',
          'Das Erstgespräch kostet nichts und verpflichtet zu nichts. Wir klären dabei vor allem drei Fragen:',
        ],
        list: [
          'Was soll ein Besucher nach dem Besuch der Seite tun? Anrufen, einen Termin buchen, vorbeikommen, eine Anfrage schicken?',
          'Für welche Leistungen und in welchen Orten wollen Sie bei Google gefunden werden?',
          'Was gibt es schon — Domain, alte Website, Logo, Fotos, Texte, Google-Unternehmensprofil?',
        ],
      },
      {
        h: 'Schritt 2: Das Angebot mit Festpreis',
        p: [
          'Nach dem Gespräch bekommen Sie ein schriftliches Angebot. Darin steht, welche Seiten entstehen, welche Funktionen dazugehören, was Sie liefern und was wir liefern — und ein fester Preis. Dabei bleibt es, auch wenn wir länger brauchen als geplant.',
          `Eine neue Firmen-Website beginnt bei uns bei ${eur(WEBSITE_PRICE_FROM)}. Was den Preis nach oben bewegt, sind selten die Seiten selbst, sondern Funktionen wie Terminbuchung oder Shop und weitere Sprachen. Im Angebot steht auch ein Zieltermin für den Start. Er hängt vor allem davon ab, wie schnell Inhalte vorliegen.`,
          'Bezahlt wird in zwei Teilen: 50 % bei Auftrag, 50 %, wenn die Website online ist.',
        ],
      },
      {
        h: 'Schritt 3: Struktur und Inhalte',
        p: [
          'Bevor gestaltet wird, legen wir fest, welche Seiten es gibt und was auf jeder steht. Für die meisten kleinen Betriebe reichen wenige Seiten: Start, Leistungen, über uns, Kontakt, dazu Impressum und Datenschutz. Wer in mehreren Orten gefunden werden will oder sehr unterschiedliche Leistungen anbietet, bekommt dafür eigene Seiten — mit eigenem Text, nicht mit kopiertem.',
          'An dieser Stelle hängen die meisten Projekte, und zwar nicht an der Technik, sondern an den Texten. Deshalb fragen wir früh danach. Sie müssen keine fertigen Texte schreiben. Stichpunkte reichen, oder wir führen ein kurzes Gespräch und schreiben daraus. Bei einer neuen Website ist das im Festpreis enthalten, bei den Update-Paketen kostet es einen Aufpreis, den wir vorher nennen. Wichtig ist nur, dass die Inhalte von Ihnen kommen: Niemand kennt Ihren Betrieb besser.',
        ],
      },
      {
        h: 'Schritt 4: Entwurf und Korrekturen',
        p: [
          'Sie sehen den Entwurf nicht als Bild, sondern als echte Seite unter einer Vorschau-Adresse. So prüfen Sie ihn gleich auf dem eigenen Handy, dort, wo die meisten Ihrer Kunden die Seite später öffnen.',
          'Korrekturen sammeln Sie am besten in einer Nachricht statt in zehn einzelnen. Bei einer neuen Website sind zwei Korrekturrunden enthalten. Größere Änderungen am Umfang — etwa eine zusätzliche Funktion — besprechen wir vorher, damit der Festpreis ein Festpreis bleibt.',
        ],
      },
      {
        h: 'Schritt 5: Technik, Recht und Google',
        p: ['Während Sie Texte und Entwurf prüfen, kümmern wir uns um das, was man nicht sieht:'],
        list: [
          'Die Seite wird programmiert, nicht aus einem Baukasten zusammengesetzt. Sie lädt nur, was sie braucht, und ist dadurch auch im Mobilfunknetz schnell.',
          'Titel, Beschreibungen und strukturierte Daten werden so gesetzt, dass Google versteht, was Sie anbieten und wo.',
          'Impressum und Datenschutzerklärung müssen zum tatsächlichen Aufbau der Seite passen. Wir sagen Ihnen, welche Dienste eingebunden sind, damit die Texte stimmen. Eine Rechtsberatung ersetzt das nicht.',
          'Gibt es eine alte Website, werden ihre Adressen auf die neuen weitergeleitet. Sonst verlieren Sie, was bei Google schon gefunden wird.',
          'Das Google-Unternehmensprofil wird mit der neuen Seite abgeglichen: gleicher Name, gleiche Adresse, gleiche Öffnungszeiten.',
        ],
      },
      {
        h: 'Schritt 6: Start und die ersten Wochen',
        p: [
          'Zum Start wird die Domain auf die neue Seite umgestellt, und wir melden die Seite in der Google Search Console an. In den ersten Wochen prüfen wir, ob alle Seiten im Index landen und ob Formulare und Weiterleitungen funktionieren.',
          'Domain und Zugänge laufen auf Ihren Namen. Wenn Sie die Seite später selbst pflegen oder zu jemand anderem wechseln wollen, ist das ohne Umwege möglich.',
        ],
      },
      {
        h: 'Wie lange dauert es?',
        p: [
          'Eine ehrliche Zahl gibt es erst nach dem Erstgespräch, und sie steht dann im Angebot. Den größten Einfluss haben nicht wir, sondern die Inhalte: Liegen Texte und Fotos vor, geht es deutlich schneller als bei einem Projekt, bei dem alles erst entstehen muss. Funktionen wie Buchung oder Shop brauchen zusätzlich Zeit, weil sie mit Ihren Abläufen zusammenpassen müssen.',
          `Soll eine bestehende Seite nur aufgefrischt werden, geht es schneller: Unsere Update-Pakete sind in ${upd('start').days} bis ${upd('komplett').days} Werktagen fertig.`,
        ],
      },
      {
        h: 'Checkliste: Was Sie vorbereiten können',
        p: ['Nichts davon ist Pflicht für das Erstgespräch. Aber jeder Punkt, der schon erledigt ist, spart später Zeit:'],
        list: [
          'Zugangsdaten zur Domain oder zumindest den Namen des Anbieters, bei dem sie liegt.',
          'Logo als Datei, möglichst in guter Auflösung oder als Vektorgrafik.',
          'Eigene Fotos vom Betrieb, vom Team und von der Arbeit. Ein paar gute Handyfotos sind besser als Bilder aus einer Datenbank.',
          'Eine Liste Ihrer Leistungen, so wie Kunden sie nennen würden — nicht nur so, wie sie in der Preisliste stehen.',
          'Öffnungszeiten, Adresse, Telefon und E-Mail, genau so, wie sie überall stehen sollen.',
          'Drei bis fünf Websites, die Ihnen gefallen, und eine, die Ihnen nicht gefällt — mit einem Satz, warum.',
          'Die Orte, in denen Sie Kunden haben, zum Beispiel Freiburg, Emmendingen oder Lahr.',
          'Den Zugang zu Ihrem Google-Unternehmensprofil, falls es schon eines gibt.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Muss ich die Texte selbst schreiben?',
        a: 'Nein. Stichpunkte oder ein Gespräch genügen, daraus schreiben wir: bei einer neuen Website im Festpreis, bei den Update-Paketen gegen Aufpreis. Sie lesen am Ende gegen und geben frei.',
      },
      {
        q: 'Wie lange dauert es, eine Homepage erstellen zu lassen?',
        a: 'Meist zwei bis vier Wochen ab dem Moment, in dem die Inhalte vorliegen. Shop, Buchung oder mehrere Sprachen brauchen länger. Der Zieltermin steht im Angebot.',
      },
      {
        q: 'Kann ich die Seite später selbst ändern?',
        a: 'Das klären wir vorher. Für Inhalte, die sich oft ändern, zum Beispiel Speisekarte, Angebote oder Termine, bauen wir einen einfachen Bereich zum Selbstpflegen. Für den Rest gibt es die Wartung.',
      },
      {
        q: 'Wem gehört die Website am Ende?',
        a: 'Ihnen. Domain und Zugänge laufen auf Ihren Namen, und Sie können jederzeit zu jemand anderem wechseln.',
      },
      {
        q: 'Kommen Sie auch außerhalb von Freiburg vorbei?',
        a: 'Ja, in Südbaden: im Breisgau, in der Ortenau, im Markgräflerland und im Hochschwarzwald.',
      },
    ],
  },
  {
    slug: 'wordpress-baukasten-oder-individuell',
    title: 'WordPress, Baukasten oder individuell programmiert? Ein ehrlicher Vergleich',
    seoTitle: 'WordPress, Baukasten oder programmiert? Der Vergleich',
    description:
      'Wix, Jimdo, WordPress oder selbst programmiert? Aufwand, Pflege, Abhängigkeit und Kosten im Vergleich, und wann welcher Weg zu einem kleinen Betrieb passt.',
    published: '2026-12-21',
    updated: '2027-01-01',
    minutes: 6,
    image: '/assets/images/stock/designer-imac.webp',
    town: 'lahr',
    lead:
      'Wir programmieren Websites selbst. Trotzdem raten wir nicht jedem Betrieb dazu. Ein Baukasten oder WordPress kann die richtige Wahl sein — wenn man weiß, worauf man sich einlässt. Hier steht, wie sich die drei Wege im Alltag unterscheiden, ohne Werbeversprechen in irgendeine Richtung.',
    points: [
      'Baukasten: gut für eine Visitenkarte im Netz, wenn Sie selbst gestalten wollen.',
      'WordPress: gut, wenn mehrere Leute regelmäßig veröffentlichen und jemand die Updates übernimmt.',
      'Programmiert: gut, wenn die Seite schnell sein, lange halten und mit Ihren Abläufen arbeiten soll.',
      'Für die Platzierung bei Google zählt nicht das System, sondern Inhalt, Ortsbezug und Ladezeit.',
    ],
    sections: [
      {
        h: 'Die drei Wege in einem Satz',
        p: ['Bevor es ins Detail geht, die Kurzfassung:'],
        list: [
          'Baukasten (zum Beispiel Wix, Jimdo oder die Angebote der großen Hoster): Sie mieten Software und gestalten selbst mit fertigen Bausteinen.',
          'WordPress: ein freies System, das Sie selbst oder eine Agentur installiert, mit Themes und Plugins erweitert und auf einem eigenen Hosting betreibt.',
          'Individuell programmiert: Die Seite wird für Ihren Betrieb geschrieben. Sie enthält nur, was sie braucht, und gehört Ihnen.',
        ],
      },
      {
        h: 'Der Vergleich auf einen Blick',
        p: [],
        table: {
          head: ['', 'Baukasten', 'WordPress', 'Programmiert'],
          rows: [
            ['Start', 'sofort, in Eigenarbeit', 'mit Agentur oder Vorkenntnissen', 'mit Entwickler, meist 2 bis 4 Wochen'],
            ['Kosten am Anfang', 'niedrig', 'mittel', 'höher'],
            ['Laufende Kosten', 'Tarif des Anbieters', 'Hosting, Plugins, Zeit für Updates', 'Hosting, Wartung auf Wunsch'],
            ['Updates', 'macht der Anbieter', 'machen Sie oder ein Dienstleister', 'selten nötig, keine Plugins'],
            ['Inhalte selbst ändern', 'ja, alles', 'ja, alles', 'was vorher eingeplant ist'],
            ['Eigene Funktionen', 'nur was der Anbieter kann', 'über Plugins', 'frei'],
            ['Umzug zu jemand anderem', 'nur die Inhalte', 'vollständig möglich', 'vollständig möglich'],
          ],
        },
      },
      {
        h: 'Der Baukasten: schnell gestartet, schwer verlassen',
        p: [
          'Ein Baukasten ist ideal, wenn Sie Lust haben, selbst Hand anzulegen, und die Seite vor allem eine Visitenkarte sein soll: wer Sie sind, was Sie machen, wie man Sie erreicht. Hosting, Sicherheit und Updates erledigt der Anbieter. Im ersten Jahr ist das der günstigste Weg.',
          'Die Grenzen zeigen sich später. Was der Baukasten nicht kann, kann er nicht — eine Terminbuchung, die zu Ihren Abläufen passt, oder eine Anbindung an Ihre Warenwirtschaft lassen sich nicht nachrüsten. Und wer umziehen will, merkt, dass sich die Seite nicht mitnehmen lässt. Inhalte kann man kopieren, das Design und die Technik bleiben beim Anbieter.',
          'Ein weiterer Punkt, den viele unterschätzen: Auch beim Baukasten bleibt die Arbeit an Texten, Fotos und Google-Auftritt bei Ihnen. Der Baukasten nimmt Ihnen die Technik ab, nicht den Inhalt.',
        ],
      },
      {
        h: 'WordPress: flexibel, aber mit Pflegebedarf',
        p: [
          'WordPress ist weit verbreitet, und das aus gutem Grund. Es eignet sich gut, wenn mehrere Personen regelmäßig Inhalte veröffentlichen — Beiträge, Neuigkeiten, Veranstaltungen — und wenn es für eine gewünschte Funktion bereits ein bewährtes Plugin gibt.',
          'Die Flexibilität hat ihren Preis. Eine typische WordPress-Seite besteht aus dem System selbst, einem Theme und einer Reihe von Plugins, oft von verschiedenen Herstellern. Alles davon muss aktuell gehalten werden, und nicht jedes Update verträgt sich mit dem Rest. Wer das liegen lässt, hat irgendwann eine langsame oder angreifbare Seite.',
          'Das ist kein Argument gegen WordPress, sondern eines für ehrliche Planung: Eine WordPress-Seite braucht jemanden, der sich dauerhaft kümmert. Ist das geklärt, kann sie über Jahre gut laufen.',
        ],
      },
      {
        h: 'Individuell programmiert: mehr Planung, weniger Ballast',
        p: [
          'Eine programmierte Seite enthält keinen Baustein, den Sie nicht brauchen. Dadurch lädt sie schnell, auch auf dem Handy im Mobilfunknetz. Es gibt keine Plugins, die veralten, und weniger Stellen, an denen etwas kaputtgehen kann.',
          'Der eigentliche Vorteil liegt aber woanders: Die Seite kann mit Ihrem Betrieb zusammenarbeiten. Beim Fahrradladen Karaarslan Bike in Lünen ist die Website mit der Warenwirtschaft verbunden. Was im Laden eingebucht wird, steht im Online-Showroom, was verkauft ist, verschwindet wieder — ohne dass jemand eine zweite Liste pflegt. So etwas lässt sich mit einem Baukasten nicht bauen und mit WordPress nur mit viel Aufwand.',
          'Der Nachteil: Änderungen an der Struktur macht ein Entwickler, nicht Sie selbst per Mausklick. Inhalte, die sich oft ändern, lassen sich trotzdem selbst pflegen, wenn man das vorher einplant — etwa über einen einfachen Bereich für Speisekarte, Angebote oder Öffnungszeiten.',
        ],
      },
      {
        h: 'Wann welcher Weg passt',
        p: ['Eine Faustregel aus unseren Erstgesprächen:'],
        list: [
          'Baukasten: Sie wollen selbst gestalten, brauchen keine besonderen Funktionen und möchten mit möglichst wenig Geld starten.',
          'WordPress: Mehrere Leute veröffentlichen regelmäßig, die gewünschten Funktionen gibt es als gepflegtes Plugin, und jemand übernimmt dauerhaft die Updates.',
          'Programmiert: Die Seite soll schnell sein, lange halten und mit Ihren Abläufen arbeiten — Buchung, Bestand, Verleih, mehrere Sprachen mit eigenen Adressen.',
        ],
      },
      {
        h: 'Was bei allen drei gleich ist',
        p: [
          'Ob eine Seite bei Google gefunden wird, entscheidet nicht das System, sondern der Inhalt: klare Aussagen zu Leistungen und Orten, gute Titel und Beschreibungen, ein gepflegtes Google-Unternehmensprofil und eine Seite, die sich auf dem Handy bedienen lässt. Das gilt für Wix genauso wie für WordPress oder eine programmierte Seite.',
          'Gleich ist auch die wichtigste Regel beim Start: Domain und Zugänge gehören auf Ihren Namen, nicht auf den der Agentur. Dann bleiben Sie frei, egal für welchen Weg Sie sich heute entscheiden.',
        ],
      },
      {
        h: 'Was auf Dauer anfällt',
        p: [
          'Vergleichen Sie nicht nur den Preis zum Start, sondern die ersten drei bis fünf Jahre. Beim Baukasten zahlen Sie laufend die Miete, und wer mehr Funktionen will, landet schnell im teureren Tarif. Bei WordPress kommen Hosting, gegebenenfalls kostenpflichtige Plugins und Themes und vor allem die Zeit für Updates dazu — Ihre eigene oder die eines Dienstleisters.',
          'Bei einer programmierten Seite ist der Start meist teurer, die laufenden Kosten sind dafür überschaubar: Hosting, Domain und, wenn gewünscht, eine Wartung. Unsere Wartung hat eine Laufzeit von 12 Monaten. Welche Rechnung für Ihren Betrieb aufgeht, lässt sich im Erstgespräch ehrlich durchrechnen.',
        ],
      },
      {
        h: 'Wie wir arbeiten',
        p: [
          'Wir programmieren jede neue Website selbst und betreuen sie auf Wunsch weiter. Bestehende Seiten — auch WordPress — übernehmen wir nach einem kurzen Check in die Wartung. Lässt sich ein System nicht sauber betreuen, sagen wir das vorher.',
          'Wenn im Erstgespräch herauskommt, dass ein Baukasten für Sie reicht, sagen wir auch das. Ein Auftrag, der nicht zum Betrieb passt, hilft niemandem.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Ist eine programmierte Seite automatisch besser bei Google?',
        a: 'Nein. Sie ist meist schneller, und das hilft. Entscheidend bleiben Inhalte, Ortsbezug und das Google-Profil.',
      },
      {
        q: 'Kann ich von einem Baukasten zu einer programmierten Seite wechseln?',
        a: 'Ja. Texte und Bilder nehmen wir mit, und die alten Adressen werden auf die neuen umgeleitet, soweit der Anbieter es erlaubt.',
      },
      {
        q: 'Sind Sie eine WordPress-Agentur?',
        a: 'Nein. Neue Websites programmieren wir selbst. Bestehende WordPress-Seiten in Freiburg, Lahr und der Ortenau übernehmen wir nach einem kurzen Check in die Wartung oder bauen sie neu auf.',
      },
      {
        q: 'Reicht für meinen Betrieb ein Baukasten?',
        a: 'Wenn die Seite nur sagen soll, wer Sie sind und wie man Sie erreicht, oft ja. Das sagen wir im Erstgespräch auch so.',
      },
    ],
    sources: [
      { label: 'Google Search Central: Core Web Vitals', url: 'https://developers.google.com/search/docs/appearance/core-web-vitals?hl=de' },
    ],
  },
  {
    slug: 'local-seo-suedbaden',
    title: 'Local SEO für Betriebe in Südbaden: Google-Profil, Bewertungen und Ortsseiten',
    seoTitle: 'Local SEO in Südbaden: Google-Profil und Bewertungen',
    description:
      'Wie Betriebe in Freiburg, Lahr oder Lörrach in der Nähe gefunden werden: Google-Unternehmensprofil, echte Bewertungen, Ortsseiten und eine klare Website.',
    published: '2026-12-21',
    updated: '2027-01-01',
    minutes: 6,
    image: '/assets/images/stock/freiburg-muenster.webp',
    town: 'freiburg',
    lead:
      'Wer „Friseur Lörrach" oder „Elektriker in der Nähe" sucht, sieht zuerst eine Karte mit drei Einträgen. Wer dort steht, bekommt die meisten Anrufe. Dafür braucht es kein großes Budget, sondern Sorgfalt an vier Stellen: Google-Unternehmensprofil, Bewertungen, Website und Ortsseiten. Hier steht, was an jeder Stelle zählt — ohne Ranking-Versprechen, denn die kann niemand seriös geben.',
    points: [
      'Google nennt drei Faktoren für lokale Ergebnisse: Relevanz, Entfernung und Bekanntheit.',
      'Am schnellsten wirkt ein vollständiges Google-Unternehmensprofil mit richtiger Hauptkategorie, Zeiten und Fotos.',
      'Bewertungen dürfen Sie erbitten, aber nicht belohnen. Gekaufte löscht Google.',
      'Ortsseiten helfen nur mit eigenem Inhalt. Seiten, auf denen nur der Ortsname wechselt, gelten als Spam.',
    ],
    sections: [
      {
        h: 'Wie Google lokale Ergebnisse auswählt',
        p: [
          'Google nennt selbst drei Faktoren für die lokalen Ergebnisse: Relevanz, Entfernung und Bekanntheit. Relevanz heißt, dass Ihr Eintrag zur Suche passt. Die Entfernung zum Suchenden können Sie nicht beeinflussen. Bekanntheit setzt sich aus vielem zusammen — Bewertungen, Erwähnungen im Netz, Links und Ihre Website.',
          'Daraus folgt: Wer in Freiburg sitzt, wird in Lahr schwerer in der Karte auftauchen als ein Betrieb vor Ort. In den normalen Suchergebnissen darunter ist das anders. Dort kann eine gute Seite über Ihre Leistung in Lahr auch dann gefunden werden, wenn Ihr Büro woanders liegt.',
        ],
      },
      {
        h: 'Das Google-Unternehmensprofil',
        p: [
          'Das Profil ist kostenlos und für lokale Suchen oft wichtiger als die Website selbst. Die meisten Betriebe haben eines, aber nur wenige pflegen es. Das sind die Punkte, die wir bei jedem Profil prüfen:',
        ],
        list: [
          'Die Hauptkategorie trifft genau, was Sie sind. Weitere passende Kategorien ergänzen sie, aber nicht mehr, als wirklich zutreffen.',
          'Name, Adresse und Telefon stehen exakt so wie auf der Website und im Impressum. Abweichungen verunsichern Google.',
          'Öffnungszeiten stimmen, auch an Feiertagen und im Urlaub. Falsche Zeiten kosten Vertrauen und Bewertungen.',
          'Leistungen sind einzeln eingetragen, mit kurzen Beschreibungen in den Worten Ihrer Kunden.',
          'Es gibt eigene, aktuelle Fotos: außen, innen, Team, Arbeit. Kein Material aus Bilddatenbanken.',
          'Das Servicegebiet ist eingetragen, wenn Sie zu Kunden fahren — etwa Breisgau, Ortenau oder Markgräflerland.',
          'Fragen und Bewertungen werden beantwortet, auch die kritischen.',
        ],
      },
      {
        h: 'Bewertungen: echt, regelmäßig, beantwortet',
        p: [
          'Bewertungen sind das, was Suchende zuerst sehen und was Google in die Bekanntheit einrechnet. Gekaufte oder selbst geschriebene Bewertungen sind keine Abkürzung: Sie verstoßen gegen die Richtlinien von Google und gegen das Wettbewerbsrecht, und Google löscht sie. Auch Belohnungen für Bewertungen sind nach den Google-Richtlinien nicht erlaubt.',
          'Erlaubt und wirksam ist, zufriedene Kunden im richtigen Moment zu fragen — und ihnen den Weg leicht zu machen. Ein direkter Link zum Bewertungsformular, ein QR-Code an der Kasse oder in der Rechnung, eine kurze Nachricht nach dem Auftrag. Wichtig ist, alle zu fragen und nicht nur die, von denen man ein gutes Urteil erwartet.',
          'Wie viel das ausmachen kann, zeigt Bikehaus Freiburg: Seit Projektstart ist die Zahl der Google-Bewertungen dort von 30 auf über 250 gestiegen. Nicht durch einen Trick, sondern weil die Frage nach der Bewertung fester Teil der Abläufe wurde.',
          'Antworten Sie auf Bewertungen, kurz und persönlich. Bei Kritik sachlich bleiben, nicht rechtfertigen und, wenn es passt, ein Gespräch anbieten. Mitlesende Kunden achten mehr auf die Antwort als auf die Kritik.',
        ],
      },
      {
        h: 'Die Website als Grundlage',
        p: ['Das Profil verweist auf Ihre Website, und Google gleicht beides ab. Damit das zusammenpasst:'],
        list: [
          'Jede wichtige Leistung hat eine eigene Seite oder einen eigenen Abschnitt mit einer klaren Überschrift, die den Ort nennt, wo es Sinn ergibt.',
          'Titel und Beschreibung jeder Seite sagen in einem Satz, was und wo — denn diese Zeilen stehen im Suchergebnis.',
          'Adresse, Telefon und Öffnungszeiten stehen als Text auf der Seite, nicht nur als Bild, und sind mit strukturierten Daten ausgezeichnet.',
          'Die Seite lädt auf dem Handy schnell und lässt sich ohne Zoomen bedienen. Die meisten lokalen Suchen kommen vom Handy.',
          'Die Seite ist in der Google Search Console angemeldet. Dort sehen Sie, für welche Suchbegriffe Sie schon erscheinen — und wo nur knapp nicht.',
        ],
      },
      {
        h: 'Ortsseiten: hilfreich oder Spam?',
        p: [
          'Viele Betriebe arbeiten nicht nur in ihrem Ort. Ein Handwerker aus Emmendingen fährt nach Waldkirch, ein Studio in Freiburg hat Kunden aus Lörrach. Eine eigene Seite pro Ort kann dann sinnvoll sein — aber nur, wenn sie etwas Eigenes zu sagen hat.',
          'Google wertet Seiten, die sich nur im Ortsnamen unterscheiden, als Brückenseiten und ignoriert oder bestraft sie. Eine gute Ortsseite nennt dagegen echte Bezüge: Aufträge in diesem Ort, Anfahrt, typische Anliegen der Kunden dort, vielleicht eine Referenz. Lieber drei gute Ortsseiten als zwanzig austauschbare.',
          'Unsere eigenen Ortsseiten für Freiburg, Lahr, Offenburg, Lörrach, Waldkirch und weitere Orte in Südbaden folgen genau dieser Regel: jede mit eigenem Text und eigenem Bezug zum Ort.',
        ],
      },
      {
        h: 'Einträge in Verzeichnissen',
        p: [
          'Neben Google gibt es Branchenverzeichnisse, Kartendienste und Bewertungsportale. Dort müssen Sie nicht überall stehen. Wichtig ist, dass die Einträge, die es gibt, dieselben Daten zeigen: Name, Adresse, Telefon, Website. Alte Einträge mit einer früheren Adresse oder Nummer lohnt es sich zu korrigieren — sie widersprechen sonst Ihrem Profil.',
          'Gute Erwähnungen kommen oft von selbst aus der Region: der Verein, den Sie unterstützen, die Gewerbevereinigung, ein Bericht in der Lokalzeitung, Partnerbetriebe. Solche Links sind mehr wert als gekaufte.',
        ],
      },
      {
        h: 'Was Sie diese Woche selbst tun können',
        p: ['Ohne Agentur und ohne Kosten:'],
        list: [
          'Ihr Google-Profil auf dem Handy öffnen und Öffnungszeiten, Telefon und Kategorie prüfen.',
          'Fünf aktuelle Fotos hochladen.',
          'Den Link zum Bewertungsformular aus dem Profil kopieren und an drei zufriedene Kunden der letzten Wochen schicken.',
          'Jede unbeantwortete Bewertung beantworten.',
          'Ihren Betrieb mit Leistung und Ort bei Google suchen und notieren, wer vor Ihnen steht — und warum.',
        ],
      },
      {
        h: 'Wie wir dabei helfen',
        p: [
          'Lokales SEO ist bei uns kein eigenes Abo mit Ranking-Garantie, sondern Teil der Website: saubere Technik, klare Texte, strukturierte Daten, ein abgeglichenes Google-Profil und Ortsseiten mit echtem Inhalt. Wer es dauerhaft möchte, bekommt in der Wartung Plus monatlich eine SEO-Verbesserung und die Pflege des Google-Unternehmensprofils.',
          'Mehr dazu steht auf unserer Seite „SEO Freiburg". Im kostenlosen Erstgespräch schauen wir uns Ihre Website und Ihr Profil gemeinsam an — in Freiburg, im Breisgau, in der Ortenau oder im Schwarzwald, gern bei Ihnen vor Ort.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Wie schnell sieht man Ergebnisse?',
        a: 'Änderungen am Google-Profil wirken oft nach einigen Tagen bis Wochen, Änderungen an der Website brauchen meist länger. Eine feste Zusage gibt es dafür nicht, von niemandem.',
      },
      {
        q: 'Brauche ich eine Ladenadresse für ein Google-Profil?',
        a: 'Nein. Wer zu Kunden fährt, blendet die Adresse aus und gibt ein Einzugsgebiet an.',
      },
      {
        q: 'Lohnt sich Werbung bei Google statt SEO?',
        a: 'Anzeigen bringen sofort Sichtbarkeit, solange man zahlt. Profil, Bewertungen und Website wirken auch danach weiter. Für die meisten kleinen Betriebe ist das die bessere Grundlage.',
      },
      {
        q: 'Darf ich Kunden um eine Google-Bewertung bitten?',
        a: 'Ja, solange Sie alle fragen und nichts dafür anbieten. Rabatte oder Geschenke für Bewertungen verstoßen gegen die Google-Richtlinien.',
      },
      {
        q: 'Warum stehe ich in der Nachbarstadt nicht in der Karte?',
        a: 'Weil die Entfernung zum Suchenden zählt. In den normalen Treffern unter der Karte können Sie mit einer guten Seite zu Ihrer Leistung in diesem Ort trotzdem erscheinen.',
      },
    ],
    sources: [
      { label: 'Google: Ranking in lokalen Suchergebnissen verbessern', url: 'https://support.google.com/business/answer/7091?hl=de' },
      { label: 'Google: Verbotene und eingeschränkt zulässige Inhalte (Rezensionen)', url: 'https://support.google.com/business/answer/7400114?hl=de' },
      { label: 'Google: Einzugsgebiete für Unternehmen ohne festen Standort', url: 'https://support.google.com/business/answer/9157481?hl=de' },
      { label: 'Google Search Central: Spam-Richtlinien (Brückenseiten)', url: 'https://developers.google.com/search/docs/essentials/spam-policies?hl=de' },
    ],
  },
  {
    slug: 'barrierefreie-website-freiburg',
    title: 'Barrierefreie Website: was das BFSG für kleine Betriebe bedeutet',
    seoTitle: 'Barrierefreie Website erstellen lassen in Freiburg: BFSG',
    description:
      'Wen das Barrierefreiheitsstärkungsgesetz (BFSG) betrifft, wann Kleinstunternehmen ausgenommen sind und wie eine barrierefreie Website nach WCAG aussieht.',
    published: '2026-12-21',
    updated: '2027-01-01',
    minutes: 5,
    image: '/assets/images/stock/praxis.webp',
    town: 'freiburg',
    lead:
      'Seit dem 28. Juni 2025 gilt in Deutschland das Barrierefreiheitsstärkungsgesetz, kurz BFSG. Seitdem fragen uns Betriebe in Freiburg und Umgebung, ob sie jetzt handeln müssen. Die Antwort hängt davon ab, was Ihre Website tut und wie groß Ihr Betrieb ist. Hier steht, was das Gesetz grob regelt, was eine barrierefreie Seite ausmacht und was wir dafür tun. Eine Rechtsberatung ist das nicht — dafür sind Anwältinnen, Anwälte und Kammern zuständig.',
    points: [
      'Das BFSG gilt seit dem 28. Juni 2025 vor allem für Websites, auf denen Verbraucher etwas kaufen, buchen oder abschließen.',
      'Dienstleister mit weniger als zehn Beschäftigten und höchstens zwei Millionen Euro Umsatz oder Bilanzsumme sind ausgenommen.',
      'Maßstab in der Praxis ist die WCAG in Stufe AA: Kontraste, Tastaturbedienung, Beschriftungen, Alternativtexte.',
      'Ein Overlay-Plugin macht eine Website nicht barrierefrei.',
    ],
    sections: [
      {
        h: 'Was das BFSG regelt',
        p: [
          'Das BFSG setzt eine EU-Richtlinie um, den European Accessibility Act. Es gilt nicht für alle Websites, sondern für bestimmte Produkte und Dienstleistungen, die sich an Verbraucherinnen und Verbraucher richten. Für Websites ist vor allem ein Bereich wichtig: Dienstleistungen im elektronischen Geschäftsverkehr. Gemeint sind Angebote, über die ein Verbraucher online einen Vertrag schließt — typischerweise ein Online-Shop, eine Buchung mit Bezahlung oder ein Abo.',
          'Daneben nennt das Gesetz weitere Bereiche wie Bankdienstleistungen, E-Books, Telekommunikation und Teile des Personenverkehrs. Für die meisten kleinen Betriebe in der Region ist aber die Frage entscheidend: Schließen Kunden auf meiner Website einen Vertrag ab?',
        ],
      },
      {
        h: 'Wer betroffen ist — und wer nicht',
        p: [
          'Eine reine Informationsseite — wer wir sind, was wir anbieten, wie man uns erreicht, ein Kontaktformular — fällt nach verbreiteter Auffassung in der Regel nicht unter das BFSG, weil darüber kein Vertrag geschlossen wird. Bei Online-Terminbuchungen, Gutscheinverkauf oder Bestellungen kann das anders aussehen.',
          'Für Dienstleistungen gibt es eine wichtige Ausnahme: Kleinstunternehmen. Das sind Betriebe mit weniger als zehn Beschäftigten und einem Jahresumsatz oder einer Jahresbilanzsumme von höchstens zwei Millionen Euro. Wer darunter fällt und Dienstleistungen anbietet, ist von den Anforderungen des BFSG ausgenommen. Für Produkte gilt diese Ausnahme nicht im gleichen Umfang.',
          'Die Grenzen im Einzelfall sind nicht immer eindeutig, und Rechtsprechung dazu entsteht gerade erst. Wenn Sie einen Shop betreiben oder nahe an den Schwellen liegen, lassen Sie Ihren Fall bitte rechtlich prüfen — zum Beispiel über Ihre IHK, Handwerkskammer oder eine Anwaltskanzlei.',
        ],
      },
      {
        h: 'Ein Beispiel für die Schwelle',
        p: [
          'Ein Salon mit vier Beschäftigten und 400.000 € Jahresumsatz, der online Termine verkauft, liegt unter beiden Grenzen und ist als Dienstleister ausgenommen. Ein Studio mit zwölf Beschäftigten und demselben Umsatz ist es nicht mehr. Es kommt also auf beides an, auf die Köpfe und auf das Geld.',
          'Wer Produkte herstellt oder vertreibt, die unter das Gesetz fallen, kann sich auf die Ausnahme für Dienstleistungen nicht berufen.',
        ],
      },
      {
        h: 'Warum es sich auch ohne Pflicht lohnt',
        p: [
          'Barrierefreiheit ist nicht nur eine Pflicht für einige, sondern eine Verbesserung für alle. Größere Schrift und gute Kontraste helfen älteren Kunden und jedem, der das Handy in der Sonne liest. Eine Seite, die sich per Tastatur bedienen lässt, funktioniert auch, wenn die Maus streikt. Klare Überschriften und Beschriftungen helfen Screenreadern — und Suchmaschinen, die eine Seite ebenfalls ohne Augen lesen.',
          'Dazu kommt: Wer heute ohnehin neu baut, zahlt für Barrierefreiheit kaum mehr. Teuer wird es, wenn man sie nachträglich in eine Seite einbauen muss, die nie dafür gedacht war.',
        ],
      },
      {
        h: 'Was „barrierefrei" technisch heißt: WCAG',
        p: [
          'Der Maßstab sind die Web Content Accessibility Guidelines, kurz WCAG. Die europäische Norm EN 301 549, auf die sich die Anforderungen stützen, verweist auf die WCAG in der Stufe AA. Die Richtlinien ordnen sich nach vier Grundsätzen: Inhalte müssen wahrnehmbar, bedienbar, verständlich und robust sein. Im Alltag einer Firmen-Website heißt das zum Beispiel:',
        ],
        list: [
          'Bilder, die etwas aussagen, haben einen Alternativtext. Reine Dekoration wird für Screenreader ausgeblendet.',
          'Text hebt sich ausreichend vom Hintergrund ab, und die Seite bleibt lesbar, wenn man sie vergrößert.',
          'Alles lässt sich mit der Tastatur erreichen, und man sieht jederzeit, wo man gerade ist.',
          'Überschriften sind echte Überschriften in sinnvoller Reihenfolge, nicht nur fett gesetzter Text.',
          'Formularfelder haben Beschriftungen, und Fehlermeldungen sagen verständlich, was zu korrigieren ist.',
          'Links und Schaltflächen sagen, wohin sie führen — nicht fünfmal „hier klicken".',
          'Videos haben Untertitel, und nichts blinkt oder bewegt sich, ohne dass man es anhalten kann.',
          'Die Sprache der Seite ist angegeben, damit Vorleseprogramme richtig aussprechen.',
        ],
      },
      {
        h: 'Was ein Overlay-Plugin nicht leistet',
        p: [
          'Es gibt Werkzeuge, die versprechen, eine Website per eingebundenem Skript barrierefrei zu machen. Sie blenden meist eine Leiste mit Schriftgröße und Kontrast ein. Die eigentlichen Probleme — fehlende Beschriftungen, falsche Überschriften, Formulare ohne Tastaturbedienung — beheben sie nicht, weil die im Aufbau der Seite liegen. Barrierefreiheit entsteht im Code und im Inhalt, nicht in einem Zusatz darüber.',
        ],
      },
      {
        h: 'Die Erklärung zur Barrierefreiheit',
        p: [
          'Wer unter das BFSG fällt, muss zusätzlich Informationen bereitstellen, wie die Dienstleistung die Anforderungen erfüllt — in verständlicher Form, oft als eigene Seite oder als Teil der Geschäftsbedingungen. Was genau hineingehört, sollte zusammen mit der rechtlichen Prüfung geklärt werden.',
        ],
      },
      {
        h: 'So gehen wir vor',
        p: ['Bei neuen Websites gehört Barrierefreiheit bei uns zum Bau, nicht zu einem Aufpreis-Paket. Bei bestehenden Seiten beginnen wir mit einer Prüfung:'],
        list: [
          'Automatische Tests decken einen Teil der Fehler auf, etwa fehlende Alternativtexte oder zu schwache Kontraste.',
          'Den Rest prüfen wir von Hand: Tastaturbedienung, Reihenfolge, Formulare, Vorlesen mit einem Screenreader.',
          'Sie bekommen eine Liste der Fundstellen, sortiert nach Gewicht, und ein Festpreis-Angebot für die Behebung.',
          'Bei Shops und Buchungen achten wir besonders auf den Bestellweg — vom Warenkorb bis zur Bestätigung.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Muss meine Website barrierefrei sein?',
        a: 'Wenn Verbraucher auf ihr Verträge schließen und Ihr Betrieb kein Kleinstunternehmen ist, in der Regel ja. Eine reine Informationsseite fällt nach verbreiteter Auffassung meist nicht darunter. Den Einzelfall sollte ein Anwalt oder Ihre Kammer prüfen.',
      },
      {
        q: 'Ist meine Website ab sofort abmahngefährdet?',
        a: 'Das lässt sich pauschal nicht sagen und hängt davon ab, ob Ihr Angebot unter das BFSG fällt. Die Überwachung liegt bei einer Marktüberwachungsbehörde der Länder.',
      },
      {
        q: 'Gibt es ein Siegel, das Barrierefreiheit bestätigt?',
        a: 'Ein amtliches Siegel für Websites gibt es nicht. Maßstab ist, ob die Anforderungen tatsächlich erfüllt sind.',
      },
      {
        q: 'Was kostet eine barrierefreie Website?',
        a: `Bei einer neuen Website gehört Barrierefreiheit zum Bau und kostet nicht extra, Websites beginnen bei ${eur(WEBSITE_PRICE_FROM)}. Für eine bestehende Seite prüfen wir zuerst und nennen dann einen Festpreis.`,
      },
      {
        q: 'Sieht eine barrierefreie Seite anders aus?',
        a: 'Nein. Sie kann gestaltet sein wie jede andere. Meist wird sie klarer, weil Schriftgrößen, Kontraste und Überschriften stimmen.',
      },
    ],
    sources: [
      { label: '§ 3 BFSG: Barrierefreiheit', url: 'https://www.gesetze-im-internet.de/bfsg/__3.html' },
      { label: 'Bundesfachstelle Barrierefreiheit: Häufige Fragen zum BFSG', url: 'https://www.bundesfachstelle-barrierefreiheit.de/DE/Barrierefreiheitsstaerkungsgesetz/FAQ/faq_node' },
      { label: '§ 2 BFSG: Begriffsbestimmungen (Nr. 17: Kleinstunternehmen)', url: 'https://www.gesetze-im-internet.de/bfsg/__2.html' },
    ],
  },
  {
    slug: 'in-chatgpt-und-google-ki-gefunden-werden',
    title: 'In ChatGPT und Googles KI-Antworten gefunden werden: was ein kleiner Betrieb tun kann',
    seoTitle: 'In ChatGPT und Google-KI gefunden werden: was hilft',
    description:
      'Was Google und OpenAI selbst dazu schreiben, wie Websites in KI-Antworten erscheinen, was davon für kleine Betriebe zählt und was Sie sich sparen können.',
    published: '2027-01-01',
    minutes: 4,
    image: '/assets/images/stock/designer-laptop.webp',
    lead:
      '„Welcher Fahrradladen in Freiburg verleiht E-Bikes?“ Solche Fragen landen heute nicht mehr nur im Google-Suchfeld, sondern auch bei ChatGPT. Die Antwort ist ein fertiger Text, in dem zwei oder drei Betriebe genannt werden. Wie kommt man dort hinein? Wir haben nachgelesen, was die Anbieter selbst dazu schreiben. Das meiste ist unspektakulär, und genau das ist die gute Nachricht.',
    points: [
      'Google verlangt für KI-Antworten nichts Besonderes: Die Seite muss im Index stehen und mit einem Textausschnitt angezeigt werden dürfen.',
      'Für die Suche in ChatGPT muss der Crawler OAI-SearchBot die Seite lesen dürfen.',
      'Eine Datei namens llms.txt ist für Google nicht nötig.',
      'Was hilft, sind klare Antworten mit Ort, Preis und Zeiten als Text auf der Seite.',
      'Eine Garantie, genannt zu werden, kann niemand geben.',
    ],
    sections: [
      {
        h: 'Was Google dazu sagt',
        p: [
          'Google beantwortet manche Suchen mit einer KI-Übersicht über den normalen Treffern. Voraussetzung dafür, als Quelle verlinkt zu werden, ist laut Google-Dokumentation: Die Seite ist indexiert und darf in der Suche mit einem Textausschnitt erscheinen. Es gibt keine zusätzliche Anmeldung, kein eigenes Format und kein spezielles Markup.',
          'Die KI-Funktionen bauen auf denselben Ranking-Systemen auf wie die übrige Suche. Wer also bei „Physiotherapie Emmendingen“ auf Seite sieben steht, wird in der KI-Antwort eher nicht genannt. Der Weg dorthin ist derselbe wie vorher.',
        ],
      },
      {
        h: 'Was für ChatGPT gilt',
        p: [
          'OpenAI nutzt mehrere Crawler, und die werden gern verwechselt. Entscheidend ist, was Ihre Website ihnen in der Datei robots.txt erlaubt:',
        ],
        table: {
          head: ['Crawler', 'Wofür', 'Wenn Sie ihn sperren'],
          rows: [
            ['OAI-SearchBot', 'Suche in ChatGPT', 'Ihre Seite erscheint nicht in den Suchantworten'],
            ['GPTBot', 'Training künftiger Modelle', 'Kein Einfluss auf die Suche in ChatGPT'],
            ['ChatGPT-User', 'Abruf, wenn jemand nach einer Seite fragt', 'Entscheidet laut OpenAI nicht über die Suche'],
          ],
        },
      },
      {
        h: 'Warum manche Websites für KI unsichtbar sind',
        p: [
          'Viele Seiten bauen ihren Inhalt erst im Browser per JavaScript zusammen. Google kann das meist verarbeiten, andere Crawler oft nicht. Sie sehen dann eine fast leere Seite.',
          'Der Test dauert eine Minute: Öffnen Sie Ihre Website am Computer, lassen Sie sich den Seitenquelltext anzeigen und suchen Sie darin nach einem Satz, der auf der Seite steht. Finden Sie ihn nicht, fehlt er auch manchem Crawler. Unsere eigenen Seiten liefern wir deshalb fertig aus, mit dem ganzen Text im ersten Abruf.',
        ],
      },
      {
        h: 'Was Sie an Ihren Texten ändern können',
        p: [
          'Ein Sprachmodell zitiert, was sich zitieren lässt. „Wir bieten individuelle Lösungen für höchste Ansprüche“ beantwortet keine Frage. Diese Angaben schon:',
        ],
        list: [
          'Was Sie tun, für wen und in welchen Orten, in einem Satz am Anfang der Seite.',
          'Preise oder wenigstens Ab-Preise. Wer keine nennt, wird bei „Was kostet …?“ nicht genannt.',
          'Öffnungszeiten, Adresse und Telefon als Text, auf der Website genauso wie im Google-Profil.',
          'Die Fragen, die Ihnen am Telefon wirklich gestellt werden, jeweils mit einer Antwort in zwei bis drei Sätzen.',
          'Etwas, das nur Sie wissen: eigene Zahlen, ein Beispiel aus der Werkstatt, ein ehrliches „Das machen wir nicht“.',
        ],
      },
      {
        h: 'Was Sie sich sparen können',
        p: [
          'Rund um das Thema wird gerade viel verkauft. Zwei Dinge können Sie gelassen sehen:',
        ],
        list: [
          'Die Datei llms.txt soll KI-Systemen eine Website zusammenfassen. Google schreibt, dass die Suche sie nicht benutzt. Wir haben selbst eine, weil sie in zehn Minuten geschrieben ist. Verkaufen würden wir sie Ihnen nicht.',
          'Texte in winzige Häppchen zu zerlegen, damit die KI sie „besser versteht“, ist laut Google nicht nötig. Schreiben Sie für Menschen und gliedern Sie mit Überschriften.',
        ],
      },
      {
        h: 'So prüfen Sie, ob Sie schon genannt werden',
        p: [
          'Stellen Sie in ChatGPT und bei Google fünf Fragen, die Ihre Kunden stellen würden, mit Ort und ohne Ihren Firmennamen. Notieren Sie, wer genannt wird und welche Quellen darunter stehen. Wiederholen Sie das nach zwei, drei Monaten.',
          'Die Antworten schwanken von Tag zu Tag. Ein einzelner Treffer sagt wenig, das Muster über mehrere Fragen schon. Besucher, die über ChatGPT kommen, erkennen Sie in der Website-Statistik meist an der Herkunft chatgpt.com.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Wie kommt mein Betrieb in ChatGPT?',
        a: 'Ihre Website muss für OAI-SearchBot lesbar sein und die Frage klar beantworten: was Sie anbieten, wo und zu welchem Preis. Einen Antrag oder eine Anmeldung gibt es nicht.',
      },
      {
        q: 'Was ist GEO?',
        a: 'GEO steht für Generative Engine Optimization, also Optimierung für KI-Antworten. In der Praxis ist es zum größten Teil sauberes SEO mit klaren, zitierbaren Aussagen.',
      },
      {
        q: 'Brauche ich eine llms.txt?',
        a: 'Für Google nicht. Sie schadet auch nicht. Zuerst sollten Inhalte, Google-Profil und robots.txt stimmen.',
      },
      {
        q: 'Soll ich KI-Crawler sperren?',
        a: 'Wenn Sie in Antworten genannt werden möchten, nicht OAI-SearchBot. Den Crawler für das Training, GPTBot, können Sie getrennt davon sperren.',
      },
      {
        q: 'Was kostet die Optimierung für KI-Suche?',
        a: `Bei uns ist sie kein eigenes Produkt. Bei einer neuen Website ab ${eur(WEBSITE_PRICE_FROM)} gehören lesbare Seiten, klare Texte und strukturierte Daten dazu.`,
      },
    ],
    sources: [
      { label: 'Google Search Central: KI-Funktionen in der Google Suche', url: 'https://developers.google.com/search/docs/appearance/ai-features?hl=de' },
      { label: 'OpenAI: Übersicht der Crawler (OAI-SearchBot, GPTBot)', url: 'https://developers.openai.com/api/docs/bots' },
      { label: 'Google: Ranking in lokalen Suchergebnissen verbessern', url: 'https://support.google.com/business/answer/7091?hl=de' },
    ],
  },
  {
    slug: 'website-pflichtangaben-checkliste',
    title: 'Pflichtangaben auf der Website: Checkliste für kleine Betriebe',
    seoTitle: 'Pflichtangaben auf der Website: Checkliste 2027',
    description:
      'Impressum, Datenschutz, Cookies, Widerrufsbutton: Welche Angaben auf eine Firmen-Website gehören, welche veraltet sind und wie Sie Ihre Seite selbst prüfen.',
    published: '2027-01-01',
    minutes: 4,
    image: '/assets/images/stock/handwerk.webp',
    lead:
      'Bei fast jedem Homepage-Update finden wir dieselben Stellen, die seit Jahren niemand angefasst hat: ein Impressum mit alter Adresse, ein Verweis auf ein Gesetz, das nicht mehr so heißt, ein Link auf eine abgeschaltete EU-Seite. Hier steht, was auf eine Firmen-Website gehört und wie Sie es in einer halben Stunde selbst prüfen. Wir sind Entwickler und keine Anwälte. Die Texte selbst sollte im Zweifel jemand mit juristischer Ausbildung ansehen.',
    points: [
      'Jede geschäftliche Website braucht ein Impressum nach § 5 DDG und eine Datenschutzerklärung.',
      'Cookies und Statistik, die nicht unbedingt nötig sind, brauchen vorher eine Einwilligung (§ 25 TDDDG).',
      'Der Link zur EU-Plattform für Online-Streitbeilegung muss weg, sie wurde am 20. Juli 2025 eingestellt.',
      'Wer online an Verbraucher verkauft, braucht seit dem 19. Juni 2026 eine elektronische Widerrufsfunktion, soweit ein Widerrufsrecht besteht.',
    ],
    sections: [
      {
        h: 'Die Checkliste',
        p: [
          'Gehen Sie die Tabelle an Ihrer eigenen Seite durch. Was für Sie gilt, hängt davon ab, was die Website tut.',
        ],
        table: {
          head: ['Angabe', 'Für wen', 'Worauf achten'],
          rows: [
            ['Impressum', 'alle geschäftlichen Websites', 'von jeder Seite aus leicht zu finden, eigener Link'],
            ['Datenschutzerklärung', 'alle', 'muss zu den Diensten passen, die wirklich eingebunden sind'],
            ['Einwilligung für Cookies und Statistik', 'alle, die solche Dienste nutzen', 'erst fragen, dann laden; Ablehnen so leicht wie Zustimmen'],
            ['AGB, Versand, Zahlung', 'wer online verkauft', 'vor dem Kauf abrufbar'],
            ['Widerrufsbelehrung und Widerrufsfunktion', 'wer online an Verbraucher verkauft', 'Ausnahmen prüfen lassen'],
            ['Angaben zur Barrierefreiheit', 'wer unter das BFSG fällt', 'Ausnahme für Kleinstunternehmen bei Dienstleistungen'],
          ],
        },
      },
      {
        h: 'Was ins Impressum gehört',
        p: [
          'Die Pflichtangaben stehen in § 5 des Digitale-Dienste-Gesetzes (DDG). Es hat im Mai 2024 das Telemediengesetz abgelöst. Steht bei Ihnen noch „Angaben gemäß § 5 TMG“, ist das Impressum seitdem nicht geprüft worden.',
        ],
        list: [
          'Name und Anschrift, bei Gesellschaften auch Rechtsform und Vertretungsberechtigte.',
          'E-Mail-Adresse und ein weiterer Weg, auf dem man Sie schnell erreicht, zum Beispiel Telefon.',
          'Register und Registernummer, falls eingetragen.',
          'Die zuständige Aufsichtsbehörde, falls Ihre Tätigkeit eine Zulassung braucht, etwa bei Gaststätten oder Maklern.',
          'Kammer, Berufsbezeichnung und berufsrechtliche Regelungen bei reglementierten Berufen wie Ärztinnen, Architekten oder Steuerberatern.',
          'Umsatzsteuer-Identifikationsnummer oder Wirtschafts-Identifikationsnummer, wenn Sie eine haben. Die normale Steuernummer gehört nicht hinein.',
        ],
      },
      {
        h: 'Cookies und eingebundene Dienste',
        p: [
          '§ 25 TDDDG verlangt eine Einwilligung, bevor auf dem Gerät des Besuchers etwas gespeichert oder ausgelesen wird. Ausgenommen ist, was für den gewünschten Dienst unbedingt nötig ist, zum Beispiel der Warenkorb.',
          'Wer keine Statistik und keine fremden Dienste einbindet, braucht meist auch kein Cookie-Banner. Das ist die angenehmste Lösung, und für viele kleine Betriebe reicht sie. Typische Dienste, die vergessen werden:',
        ],
        list: [
          'Google Maps als eingebettete Karte. Ein Bild der Karte mit Link auf Google Maps tut es oft auch.',
          'Schriften, die von Google-Servern geladen werden. Sie lassen sich auf dem eigenen Server ablegen.',
          'Eingebettete YouTube-Videos und Instagram-Feeds.',
          'Google Analytics oder Werbe-Pixel, die vor der Zustimmung schon laufen.',
        ],
      },
      {
        h: 'Was veraltet ist und weg kann',
        p: [
          'Diese drei Stellen finden wir am häufigsten:',
        ],
        list: [
          'Der Link zur Plattform für Online-Streitbeilegung (ec.europa.eu/consumers/odr). Die EU hat sie am 20. Juli 2025 abgeschaltet, der Hinweis gehört aus Impressum und AGB entfernt. Andere Angaben zur Verbraucherschlichtung können weiter nötig sein.',
          'Der Verweis auf TMG und TTDSG. Die Gesetze heißen heute DDG und TDDDG.',
          'Lange Haftungsausschlüsse für Links, aus alten Vorlagen kopiert. Sie ersetzen keine Pflichtangabe.',
        ],
      },
      {
        h: 'Neu seit Juni 2026: die Widerrufsfunktion',
        p: [
          'Wer Verbrauchern online Waren oder Dienstleistungen verkauft, für die ein Widerrufsrecht besteht, muss seit dem 19. Juni 2026 eine elektronische Widerrufsfunktion anbieten. Sie ist in § 356a BGB geregelt und muss während der ganzen Widerrufsfrist erreichbar sein. Den Eingang müssen Sie bestätigen.',
          'Nicht betroffen sind Geschäfte zwischen Unternehmen und Verträge, für die es kein Widerrufsrecht gibt. Ein Betrieb, auf dessen Website man nur anfragen kann, muss nichts einbauen. Bei Gutscheinen, Kursen und Buchungen lohnt sich die Nachfrage bei der IHK oder einer Kanzlei.',
        ],
      },
      {
        h: 'In 30 Minuten selbst geprüft',
        p: [
          'Nehmen Sie dafür Ihr Handy, nicht den Computer im Büro:',
        ],
        list: [
          'Impressum öffnen: Stimmen Name, Adresse, Telefon und Gesetzesverweis?',
          'Adresse und Zeiten mit dem Google-Profil vergleichen.',
          'Das Kontaktformular abschicken und nachsehen, ob die Nachricht ankommt.',
          'In einem privaten Fenster starten, beim Cookie-Hinweis ablehnen und prüfen, ob die Seite trotzdem funktioniert.',
          'In der Datenschutzerklärung nachlesen, ob Dienste genannt sind, die Sie gar nicht mehr nutzen.',
        ],
      },
      {
        h: 'Was wir dabei übernehmen',
        p: [
          `In jedem Homepage-Update ab ${eur(upd('start').price)} bringen wir Impressum und Datenschutz auf den Stand der eingebundenen Technik. Wir sagen Ihnen, welche Dienste laufen und welche man weglassen kann. Die rechtliche Bewertung im Einzelfall bleibt bei Anwältinnen, Anwälten und Kammern.`,
        ],
      },
    ],
    faqs: [
      {
        q: 'Braucht jede Website ein Impressum?',
        a: 'Jede geschäftlich genutzte. Dazu zählen auch kleine Seiten ohne Shop und das Firmenprofil in sozialen Netzwerken.',
      },
      {
        q: 'Brauche ich ein Cookie-Banner?',
        a: 'Nur wenn Sie etwas einsetzen, das nicht unbedingt nötig ist, etwa Statistik oder Werbung. Ohne solche Dienste meist nicht.',
      },
      {
        q: 'Gilt noch das TMG?',
        a: 'Nein. Seit Mai 2024 gilt das Digitale-Dienste-Gesetz (DDG). Die Impressumspflicht steht dort in § 5.',
      },
      {
        q: 'Muss ich den Link zur OS-Plattform noch angeben?',
        a: 'Nein. Die Plattform wurde am 20. Juli 2025 eingestellt. Entfernen Sie Link und Hinweis.',
      },
      {
        q: 'Reicht ein Generator für Impressum und Datenschutz?',
        a: 'Als Anfang oft. Das Ergebnis stimmt aber nur, wenn Sie vorher wissen, welche Dienste auf Ihrer Seite laufen. Genau daran scheitert es meistens.',
      },
    ],
    sources: [
      { label: '§ 5 DDG: Allgemeine Informationspflichten', url: 'https://www.gesetze-im-internet.de/ddg/__5.html' },
      { label: 'IHK Karlsruhe: Impressumspflichten', url: 'https://www.ihk.de/karlsruhe/fachthemen/recht/internetrecht/impressumspflichten-6266634' },
      { label: '§ 25 TDDDG: Schutz der Privatsphäre bei Endeinrichtungen', url: 'https://www.gesetze-im-internet.de/ttdsg/__25.html' },
      { label: 'IHK Dresden: Impressumspflicht und Ende der OS-Plattform', url: 'https://www.ihk.de/dresden/hauptnavigation/recht-steuern/merkblaetter-von-a-bis-z/impressum--6697212' },
      { label: 'IHK Karlsruhe: Widerrufsbutton seit Juni 2026', url: 'https://www.ihk.de/karlsruhe/fachthemen/recht/internetrecht/fallback1433495812828/widerrufsbutton-wird-verpflichtend-7020816' },
      { label: '§ 3 BFSG: Barrierefreiheit', url: 'https://www.gesetze-im-internet.de/bfsg/__3.html' },
    ],
  },
];

export function articleBySlug(slug: string): RatgeberArticle | undefined {
  return RATGEBER.find((a) => a.slug === slug);
}
