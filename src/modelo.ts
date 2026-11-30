import contenido from '../.generado/version.json';

export type Clase = 'entidades' | 'relaciones' | 'rutas';
export type Referencia = { clase: Clase; id: string };
export type Fuente = { nombre: string; url: string; consulta: string };
export type Etiqueta = { nombre: string; etiqueta?: string; alias?: string[]; nota?: string };

export interface Articulo {
  titulo: string;
  indice: { id: string; texto: string; nivel: number }[];
  html: string;
}

export interface Locale {
  interfaz: Record<string, string>;
  atlas: Record<Clase, Record<string, Etiqueta>>;
  publicados: Record<Clase, string[]>;
}

export interface Entidad {
  id: string;
  tipo: string;
  estado: string;
  etiquetas: string[];
  formula: string | null;
  composicion: Record<string, number> | null;
  estructura: {
    smiles: string | null;
    smilesConectividad: string | null;
    inchi: string | null;
    inchiKey: string | null;
    atomos: { id: number; elemento: string }[] | null;
    enlaces: { atomos: number[]; orden: number }[] | null;
  };
  identificadores: Record<string, string | number>;
  propiedades: { id: string; valor: string | number; unidad?: string; fuente: string }[];
  fuentes: string[];
}

export type Participante = { entidad: string; coeficiente: number };
export interface Reaccion {
  id: string;
  ruta: string;
  ec: string | null;
  direccion: 'directa' | 'reversible' | 'agrupada';
  sustratos: Participante[];
  productos: Participante[];
  fuentes: string[];
}

export interface Zona {
  id: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
  rotulo: [number, number];
}

export interface Nodo {
  id: string;
  entidad: string;
  ruta: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
  rotulos: string[];
}

export type ColorLamina = 'general' | 'plantas' | 'animales' | 'microbios' | 'regulacion';
export type AnclaSvg = 'start' | 'middle' | 'end';
export interface EstructuraVectorial {
  enlaces: {d: string; grueso?: boolean}[];
  grupos: {x: number; y: number; texto: string; ancla: AnclaSvg}[];
}

export interface Anotacion {
  id: string;
  reaccion: string;
  entidad: string;
  x: number;
  y: number;
  texto: string;
  color: ColorLamina;
}

export interface Arista {
  id: string;
  ruta: string;
  segmentos: {d: string; color: ColorLamina; discontinuo: boolean; inicio: boolean; fin: boolean}[];
  intermediarios?: string[];
  enzima: {x: number; y: number; giro: number; ancla: AnclaSvg; lineas: string[]};
  etiqueta: [number, number];
}

export interface Atlas {
  version: string;
  fuentes: Record<string, Fuente>;
  entidades: Record<string, Entidad>;
  relaciones: Record<string, Reaccion>;
  rutas: Record<string, { id: string; color: string; fuentes: string[] }>;
  mapa: {
    ancho: number;
    alto: number;
    apertura: {x: number; y: number; ancho: number; alto: number};
    lamina: {fuente: string};
    zonas: Zona[];
    nodos: Nodo[];
    aristas: Arista[];
    anotaciones: Anotacion[];
    estructuras: Record<string, EstructuraVectorial>;
  };
}

export const clases: Clase[] = ['entidades', 'relaciones', 'rutas'];
export const normalizar = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es').trim();

export const formulaVisible = (value: string) =>
  value.replace(/\d/g, digit => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]).replace('+', '⁺');

export async function datosJson<T>(path: string): Promise<T> {
  const response = await fetch(new URL('data/' + contenido.revision + '/' + path, document.baseURI));
  if (!response.ok) throw new Error(path + ' · ' + response.status);
  return response.json() as Promise<T>;
}
