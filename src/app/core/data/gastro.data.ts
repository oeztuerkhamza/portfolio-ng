import { price } from './catalog';

/**
 * Gastro-Pakete auf /gastronomie: QR-Speisekarte, TV-Menüboard, Druckkarte und
 * Website für Restaurants und Imbisse.
 *
 * Preise kommen aus catalog.json (Schlüssel `gastro.*`, im Admin-Portal unter
 * „Fiyatlar“ pflegbar). Texte: `ga.plan.<id>.name` / `.for` / `.p1`…`.pN` und
 * `ga.extra.<id>.*` in gastronomie.content.ts.
 */
export type GastroId = 'karte' | 'theke' | 'komplett';

export interface GastroPlan {
  id: GastroId;
  /** Einmalig für Einrichtung und Gestaltung, in Euro. */
  setup: number;
  /** Laufend pro Monat (Hosting, Kundenbereich, Änderungen), in Euro. */
  monthly: number;
  /** Anzahl der Leistungspunkte `ga.plan.<id>.p*`. */
  points: number;
  featured?: boolean;
}

export const GASTRO_PLANS: GastroPlan[] = [
  { id: 'karte', setup: price('gastro.karte.setup'), monthly: price('gastro.karte.monthly'), points: 5 },
  { id: 'theke', setup: price('gastro.theke.setup'), monthly: price('gastro.theke.monthly'), points: 5, featured: true },
  { id: 'komplett', setup: price('gastro.komplett.setup'), monthly: price('gastro.komplett.monthly'), points: 5 },
];

export interface GastroExtra {
  id: 'tv' | 'screen' | 'druck' | 'google';
  /** Einmalig, in Euro. */
  price: number;
  /** Zusätzlich pro Monat, falls es laufende Kosten gibt. */
  monthly?: number;
}

export const GASTRO_EXTRAS: GastroExtra[] = [
  { id: 'tv', price: price('gastro.tv') },
  { id: 'screen', price: price('gastro.screen.setup'), monthly: price('gastro.screen.monthly') },
  { id: 'druck', price: price('gastro.druck') },
  { id: 'google', price: price('gastro.google') },
];

export const GASTRO_PRICE_FROM = Math.min(...GASTRO_PLANS.map((p) => p.setup));
