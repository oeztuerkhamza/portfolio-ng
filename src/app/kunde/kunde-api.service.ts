import { Injectable } from '@angular/core';
import { AdminApi } from '../admin/admin-api.service';

/**
 * Anmeldung und API für den Kundenbereich /kunde: dieselbe Supabase-Anmeldung wie
 * das Portal, aber gegen /api/kunde. Dort darf jedes Konto nur die TV-Anlagen
 * (tv_owners) und Speisekarten (menu_owners) bearbeiten, für die es eingetragen ist.
 */
@Injectable({ providedIn: 'root' })
export class KundeApi extends AdminApi {
  protected override readonly base = '/api/kunde';
  protected override readonly storeKey = 'bd-kunde-session';
  protected override readonly home = '/kunde';
}

export type Diet = '' | 'vegan' | 'vegetarian';

export interface Dish {
  name: string;
  num?: string;
  price?: string;
  desc?: string;
  diet?: Diet;
  /** Was der Kundenbereich nicht zeigt (Bild, Allergene, Kürzel …), geht unverändert zurück. */
  [key: string]: unknown;
}

export interface Category {
  title: string;
  note?: string;
  items: Dish[];
}

export interface PlayItem {
  page?: string;
  video?: string;
  /** Id eines Angebots. */
  offer?: string;
  /** Google-Bewertungen des Ladens. */
  reviews?: true;
  /** QR-Code zur Google-Bewertung. */
  qr?: true;
  seconds?: number;
}

/** Ein Angebot des Ladens; `until` ist der letzte Tag (JJJJ-MM-TT). */
export interface Offer {
  id: string;
  title: string;
  text?: string;
  price?: string;
  image?: string;
  until?: string;
}

export interface Site {
  slug: string;
  label: string | null;
  menuStamp: string | null;
  categories: Category[];
  pages: { id: string; title: string; look: 'dark' | 'green' | 'gold' }[];
  screens: { n: number; name: string; rotate: number; items: PlayItem[] }[];
  /** Hochgeladene Videos und Fotos (`image`). */
  videos: { id: string; name: string; url: string; image?: boolean }[];
  /** Fehlt bei Speisekarten ohne Bildschirme. */
  offers?: Offer[];
  /** Google-Eintrag, wenn das Portal eine Place-ID hinterlegt hat; Note und Anzahl, sobald geholt. */
  google?: { placeId: string; rating: number | null; total: number | null } | null;
}

export interface Me {
  email: string;
  /** TV-Anlagen: Speisekarte und Bildschirme. */
  sites: { slug: string; label: string | null }[];
  /** Speisekarten ohne Bildschirme (/m/<slug>): nur die Gerichte. */
  menus: { slug: string; label: string | null }[];
}

/** Was im Kundenbereich gerade offen ist. */
export type Kind = 'tv' | 'karte';
