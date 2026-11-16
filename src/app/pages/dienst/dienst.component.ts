import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo/seo.service';
import { breadcrumbSchema } from '../../core/seo/structured-data';
import { I18nService } from '../../core/i18n/i18n.service';
import { COMPANY, whatsappUrl } from '../../core/data/company.data';
import { DIENSTE, Dienst, dienstBySlug } from '../../core/data/dienste.data';
import { RATGEBER } from '../../core/data/ratgeber.data';
import { PROJECTS } from '../../core/data/project.data';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * Leistungsseite /de/<seo-freiburg|online-shop-erstellen-freiburg|website-relaunch-freiburg>.
 * Nur auf Deutsch, Inhalte aus dienste.data.ts; Stil und Bausteine wie bei den Ortsseiten.
 */
@Component({
  selector: 'app-dienst',
  standalone: true,
  imports: [RouterLink, IconComponent],
  styleUrl: '../town/town.component.scss',
  template: `
    @if (d; as d) {
      <header class="page-hero">
        <div class="container">
          <nav class="crumbs" aria-label="Breadcrumb">
            <a routerLink="/de">Start</a>
            <span class="sep" aria-hidden="true">/</span>
            <a routerLink="/de/leistungen">Leistungen</a>
            <span class="sep" aria-hidden="true">/</span>
            <span aria-current="page">{{ d.name }}</span>
          </nav>
          <div class="sec-head town-head">
            <p class="section-label">Freiburg · Breisgau · Südbaden</p>
            <h1 class="section-title">{{ d.h1[0] }}<br /><em>{{ d.h1[1] }}</em></h1>
            <p class="section-subtitle">{{ d.intro }}</p>
            <div class="page-hero-actions">
              <a routerLink="/de/contact" fragment="anfrage" class="btn btn-primary btn-large">
                Kostenloses Erstgespräch <app-icon name="arrow" />
              </a>
              <a [href]="company.phoneHref" class="btn btn-secondary btn-large"><app-icon name="phone" /> {{ company.phoneDisplay }}</a>
            </div>
          </div>
        </div>
      </header>

      @for (s of d.sections; track s.h; let odd = $odd) {
        <section class="section" [class.section-white]="odd">
          <div class="container town-local">
            <div>
              <h2 class="section-title">{{ s.h }}</h2>
            </div>
            <div>
              @for (p of s.p; track p) {
                <p class="town-text">{{ p }}</p>
              }
              @if (s.list) {
                <ul class="town-list">
                  @for (li of s.list; track li) {
                    <li>{{ li }}</li>
                  }
                </ul>
              }
            </div>
          </div>
        </section>
      }

      @if (projects.length) {
        <section class="section section-white">
          <div class="container">
            <header class="sec-head">
              <p class="section-label">Referenzen</p>
              <h2 class="section-title">Das haben wir <em>dafür gebaut</em>.</h2>
            </header>
            <div class="grid grid-2">
              @for (p of projects; track p.slug) {
                <a [routerLink]="'/de/projects/' + p.slug" class="card card-hover town-card">
                  <img class="town-ref-img" [src]="p.image" [alt]="'Website ' + p.title" width="1440" height="900" loading="lazy" />
                  <h3 class="card-title">{{ p.title }}</h3>
                  <p class="card-text">{{ p.description }}</p>
                  <span class="town-more">Referenz ansehen <app-icon name="arrow" /></span>
                </a>
              }
            </div>
          </div>
        </section>
      }

      <section class="section">
        <div class="container faq-layout">
          <header class="sec-head">
            <p class="section-label">Häufige Fragen</p>
            <h2 class="section-title">Fragen zu <em>{{ d.name }}</em>.</h2>
          </header>
          <div class="faq-list">
            @for (f of d.faqs; track f.q) {
              <details class="faq-item">
                <summary>{{ f.q }}</summary>
                <p>{{ f.a }}</p>
              </details>
            }
          </div>
        </div>
      </section>

      <section class="section section-white">
        <div class="container">
          <p class="section-label">Weiterlesen und Verwandtes</p>
          <ul class="chips town-near">
            @for (a of articles; track a.slug) {
              <li><a class="chip chip-outline" [routerLink]="'/de/ratgeber/' + a.slug">{{ a.title }}</a></li>
            }
            @for (o of others; track o.slug) {
              <li><a class="chip chip-outline" [routerLink]="'/de/' + o.slug">{{ o.name }}</a></li>
            }
            <li><a class="chip chip-outline" routerLink="/de/webdesign/freiburg">Webdesign Freiburg</a></li>
            <li><a class="chip chip-outline" routerLink="/de/leistungen">Alle Leistungen</a></li>
          </ul>
        </div>
      </section>

      <section class="final-cta">
        <div class="container">
          <div class="cta-box">
            <div>
              <h2 class="cta-title">Ihr Betrieb in Freiburg — <em>sichtbar bei Google</em>.</h2>
              <p class="cta-text">Rufen Sie an oder schreiben Sie uns. Im kostenlosen Erstgespräch schauen wir uns Ihre Website und Ihr Google-Profil gemeinsam an.</p>
            </div>
            <div class="cta-actions">
              <a routerLink="/de/contact" fragment="anfrage" class="btn btn-light btn-large">Erstgespräch anfragen <app-icon name="arrow" /></a>
              <div class="cta-direct">
                <a [href]="company.phoneHref" class="btn btn-outline-light"><app-icon name="phone" /> Anrufen</a>
                <a [href]="whatsapp" target="_blank" rel="noopener" class="btn btn-outline-light"><app-icon name="chat" /> WhatsApp</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    }
  `,
})
export class DienstComponent implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  readonly company = COMPANY;
  readonly whatsapp = whatsappUrl();
  readonly d: Dienst | undefined = dienstBySlug(inject(ActivatedRoute).snapshot.data['slug'] ?? '');
  readonly others = DIENSTE.filter((o) => o.slug !== this.d?.slug);
  readonly articles = RATGEBER.filter((a) => this.d?.articles.includes(a.slug));
  readonly projects = (this.d?.projects ?? [])
    .map((slug) => PROJECTS.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => !!p);

  ngOnInit(): void {
    const d = this.d;
    if (!d) {
      this.router.navigateByUrl('/de');
      return;
    }
    // Nur auf Deutsch: andere Sprachen leiten auf die deutsche Adresse.
    if (this.i18n.lang() !== 'de') {
      this.router.navigateByUrl(`/de/${d.slug}`);
      return;
    }
    const path = `/${d.slug}`;
    this.seo.update({
      title: d.seoTitle,
      description: d.description,
      path,
      langs: ['de'],
      keywords: d.keywords,
    });
    this.seo.setJsonLd(
      'breadcrumb',
      breadcrumbSchema([
        { name: 'Start', path: '/de' },
        { name: 'Leistungen', path: '/de/leistungen' },
        { name: d.name, path: `/de${path}` },
      ]),
    );
    this.seo.setJsonLd('dienst', {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: d.name,
      description: d.description,
      url: `${SeoService.ORIGIN}/de${path}`,
      serviceType: d.name,
      provider: { '@id': `${SeoService.ORIGIN}/#service` },
      areaServed: { '@type': 'City', name: 'Freiburg im Breisgau' },
    });
    this.seo.setJsonLd('faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: d.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
}
