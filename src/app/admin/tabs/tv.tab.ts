import { Component, OnInit, inject, signal } from '@angular/core';
import { AdminApi, errorText } from '../admin-api.service';

/** Muss zu TV_LOOKS / TV_ROTATIONS in src/server/tv.ts passen. */
type Look = 'dark' | 'green' | 'gold';
const ROTATIONS = [0, 90, 180, 270] as const;

interface SiteRow {
  id: string;
  slug: string;
  label: string | null;
  menu_id: string | null;
  menu_slug: string | null;
  screens: number;
  owners: string[];
  videos: number;
}

interface PlayItem {
  page?: string;
  video?: string;
  seconds?: number;
}

interface Page {
  id: string;
  title: string;
  look: Look;
  cols: number[][];
  photos?: string[];
  legend?: boolean;
  prices?: boolean;
}

interface Screen {
  name: string;
  rotate: number;
  items: PlayItem[];
}

interface Detail {
  slug: string;
  label: string | null;
  menuId: string | null;
  categories: { title: string }[];
  config: { logoUrl?: string; pages: Page[]; screens: Screen[]; offers?: unknown[]; google?: { placeId: string }; music?: { tracks: string[]; volume: number }; sets?: unknown[]; instagram?: string };
  videos: { id: string; name: string; url: string }[];
  owners: string[];
  build: string;
}

/** „0,1 | 2,3" ↔ [[0,1],[2,3]]: Rubriken (Nummern) je Spalte, Spalten mit | getrennt. */
const colsText = (cols: number[][]) => cols.map((c) => c.join(',')).join(' | ');
const parseCols = (s: string) =>
  s
    .split('|')
    .map((c) =>
      c
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => Number.isInteger(n) && n >= 0),
    )
    .filter((c) => c.length);

/**
 * TV-Menütafeln (/tv/<slug>/<n>): Anlagen, Seitenaufbau, Bildschirme, Inhaber-Konten
 * und Videos. Preise und Gerichte ändert der Inhaber unter /kunde, die Rubriken
 * stehen in der verknüpften Speisekarte (Reiter „Menüler").
 */
