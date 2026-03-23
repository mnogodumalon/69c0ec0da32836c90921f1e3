// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface HalloWelt {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    nachricht?: string;
  };
}

export interface Adressdaten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    adressbezeichnung?: string;
    adresse_vorname?: string;
    adresse_nachname?: string;
    adresse_firma?: string;
    adresse_strasse?: string;
    adresse_hausnummer?: string;
    adresse_plz?: string;
    adresse_ort?: string;
    adresse_land?: string;
    adresse_email?: string;
    adresse_telefon?: string;
  };
}

export const APP_IDS = {
  HALLO_WELT: '69c0ec000d53c7b15f083c81',
  ADRESSDATEN: '69c123b02c61bd2d13a3646c',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'hallo_welt': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'nachricht': 'string/textarea',
  },
  'adressdaten': {
    'adressbezeichnung': 'string/text',
    'adresse_vorname': 'string/text',
    'adresse_nachname': 'string/text',
    'adresse_firma': 'string/text',
    'adresse_strasse': 'string/text',
    'adresse_hausnummer': 'string/text',
    'adresse_plz': 'string/text',
    'adresse_ort': 'string/text',
    'adresse_land': 'string/text',
    'adresse_email': 'string/email',
    'adresse_telefon': 'string/tel',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateHalloWelt = StripLookup<HalloWelt['fields']>;
export type CreateAdressdaten = StripLookup<Adressdaten['fields']>;