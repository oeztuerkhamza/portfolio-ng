import { Component, HostListener, OnInit, PLATFORM_ID, ViewEncapsulation, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { ApiError } from '../admin/admin-api.service';
import { Category, Diet, Dish, Kind, KundeApi, Me, Offer, PlayItem, Site } from './kunde-api.service';

type Lang = 'de' | 'tr';
type View = 'menu' | 'screens';

/** Texte des Kundenbereichs; Inhaber wählen Deutsch oder Türkisch. */
const WORDS = {
  de: {
    loading: 'Wird geladen …',
    title: 'Kundenbereich',
    sub: 'Preise und Bildschirme Ihres Geschäfts',
    email: 'E-Mail',
    password: 'Passwort',
    login: 'Anmelden',
    forgot: 'Passwort vergessen',
    back: 'Zurück zur Anmeldung',
    sendLink: 'Link zum Zurücksetzen senden',
    linkSent: 'Falls die Adresse eingetragen ist, ist ein Link unterwegs.',
    newPassword: 'Neues Passwort (mindestens 10 Zeichen)',
    save: 'Speichern',
    logout: 'Abmelden',
    menu: 'Speisekarte',
    screens: 'Bildschirme',
    name: 'Name',
    price: 'Preis',
    desc: 'Beschreibung',
    diet: 'Kennzeichnung',
    none: '—',
    vegetarian: 'vegetarisch',
    vegan: 'vegan',
    addDish: '+ Gericht',
    remove: 'Entfernen',
    up: 'Nach oben',
    down: 'Nach unten',
    confirmRemove: 'Dieses Gericht entfernen?',
    empty: 'Noch keine Gerichte.',
    saved: 'Gespeichert. Die Bildschirme zeigen es innerhalb einer Minute.',
    savedMenu: 'Gespeichert. Die Online-Speisekarte zeigt es in wenigen Minuten.',
    unsaved: 'Ungespeicherte Änderungen',
    discard: 'Verwerfen',
    conflict: 'Inzwischen hat jemand anderes gespeichert. Bitte neu laden und die Änderung noch einmal machen.',
    reload: 'Neu laden',
    preview: 'Vorschau',
    page: 'Seite',
    video: 'Video',
    seconds: 'Sekunden',
    addPage: '+ Seite',
    playlistEmpty: 'Nichts eingestellt — der Bildschirm bleibt schwarz.',
    playlistHint: 'Seiten und Fotos wechseln nach der eingestellten Zeit; ein Video läuft bis zum Ende, außer Sie geben Sekunden an.',
    media: 'Eigene Videos und Fotos',
    mediaHint: 'Video (MP4, WebM) oder Foto (JPG, PNG, WebP), höchstens 50 MB. Danach unten bei einem Bildschirm mit „+ Video/Foto" einplanen.',
    mediaEmpty: 'Noch nichts hochgeladen.',
    upload: 'Datei hochladen',
    uploading: 'Wird hochgeladen …',
    uploaded: 'Hochgeladen. Jetzt bei einem Bildschirm einplanen und speichern.',
    confirmDelete: 'Diese Datei löschen? Sie verschwindet auch von den Bildschirmen.',
    photo: 'Foto',
    addMedia: '+ Video/Foto',
    toEnd: 'bis Ende',
    tooLarge: 'Die Datei ist größer als 50 MB.',
    badType: 'Dieses Format geht nicht. Bitte MP4, WebM, JPG, PNG oder WebP.',
    noMenu: 'Für diese Anlage ist noch keine Speisekarte hinterlegt.',
    noOwner: 'Dieses Konto ist für keine Speisekarte und keinen Bildschirm freigeschaltet.',
    openMenu: 'Speisekarte ansehen',
    badLogin: 'E-Mail oder Passwort stimmt nicht.',
    expired: 'Sitzung abgelaufen, bitte neu anmelden.',
    invalid: 'Eine Eingabe ist ungültig.',
    error: 'Etwas ist schiefgegangen. Bitte noch einmal versuchen.',
    choose: 'Geschäft wählen',
    leave: 'Es gibt ungespeicherte Änderungen.',
    offers: 'Angebote',
    offersHint: 'Jedes Angebot ist eine Folie auf dem Bildschirm. Danach unten in die Wiedergabeliste aufnehmen. Nach dem letzten Tag verschwindet es von selbst.',
    offersEmpty: 'Noch keine Angebote.',
    addOffer: '+ Angebot',
    offerTitle: 'Titel',
    offerText: 'Text (optional)',
    offerPrice: 'Preis, z. B. 9,90',
    offerUntil: 'Gültig bis',
    offerImage: 'Foto',
    noImage: 'ohne Foto',
    offer: 'Angebot',
    googleReviews: 'Google-Bewertungen',
    reviewQr: 'Bewertungs-QR',
    addOfferPlay: '+ Angebot',
    addReviews: '+ Google-Bewertungen',
    addQr: '+ Bewertungs-QR',
  },
  tr: {
    loading: 'Yükleniyor …',
    title: 'Müşteri paneli',
    sub: 'İşletmenizin fiyatları ve ekranları',
    email: 'E-posta',
    password: 'Şifre',
    login: 'Giriş yap',
    forgot: 'Şifremi unuttum',
    back: 'Girişe dön',
    sendLink: 'Sıfırlama bağlantısı gönder',
    linkSent: 'Adres kayıtlıysa bir bağlantı gönderildi.',
    newPassword: 'Yeni şifre (en az 10 karakter)',
    save: 'Kaydet',
    logout: 'Çıkış',
    menu: 'Menü',
    screens: 'Ekranlar',
    name: 'Ad',
    price: 'Fiyat',
    desc: 'Açıklama',
    diet: 'İşaret',
    none: '—',
    vegetarian: 'vejetaryen',
    vegan: 'vegan',
    addDish: '+ Yemek',
    remove: 'Sil',
    up: 'Yukarı',
    down: 'Aşağı',
    confirmRemove: 'Bu yemek silinsin mi?',
    empty: 'Henüz yemek yok.',
    saved: 'Kaydedildi. Ekranlar bir dakika içinde gösterir.',
    savedMenu: 'Kaydedildi. Online menü birkaç dakika içinde gösterir.',
    unsaved: 'Kaydedilmemiş değişiklikler',
    discard: 'Vazgeç',
    conflict: 'Bu arada başka biri kaydetti. Lütfen yenileyip değişikliği tekrar yapın.',
    reload: 'Yenile',
    preview: 'Önizleme',
    page: 'Sayfa',
    video: 'Video',
    seconds: 'Saniye',
    addPage: '+ Sayfa',
    playlistEmpty: 'Hiçbir şey seçili değil — ekran siyah kalır.',
    playlistHint: 'Sayfalar ve fotoğraflar ayarlanan sürede değişir; video, saniye girilmezse sonuna kadar oynar.',
    media: 'Kendi video ve fotoğraflarınız',
    mediaHint: 'Video (MP4, WebM) veya fotoğraf (JPG, PNG, WebP), en fazla 50 MB. Sonra aşağıda bir ekranda „+ Video/Foto" ile ekleyin.',
    mediaEmpty: 'Henüz bir şey yüklenmedi.',
    upload: 'Dosya yükle',
    uploading: 'Yükleniyor …',
    uploaded: 'Yüklendi. Şimdi bir ekrana ekleyip kaydedin.',
    confirmDelete: 'Bu dosya silinsin mi? Ekranlardan da kalkar.',
    photo: 'Fotoğraf',
    addMedia: '+ Video/Foto',
    toEnd: 'sonuna kadar',
    tooLarge: 'Dosya 50 MB\'tan büyük.',
    badType: 'Bu format desteklenmiyor. Lütfen MP4, WebM, JPG, PNG veya WebP.',
    noMenu: 'Bu sistem için henüz menü tanımlı değil.',
    noOwner: 'Bu hesap hiçbir menü veya ekran için yetkili değil.',
    openMenu: 'Menüyü görüntüle',
    badLogin: 'E-posta veya şifre hatalı.',
    expired: 'Oturum sona erdi, lütfen tekrar giriş yapın.',
    invalid: 'Girilen değerlerden biri geçersiz.',
    error: 'Bir hata oluştu. Lütfen tekrar deneyin.',
    choose: 'İşletme seçin',
    leave: 'Kaydedilmemiş değişiklikler var.',
    offers: 'Kampanyalar',
    offersHint: 'Her kampanya ekranda bir slayttır. Sonra aşağıdan oynatma listesine ekleyin. Son günden sonra kendiliğinden kalkar.',
    offersEmpty: 'Henüz kampanya yok.',
    addOffer: '+ Kampanya',
    offerTitle: 'Başlık',
    offerText: 'Metin (isteğe bağlı)',
    offerPrice: 'Fiyat, örn. 9,90',
    offerUntil: 'Son gün',
    offerImage: 'Fotoğraf',
    noImage: 'fotoğrafsız',
    offer: 'Kampanya',
    googleReviews: 'Google yorumları',
    reviewQr: 'Yorum QR kodu',
    addOfferPlay: '+ Kampanya',
    addReviews: '+ Google yorumları',
    addQr: '+ Yorum QR kodu',
  },
} as const;
type Word = keyof (typeof WORDS)['de'];

const LANG_KEY = 'bd-kunde-lang';

/**
 * Kundenbereich unter /kunde: Inhaber ändern Preise, Namen und Gerichte ihrer
 * TV-Speisekarte, laden eigene Videos und Fotos hoch und wählen je Bildschirm, was
 * wie lange läuft. Rubriken, Seitenaufbau und Drehung bleiben im Portal (/admin → TV).
 * Inhaber einer Speisekarte ohne Bildschirme (/m/<slug>, menu_owners) sehen nur die Gerichte.
 */
@Component({
  selector: 'app-kunde',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['../admin/admin.component.scss'],
  styles: [
    `
      .knd-wrap { max-width: 860px; margin: 0 auto; padding: 1rem clamp(0.75rem, 3vw, 1.5rem) 7rem; }
      .knd-lang { display: flex; gap: 0.25rem; justify-content: center; }
      .knd-lang button { border: 1px solid #ccc; background: #fff; border-radius: 99px; padding: 0.2rem 0.7rem; cursor: pointer; font: inherit; font-size: 0.85rem; }
      .knd-lang button.on { background: #222; color: #fff; border-color: #222; }
      .knd-cat { background: #fff; border: 1px solid #e4e4e4; border-radius: 14px; margin-bottom: 0.75rem; }
      .knd-cat > summary { cursor: pointer; padding: 0.9rem 1rem; font-weight: 600; display: flex; justify-content: space-between; gap: 1rem; list-style: none; }
      .knd-cat > summary::-webkit-details-marker { display: none; }
      .knd-cat > summary small { color: #777; font-weight: 400; }
      .knd-items { padding: 0 1rem 1rem; display: grid; gap: 0.6rem; }
      .knd-dish { display: grid; grid-template-columns: 1fr 7.5rem; gap: 0.4rem 0.5rem; padding: 0.7rem; border: 1px solid #eee; border-radius: 10px; background: #fafafa; }
      .knd-dish .wide { grid-column: 1 / -1; }
      .knd-dish label { display: grid; gap: 0.15rem; font-size: 0.78rem; color: #666; }
      .knd-dish .tools { grid-column: 1 / -1; display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap; }
      .knd-dish .tools select { flex: 0 0 auto; }
      .knd-dish .tools .sp { flex: 1; }
      .knd-icon { border: 1px solid #ddd; background: #fff; border-radius: 8px; padding: 0.35rem 0.6rem; cursor: pointer; font: inherit; font-size: 0.85rem; }
      .knd-icon.danger { color: #b42318; }
      .knd-icon:disabled { opacity: 0.35; cursor: default; }
      .knd-bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 6; background: #fff; border-top: 1px solid #e4e4e4; padding: 0.7rem 1rem; display: flex; gap: 0.6rem; align-items: center; justify-content: center; flex-wrap: wrap; box-shadow: 0 -6px 20px rgba(0,0,0,.06); }
      .knd-bar .adm-msg { margin: 0; }
      .knd-screen { background: #fff; border: 1px solid #e4e4e4; border-radius: 14px; padding: 1rem; margin-bottom: 0.75rem; display: grid; gap: 0.6rem; }
      .knd-screen header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
      .knd-play { display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap; }
      .knd-play select { flex: 1 1 12rem; }
      .knd-play input { width: 5.5rem; }
      .knd-offer { display: grid; gap: 0.4rem; padding: 0.6rem 0; border-bottom: 1px solid #eee; }
      .knd-offer label { display: flex; gap: 0.5rem; align-items: center; }
      .knd-media { display: flex; gap: 0.6rem; align-items: center; padding: 0.4rem 0; border-bottom: 1px solid #eee; }
      .knd-media .th { flex: 0 0 4.5rem; height: 3rem; border-radius: 6px; background: #222 center/cover no-repeat; color: #fff; display: grid; place-items: center; font-size: 1.1rem; }
      .knd-media span { flex: 1; overflow-wrap: anywhere; }
      .knd-seg { display: flex; gap: 0.3rem; margin: 0.5rem 0 1rem; }
      .knd-seg button { flex: 1; border: 1px solid #ddd; background: #fff; border-radius: 10px; padding: 0.6rem; font: inherit; font-weight: 600; cursor: pointer; }
      .knd-seg button.on { background: #222; color: #fff; border-color: #222; }
      @media (max-width: 520px) { .knd-dish { grid-template-columns: 1fr 6rem; } .adm-top .adm-muted { display: none; } }
    `,
  ],
  template: `
    <div class="adm">
      @if (!api.config()) {
        <div class="adm-center"><p class="adm-muted">{{ t('loading') }}</p></div>
      } @else if (!api.session()) {
        <div class="adm-center">
          <form class="adm-card adm-narrow" (submit)="login($event)">
            <img src="/assets/images/logo/breisgau-digital.svg" alt="Breisgau Digital" class="adm-logo-big" />
            <div class="knd-lang">
              <button type="button" [class.on]="lang() === 'de'" (click)="setLang('de')">Deutsch</button>
              <button type="button" [class.on]="lang() === 'tr'" (click)="setLang('tr')">Türkçe</button>
            </div>
            <h1>{{ forgot() ? t('forgot') : t('title') }}</h1>
            <label class="adm-field">{{ t('email') }}
              <input name="email" type="email" autocomplete="username" required [value]="loginEmail()" (input)="loginEmail.set(val($event))" />
            </label>
            @if (!forgot()) {
              <label class="adm-field">{{ t('password') }}
                <input name="password" type="password" autocomplete="current-password" required (input)="password.set(val($event))" />
              </label>
            }
            @if (message()) { <p class="adm-msg" [class.err]="isError()">{{ message() }}</p> }
            <button class="btn btn-primary btn-block" [disabled]="busy()">{{ forgot() ? t('sendLink') : t('login') }}</button>
            <button type="button" class="adm-link" (click)="toggleForgot()">{{ forgot() ? t('back') : t('forgot') }}</button>
          </form>
        </div>
      } @else if (api.mustSetPassword()) {
        <div class="adm-center">
          <form class="adm-card adm-narrow" (submit)="savePassword($event)">
            <h1>{{ t('newPassword') }}</h1>
            <input type="password" autocomplete="new-password" minlength="10" required (input)="password.set(val($event))" />
            @if (message()) { <p class="adm-msg" [class.err]="isError()">{{ message() }}</p> }
            <button class="btn btn-primary btn-block" [disabled]="busy()">{{ t('save') }}</button>
          </form>
        </div>
      } @else {
        <header class="adm-top">
          <div class="adm-brand">
            <img src="/assets/images/logo/breisgau-digital.svg" alt="" />
            <span><strong>{{ site()?.label || 'Breisgau Digital' }}</strong><small>{{ t('title') }}</small></span>
          </div>
          <div class="adm-user">
            <span class="adm-muted">{{ api.email() }}</span>
            <button class="btn btn-secondary btn-small" (click)="setLang(lang() === 'de' ? 'tr' : 'de')">{{ lang() === 'de' ? 'TR' : 'DE' }}</button>
            <button class="btn btn-secondary btn-small" (click)="logout()">{{ t('logout') }}</button>
          </div>
        </header>
        <main class="knd-wrap">
          @if (entries().length > 1) {
            <label class="adm-field">{{ t('choose') }}
              <select (change)="pick(val($event))">
                @for (e of entries(); track e.key) { <option [value]="e.key" [selected]="e.key === current()">{{ e.label }}</option> }
              </select>
            </label>
          }
          @if (!site()) {
            @if (message()) { <p class="adm-msg" [class.err]="isError()">{{ message() }}</p> } @else { <p class="adm-muted">{{ t('loading') }}</p> }
          } @else {
            @if (kind() === 'tv') {
              <div class="knd-seg">
                <button [class.on]="view() === 'menu'" (click)="view.set('menu')">{{ t('menu') }}</button>
                <button [class.on]="view() === 'screens'" (click)="view.set('screens')">{{ t('screens') }}</button>
              </div>
            } @else {
              <p><a class="btn btn-secondary btn-small" [href]="'/m/' + site()!.slug" target="_blank" rel="noopener">{{ t('openMenu') }}</a></p>
            }

            @if (kind() === 'karte' || view() === 'menu') {
              @if (!cats().length) { <p class="adm-muted">{{ t('noMenu') }}</p> }
              @for (c of cats(); track $index; let ci = $index) {
                <details class="knd-cat" [open]="openCats().has(ci)" (toggle)="toggleCat(ci, $event)">
                  <summary>{{ c.title }} <small>{{ c.items.length }}</small></summary>
                  <div class="knd-items">
                    @for (d of c.items; track $index; let ii = $index) {
                      <div class="knd-dish">
                        <label>{{ t('name') }}<input [value]="d.name" maxlength="120" (input)="setDish(ci, ii, 'name', val($event))" /></label>
                        <label>{{ t('price') }} (€)<input [value]="d.price ?? ''" maxlength="40" inputmode="decimal" placeholder="9,50" (input)="setDish(ci, ii, 'price', val($event))" /></label>
                        <label class="wide">{{ t('desc') }}<input [value]="d.desc ?? ''" maxlength="300" (input)="setDish(ci, ii, 'desc', val($event))" /></label>
                        <div class="tools">
                          <select (change)="setDish(ci, ii, 'diet', val($event))" [attr.aria-label]="t('diet')">
                            <option value="" [selected]="!d.diet">{{ t('diet') }}: {{ t('none') }}</option>
                            <option value="vegetarian" [selected]="d.diet === 'vegetarian'">{{ t('vegetarian') }}</option>
                            <option value="vegan" [selected]="d.diet === 'vegan'">{{ t('vegan') }}</option>
                          </select>
                          <span class="sp"></span>
                          <button type="button" class="knd-icon" [disabled]="ii === 0" (click)="moveDish(ci, ii, -1)" [attr.aria-label]="t('up')">↑</button>
                          <button type="button" class="knd-icon" [disabled]="ii === c.items.length - 1" (click)="moveDish(ci, ii, 1)" [attr.aria-label]="t('down')">↓</button>
                          <button type="button" class="knd-icon danger" (click)="removeDish(ci, ii)">{{ t('remove') }}</button>
                        </div>
                      </div>
                    } @empty {
                      <p class="adm-muted">{{ t('empty') }}</p>
                    }
                    <button type="button" class="btn btn-secondary btn-small" (click)="addDish(ci)">{{ t('addDish') }}</button>
                  </div>
                </details>
              }
            } @else {
              <section class="knd-screen">
                <header><strong>{{ t('media') }}</strong></header>
                <p class="adm-muted small">{{ t('mediaHint') }}</p>
                @for (v of site()!.videos; track v.id) {
                  <div class="knd-media">
                    <div class="th" [style.background-image]="v.image ? 'url(' + v.url + ')' : null">{{ v.image ? '' : '▶' }}</div>
                    <span>{{ v.name }} <small class="adm-muted">· {{ v.image ? t('photo') : t('video') }}</small></span>
                    <button type="button" class="knd-icon danger" (click)="deleteMedia(v.id)" [disabled]="busy()">{{ t('remove') }}</button>
                  </div>
                } @empty {
                  <p class="adm-muted">{{ t('mediaEmpty') }}</p>
                }
                <label class="btn btn-secondary btn-small" style="justify-self:start;cursor:pointer">
                  {{ uploading() ? t('uploading') : t('upload') }}
                  <input type="file" hidden accept="video/mp4,video/webm,image/jpeg,image/png,image/webp" (change)="upload($event)" [disabled]="busy()" />
                </label>
              </section>
              <section class="knd-screen">
                <header><strong>{{ t('offers') }}</strong></header>
                <p class="adm-muted small">{{ t('offersHint') }}</p>
                @for (o of offers(); track o.id; let oi = $index) {
                  <div class="knd-offer">
                    <input [value]="o.title" (input)="setOffer(oi, 'title', val($event))" [placeholder]="t('offerTitle')" maxlength="80" />
                    <input [value]="o.text ?? ''" (input)="setOffer(oi, 'text', val($event))" [placeholder]="t('offerText')" maxlength="240" />
                    <input [value]="o.price ?? ''" (input)="setOffer(oi, 'price', val($event))" [placeholder]="t('offerPrice')" maxlength="20" />
                    <label class="small adm-muted">{{ t('offerUntil') }} <input type="date" [value]="o.until ?? ''" (input)="setOffer(oi, 'until', val($event))" /></label>
                    <div class="knd-play">
                      <select (change)="setOffer(oi, 'image', val($event))" [attr.aria-label]="t('offerImage')">
                        <option value="" [selected]="!o.image">{{ t('noImage') }}</option>
                        @for (v of photos(); track v.id) { <option [value]="v.url" [selected]="o.image === v.url">🖼 {{ v.name }}</option> }
                      </select>
                      <button type="button" class="knd-icon danger" (click)="removeOffer(oi)" [attr.aria-label]="t('remove')">✕</button>
                    </div>
                  </div>
                } @empty {
                  <p class="adm-muted">{{ t('offersEmpty') }}</p>
                }
                <div class="knd-play">
                  <button type="button" class="btn btn-secondary btn-small" (click)="addOffer()" [disabled]="busy() || offers().length >= 20">{{ t('addOffer') }}</button>
                </div>
              </section>
              <p class="adm-muted small">{{ t('playlistHint') }}</p>
              @for (s of screens(); track s.n; let si = $index) {
                <section class="knd-screen">
                  <header>
                    <strong>{{ s.name }}</strong>
                    <a class="btn btn-secondary btn-small" [href]="'/tv/' + site()!.slug + '/' + s.n + '?vorschau'" target="_blank" rel="noopener">{{ t('preview') }}</a>
                  </header>
                  @for (p of s.items; track $index; let pi = $index) {
                    <div class="knd-play">
                      <select (change)="setPlay(si, pi, val($event))">
                        <optgroup [label]="t('page')">
                          @for (pg of site()!.pages; track pg.id) { <option [value]="'p:' + pg.id" [selected]="key(p) === 'p:' + pg.id">{{ pg.title }}</option> }
                        </optgroup>
                        @if (offers().length) {
                          <optgroup [label]="t('offer')">
                            @for (o of offers(); track o.id) { <option [value]="'o:' + o.id" [selected]="key(p) === 'o:' + o.id">{{ o.title || '…' }}</option> }
                          </optgroup>
                        }
                        @if (site()!.google) {
                          <optgroup label="Google">
                            <option value="g:reviews" [selected]="key(p) === 'g:reviews'">{{ t('googleReviews') }}</option>
                            <option value="g:qr" [selected]="key(p) === 'g:qr'">{{ t('reviewQr') }}</option>
                          </optgroup>
                        }
                        @if (site()!.videos.length) {
                          <optgroup [label]="t('video') + ' / ' + t('photo')">
                            @for (v of site()!.videos; track v.id) { <option [value]="'v:' + v.id" [selected]="key(p) === 'v:' + v.id">{{ v.image ? '🖼' : '▶' }} {{ v.name }}</option> }
                          </optgroup>
                        }
                      </select>
                      @if (p.page || p.offer || p.reviews || p.qr || isPhoto(p)) {
                        <input type="number" min="5" max="600" [value]="p.seconds ?? 20" (input)="setSeconds(si, pi, val($event))" [attr.aria-label]="t('seconds')" />
                        <span class="adm-muted small">s</span>
                      } @else {
                        <input type="number" min="5" max="600" [value]="p.seconds ?? ''" [placeholder]="t('toEnd')" (input)="setSeconds(si, pi, val($event), true)" [attr.aria-label]="t('seconds')" />
                        <span class="adm-muted small">s</span>
                      }
                      <button type="button" class="knd-icon" [disabled]="pi === 0" (click)="movePlay(si, pi, -1)" [attr.aria-label]="t('up')">↑</button>
                      <button type="button" class="knd-icon danger" (click)="removePlay(si, pi)" [attr.aria-label]="t('remove')">✕</button>
                    </div>
                  } @empty {
                    <p class="adm-muted">{{ t('playlistEmpty') }}</p>
                  }
                  <div class="knd-play">
                    @if (site()!.pages.length) { <button type="button" class="btn btn-secondary btn-small" (click)="addPlay(si, 'page')">{{ t('addPage') }}</button> }
                    @if (site()!.videos.length) { <button type="button" class="btn btn-secondary btn-small" (click)="addPlay(si, 'video')">{{ t('addMedia') }}</button> }
                    @if (offers().length) { <button type="button" class="btn btn-secondary btn-small" (click)="addPlay(si, 'offer')">{{ t('addOfferPlay') }}</button> }
                    @if (site()!.google) {
                      <button type="button" class="btn btn-secondary btn-small" (click)="addPlay(si, 'reviews')">{{ t('addReviews') }}</button>
                      <button type="button" class="btn btn-secondary btn-small" (click)="addPlay(si, 'qr')">{{ t('addQr') }}</button>
                    }
                  </div>
                </section>
              }
            }
          }
        </main>
        @if (site() && (dirty() || message())) {
          <div class="knd-bar">
            @if (message()) { <p class="adm-msg" [class.err]="isError()">{{ message() }}</p> }
            @if (conflict()) {
              <button class="btn btn-primary btn-small" (click)="reload()">{{ t('reload') }}</button>
            } @else if (dirty()) {
              @if (!message()) { <span class="adm-muted">{{ t('unsaved') }}</span> }
              <button class="btn btn-secondary btn-small" (click)="reload()" [disabled]="busy()">{{ t('discard') }}</button>
              <button class="btn btn-primary btn-small" (click)="save()" [disabled]="busy()">{{ t('save') }}</button>
            }
          </div>
        }
      }
    </div>
  `,
})
export class KundeComponent implements OnInit {
  readonly api = inject(KundeApi);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly lang = signal<Lang>('de');
  readonly loginEmail = signal('');
  readonly password = signal('');
  readonly forgot = signal(false);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly isError = signal(false);
  readonly conflict = signal(false);
  readonly uploading = signal(false);

  readonly me = signal<Me | null>(null);
  /** Offene TV-Anlage oder Speisekarte; bei einer Speisekarte bleiben Seiten, Bildschirme und Videos leer. */
  readonly site = signal<Site | null>(null);
  readonly kind = signal<Kind>('tv');
  readonly view = signal<View>('menu');
  /** Arbeitskopien; gespeichert wird erst mit „Speichern". */
  readonly cats = signal<Category[]>([]);
  readonly screens = signal<Site['screens']>([]);
  readonly openCats = signal(new Set<number>());
  readonly menuDirty = signal(false);
  readonly screensDirty = signal(false);
  readonly offers = signal<Offer[]>([]);
  readonly offersDirty = signal(false);

  constructor() {
    inject(Title).setTitle('Kundenbereich · Breisgau Digital');
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }

  async ngOnInit() {
    if (!this.browser) return;
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'de' || saved === 'tr') this.lang.set(saved);
      else if (navigator.language.toLowerCase().startsWith('tr')) this.lang.set('tr');
    } catch {
      /* kein Speicher */
    }
    try {
      await this.api.init();
    } catch {
      this.api.config.set({ supabaseUrl: '', supabaseAnonKey: '', ready: { db: false, auth: false, stripe: false, deployHook: false } });
    }
    if (this.api.session() && !this.api.mustSetPassword()) await this.loadMe();
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnload(e: BeforeUnloadEvent) {
    if (this.dirty()) e.preventDefault();
  }

  t(w: Word): string {
    return WORDS[this.lang()][w];
  }

  setLang(l: Lang) {
    this.lang.set(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignorieren */
    }
  }

  val(e: Event) {
    return (e.target as HTMLInputElement).value;
  }

  dirty() {
    return this.menuDirty() || this.screensDirty() || this.offersDirty();
  }

  private note(text: string, error = false) {
    this.message.set(text);
    this.isError.set(error);
  }

  private fail(e: unknown) {
    const code = e instanceof ApiError ? e.code : '';
    const status = e instanceof ApiError ? e.status : 0;
    if (code === 'conflict') {
      this.conflict.set(true);
      return this.note(this.t('conflict'), true);
    }
    const map: Record<string, Word> = {
      not_owner: 'noOwner',
      unauthorized: 'expired',
      'Invalid login credentials': 'badLogin',
      invalid_menu: 'invalid',
      invalid_screens: 'invalid',
      too_large: 'tooLarge',
      unsupported_type: 'badType',
    };
    this.note(this.t(map[code] ?? (status === 401 ? 'expired' : 'error')), true);
  }

  toggleForgot() {
    this.forgot.update((v) => !v);
    this.note('');
  }

  async login(e: Event) {
    e.preventDefault();
    this.busy.set(true);
    this.note('');
    try {
      if (this.forgot()) {
        await this.api.recover(this.loginEmail());
        this.note(this.t('linkSent'));
      } else {
        await this.api.login(this.loginEmail(), this.password());
        await this.loadMe();
      }
    } catch (err) {
      this.fail(err);
    } finally {
      this.busy.set(false);
    }
  }

  async savePassword(e: Event) {
    e.preventDefault();
    this.busy.set(true);
    try {
      await this.api.setPassword(this.password());
      this.note('');
      await this.loadMe();
    } catch (err) {
      this.fail(err);
    } finally {
      this.busy.set(false);
    }
  }

  async logout() {
    if (this.dirty() && !confirm(this.t('leave'))) return;
    await this.api.logout();
    this.me.set(null);
    this.site.set(null);
    this.menuDirty.set(false);
    this.screensDirty.set(false);
    this.offersDirty.set(false);
    this.note('');
  }

  private async loadMe() {
    try {
      const me = await this.api.req<Me>('GET', '/me');
      const menus = me.menus ?? [];
      this.me.set({ ...me, menus });
      if (me.sites.length) await this.open(me.sites[0]!.slug, 'tv');
      else await this.open(menus[0]!.slug, 'karte');
    } catch (err) {
      this.fail(err);
    }
  }

  /** Auswahlliste: TV-Anlagen und Speisekarten; den Zusatz gibt es nur, wenn beides vorkommt. */
  entries() {
    const me = this.me();
    if (!me) return [];
    const both = me.sites.length > 0 && me.menus.length > 0;
    return [
      ...me.sites.map((s) => ({ key: `tv:${s.slug}`, label: (s.label || s.slug) + (both ? ` · ${this.t('screens')}` : '') })),
      ...me.menus.map((m) => ({ key: `karte:${m.slug}`, label: (m.label || m.slug) + (both ? ` · ${this.t('menu')}` : '') })),
    ];
  }

  current() {
    const s = this.site();
    return s ? `${this.kind()}:${s.slug}` : '';
  }

  pick(key: string) {
    const [kind, slug] = key.split(':') as [Kind, string];
    void this.open(slug, kind);
  }

  async open(slug: string, kind: Kind) {
    if (this.dirty() && !confirm(this.t('leave'))) return;
    try {
      const path = kind === 'karte' ? `/karte/${encodeURIComponent(slug)}` : `/${encodeURIComponent(slug)}`;
      const site = await this.api.req<Site>('GET', path);
      this.kind.set(kind);
      this.site.set(site);
      this.cats.set(structuredClone(site.categories));
      this.screens.set(structuredClone(site.screens));
      this.offers.set(structuredClone(site.offers ?? []));
      this.menuDirty.set(false);
      this.screensDirty.set(false);
      this.offersDirty.set(false);
      this.conflict.set(false);
      this.note('');
    } catch (err) {
      this.fail(err);
    }
  }

  async reload() {
    const slug = this.site()?.slug;
    this.menuDirty.set(false);
    this.screensDirty.set(false);
    this.offersDirty.set(false);
    if (slug) await this.open(slug, this.kind());
  }

  // ── Speisekarte ───────────────────────────────────────────

  toggleCat(i: number, e: Event) {
    const open = (e.target as HTMLDetailsElement).open;
    this.openCats.update((s) => {
      const n = new Set(s);
      if (open) n.add(i);
      else n.delete(i);
      return n;
    });
  }

  private editCats(fn: (c: Category[]) => void) {
    const next = structuredClone(this.cats());
    fn(next);
    this.cats.set(next);
    this.menuDirty.set(true);
    this.conflict.set(false);
    this.note('');
  }

  setDish(ci: number, ii: number, key: 'name' | 'price' | 'desc' | 'diet', value: string) {
    this.editCats((c) => {
      const d = c[ci]!.items[ii]!;
      if (key === 'diet') d.diet = value as Diet;
      else d[key] = value;
    });
  }

  addDish(ci: number) {
    this.editCats((c) => c[ci]!.items.push({ name: '', price: '' }));
  }

  removeDish(ci: number, ii: number) {
    const d = this.cats()[ci]!.items[ii]!;
    if (d.name.trim() && !confirm(`${this.t('confirmRemove')}\n${d.name}`)) return;
    this.editCats((c) => c[ci]!.items.splice(ii, 1));
  }

  moveDish(ci: number, ii: number, by: -1 | 1) {
    this.editCats((c) => {
      const items = c[ci]!.items;
      const [d] = items.splice(ii, 1);
      items.splice(ii + by, 0, d!);
    });
  }

  /** Gericht für den Server: leere Felder weg, alles Übrige (Bild, Allergene …) unverändert. */
  private clean(d: Dish): Dish {
    const out: Dish = { ...d, name: d.name.trim() };
    for (const k of ['price', 'desc', 'diet'] as const) {
      const v = typeof out[k] === 'string' ? (out[k] as string).trim() : out[k];
      if (v) out[k] = v as never;
      else delete out[k];
    }
    return out;
  }

  // ── Bildschirme ───────────────────────────────────────────

  key(p: PlayItem) {
    return p.video ? `v:${p.video}` : p.offer ? `o:${p.offer}` : p.reviews ? 'g:reviews' : p.qr ? 'g:qr' : `p:${p.page}`;
  }

  /** Hochgeladene Fotos: Auswahl für das Bild eines Angebots. */
  photos() {
    return this.site()?.videos.filter((v) => v.image) ?? [];
  }

  // ── Angebote ──────────────────────────────────────────────

  addOffer() {
    this.offers.set([...this.offers(), { id: `a${Date.now().toString(36)}`, title: '' }]);
    this.offersDirty.set(true);
    this.note('');
  }

  setOffer(i: number, field: 'title' | 'text' | 'price' | 'until' | 'image', value: string) {
    const next = structuredClone(this.offers());
    const o = next[i]!;
    if (field === 'title') o.title = value;
    else if (value.trim()) o[field] = value.trim();
    else delete o[field];
    this.offers.set(next);
    this.offersDirty.set(true);
    this.note('');
  }

  removeOffer(i: number) {
    const gone = this.offers()[i]?.id;
    this.offers.set(this.offers().filter((_, j) => j !== i));
    // Einträge der Wiedergabelisten, die dieses Angebot zeigten, fallen mit weg
    if (gone) {
      this.screens.set(this.screens().map((s) => ({ ...s, items: s.items.filter((p) => p.offer !== gone) })));
      this.screensDirty.set(true);
    }
    this.offersDirty.set(true);
    this.note('');
  }

  private editScreens(fn: (s: Site['screens']) => void) {
    const next = structuredClone(this.screens());
    fn(next);
    this.screens.set(next);
    this.screensDirty.set(true);
    this.note('');
  }

  /** Eintrag zeigt ein hochgeladenes Foto (braucht immer Sekunden). */
  isPhoto(p: PlayItem) {
    return !!p.video && !!this.site()?.videos.find((v) => v.id === p.video)?.image;
  }

  private mediaItem(id: string, seconds?: number): PlayItem {
    const image = this.site()?.videos.find((v) => v.id === id)?.image;
    return image ? { video: id, seconds: seconds ?? 10 } : { video: id };
  }

  setPlay(si: number, pi: number, value: string) {
    this.editScreens((s) => {
      const old = s[si]!.items[pi]!;
      s[si]!.items[pi] = value.startsWith('v:')
        ? this.mediaItem(value.slice(2), old.seconds)
        : value.startsWith('o:')
          ? { offer: value.slice(2), seconds: old.seconds ?? 20 }
          : value === 'g:reviews'
            ? { reviews: true, seconds: old.seconds ?? 20 }
            : value === 'g:qr'
              ? { qr: true, seconds: old.seconds ?? 20 }
              : { page: value.slice(2), seconds: old.seconds ?? 20 };
    });
  }

  /** Bei Videos heißt ein leeres Feld „bis zum Ende". */
  setSeconds(si: number, pi: number, value: string, optional = false) {
    if (optional && !value.trim()) return this.editScreens((s) => delete s[si]!.items[pi]!.seconds);
    const n = Math.round(Number(value));
    if (!Number.isFinite(n) || n <= 0) return;
    this.editScreens((s) => (s[si]!.items[pi]!.seconds = Math.min(600, Math.max(5, n))));
  }

  addPlay(si: number, kind: 'page' | 'video' | 'offer' | 'reviews' | 'qr') {
    const site = this.site()!;
    const item = (): PlayItem =>
      kind === 'video'
        ? this.mediaItem(site.videos[0]!.id)
        : kind === 'offer'
          ? { offer: this.offers()[0]!.id, seconds: 20 }
          : kind === 'reviews'
            ? { reviews: true, seconds: 20 }
            : kind === 'qr'
              ? { qr: true, seconds: 20 }
              : { page: site.pages[0]!.id, seconds: 20 };
    this.editScreens((s) => s[si]!.items.push(item()));
  }

  // ── Eigene Videos und Fotos ───────────────────────────────

  /** Direkt zu Supabase: der Server gibt eine signierte Adresse, dann Eintrag mit Prüfung. Ungespeichertes bleibt. */
  async upload(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    const site = this.site();
    if (!file || !site) return;
    const slug = encodeURIComponent(site.slug);
    this.busy.set(true);
    this.uploading.set(true);
    this.note('');
    try {
      if (file.size > 50 * 1024 * 1024) throw new ApiError(400, 'too_large');
      const s = await this.api.req<{ path: string; uploadUrl: string }>('POST', `/${slug}/videos/sign`, { type: file.type, bytes: file.size });
      const res = await fetch(s.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type, 'x-upsert': 'false', apikey: this.api.config()?.supabaseAnonKey ?? '' },
        body: file,
      });
      if (!res.ok) throw new Error(`upload ${res.status}`);
      const row = await this.api.req<{ id: string; name: string; url: string }>('POST', `/${slug}/videos`, {
        path: s.path,
        name: file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 120) || 'Datei',
        bytes: file.size,
      });
      const cur = this.site()!;
      this.site.set({ ...cur, videos: [...cur.videos, { ...row, image: file.type.startsWith('image/') }] });
      this.note(this.t('uploaded'));
    } catch (err) {
      this.fail(err);
    } finally {
      this.busy.set(false);
      this.uploading.set(false);
      input.value = '';
    }
  }

  async deleteMedia(id: string) {
    const site = this.site();
    const v = site?.videos.find((x) => x.id === id);
    if (!site || !v || !confirm(`${this.t('confirmDelete')}\n${v.name}`)) return;
    this.busy.set(true);
    try {
      await this.api.req('DELETE', `/${encodeURIComponent(site.slug)}/videos/${id}`);
      const cur = this.site()!;
      this.site.set({ ...cur, videos: cur.videos.filter((x) => x.id !== id) });
      // Der Server streicht die Einträge selbst; hier nur die Arbeitskopie nachziehen.
      this.screens.set(this.screens().map((s) => ({ ...s, items: s.items.filter((p) => p.video !== id) })));
      this.offers.set(this.offers().map(({ image, ...o }) => (image === v.url ? o : { ...o, ...(image ? { image } : {}) })));
      this.note('');
    } catch (err) {
      this.fail(err);
    } finally {
      this.busy.set(false);
    }
  }

  removePlay(si: number, pi: number) {
    this.editScreens((s) => s[si]!.items.splice(pi, 1));
  }

  movePlay(si: number, pi: number, by: -1 | 1) {
    this.editScreens((s) => {
      const items = s[si]!.items;
      const [p] = items.splice(pi, 1);
      items.splice(pi + by, 0, p!);
    });
  }

  // ── Speichern ─────────────────────────────────────────────

  async save() {
    const site = this.site();
    if (!site) return;
    this.busy.set(true);
    this.note('');
    try {
      const slug = encodeURIComponent(site.slug);
      if (this.menuDirty()) {
        const r = await this.api.req<{ menuStamp: string }>('PUT', this.kind() === 'karte' ? `/karte/${slug}` : `/${slug}/menu`, {
          since: site.menuStamp,
          categories: this.cats().map((c) => ({ items: c.items.filter((d) => d.name.trim()).map((d) => this.clean(d)) })),
        });
        this.site.set({ ...site, menuStamp: r.menuStamp });
        this.cats.set(this.cats().map((c) => ({ ...c, items: c.items.filter((d) => d.name.trim()) })));
        this.menuDirty.set(false);
      }
      // Angebote zuerst: die Wiedergabelisten verweisen auf ihre Ids
      if (this.offersDirty()) {
        const r = await this.api.req<{ offers: Offer[] }>('PUT', `/${slug}/offers`, { offers: this.offers() });
        const ids = new Set(r.offers.map((o) => o.id));
        this.offers.set(r.offers);
        this.screens.set(this.screens().map((s) => ({ ...s, items: s.items.filter((p) => !p.offer || ids.has(p.offer)) })));
        this.offersDirty.set(false);
      }
      if (this.screensDirty()) {
        await this.api.req('PUT', `/${slug}/screens`, { screens: this.screens().map((s) => ({ items: s.items })) });
        this.screensDirty.set(false);
      }
      this.note(this.t(this.kind() === 'karte' ? 'savedMenu' : 'saved'));
    } catch (err) {
      this.fail(err);
    } finally {
      this.busy.set(false);
    }
  }
}