@Component({
  selector: 'adm-tv',
  standalone: true,
  template: `
    <div class="adm-row-head">
      <h2>TV menü ekranları</h2>
      <button class="btn btn-primary btn-small" (click)="formOpen.set(!formOpen())">+ Yeni sistem</button>
    </div>
    <p class="adm-muted">
      Ekranlar <code>{{ origin }}/tv/&lt;ad&gt;/&lt;numara&gt;</code> adresini gösterir; Android TV uygulaması bunu tam ekran açar ve
      kendini günceller (<code>android/tv-player</code>). İşletme sahibi fiyatları ve ekran sırasını
      <code>{{ origin }}/kunde</code> adresinden değiştirir. Kategoriler bağlı menüden gelir (Menüler sekmesi).
    </p>
    @if (error()) { <p class="adm-msg err">{{ error() }}</p> }
    @if (notice()) { <p class="adm-msg ok">{{ notice() }}</p> }

    @if (formOpen()) {
      <form class="adm-card" (submit)="create($event)">
        <h3>Yeni TV sistemi</h3>
        <div class="adm-grid2">
          <label class="adm-field">Adres adı *<input name="slug" required pattern="[a-z0-9][a-z0-9-]{1,49}" placeholder="palace" /></label>
          <label class="adm-field">Ad<input name="label" maxlength="200" placeholder="Palace" /></label>
          <label class="adm-field">Menü
            <select name="menu_id">
              <option value="">— yok —</option>
              @for (m of menus(); track m.id) { <option [value]="m.id">{{ m.label || m.slug }}</option> }
            </select>
          </label>
        </div>
        <div class="adm-actions"><button class="btn btn-primary btn-small">Oluştur</button></div>
      </form>
    }

    <div class="adm-table-wrap">
      <table class="adm-table">
        <thead><tr><th>Sistem</th><th>Menü</th><th class="num">Ekran</th><th class="num">Video</th><th>Sahipler</th><th></th></tr></thead>
        <tbody>
          @for (s of sites(); track s.id) {
            <tr>
              <td><strong>{{ s.label || s.slug }}</strong><br /><code>/tv/{{ s.slug }}</code></td>
              <td>{{ s.menu_slug ?? '—' }}</td>
              <td class="num">{{ s.screens }}</td>
              <td class="num">{{ s.videos }}</td>
              <td>{{ s.owners.join(', ') || '—' }}</td>
              <td><button class="btn btn-secondary btn-small" (click)="open(s.slug)">Düzenle</button></td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="adm-muted">Henüz sistem yok.</td></tr>
          }
        </tbody>
      </table>
    </div>

    @if (d(); as d) {
      <article class="adm-card" style="margin-top:1rem">
        <div class="adm-row-head">
          <h2>{{ d.label || d.slug }}</h2>
          <div class="adm-actions">
            <a class="adm-link" [href]="'/tv/app/' + d.slug + '.apk'">APK</a>
            <button class="adm-link danger" (click)="remove()">Sistemi sil</button>
            <button class="adm-link" (click)="d_.set(null)">Kapat</button>
          </div>
        </div>
        <div class="adm-grid2">
          <label class="adm-field">Ad<input [value]="label()" maxlength="200" (input)="label.set(val($event))" /></label>
          <label class="adm-field">Menü
            <select (change)="menuId.set(val($event))">
              <option value="" [selected]="!menuId()">— yok —</option>
              @for (m of menus(); track m.id) { <option [value]="m.id" [selected]="m.id === menuId()">{{ m.label || m.slug }}</option> }
            </select>
          </label>
          <label class="adm-field">Logo (https, boş = isim yazısı)<input [value]="logoUrl()" (input)="logoUrl.set(val($event))" /></label>
          <label class="adm-field">Google Place-ID (yorumlar ve QR için, boş = yok)<input [value]="placeId()" (input)="placeId.set(val($event))" placeholder="ChIJ…" /></label>
          <label class="adm-field">Instagram kullanıcı adı (QR için, boş = yok)<input [value]="instagram()" (input)="instagram.set(val($event))" placeholder="divanfreiburg" /></label>
        </div>

        <h3>Kategoriler (numaralar)</h3>
        <p class="adm-muted small">
          @for (c of d.categories; track $index) { <span><code>{{ $index }}</code> {{ c.title }}&nbsp; </span> }
          @if (!d.categories.length) { Menü bağlı değil veya boş. }
        </p>

        <h3>Sayfalar</h3>
        <p class="adm-muted small">Sütunlar: kategori numaraları virgülle, sütunlar <code>|</code> ile — ör. <code>0,1 | 2,3</code>. Yeşil = vegan/vejetaryen görünüm.</p>
        @for (p of pages(); track $index; let i = $index) {
          <div class="adm-item">
            <div class="adm-grid2">
              <label class="adm-field">Kimlik<input [value]="p.id" pattern="[a-z0-9-]+" (input)="setPage(i, 'id', val($event))" /></label>
              <label class="adm-field">Başlık<input [value]="p.title" (input)="setPage(i, 'title', val($event))" /></label>
              <label class="adm-field">Görünüm
                <select (change)="setPage(i, 'look', val($event))">
                  <option value="dark" [selected]="p.look === 'dark'">Antrasit</option>
                  <option value="green" [selected]="p.look === 'green'">Yeşil-beyaz</option>
                  <option value="gold" [selected]="p.look === 'gold'">Altın-kırmızı (premium)</option>
                </select>
              </label>
              <label class="adm-field">Sütunlar<input [value]="cols(p)" (change)="setPage(i, 'cols', val($event))" /></label>
              <label class="adm-field">Fotoğraflar (https, satır başına bir)<textarea rows="2" [value]="(p.photos ?? []).join('\\n')" (change)="setPage(i, 'photos', val($event))"></textarea></label>
            </div>
            <label class="adm-toggle"><input type="checkbox" [checked]="!!p.legend" (change)="setLegend(i, $any($event.target).checked)" /> Altta katkı maddeleri ve alerjenler</label>
            @if (p.look === 'gold') {
              <label class="adm-toggle"><input type="checkbox" [checked]="!!p.prices" (change)="setPrices(i, $any($event.target).checked)" /> Fiyatları göster (kapalıysa yalnız yemek adları)</label>
            }
            <button class="adm-link danger" (click)="pages.set(without(pages(), i))">Sayfayı sil</button>
          </div>
        }
        <button class="btn btn-secondary btn-small" (click)="addPage()">+ Sayfa</button>

        <h3 style="margin-top:1.2rem">Ekranlar</h3>
        <p class="adm-muted small">Dikey asılan TV: 90° veya 270° (Android TV ekranı kendisi döndürmez). Önizleme her zaman dik gösterir.</p>
        @for (s of screens(); track $index; let i = $index) {
          <div class="adm-item">
            <div class="adm-grid2">
              <label class="adm-field">{{ i + 1 }}. ekran adı<input [value]="s.name" (input)="setScreen(i, 'name', val($event))" /></label>
              <label class="adm-field">Döndürme
                <select (change)="setScreen(i, 'rotate', val($event))">
                  @for (r of rotations; track r) { <option [value]="r" [selected]="r === s.rotate">{{ r }}°</option> }
                </select>
              </label>
            </div>
            @for (p of s.items; track $index; let pi = $index) {
              <div class="adm-actions" style="margin-bottom:.4rem">
                <select (change)="setPlay(i, pi, val($event))">
                  @for (pg of pages(); track pg.id) { <option [value]="'p:' + pg.id" [selected]="p.page === pg.id">Sayfa: {{ pg.title }}</option> }
                  @for (v of d.videos; track v.id) {
                    @if (!isAudio(v.url)) { <option [value]="'v:' + v.id" [selected]="p.video === v.id">Video: {{ v.name }}</option> }
                  }
                </select>
                @if (p.page) { <input type="number" min="5" max="600" style="width:6rem" [value]="p.seconds ?? 20" (input)="setSeconds(i, pi, val($event))" /> sn }
                <button class="adm-link danger" (click)="removePlay(i, pi)">Çıkar</button>
              </div>
            }
            <div class="adm-actions">
              <button class="adm-link" (click)="addPlay(i)">+ Oynatma listesine ekle</button>
              <a class="adm-link" [href]="'/tv/' + d.slug + '/' + (i + 1) + '?vorschau'" target="_blank" rel="noopener">Önizleme</a>
              <a class="adm-link" [href]="'/tv/' + d.slug + '/' + (i + 1)" target="_blank" rel="noopener">TV adresi</a>
              <button class="adm-link danger" (click)="screens.set(without(screens(), i))">Ekranı sil</button>
            </div>
          </div>
        }
        <button class="btn btn-secondary btn-small" (click)="addScreen()">+ Ekran</button>

        <div class="adm-actions" style="margin-top:1rem">
          <button class="btn btn-primary" (click)="save()" [disabled]="busy()">Kaydet</button>
          <span class="adm-muted small">Kaydedince ekranlar bir dakika içinde yenilenir.</span>
        </div>

        <h3 style="margin-top:1.5rem">Videolar ve müzik</h3>
        <p class="adm-muted small">Video (MP4, WebM), fotoğraf (JPG, PNG, WebP) veya müzik (MP3, M4A, OGG), en fazla 50 MB. TV dosyayı bir kez indirir ve önbellekte tutar. Müşteri de /kunde'den video ve fotoğraf yükleyebilir.</p>
        <ul class="adm-list">
          @for (v of d.videos; track v.id) {
            <li><a [href]="v.url" target="_blank" rel="noopener">{{ v.name }}</a> <button class="adm-link danger" (click)="deleteVideo(v.id)">Sil</button></li>
          } @empty {
            <li class="adm-muted">Video yok.</li>
          }
        </ul>
        <div class="adm-upload">
          <input type="file" accept="video/mp4,video/webm,image/jpeg,image/png,image/webp,audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,.mp3,.m4a,.ogg" (change)="upload($event)" [disabled]="busy()" />
          @if (progress()) { <em>{{ progress() }}</em> }
        </div>

        <h3 style="margin-top:1.5rem">Arka plan müziği</h3>
        <p class="adm-muted small">İşaretlenen parçalar işaretlenme sırasına göre, bu sistemin tüm ekranlarında slaytların altında döngüyle çalar. Önizlemede (?vorschau) çalmaz. Kaydedince ekranlar yenilenir.</p>
        @for (v of d.videos; track v.id) {
          @if (isAudio(v.url)) {
            <label class="adm-toggle"><input type="checkbox" [checked]="musicTracks().includes(v.id)" (change)="toggleTrack(v.id, $any($event.target).checked)" /> {{ v.name }}@if (musicTracks().includes(v.id)) { <span class="adm-muted"> · {{ musicTracks().indexOf(v.id) + 1 }}. sıra</span> }</label>
          }
        }
        @if (!hasAudio(d)) { <p class="adm-muted small">Müzik yok. Yukarıdan MP3, M4A veya OGG yükleyin.</p> }
        @if (musicTracks().length) {
          <label class="adm-field" style="max-width:24rem">Ses seviyesi: %{{ musicVolume() }}
            <input type="range" min="5" max="100" step="5" [value]="musicVolume()" (input)="musicVolume.set(+val($event))" />
          </label>
        }
        <div class="adm-actions" style="margin-top:.5rem">
          <button class="btn btn-primary btn-small" (click)="save()" [disabled]="busy()">Müziği kaydet</button>
        </div>

        <h3 style="margin-top:1.5rem">İşletme sahibi girişleri (/kunde)</h3>
        <ul class="adm-list">
          @for (o of d.owners; track o) {
            <li>{{ o }} <button class="adm-link danger" (click)="removeOwner(o)">Kaldır</button></li>
          } @empty {
            <li class="adm-muted">Henüz kimse yok.</li>
          }
        </ul>
        <form class="adm-grid2" (submit)="addOwner($event)">
          <label class="adm-field">E-posta<input name="email" type="email" required /></label>
          <label class="adm-field">İlk şifre (en az 10, boş = hesap zaten var)<input name="password" type="text" minlength="10" autocomplete="off" /></label>
          <div class="adm-actions"><button class="btn btn-secondary btn-small">Sahip ekle</button></div>
        </form>
        <p class="adm-muted small">Sürüm: {{ d.build || 'yerel' }}</p>
      </article>
    }
  `,
})
export class TvTab implements OnInit {
  private readonly api = inject(AdminApi);
  readonly origin = typeof location !== 'undefined' ? location.origin : '';
  readonly rotations = ROTATIONS;

