import { Injectable } from '@angular/core';
import { AdminApi } from '../admin/admin-api.service';

/**
 * Anmeldung und API für den Kundenbereich /kunde: dieselbe Supabase-Anmeldung wie
 * das Portal, aber gegen /api/kunde. Dort darf jedes Konto nur die TV-Anlagen
 * bearbeiten, für die es in tv_owners eingetragen ist.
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
  seconds?: number;
}

export interface Site {
  slug: string;
  label: string | null;
  menuStamp: string | null;
  categories: Category[];
  pages: { id: string; title: string; look: 'dark' | 'green' }[];
  screens: { n: number; name: string; rotate: number; items: PlayItem[] }[];
  /** Hochgeladene Videos und Fotos (`image`). */
  videos: { id: string; name: string; url: string; image?: boolean }[];
}

export interface Me {
  email: string;
  sites: { slug: string; label: string | null }[];
}
