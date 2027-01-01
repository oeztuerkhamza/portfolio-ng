import { Routes, CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { LANG_CODES, DEFAULT_LANG, Lang } from './core/i18n/i18n.service';
import { REVIEW_CARDS_ENABLED, SMART_HOME_ENABLED } from './core/data/company.data';

/** Validates the :locale segment; unknown prefixes redirect under the default locale. */
const localeGuard: CanActivateFn = (route, state) => {
  const locale = route.paramMap.get('locale');
  if (locale && LANG_CODES.includes(locale as Lang)) return true;
  const router = inject(Router);
  return router.parseUrl('/' + DEFAULT_LANG + state.url);
};

const localeChildren: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component').then((m) => m.HomeComponent),
    data: { animation: 'Home' },
  },
  {
    path: 'leistungen',
    loadComponent: () =>
      import('./pages/leistungen/leistungen.component').then(
        (m) => m.LeistungenComponent,
      ),
    data: { animation: 'Leistungen' },
  },
  // Kartenprodukte und Shop: Seiten bleiben im Code, erreichbar nur mit REVIEW_CARDS_ENABLED.
  ...(REVIEW_CARDS_ENABLED
    ? [
      {
        path: 'bewertungskarten',
        loadComponent: () =>
          import('./pages/bewertungskarten/bewertungskarten.component').then(
            (m) => m.BewertungskartenComponent,
          ),
        data: { animation: 'ReviewCards' },
      },
      // Produktseite je Karte und Paket. Sie hat den WhatsApp-Knopf auf der
      // Übersicht ersetzt: wer mehr wissen will, liest hier weiter.
      {
        path: 'bewertungskarten/:produkt',
        loadComponent: () => import('./pages/produkt/produkt.component').then((m) => m.ProduktComponent),
        data: { animation: 'Produkt' },
      },
      // Die eigenen NFC-Karten. Zwei Adressen, eine Komponente: welche Karte
      // gemeint ist, sagt `data.slug`. Die Adressen sind die Suchbegriffe und
      // dürfen sich nicht mehr ändern.
      {
        path: 'digitale-visitenkarte',
        loadComponent: () => import('./pages/karten/karten.component').then((m) => m.KartenComponent),
        data: { animation: 'Karten', slug: 'digitale-visitenkarte' },
      },
      {
        path: 'geschenkkarte',
        loadComponent: () => import('./pages/karten/karten.component').then((m) => m.KartenComponent),
        data: { animation: 'Karten', slug: 'geschenkkarte' },
      },
      // Der Gestalter zu beiden Karten. Eine Komponente, zwei Adressen — welche
      // Art gemeint ist, sagt `data.slug`, wie bei den Produktseiten darüber.
      {
        path: 'karte-gestalten/digitale-visitenkarte',
        loadComponent: () =>
          import('./pages/karte-gestalten/karte-gestalten.component').then((m) => m.KarteGestaltenComponent),
        data: { animation: 'CardDesigner', slug: 'digitale-visitenkarte' },
      },
      {
        path: 'karte-gestalten/geschenkkarte',
        loadComponent: () =>
          import('./pages/karte-gestalten/karte-gestalten.component').then((m) => m.KarteGestaltenComponent),
        data: { animation: 'CardDesigner', slug: 'geschenkkarte' },
      },
      ]
    : []),
  // Seite bleibt im Code; erreichbar nur, wenn die Leistung angeboten wird.
  ...(SMART_HOME_ENABLED
    ? [
        {
          path: 'smart-home',
          loadComponent: () =>
            import('./pages/smart-home/smart-home.component').then((m) => m.SmartHomeComponent),
          data: { animation: 'SmartHome' },
        },
      ]
    : []),
  {
    path: 'digitale-speisekarte',
    loadComponent: () => import('./pages/speisekarte/speisekarte.component').then((m) => m.SpeisekarteComponent),
    data: { animation: 'Speisekarte' },
  },
  {
    path: 'gastronomie',
    loadComponent: () => import('./pages/gastronomie/gastronomie.component').then((m) => m.GastronomieComponent),
    data: { animation: 'Gastronomie' },
  },
  {
    path: 'digitale-einladung',
    loadComponent: () => import('./pages/einladung/einladung.component').then((m) => m.EinladungComponent),
    data: { animation: 'Einladung' },
  },
  {
    path: 'wartung',
    loadComponent: () =>
      import('./pages/wartung/wartung.component').then((m) => m.WartungComponent),
    data: { animation: 'Wartung' },
  },
  {
    path: 'ueber-uns',
    loadComponent: () =>
      import('./pages/ueber-uns/ueber-uns.component').then(
        (m) => m.UeberUnsComponent,
      ),
    data: { animation: 'About' },
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./pages/projects/projects.component').then(
        (m) => m.ProjectsComponent,
      ),
    data: { animation: 'Projects' },
  },
  {
    path: 'projects/:slug',
    loadComponent: () =>
      import('./pages/project-detail/project-detail.component').then(
        (m) => m.ProjectDetailComponent,
      ),
    data: { animation: 'ProjectDetail' },
  },
  // Ratgeber: nur auf Deutsch, wie die Ortsseiten.
  {
    path: 'ratgeber',
    loadComponent: () => import('./pages/ratgeber/ratgeber.component').then((m) => m.RatgeberComponent),
    data: { animation: 'Ratgeber' },
  },
  {
    path: 'ratgeber/:slug',
    loadComponent: () =>
      import('./pages/ratgeber/ratgeber-article.component').then((m) => m.RatgeberArticleComponent),
    data: { animation: 'RatgeberArticle' },
  },
  {
    path: 'seo-freiburg',
    loadComponent: () => import('./pages/dienst/dienst.component').then((m) => m.DienstComponent),
    data: { animation: 'Dienst', slug: 'seo-freiburg' },
  },
  {
    path: 'webentwicklung-freiburg',
    loadComponent: () => import('./pages/dienst/dienst.component').then((m) => m.DienstComponent),
    data: { animation: 'Dienst', slug: 'webentwicklung-freiburg' },
  },
  {
    path: 'online-shop-erstellen-freiburg',
    loadComponent: () => import('./pages/dienst/dienst.component').then((m) => m.DienstComponent),
    data: { animation: 'Dienst', slug: 'online-shop-erstellen-freiburg' },
  },
  {
    path: 'website-relaunch-freiburg',
    loadComponent: () => import('./pages/dienst/dienst.component').then((m) => m.DienstComponent),
    data: { animation: 'Dienst', slug: 'website-relaunch-freiburg' },
  },
  {
    path: 'webdesign/:town',
    loadComponent: () => import('./pages/town/town.component').then((m) => m.TownComponent),
    data: { animation: 'Town' },
  },
  ...(REVIEW_CARDS_ENABLED
    ? [
      {
        path: 'bestellen',
        loadComponent: () => import('./pages/shop/shop.component').then((m) => m.ShopComponent),
        data: { animation: 'Shop' },
      },
      {
        path: 'bestellen/danke',
        loadComponent: () => import('./pages/shop/shop.component').then((m) => m.ShopComponent),
        data: { animation: 'ShopThanks', thanks: true },
      },
      ]
    : []),
  {
    path: 'contact',
    loadComponent: () =>
      import('./pages/contact/contact.component').then(
        (m) => m.ContactComponent,
      ),
    data: { animation: 'Contact' },
  },
  // Die persoenlichen Seiten sind in /ueber-uns aufgegangen. Die alten Pfade
  // bleiben als Weiterleitung bestehen, damit verlinkte URLs nicht ins Leere
  // laufen; den echten 301 setzt vercel.json davor.
  { path: 'experience', redirectTo: 'ueber-uns', pathMatch: 'full' },
  { path: 'lebenslauf', redirectTo: 'ueber-uns', pathMatch: 'full' },
  {
    path: 'impressum',
    loadComponent: () =>
      import('./pages/impressum/impressum.component').then(
        (m) => m.ImpressumComponent,
      ),
    data: { animation: 'Impressum' },
  },
  {
    path: 'datenschutz',
    loadComponent: () =>
      import('./pages/datenschutz/datenschutz.component').then(
        (m) => m.DatenschutzComponent,
      ),
    data: { animation: 'Datenschutz' },
  },
  // Pflichtseiten des Shops. Nur auf Deutsch, wie Impressum und Datenschutz.
  {
    path: 'agb',
    loadComponent: () => import('./pages/legal/agb.component').then((m) => m.AgbComponent),
    data: { animation: 'Agb' },
  },
  {
    path: 'widerruf',
    loadComponent: () => import('./pages/legal/widerruf.component').then((m) => m.WiderrufComponent),
    data: { animation: 'Widerruf' },
  },
  {
    path: 'versand',
    loadComponent: () => import('./pages/legal/versand.component').then((m) => m.VersandComponent),
    data: { animation: 'Versand' },
  },
];