  readonly sites = signal<SiteRow[]>([]);
  readonly menus = signal<{ id: string; slug: string; label: string | null }[]>([]);
  readonly error = signal('');
  readonly notice = signal('');
  readonly busy = signal(false);
  readonly progress = signal('');
  readonly formOpen = signal(false);

  /** Geöffnete Anlage und ihre Arbeitskopie. */
  readonly d_ = signal<Detail | null>(null);
  readonly d = this.d_.asReadonly();
  readonly label = signal('');
  readonly menuId = signal('');
  readonly logoUrl = signal('');
  /** Musik im Hintergrund: gewählte Titel (Reihenfolge = Abspielreihenfolge) und Lautstärke in Prozent. */
  readonly musicTracks = signal<string[]>([]);
  readonly musicVolume = signal(30);
  readonly placeId = signal('');
  readonly instagram = signal('');
  /** Angebote pflegt der Inhaber unter /kunde; hier nur durchreichen, damit Speichern sie nicht löscht. */
  private offers: unknown[] | undefined;
  /** Foto-Reihen (Innenraum-Bildschirm) werden hier nicht bearbeitet, nur beim Speichern mitgenommen. */
  private sets: unknown[] | undefined;
  readonly pages = signal<Page[]>([]);
  readonly screens = signal<Screen[]>([]);

