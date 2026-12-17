import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo/seo.service';
import { breadcrumbSchema } from '../../core/seo/structured-data';
import { I18nService } from '../../core/i18n/i18n.service';
import { LocalizePipe } from '../../core/i18n/localize.pipe';
import { COMPANY, whatsappUrl } from '../../core/data/company.data';
import { GASTRO_EXTRAS, GASTRO_PLANS, GASTRO_PRICE_FROM, GastroId, GastroPlan } from '../../core/data/gastro.data';
import { IconComponent } from '../../shared/icon/icon.component';
import { GASTRONOMIE_CONTENT } from './gastronomie.content';

/**
 * Seite /gastronomie: QR-Speisekarte, TV-Menüboard, Druckkarte und Website für
 * Restaurants und Imbisse als drei Pakete mit Preisen, dazu Referenzen aus
 * Freiburg. Die Bilder liegen unter assets/images/gastro/ (Palace-Bildschirm,
 * Sichelschmiede, Druckkarte Freiburger Kebap) und assets/images/speisekarte/.
 */
@Component({
  selector: 'app-gastronomie',
  standalone: true,
  imports: [RouterLink, LocalizePipe, IconComponent],
  templateUrl: './gastronomie.component.html',
  styleUrl: './gastronomie.component.scss',
})
export class GastronomieComponent implements OnInit {
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);
  readonly company = COMPANY;
  readonly whatsapp = whatsappUrl();

  readonly plans = GASTRO_PLANS;
  readonly extras = GASTRO_EXTRAS;

  /** Nutzen für den Wirt; Bilder unter assets/images/gastro/nutzen-*.webp, 600 × 300 (Ausschnitte aus Divan und Palace). */
  readonly gains: { id: string; icon: string; img: string; w: number; h: number }[] = [
    { id: 'find', icon: 'search', img: 'nutzen-finden-foto.webp', w: 800, h: 400 },
    { id: 'happy', icon: 'chat', img: 'nutzen-sicher-foto.webp', w: 800, h: 400 },
    { id: 'reviews', icon: 'star', img: 'nutzen-bewertung-foto.webp', w: 800, h: 400 },
    { id: 'queue', icon: 'clock', img: 'nutzen-theke-foto.webp', w: 800, h: 400 },
  ];

  /**
   * Übernachtungen ausländischer Gäste in Freiburg 2023 nach Herkunft, mit den
   * Kartensprachen, die sie lesen. Quelle: FWTM, Tourismusbilanz 2023
   * (Pressemitteilung vom 01.03.2024), siehe `tourismSource`.
   */
  readonly origins: { id: string; n: number; langs: string }[] = [
    { id: 'ch', n: 144802, langs: 'DE · FR · IT' },
    { id: 'fr', n: 51912, langs: 'FR' },
    { id: 'es', n: 46814, langs: 'ES' },
    { id: 'asia', n: 46644, langs: '中文 · 한국어 · हिन्दी' },
    { id: 'nl', n: 44897, langs: 'EN' },
    { id: 'it', n: 39347, langs: 'IT' },
    { id: 'us', n: 34368, langs: 'EN' },
    { id: 'uk', n: 32066, langs: 'EN' },
    { id: 'gulf', n: 10141, langs: 'العربية' },
  ];
  readonly originMax = Math.max(...this.origins.map((o) => o.n));
  readonly tourismSource = 'https://fwtm.freiburg.de/fileadmin/user_upload/FWTM/PR/2024/0301_PM_Tourismusbilanz_2023.pdf';
  /** Dasselbe Gericht (Nr. 14 im Divan) in vier Sprachen; Bilder sprache-<id>.webp, 480 × 677. */
  readonly langShots = [
    { id: 'en', name: 'English' },
    { id: 'fr', name: 'Français' },
    { id: 'zh', name: '中文' },
    { id: 'ar', name: 'العربية' },
  ];

  readonly services = [
    { id: 'qr', icon: 'nfc' },
    { id: 'tv', icon: 'monitor' },
    { id: 'print', icon: 'layers' },
    { id: 'web', icon: 'globe' },
  ];

  /**
   * Referenzen; `menu` ist die öffentliche Karte unter /m/<slug>/karte,
   * `site` die Homepage, wenn wir sie auch gebaut haben.
   */
  readonly refs: { id: string; img: string; w: number; h: number; menu: string; site?: string }[] = [
    { id: 'divan', img: 'gastro/divan-website.webp', w: 600, h: 800, menu: 'divan', site: 'https://www.divan-freiburg.de/' },
    { id: 'palace', img: 'gastro/palace-tv.webp', w: 540, h: 960, menu: 'palace' },
    { id: 'fk', img: 'gastro/freiburger-kebap-druck.webp', w: 720, h: 1021, menu: 'freiburger-kebap' },
    { id: 'sichel', img: 'gastro/sichelschmiede.webp', w: 540, h: 1168, menu: 'sichelschmiede' },
  ];
  /** Druckarbeiten; Bilder unter assets/images/gastro/druck-<img>.webp (1200 × 900). */
  readonly prints = [
    { id: 'fk', img: 'freiburger-kebap' },
    { id: 'palace', img: 'palace' },
    { id: 'sichel', img: 'sichelschmiede' },
  ];
  readonly origin = SeoService.ORIGIN;

  /**
   * Rechner „Ab wann rechnet es sich?": Kosten im ersten Jahr (Paketpreis plus
   * zwölf Monatsbeträge, falls es welche gibt) geteilt durch den Rohertrag einer
   * Bestellung. Rohertrag = Bon abzüglich 30 % Wareneinsatz (steht im Hinweis).
   * Pro Woche: auf 52 Wochen verteilt.
   */
  readonly calcPlan = signal<GastroId>('theke');
  readonly calcBon = signal(15);
  readonly calcOrders = computed(() => {
    const plan = this.plans.find((p) => p.id === this.calcPlan())!;
    const cost = plan.setup + plan.monthly * 12;
    return Math.ceil(cost / (this.calcBon() * 0.7));
  });
  readonly calcPerWeek = computed(() => Math.max(1, Math.ceil(this.calcOrders() / 52)));

  readonly steps = [1, 2, 3, 4];
  readonly faqs = [1, 2, 3, 4, 5];

  constructor() {
    this.i18n.register(GASTRONOMIE_CONTENT);
  }

  /** Zahl im Format der Seitensprache (144.802 / 144,802). */
  num(n: number): string {
    return n.toLocaleString(this.i18n.lang() === 'en' ? 'en-GB' : 'de-DE');
  }

  pointList(plan: GastroPlan): number[] {
    return Array.from({ length: plan.points }, (_, i) => i + 1);
  }

  ngOnInit(): void {
    this.seo.update({
      title: this.i18n.t('seo.ga.title'),
      description: this.i18n.tp('seo.ga.desc', GASTRO_PRICE_FROM),
      path: '/gastronomie',
      keywords: [
        'QR-Code Speisekarte Freiburg',
        'Digitales Menüboard Imbiss',
        'TV Speisekarte Restaurant',
        'Digital Signage Gastronomie Freiburg',
        'Website für Restaurant Freiburg',
      ],
    });

    this.seo.setJsonLd(
      'breadcrumb',
      breadcrumbSchema([
        { name: 'Start', path: '/' },
        { name: 'Gastronomie', path: '/gastronomie' },
      ], this.i18n.lang()),
    );

    this.seo.setJsonLd('product', {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'QR-Speisekarte, TV-Menüboard und Website für Gastronomie',
      description: GASTRONOMIE_CONTENT['seo.ga.desc'].de.replace('{p}', String(GASTRO_PRICE_FROM)),
      provider: { '@id': `${SeoService.ORIGIN}/#service` },
      areaServed: { '@type': 'AdministrativeArea', name: 'Baden-Württemberg' },
      offers: this.plans.map((p) => ({
        '@type': 'Offer',
        name: GASTRONOMIE_CONTENT[`ga.plan.${p.id}.name`].de,
        price: p.setup.toFixed(2),
        priceCurrency: 'EUR',
      })),
    });

    this.seo.setJsonLd('faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: this.faqs.map((n) => ({
        '@type': 'Question',
        name: GASTRONOMIE_CONTENT[`ga.faq${n}.q`].de,
        acceptedAnswer: { '@type': 'Answer', text: GASTRONOMIE_CONTENT[`ga.faq${n}.a`].de },
      })),
    });
  }
}
