import {
  Component,
  OnInit,
  OnDestroy,
  signal,
  computed,
  AfterViewInit,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TOWNS } from '../../core/data/towns.data';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { STATS } from '../../core/data/skills.data';
import { PROJECTS, Project } from '../../core/data/project.data';
import {
  COMPANY,
  PRODUCTS,
  TOWNS_ONSITE,
  TOWNS_REMOTE,
  WEBSITE_PRICE_FROM,
  formatAmount,
  whatsappUrl,
  SMART_HOME_ENABLED,
  GOOGLE_RATING,
} from '../../core/data/company.data';
import reviewData from '../../core/data/reviews.json';
import { SeoService } from '../../core/seo/seo.service';
import { breadcrumbSchema } from '../../core/seo/structured-data';
import { I18nService } from '../../core/i18n/i18n.service';
import { LocalizePipe } from '../../core/i18n/localize.pipe';
import { IconComponent } from '../../shared/icon/icon.component';
import { HOME_CONTENT } from './home.content';
import { UPDATE_CONTENT } from '../../core/data/homepage-update.content';
import { UPDATE_PACKAGES, UPDATE_PRICE_FROM } from '../../core/data/homepage-update.data';
import { SpeisekarteTeaserComponent } from '../../shared/speisekarte-teaser/speisekarte-teaser.component';
import { WartungBannerComponent } from '../../shared/wartung-banner/wartung-banner.component';
import { ReviewsComponent } from '../../shared/reviews/reviews.component';
// Dieselbe Scroll-Mechanik wie in den Einladungen: --p (0…1) am Element,
// die Bewegung steht im CSS. Ohne Skript bleibt die Seite im Endzustand.
import { ScrollFxDirective } from '../../einladung/scroll-fx.directive';

/** Eine Kachel im laufenden Hero: Screenshot einer echten Kundenseite. */
interface ReelTile {
  slug: string;
  title: string;
  category: string;
  src: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, LocalizePipe, IconComponent, WartungBannerComponent, SpeisekarteTeaserComponent, ReviewsComponent, ScrollFxDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  // Angehalten gilt für alle Laufbänder der Seite (Hero, Kunden, Abschluss).
  host: { '[class.motion-paused]': 'motionPaused()' },
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly seo = inject(SeoService);
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly i18n = inject(I18nService);