  async ngOnInit() {
    await this.load();
  }

  val(e: Event) {
    return (e.target as HTMLInputElement).value;
  }

  cols(p: Page) {
    return colsText(p.cols);
  }

  without<T>(list: T[], i: number): T[] {
    return list.filter((_, j) => j !== i);
  }

  private say(fn: () => Promise<unknown>, ok = '') {
    this.error.set('');
    this.notice.set('');
    this.busy.set(true);
    return fn()
      .then(() => ok && this.notice.set(ok))
      .catch((e) => this.error.set(errorText(e)))
      .finally(() => this.busy.set(false));
  }

  private async load() {
    await this.say(async () => {
      const r = await this.api.req<{ sites: SiteRow[]; menus: { id: string; slug: string; label: string | null }[] }>('GET', '/tv');
      this.sites.set(r.sites);
      this.menus.set(r.menus);
    });
  }

  async create(e: Event) {
    e.preventDefault();
    const f = new FormData(e.target as HTMLFormElement);
    await this.say(async () => {
      const r = await this.api.req<{ slug: string }>('POST', '/tv', { slug: f.get('slug'), label: f.get('label'), menu_id: f.get('menu_id') || null });
      this.formOpen.set(false);
      await this.load();
      await this.open(r.slug);
    });
  }

