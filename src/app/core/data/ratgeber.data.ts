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
  sections: RatgeberSection[];
}

const eur = (n: number) => `${formatAmount(n, 'de')} €`;
const upd = (id: string) => UPDATE_PACKAGES.find((u) => u.id === id)!;
const wart = (id: string) => MAINTENANCE_PLANS.find((m) => m.id === id)!;

export const RATGEBER: RatgeberArticle[] = [
  {
    slug: 'website-kosten-freiburg',
    title: 'Was kostet eine Website für einen kleinen Betrieb in Freiburg?',
    seoTitle: 'Website Kosten Freiburg: Festpreise für kleine Betriebe',
    description: `Was eine Firmen-Website in Freiburg kostet: neue Website ab ${eur(WEBSITE_PRICE_FROM)}, Homepage-Update ab ${eur(upd('start').price)}, Wartung ab ${eur(MAINTENANCE_PRICE_FROM)} im Monat — und wovon der Preis abhängt.`,
    published: '2026-10-23',
    minutes: 6,
    image: '/assets/images/stock/designer-laptop.webp',
    town: 'freiburg',
    lead:
      'Die ehrliche Antwort ist „kommt darauf an" — aber nicht so sehr, wie viele denken. Hier steht, was eine Website bei uns kostet, wovon der Preis abhängt und welche Kosten danach noch kommen. Alle Preise sind Endpreise; als Kleinunternehmer (§ 19 UStG) weisen wir keine Umsatzsteuer aus.',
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
          `Unsere Wartungspakete beginnen bei ${eur(MAINTENANCE_PRICE_FROM)} im Monat: Hosting, Updates, Backups und kleine Änderungen sind darin enthalten, kündbar zum Monatsende.`,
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
  },
  {
    slug: 'fallstudie-bikehaus-freiburg',
    title: 'Bikehaus Freiburg: von 30 auf über 250 Google-Bewertungen — und ein Verleih, der online läuft',
    seoTitle: 'Fallstudie Bikehaus Freiburg: Website, Verleih & Warenwirtschaft',
    description:
      'Wie ein Freiburger Fahrradgeschäft Ankauf, Verkauf und Verleih in einer Plattform bündelt — mit öffentlicher Website in zwölf Sprachen, Online-Buchung und inzwischen über 250 Google-Bewertungen.',
    published: '2026-10-23',
    minutes: 5,
    image: '/assets/images/bikehaus.webp',
    project: 'bikehaus-freiburg',
    town: 'freiburg',
    lead:
      'Bikehaus Freiburg kauft gebrauchte Räder an, macht sie fertig, verkauft und vermietet sie. Für all das gibt es heute eine eigene Plattform. Seit Projektstart ist die Zahl der Google-Bewertungen von 30 auf über 250 gestiegen — und der Verleih wird online gebucht und bezahlt.',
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
  },
  {
    slug: 'homepage-update-oder-neue-website',
    title: 'Homepage-Update oder neue Website? So entscheiden wir das im Erstgespräch',
    seoTitle: 'Homepage-Update oder neue Website? Kosten & Entscheidung',
    description: `Alte Website auffrischen oder neu bauen? Woran wir das festmachen, was ein Update kostet (ab ${eur(upd('start').price)}) und wann sich nur ein Neubau lohnt.`,
    published: '2026-11-15',
    minutes: 5,
    image: '/assets/images/stock/designer-imac.webp',
    lead:
      'Die häufigste Frage im Erstgespräch ist nicht „Was kostet eine Website?“, sondern: „Muss ich wirklich alles neu machen?“ Meistens nicht. Aber manchmal doch — und dann ist es besser, das vorher zu wissen als nach dem dritten Flicken.',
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
          `Eine neue Firmen-Website beginnt bei uns bei ${eur(WEBSITE_PRICE_FROM)}. Was davon für Ihren Betrieb nötig ist, klären wir im Erstgespräch — das kostet nichts, und Sie bekommen danach ein schriftliches Angebot mit festem Preis.`,
        ],
      },
    ],
  },
  {
    slug: 'website-wartung-kosten',
    title: 'Website-Wartung: was sie kostet und was passiert, wenn man sie weglässt',
    seoTitle: 'Website-Wartung Kosten: was kleine Betriebe wirklich brauchen',
    description: `Was Website-Wartung für einen kleinen Betrieb kostet (ab ${eur(MAINTENANCE_PRICE_FROM)} im Monat), was darin steckt und woran man merkt, dass eine Seite zu lange liegen geblieben ist.`,
    published: '2026-11-15',
    minutes: 4,
    image: '/assets/images/stock/einzelhandel.webp',
    lead:
      'Eine Website ist kein Schild, das man einmal anschraubt. Sie läuft auf einem Server, mit Software, die altert. Die gute Nachricht: Für einen kleinen Betrieb ist Wartung weder kompliziert noch teuer. Man muss nur wissen, was man bezahlt.',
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
  },
  {
    slug: 'fallstudie-praxis-website-mehrsprachig',
    title: 'Eine Hausarztpraxis in zehn Sprachen: was eine Praxis-Website leisten muss',
    seoTitle: 'Fallstudie Praxis-Website: zehn Sprachen, schnell, datenschutzfreundlich',
    description:
      'Wie die Hausarztpraxis Gültekin die wichtigsten Fragen schon vor dem Anruf beantwortet — in zehn Sprachen, auf 93 auffindbaren Seiten, mit Statistik erst nach Einwilligung.',
    published: '2026-11-15',
    minutes: 4,
    image: '/assets/images/praxis-gueltekin.webp',
    project: 'praxis-gueltekin',
    lead:
      'Eine Praxis-Website hat eine einzige Aufgabe: Fragen beantworten, bevor das Telefon klingelt. Wer behandelt hier, was wird angeboten, wann ist offen, wie komme ich an einen Termin? Bei der Hausarztpraxis Gültekin in Hofheim am Taunus kam eine Frage dazu: in welcher Sprache?',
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
          '93 auffindbare Seiten, auf denen Ärztin, Praxis und Sprechzeiten so ausgezeichnet sind, dass Suchmaschinen sie verstehen. Die Praxis wird damit auch dort gefunden, wo jemand nicht auf Deutsch sucht.',
        ],
      },
      {
        h: 'Was andere Praxen daraus mitnehmen können',
        p: [
          'Zehn Sprachen braucht nicht jede Praxis. Aber die Reihenfolge stimmt fast immer: erst Sprechzeiten, Termin und Anfahrt auf jeder Seite, dann die Leistungen, dann alles andere. Und eine zweite Sprache lohnt sich überall dort, wo ein spürbarer Teil der Patienten sie spricht — als eigene Seite mit eigener Adresse, nicht als automatische Übersetzung per Knopf.',
        ],
      },
    ],
  },
  {
    slug: 'digitale-speisekarte-restaurant-freiburg',
    title: 'Digitale Speisekarte im Restaurant: so ist die Karte von Divan Ocakbaşı in Freiburg aufgebaut',
    seoTitle: 'Digitale Speisekarte für Restaurants in Freiburg: Praxisbericht',
    description:
      'QR-Code am Tisch, 14 Sprachen, eigene Fotos: wie die digitale Speisekarte von Divan Ocakbaşı in Freiburg aufgebaut ist — und worauf Restaurants achten sollten.',
    published: '2026-11-15',
    minutes: 4,
    image: '/assets/images/speisekarte/divan-2-start.webp',
    town: 'freiburg',
    lead:
      'Ein PDF hinter einem QR-Code ist keine digitale Speisekarte. Es ist die Papierkarte, nur kleiner und schwerer zu lesen. Für Divan Ocakbaşı in Freiburg haben wir es anders gebaut. Hier steht, wie — und was davon für andere Restaurants taugt.',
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
  },
  {
    slug: 'homepage-erstellen-lassen-ablauf',
    title: 'Homepage erstellen lassen: Ablauf, Dauer und was Sie vorbereiten sollten',
    seoTitle: 'Homepage erstellen lassen in Freiburg: Ablauf & Checkliste',
    description: `Wie eine Homepage für Ihren Betrieb entsteht — vom kostenlosen Erstgespräch über Festpreis-Angebot und Entwurf bis zum Start. Mit Checkliste, was Sie vorbereiten können. Neue Website ab ${eur(WEBSITE_PRICE_FROM)}.`,
    published: '2026-12-21',
    minutes: 7,
    image: '/assets/images/stock/handwerk.webp',
    town: 'freiburg',
    lead:
      'Wer zum ersten Mal eine Homepage erstellen lässt, weiß oft nicht, was auf ihn zukommt: Wie viele Termine? Was muss ich liefern? Wann ist die Seite online? Hier steht der Ablauf, wie wir ihn mit Betrieben in Freiburg, Lahr und der Region gehen — Schritt für Schritt, mit einer Checkliste am Ende.',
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
      {
        h: 'Häufige Fragen',
        p: [
          'Muss ich die Texte selbst schreiben? Nein. Stichpunkte oder ein Gespräch genügen, daraus schreiben wir: bei einer neuen Website im Festpreis, bei den Update-Paketen gegen Aufpreis. Sie lesen am Ende gegen und geben frei.',
          'Kann ich die Seite später selbst ändern? Das klären wir vorher. Für Inhalte, die sich oft ändern — Speisekarte, Angebote, Termine — bauen wir einen einfachen Bereich zum Selbstpflegen. Für den Rest gibt es die Wartung, Laufzeit 12 Monate.',
          'Kommen Sie auch außerhalb von Freiburg vorbei? Ja, in Südbaden: im Breisgau, in der Ortenau und im Schwarzwald.',
        ],
      },
    ],
  },
  {
    slug: 'wordpress-baukasten-oder-individuell',
    title: 'WordPress, Baukasten oder individuell programmiert? Ein ehrlicher Vergleich',
    seoTitle: 'WordPress, Baukasten oder individuell? Vergleich für Betriebe',
    description:
      'Wix, Jimdo und Co., WordPress oder eine selbst programmierte Website: Was die drei Wege für einen kleinen Betrieb in Lahr, Freiburg und der Ortenau bedeuten — Aufwand, Pflege, Abhängigkeit und wann welcher passt.',
    published: '2026-12-21',
    minutes: 7,
    image: '/assets/images/stock/designer-imac.webp',
    town: 'lahr',
    lead:
      'Wir programmieren Websites selbst. Trotzdem raten wir nicht jedem Betrieb dazu. Ein Baukasten oder WordPress kann die richtige Wahl sein — wenn man weiß, worauf man sich einlässt. Hier steht, wie sich die drei Wege im Alltag unterscheiden, ohne Werbeversprechen in irgendeine Richtung.',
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
      {
        h: 'Häufige Fragen',
        p: [
          'Ist eine programmierte Seite automatisch besser bei Google? Nein. Sie ist meist schneller, und das hilft. Entscheidend bleiben aber Inhalte, Ortsbezug und das Google-Profil.',
          'Kann ich von einem Baukasten zu einer programmierten Seite wechseln? Ja. Die Texte und Bilder nehmen wir mit, und die alten Adressen werden, soweit der Anbieter es erlaubt, auf die neuen umgeleitet.',
          'Betreuen Sie auch WordPress-Seiten in Lahr und der Ortenau? Ja, nach einem kurzen Check. Wir kommen für das Erstgespräch auch vorbei.',
        ],
      },
    ],
  },
  {
    slug: 'local-seo-suedbaden',
    title: 'Local SEO für Betriebe in Südbaden: Google-Profil, Bewertungen und Ortsseiten',
    seoTitle: 'Local SEO Südbaden: Google-Profil, Bewertungen, Ortsseiten',
    description:
      'Wie kleine Betriebe in Freiburg, Lahr, Lörrach oder Waldkirch bei Google in der Nähe gefunden werden: Google-Unternehmensprofil, echte Bewertungen, saubere Ortsseiten und eine Website, die Google versteht.',
    published: '2026-12-21',
    minutes: 8,
    image: '/assets/images/stock/freiburg-muenster.webp',
    town: 'freiburg',
    lead:
      'Wer „Friseur Lörrach" oder „Elektriker in der Nähe" sucht, sieht zuerst eine Karte mit drei Einträgen. Wer dort steht, bekommt die meisten Anrufe. Dafür braucht es kein großes Budget, sondern Sorgfalt an vier Stellen: Google-Unternehmensprofil, Bewertungen, Website und Ortsseiten. Hier steht, was an jeder Stelle zählt — ohne Ranking-Versprechen, denn die kann niemand seriös geben.',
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
      {
        h: 'Häufige Fragen',
        p: [
          'Wie schnell sieht man Ergebnisse? Änderungen am Google-Profil wirken oft nach einigen Tagen bis Wochen, Änderungen an der Website brauchen meist länger. Eine feste Zusage gibt es dafür nicht — von niemandem.',
          'Brauche ich eine Ladenadresse für ein Google-Profil? Nein. Wer zu Kunden fährt, kann die Adresse ausblenden und ein Servicegebiet angeben.',
          'Lohnt sich Werbung bei Google statt SEO? Anzeigen bringen sofort Sichtbarkeit, solange man zahlt. Profil, Bewertungen und Website wirken auch danach weiter. Für die meisten kleinen Betriebe ist das die bessere Grundlage.',
        ],
      },
    ],
  },
  {
    slug: 'barrierefreie-website-freiburg',
    title: 'Barrierefreie Website: was das BFSG für kleine Betriebe bedeutet',
    seoTitle: 'Barrierefreie Website erstellen lassen in Freiburg: BFSG & WCAG',
    description:
      'Seit dem 28. Juni 2025 gilt das Barrierefreiheitsstärkungsgesetz. Wen es betrifft, wann Kleinstunternehmen ausgenommen sind, was WCAG bedeutet und wie eine barrierefreie Website in der Praxis aussieht.',
    published: '2026-12-21',
    minutes: 7,
    image: '/assets/images/stock/praxis.webp',
    town: 'freiburg',
    lead:
      'Seit dem 28. Juni 2025 gilt in Deutschland das Barrierefreiheitsstärkungsgesetz, kurz BFSG. Seitdem fragen uns Betriebe in Freiburg und Umgebung, ob sie jetzt handeln müssen. Die Antwort hängt davon ab, was Ihre Website tut und wie groß Ihr Betrieb ist. Hier steht, was das Gesetz grob regelt, was eine barrierefreie Seite ausmacht und was wir dafür tun. Eine Rechtsberatung ist das nicht — dafür sind Anwältinnen, Anwälte und Kammern zuständig.',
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
      {
        h: 'Häufige Fragen',
        p: [
          'Ist meine Website ab sofort abmahngefährdet? Das lässt sich pauschal nicht sagen und hängt davon ab, ob Ihr Angebot unter das BFSG fällt. Die Überwachung liegt bei einer Marktüberwachungsbehörde der Länder. Lassen Sie den Einzelfall rechtlich prüfen.',
          'Gibt es ein Siegel, das Barrierefreiheit bestätigt? Ein amtliches Siegel für Websites gibt es nicht. Maßstab ist, ob die Anforderungen tatsächlich erfüllt sind.',
          'Wird meine Seite dadurch langsamer oder anders aussehen? Nein. Eine barrierefreie Seite kann genauso gestaltet sein wie jede andere. Meist wird sie eher klarer.',
        ],
      },
    ],
  },
];

export function articleBySlug(slug: string): RatgeberArticle | undefined {
  return RATGEBER.find((a) => a.slug === slug);
}