  readonly company = COMPANY;
  /**
   * Google-Bewertung im Hero: frische Werte aus dem Build (reviews.json),
   * sonst der von Hand gepflegte Stand in GOOGLE_RATING.
   */
  readonly rating = {
    rating: reviewData.rating ?? GOOGLE_RATING.rating,
    total: reviewData.total ?? GOOGLE_RATING.total,
    url: GOOGLE_RATING.url,
  };
  /** „5,0" auf Deutsch und Türkisch, „5.0" auf Englisch. */
  readonly ratingLabel = computed(() =>
    this.rating.rating.toLocaleString(this.i18n.lang() === 'en' ? 'en-GB' : 'de-DE', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }),
  );
  readonly whatsapp = whatsappUrl();
  readonly products = PRODUCTS;
  readonly stats = STATS;
  /**
   * Drei echte Kundenbetriebe aus drei Branchen — Fahrradhandel, Juwelier,
   * Arztpraxis. Alle drei laufen auf eigener Domain; Zerin Gold und Bike Haus
   * haben ihre Bewertung öffentlich bei Google hinterlassen. Die Referenzen
   * stehen gleich hinter den Leistungen — bei Webentwicklung zählen
   * Projekte, die im Betrieb laufen.
   */
  readonly references = ['zerin-gold', 'bikehaus-freiburg', 'praxis-gueltekin', 'karaarslan-bike', 'dj-veys']
    .map((slug) => PROJECTS.find((p) => p.slug === slug))
    .filter((p): p is Project => !!p);
  /**
   * Drei Spalten echter Kundenseiten, die im Hero gegeneinander laufen — jede
   * Kachel führt zur Fallstudie. Die Farbe der Startseite kommt aus diesen
   * Bildern; die Oberfläche drumherum bleibt unbunt.
   */
  readonly reel: ReelTile[][] = ([
    [
      ['zerin-gold', 1],
      ['praxis-gueltekin', 2],
      ['bikehaus-freiburg', 3],
      ['dj-veys', 1],
      ['seelenfreunde-coaching', 2],
    ],
    [
      ['bikehaus-freiburg', 1],
      ['karaarslan-bike', 2],
      ['zerin-gold', 3],
      ['dj-veys', 3],
      ['seelenfreunde-coaching', 1],
    ],
    [
      ['praxis-gueltekin', 1],
      ['dj-veys', 2],
      ['kulturplattform-freiburg', 1],
      ['karaarslan-bike', 1],
      ['seelenfreunde-coaching', 3],
    ],
  ] as [string, number][][]).map((col) =>
    col
      .map(([slug, n]) => {
        const p = PROJECTS.find((x) => x.slug === slug);
        if (!p) return undefined;
        // Bild 1 ist p.image, die Varianten heißen …-2.webp / …-3.webp daneben.
        // Die Kacheln sind klein: es reicht die 640-px-Fassung (…-640.webp),
        // ein Viertel der Daten — zählt vor allem mobil.
        const base = n === 1 ? p.image.replace(/\.webp$/, '') : p.image.replace(/\.webp$/, `-${n}`);
        const src = `${base}-640.webp`;
        return { slug: p.slug, title: p.title, category: p.category, src };
      })
      .filter((t): t is ReelTile => !!t),
  );
  /** Alle Kundenbetriebe mit eigener Live-Seite — Namen fürs Laufband unter dem Hero. */
  readonly clients = PROJECTS.filter((p) => !!p.liveUrl);
  readonly updates = UPDATE_PACKAGES;
  readonly updateFrom = UPDATE_PRICE_FROM;
  /** Betrag im Zahlenformat der Sprache: 1690 → „1.690“. */
  fmt(amount: number): string {
    return formatAmount(amount, this.i18n.lang());
  }
  /** Adresse ohne Protokoll, für die Browserleiste im Bild. */
  host(p: Project): string {
    return (p.liveUrl ?? '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  }
  /** Siehe SMART_HOME_ENABLED in company.data.ts. */
  readonly smartHome = SMART_HOME_ENABLED;
  readonly townsOnsite = TOWNS_ONSITE;
  /** Ortsseite zum Ortsnamen, z. B. „Breisach" → breisach. */
  townSlug(name: string): string | undefined {
    return TOWNS.find((t) => t.short === name || t.name === name)?.slug;
  }
  readonly townsRemote = TOWNS_REMOTE;
  readonly websitePrice = WEBSITE_PRICE_FROM;

  readonly trust = ['home.trust1', 'home.trust2', 'home.trust3', 'home.trust4'];
  readonly more = ['home.more1', 'home.more2', 'home.more3', 'home.more4'];
  readonly reasons = [
    { n: 1, icon: 'euro' },
    { n: 2, icon: 'pin' },
    { n: 3, icon: 'layers' },
    { n: 4, icon: 'shield' },
  ];
  /**
   * Branchen mit Foto. Die Bilder sind freie Stockfotos (Pexels-Lizenz, siehe
   * src/assets/images/stock/CREDITS.md) und zeigen die Branche, nicht unsere
   * Kunden — darum bleibt der Alternativtext leer, die Überschrift trägt.
   */
  readonly industries = [
    { n: 1, img: 'cafe', pos: '50% 30%' },
    { n: 2, img: 'handwerk', pos: '30% 40%' },
    { n: 3, img: 'einzelhandel', pos: '50% 35%' },
    { n: 4, img: 'friseur', pos: '50% 40%' },
    { n: 5, img: 'praxis', pos: '50% 50%' },
    { n: 6, img: 'ferien', pos: '50% 55%' },
  ];
  readonly steps = [1, 2, 3, 4];

  /** Das Versprechen unter „Warum wir", Wort für Wort — es leuchtet beim Lesen auf. */
  readonly promiseWords = computed(() => this.i18n.t('about.pr1.d').split(/\s+/));

  /**
   * Laufband vor den Branchen: oben die Branchen, unten die Orte. Reine
   * Dekoration (aria-hidden) — beides steht darunter noch einmal als Text.
   * Dreifach, damit die Zeile beim Verschieben nie leer ausläuft.
   */
  readonly tickerTrades = computed(() => {
    const row = this.industries.map((ind) => this.i18n.t('home.ind' + ind.n + '.t'));
    return [...row, ...row, ...row];
  });
  readonly tickerTowns = [...TOWNS_ONSITE, ...TOWNS_ONSITE, ...TOWNS_ONSITE];

  /**
   * Referenzen laufen auf dem Desktop seitwärts, solange man durch den
   * Abschnitt scrollt. Nur im Browser und ohne „Bewegung reduzieren" — sonst
   * (und im vorgerenderten HTML) bleibt das normale Raster stehen.
   */
  readonly hscroll =
    this.isBrowser && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly faqs = [1, 2, 3, 4, 5, 6];

  /**
   * Knopf zum Anhalten der Laufbänder (WCAG 2.2.2): Anhalten beim Zeigen
   * reicht nicht — auf dem Handy gibt es kein Zeigen. Der Zustand lebt nur
   * hier; beim Vorrendern läuft alles, wie ohne Knopf.
   */
  readonly motionPaused = signal(false);
  toggleMotion(): void {
    this.motionPaused.update((v) => !v);
  }

  constructor() {
    this.i18n.register(HOME_CONTENT);
    this.i18n.register(UPDATE_CONTENT);
  }

  /** Abschnitte, die beim Scrollen eingeblendet werden. */
  readonly visible = signal<Set<string>>(new Set());
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    this.seo.update({
      title: this.i18n.t('seo.home.title'),
      description: this.i18n.t('seo.home.desc'),
      path: '/',
      keywords: [
        'Webdesign Freiburg',
        'Webagentur Freiburg',
        'IT-Agentur Freiburg',
        'Webentwicklung Freiburg',
        'Website erstellen lassen Freiburg',
        'Webdesign Ortenau',
        'SEO Südbaden',
      ],
    });
    this.seo.setJsonLd('breadcrumb', breadcrumbSchema([{ name: 'Start', path: '/' }], this.i18n.lang()));

    // Die Startseite selbst, verknüpft mit Website und Betrieb über deren @id —
    // so liest Google, wessen Seite das ist und worum es geht.
    const lang = this.i18n.lang();
    const pageUrl = `${SeoService.ORIGIN}/${lang}`;
    this.seo.setJsonLd('webpage', {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: this.i18n.t('seo.home.title'),
      description: this.i18n.t('seo.home.desc'),
      inLanguage: lang,
      isPartOf: { '@id': `${SeoService.ORIGIN}/#website` },
      about: { '@id': `${SeoService.ORIGIN}/#service` },
      primaryImageOfPage: { '@type': 'ImageObject', url: SeoService.DEFAULT_IMAGE, width: 1200, height: 630 },
    });

    // FAQ als Rich Result — immer deutsch, wie die übrigen Schemas der Seite.
    const de = (key: string) =>
      HOME_CONTENT[key].de.replace('{p}', WEBSITE_PRICE_FROM.toLocaleString('de-DE'));
    this.seo.setJsonLd('faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: this.faqs.map((n) => ({
        '@type': 'Question',
        name: de(`home.faq${n}.q`),
        acceptedAnswer: { '@type': 'Answer', text: de(`home.faq${n}.a`) },
      })),
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || !('IntersectionObserver' in window)) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).id;
          this.visible.update((set) => new Set(set).add(id));
          this.observer?.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    this.doc.querySelectorAll('[data-reveal]').forEach((el) => this.observer!.observe(el));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    // Das WebPage-Schema beschreibt nur die Startseite — beim Weiternavigieren weg damit.
    this.doc.head.querySelector('script[data-jsonld="webpage"]')?.remove();
  }

  /**
   * Ohne JavaScript (SSR-HTML, Crawler) ist alles sichtbar; erst im Browser
   * werden noch nicht gesehene Abschnitte für die Einblendung zurückgesetzt.
   */
  shown(id: string): boolean {
    return !this.isBrowser || this.visible().has(id);
  }

  scrollTo(id: string): void {
    this.doc.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