  async open(slug: string) {
    await this.say(async () => {
      const d = await this.api.req<Detail>('GET', `/tv/${encodeURIComponent(slug)}`);
      this.d_.set(d);
      this.label.set(d.label ?? '');
      this.menuId.set(d.menuId ?? '');
      this.logoUrl.set(d.config.logoUrl ?? '');
      this.placeId.set(d.config.google?.placeId ?? '');
      this.instagram.set(d.config.instagram ?? '');
      this.sets = d.config.sets;
      this.offers = d.config.offers;
      this.musicTracks.set([...(d.config.music?.tracks ?? [])]);
      this.musicVolume.set(d.config.music?.volume ?? 30);
      this.pages.set(structuredClone(d.config.pages));
      this.screens.set(structuredClone(d.config.screens));
    });
  }

  isAudio(url: string): boolean {
    return /\.(mp3|m4a|ogg)(\?|#|$)/i.test(url);
  }

  hasAudio(d: Detail): boolean {
    return d.videos.some((v) => this.isAudio(v.url));
  }

  toggleTrack(id: string, on: boolean) {
    const rest = this.musicTracks().filter((t) => t !== id);
    this.musicTracks.set(on ? [...rest, id] : rest);
  }

  setLegend(i: number, on: boolean) {
    const next = structuredClone(this.pages());
    if (on) next[i]!.legend = true;
    else delete next[i]!.legend;
    this.pages.set(next);
  }

  setPrices(i: number, on: boolean) {
    const next = structuredClone(this.pages());
    if (on) next[i]!.prices = true;
    else delete next[i]!.prices;
    this.pages.set(next);
  }

  setPage(i: number, key: 'id' | 'title' | 'look' | 'cols' | 'photos', value: string) {
    const next = structuredClone(this.pages());
    const p = next[i]!;
    if (key === 'cols') p.cols = parseCols(value);
    else if (key === 'photos') p.photos = value.split('\n').map((s) => s.trim()).filter(Boolean);
    else if (key === 'look') p.look = value as Look;
    else p[key] = value;
    this.pages.set(next);
  }

  addPage() {
    this.pages.set([...this.pages(), { id: `seite-${this.pages().length + 1}`, title: 'Neue Seite', look: 'dark', cols: [[0]] }]);
  }

  setScreen(i: number, key: 'name' | 'rotate', value: string) {
    const next = structuredClone(this.screens());
    if (key === 'rotate') next[i]!.rotate = Number(value);
    else next[i]!.name = value;
    this.screens.set(next);
  }

  addScreen() {
    this.screens.set([...this.screens(), { name: `Bildschirm ${this.screens().length + 1}`, rotate: 90, items: [] }]);
  }

  setPlay(i: number, pi: number, value: string) {
    const next = structuredClone(this.screens());
    next[i]!.items[pi] = value.startsWith('v:') ? { video: value.slice(2) } : { page: value.slice(2), seconds: next[i]!.items[pi]!.seconds ?? 20 };
    this.screens.set(next);
  }

  setSeconds(i: number, pi: number, value: string) {
    const next = structuredClone(this.screens());
    next[i]!.items[pi]!.seconds = Math.min(600, Math.max(5, Math.round(Number(value)) || 20));
    this.screens.set(next);
  }

  addPlay(i: number) {
    const first = this.pages()[0];
    if (!first) return this.error.set('Önce bir sayfa ekleyin.');
    const next = structuredClone(this.screens());
    next[i]!.items.push({ page: first.id, seconds: 20 });
    this.screens.set(next);
  }

  removePlay(i: number, pi: number) {
    const next = structuredClone(this.screens());
    next[i]!.items.splice(pi, 1);
    this.screens.set(next);
  }

  async save() {
    const d = this.d();
    if (!d) return;
    const logoUrl = this.logoUrl().trim();
    const placeId = this.placeId().trim();
    const instagram = this.instagram().trim();
    await this.say(async () => {
      await this.api.req('PUT', `/tv/${encodeURIComponent(d.slug)}`, {
        label: this.label(),
        menu_id: this.menuId() || null,
        config: { ...(logoUrl ? { logoUrl } : {}), pages: this.pages(), screens: this.screens(), ...(this.offers?.length ? { offers: this.offers } : {}), ...(placeId ? { google: { placeId } } : {}), ...(instagram ? { instagram } : {}), ...(this.sets?.length ? { sets: this.sets } : {}), ...(this.musicTracks().length ? { music: { tracks: this.musicTracks(), volume: this.musicVolume() } } : {}) },
      });
      await this.open(d.slug);
      await this.load();
    }, 'Kaydedildi.');
  }

  async remove() {
    const d = this.d();
    if (!d || !confirm(`„${d.label || d.slug}" sistemi, videoları ve sahip girişleriyle silinsin mi? Ekranlar boş kalır.`)) return;
    await this.say(async () => {
      await this.api.req('DELETE', `/tv/${encodeURIComponent(d.slug)}`);
      this.d_.set(null);
      await this.load();
    }, 'Silindi.');
  }

  async addOwner(e: Event) {
    e.preventDefault();
    const d = this.d();
    if (!d) return;
    const form = e.target as HTMLFormElement;
    const f = new FormData(form);
    await this.say(async () => {
      const r = await this.api.req<{ email: string; account: string }>('POST', `/tv/${encodeURIComponent(d.slug)}/owners`, {
        email: f.get('email'),
        password: f.get('password') || undefined,
      });
      form.reset();
      await this.open(d.slug);
      this.notice.set(
        r.account === 'created'
          ? `${r.email} eklendi ve hesap açıldı. Şifreyi işletme sahibine güvenli bir yoldan iletin.`
          : r.account === 'exists'
            ? `${r.email} eklendi; hesap zaten vardı, şifresi değişmedi (gerekirse /kunde → “Passwort vergessen”).`
            : `${r.email} eklendi. Hesap yoksa /kunde → “Passwort vergessen” ile şifre belirleyemez; ilk şifreyle tekrar ekleyin.`,
      );
    });
  }

  async removeOwner(email: string) {
    const d = this.d();
    if (!d || !confirm(`${email} artık bu ekranları düzenleyemesin mi?`)) return;
    await this.say(async () => {
      await this.api.req('DELETE', `/tv/${encodeURIComponent(d.slug)}/owners/${encodeURIComponent(email)}`);
      await this.open(d.slug);
    });
  }

  /** Video direkt zu Supabase: Server gibt eine signierte Adresse, dann Eintrag mit Prüfung. */
  async upload(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    const d = this.d();
    if (!file || !d) return;
    const slug = encodeURIComponent(d.slug);
    await this.say(async () => {
      this.progress.set('Yükleniyor …');
      const s = await this.api.req<{ path: string; uploadUrl: string }>('POST', `/tv/${slug}/videos/sign`, { type: file.type, bytes: file.size });
      const res = await fetch(s.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type, 'x-upsert': 'false', apikey: this.api.config()?.supabaseAnonKey ?? '' },
        body: file,
      });
      if (!res.ok) throw new Error(`upload ${res.status}`);
      await this.api.req('POST', `/tv/${slug}/videos`, { path: s.path, name: file.name.replace(/\.[a-z0-9]+$/i, ''), bytes: file.size });
      await this.open(d.slug);
    }, 'Dosya yüklendi. Video ve fotoğrafı bir ekranın oynatma listesine ekleyin, müziği aşağıdan işaretleyin.');
    this.progress.set('');
    input.value = '';
  }

  async deleteVideo(id: string) {
    const d = this.d();
    if (!d || !confirm('Video silinsin mi? Oynatma listelerinden de çıkar.')) return;
    await this.say(async () => {
      await this.api.req('DELETE', `/tv/${encodeURIComponent(d.slug)}/videos/${id}`);
      await this.open(d.slug);
    });
  }
}
