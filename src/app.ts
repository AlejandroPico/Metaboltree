import { Component, HostListener, computed, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import interfazEs from '../i18n/es/interfaz.json';
import { Mapa } from './mapa';
import { iconos } from './iconos';
import { Articulo, Atlas, Clase, Entidad, Locale, Referencia, clases, datosJson, formulaVisible, normalizar } from './modelo';

type Panel = 'buscar' | 'filtros' | 'vista' | 'acerca';
type Vista = 'mapa' | 'enciclopedia';

const nombreClase = { entidades: 'mol', relaciones: 'rxn', rutas: 'ruta' };
const nombreGrupo = { entidades: 'mols', relaciones: 'rxns', rutas: 'rutas' };

@Component({
  selector: 'mt-app',
  imports: [Mapa, NgTemplateOutlet],
  templateUrl: './app.html'
})
export class App {
  readonly atlas = signal<Atlas | null>(null);
  readonly locale = signal<Locale | null>(null);
  readonly idioma = signal('es');
  readonly fallo = signal(false);
  readonly arranque = interfazEs;
  readonly iconos = iconos;
  readonly clases = clases;
  readonly vista = signal<Vista>('mapa');
  readonly panel = signal<Panel | null>(null);
  readonly leyendaVisible = signal(false);
  readonly seleccion = signal<Referencia | null>(null);
  readonly lectura = signal<Referencia | null>(null);
  readonly articulo = signal<Articulo | null>(null);
  readonly falloArticulo = signal(false);
  readonly zona = signal<string | null>(null);
  readonly buscar = signal('');
  readonly indice = signal('');
  readonly mapa = viewChild(Mapa);
  readonly herramientas = [
    { id: 'buscar', texto: 'buscar' }, { id: 'vista', texto: 'vista' },
    { id: 'libro', texto: 'enciclopedia' }, { id: 'filtros', texto: 'filtros' },
    { id: 'leyenda', texto: 'leyenda' }, { id: 'pantalla', texto: 'pantallaCompleta' },
    { id: 'tema', texto: 'tema' }, { id: 'acerca', texto: 'acerca' }
  ];
  private serialArticulo = 0;
  private readonly temas = ['auto', 'claro', 'oscuro'];
  readonly tema = signal(this.temas.includes(localStorage.getItem('metaboltree-tema') ?? '')
    ? localStorage.getItem('metaboltree-tema')! : 'claro');
  readonly formulaVisible = formulaVisible;
  readonly entradas = Object.entries;

  readonly filas = computed(() => {
    const locale = this.locale();
    if (!locale) return [];
    const es = new Intl.Collator(this.idioma());
    return clases.flatMap(clase =>
      Object.entries(locale.atlas[clase]).map(([id, meta]) => ({ clase, id, meta }))
        .sort((a, b) => es.compare(a.meta.nombre, b.meta.nombre)));
  });
  readonly hallazgos = computed(() => this.coincidencias(this.buscar()).slice(0, 25));
  readonly articulosIndice = computed(() => this.coincidencias(this.indice()));

  constructor() {
    this.aplicarTema();
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.fallo.set(false);
    try {
      const [atlas, idiomas] = await Promise.all([
        datosJson<Atlas>('atlas.json'),
        datosJson<{ porDefecto: string; disponibles: string[] }>('idiomas.json')
      ]);
      const idiomaUrl = new URLSearchParams(location.search).get('lang') ?? '';
      const idioma = idiomas.disponibles.includes(idiomaUrl) ? idiomaUrl : idiomas.porDefecto;
      const locale = await datosJson<Locale>('i18n/' + idioma + '.json');
      this.locale.set(locale);
      this.idioma.set(idioma);
      document.documentElement.lang = idioma;
      this.atlas.set(atlas);
      this.leerRuta();
    } catch {
      this.fallo.set(true);
    }
  }

  t(id: string): string { return this.locale()?.interfaz[id] ?? id; }

  textoClase(clase: Clase): string { return this.t(nombreClase[clase]); }
  textoGrupo(clase: Clase): string { return this.t(nombreGrupo[clase]); }

  nombre(ref: Referencia): string {
    return this.locale()?.atlas[ref.clase][ref.id]?.nombre ?? ref.id;
  }
  nombreEntidad(id: string): string { return this.nombre({ clase: 'entidades', id }); }

  tieneArticulo(ref: Referencia): boolean {
    return this.locale()?.publicados[ref.clase].includes(ref.id) ?? false;
  }
  referencias(ref: Referencia) {
    const atlas = this.atlas()!;
    return (atlas[ref.clase][ref.id]?.fuentes ?? []).map(id => atlas.fuentes[id]);
  }
  intermediosDe(id: string): string[] {
    return this.atlas()?.mapa.aristas.find(a => a.id === id)?.intermediarios ?? [];
  }
  reaccionesDe(id: string) {
    return Object.values(this.atlas()?.relaciones ?? {}).filter(r =>
      this.intermediosDe(r.id).includes(id) ||
      [...r.sustratos, ...r.productos].some(participante => participante.entidad === id));
  }
  entidadesDeRuta(id: string) {
    return [...new Set(this.atlas()?.mapa.nodos.filter(n => n.ruta === id).map(n => n.entidad))];
  }
  estaEnMapa(ref: Referencia): boolean {
    const mapa = this.atlas()?.mapa;
    if (!mapa) return false;
    if (ref.clase === 'entidades') return mapa.nodos.some(n => n.entidad === ref.id) || mapa.anotaciones.some(a => a.entidad === ref.id);
    if (ref.clase === 'relaciones') return mapa.aristas.some(a => a.id === ref.id);
    return mapa.zonas.some(z => z.id === ref.id);
  }
  campo(item: Entidad['propiedades'][number]): string {
    return item.id === 'masa-molar' ? this.t('masaMolar') :
      item.id === 'nombre-iupac' ? this.t('nombreIupac') : item.id;
  }

  private coincidencias(query: string) {
    const terms = normalizar(query).split(/\s+/).filter(Boolean);
    return this.filas().filter(({ clase, id, meta }) => {
      const entidad = this.atlas()?.entidades[id];
      const text = normalizar([meta.nombre, meta.etiqueta, meta.nota, ...(meta.alias ?? []),
        clase === 'entidades' ? entidad?.formula : '', clase === 'relaciones' ? this.atlas()?.relaciones[id]?.ec : '',
        id].filter(Boolean).join(' '));
      return terms.every(term => text.includes(term));
    });
  }

  accion(id: string): void {
    if (id === 'leyenda') {
      if (this.vista() !== 'mapa') this.elegir(this.seleccion());
      this.leyendaVisible.update(visible => !visible);
      return;
    }
    if (id === 'libro') {
      this.abrirLectura(this.seleccion());
      return;
    }
    if (id === 'pantalla') {
      const request = document.fullscreenElement ? document.exitFullscreen() :
        document.documentElement.requestFullscreen?.();
      void request?.catch(() => undefined);
      return;
    }
    if (id === 'tema') {
      this.tema.set(this.temas[(this.temas.indexOf(this.tema()) + 1) % this.temas.length]);
      this.aplicarTema();
      return;
    }
    this.panel.set(this.panel() === id ? null : id as Panel);
    if (this.panel() === 'buscar') setTimeout(() => document.getElementById('buscar-atlas')?.focus(), 0);
  }

  private aplicarTema(): void {
    document.documentElement.dataset['tema'] = this.tema();
    localStorage.setItem('metaboltree-tema', this.tema());
  }

  resaltar(id: string | null): void {
    this.zona.set(id);
    if (id) this.mapa()?.centrar({ clase: 'rutas', id });
    else this.mapa()?.ajustar();
  }

  elegirDesdeMapa(ref: Referencia | null): void {
    if (ref) this.mapa()?.dejarSitioParaFicha(ref);
    this.elegir(ref);
  }

  elegir(ref: Referencia | null, centrar = false): void {
    this.panel.set(null);
    if (ref?.clase === 'rutas') this.resaltar(ref.id);
    this.navegar('mapa', ref);
    if (ref && (centrar || ref.clase === 'rutas')) requestAnimationFrame(() => this.mapa()?.centrar(ref));
  }

  saltar(posicion: number): void {
    document.querySelectorAll('.texto-articulo h2, .texto-articulo h3, .texto-articulo h4')
      .item(posicion)?.scrollIntoView({ block: 'start' });
  }

  irFicha(ref: Referencia): void {
    if (this.vista() === 'enciclopedia') this.abrirLectura(ref);
    else this.elegir(ref, this.estaEnMapa(ref));
  }

  abrirLectura(ref: Referencia | null): void { this.navegar('enciclopedia', ref); }

  private navegar(vista: Vista, ref: Referencia | null): void {
    const hash = '#' + vista + (ref ? '/' + ref.clase + '/' + ref.id : '');
    if (location.hash !== hash) history.pushState(null, '', hash);
    this.leerRuta();
  }

  @HostListener('window:popstate')
  @HostListener('window:hashchange')
  leerRuta(): void {
    const [segmento, clase, id] = location.hash.slice(1).split('/');
    const vista = segmento === 'enciclopedia' ? 'enciclopedia' : 'mapa';
    const atlas = this.atlas();
    const tipo = clase as Clase;
    const ref = atlas && clases.includes(tipo) && Object.hasOwn(atlas[tipo], id) ? { clase: tipo, id } : null;
    this.vista.set(vista);
    this.panel.set(null);
    if (vista === 'mapa') {
      this.seleccion.set(ref);
    } else {
      this.lectura.set(ref);
      const token = ++this.serialArticulo;
      this.articulo.set(null);
      this.falloArticulo.set(false);
      if (ref && this.tieneArticulo(ref)) {
        void datosJson<Articulo>('articulos/' + this.idioma() + '/' + ref.clase + '/' + ref.id + '.json')
          .then(value => { if (this.serialArticulo === token) this.articulo.set(value); })
          .catch(() => { if (this.serialArticulo === token) this.falloArticulo.set(true); });
      }
      requestAnimationFrame(() => document.getElementById('lector-mt')?.scrollTo({ top: 0 }));
    }
  }

  @HostListener('document:keydown.escape')
  cerrar(): void {
    if (this.panel()) this.panel.set(null);
    else if (this.vista() === 'enciclopedia') this.elegir(this.seleccion());
    else if (this.seleccion()) this.elegir(null);
    else if (this.leyendaVisible()) this.leyendaVisible.set(false);
    else if (this.zona()) this.resaltar(null);
  }
}