export const routes: Routes = [
  { path: '', redirectTo: '/' + DEFAULT_LANG, pathMatch: 'full' },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.component').then((m) => m.AdminComponent),
    data: { animation: 'Admin', bare: true },
  },
  // Kundenbereich: Inhaber ändern Preise und Bildschirme ihrer TV-Speisekarte.
  {
    path: 'kunde',
    loadComponent: () => import('./kunde/kunde.component').then((m) => m.KundeComponent),
    data: { animation: 'Kunde', bare: true },
  },
  // Digitale Einladungen: eigene Seiten ohne Navigation der Website, mit
  // eigener Sprachwahl. Stehen vor `:locale`, sonst hielte der Guard
  // „einladung" für ein Sprachkürzel.
  {
    path: 'einladung/:slug',
    loadComponent: () => import('./einladung/invitation.component').then((m) => m.InvitationComponent),
    data: { animation: 'Invite' },
  },
  {
    path: 'einladung/:slug/planer',
    loadComponent: () => import('./einladung/planner.component').then((m) => m.PlannerComponent),
    data: { animation: 'InvitePlanner' },
  },
  {
    path: ':locale',
    canActivate: [localeGuard],
    children: localeChildren,
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then(
        (m) => m.NotFoundComponent,
      ),
    data: { animation: 'NotFound' },
  },
];
