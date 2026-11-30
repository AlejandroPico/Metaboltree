import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { Arista, Atlas, Locale, Nodo, Referencia, Zona } from './modelo';

type Caja = { x: number; y: number; ancho: number; alto: number };
type Punto = { x: number; y: number };

@Component({
  selector: 'mt-mapa',
  templateUrl: './mapa.html'
})
export class Mapa {
  readonly atlas = input.required<Atlas>();
  readonly locale = input.required<Locale>();
  readonly seleccion = input<Referencia | null>(null);
  readonly zona = input<string | null>(null);
  readonly elegido = output<Referencia | null>();
  readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  readonly camara = signal<Caja | null>(null);
  readonly caja = computed(() => this.camara() ?? {
    x: 0, y: 0, ancho: this.atlas().mapa.ancho, alto: this.atlas().mapa.alto
  });
  readonly viewBox = computed(() => {
    const { x, y, ancho, alto } = this.caja();
    return [x, y, ancho, alto].join(' ');
  });
  readonly porcentaje = computed(() => Math.round(this.atlas().mapa.ancho / this.caja().ancho * 100));
  readonly origenes = computed(() => new Set(this.reaccionActiva()?.sustratos.map(p => p.entidad)));
  readonly destinos = computed(() => new Set(this.reaccionActiva()?.productos.map(p => p.entidad)));
  readonly conectadas = computed(() => {
    const seleccion = this.seleccion();
    if (seleccion?.clase !== 'entidades') return new Set<string>();
    return new Set(Object.values(this.atlas().relaciones).filter(reaccion =>
      [...reaccion.sustratos, ...reaccion.productos].some(p => p.entidad === seleccion.id)
    ).map(reaccion => reaccion.id));
  });
  private readonly reaccionActiva = computed(() => {
    const seleccion = this.seleccion();
    return seleccion?.clase === 'relaciones' ? this.atlas().relaciones[seleccion.id] : undefined;
  });
  private readonly punteros = new Map<number, Punto>();
  private arrastrado = false;

  ajustar(): void { this.camara.set(null); }

  centrar(ref: Referencia): void {
    const atlas = this.atlas().mapa;
    if (ref.clase === 'rutas') {
      const zone = atlas.zonas.find(z => z.id === ref.id);
      if (zone) this.centrarZona(zone);
      return;
    }
    const nodo = atlas.nodos.find(n => n.entidad === ref.id && n.ruta === this.zona())
      ?? atlas.nodos.find(n => n.entidad === ref.id);
    const arista = atlas.aristas.find(a => a.id === ref.id);
    if (ref.clase === 'entidades') {
      const anotacion = atlas.aristas.find(a => a.nota === ref.id);
      if (nodo) this.centrarPunto(nodo.x, nodo.y, 1.8);
      else if (anotacion) this.centrarPunto(...anotacion.etiqueta, 1.8);
    }
    if (ref.clase === 'relaciones' && arista) this.centrarPunto(...arista.etiqueta, 1.6);
  }

  private centrarZona(zone: Zona): void {
    const atlas = this.atlas().mapa;
    const ancho = Math.max(zone.ancho + 80, (zone.alto + 65) * atlas.ancho / atlas.alto);
    this.centrarPunto(zone.x + zone.ancho / 2, zone.y + zone.alto / 2, atlas.ancho / ancho);
  }

  private centrarPunto(x: number, y: number, factor: number): void {
    const { ancho, alto } = this.atlas().mapa;
    this.camara.set({ x: x - ancho / (2 * factor), y: y - alto / (2 * factor),
      ancho: ancho / factor, alto: alto / factor });
  }

  zoom(factor: number, anchor?: Punto): void {
    const box = this.caja();
    const mapa = this.atlas().mapa;
    const ancho = Math.max(mapa.ancho / 7, Math.min(mapa.ancho * 1.5, box.ancho / factor));
    const ratio = ancho / box.ancho;
    const x = anchor?.x ?? box.x + box.ancho / 2;
    const y = anchor?.y ?? box.y + box.alto / 2;
    this.camara.set({ x: x - (x - box.x) * ratio, y: y - (y - box.y) * ratio,
      ancho, alto: box.alto * ratio });
  }

  private coordenadas(p: Punto): Punto {
    const matrix = this.svg().nativeElement.getScreenCTM();
    return matrix ? new DOMPoint(p.x, p.y).matrixTransform(matrix.inverse()) : p;
  }

  private pantalla(event: PointerEvent | WheelEvent): Punto {
    return { x: event.clientX, y: event.clientY };
  }

  rueda(event: WheelEvent): void {
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1);
    this.zoom(Math.exp(-Math.max(-120, Math.min(120, delta)) * 0.003),
      this.coordenadas(this.pantalla(event)));
  }

  iniciar(event: PointerEvent): void {
    if (event.button !== 0) return;
    if (!this.punteros.size) this.arrastrado = false;
    this.punteros.set(event.pointerId, this.pantalla(event));
  }

  mover(event: PointerEvent): void {
    const antes = this.punteros.get(event.pointerId);
    if (!antes) return;
    const ahora = this.pantalla(event);
    if (!this.arrastrado && Math.hypot(ahora.x - antes.x, ahora.y - antes.y) < 5) return;
    this.arrastrado = true;
    const svg = this.svg().nativeElement;
    if (!svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);

    const otro = [...this.punteros.entries()].find(([id]) => id !== event.pointerId)?.[1];
    this.punteros.set(event.pointerId, ahora);
    if (otro) {
      const previo = Math.hypot(antes.x - otro.x, antes.y - otro.y);
      const actual = Math.hypot(ahora.x - otro.x, ahora.y - otro.y);
      if (previo > 0 && actual > 0) this.zoom(actual / previo, this.coordenadas(otro));
      return;
    }
    const a = this.coordenadas(antes);
    const b = this.coordenadas(ahora);
    this.camara.update(c => ({ ...(c ?? this.caja()),
      x: (c ?? this.caja()).x + a.x - b.x, y: (c ?? this.caja()).y + a.y - b.y }));
  }

  terminar(event: PointerEvent): void { this.punteros.delete(event.pointerId); }

  salir(event: PointerEvent): void {
    if (!this.svg().nativeElement.hasPointerCapture(event.pointerId)) this.terminar(event);
  }

  elegir(event: Event, ref: Referencia | null): void {
    event.stopPropagation();
    if (event instanceof KeyboardEvent) event.preventDefault();
    if (event instanceof KeyboardEvent || !this.arrastrado) this.elegido.emit(ref);
  }

  filtrada(ruta: string): boolean {
    return !!this.zona() && this.zona() !== ruta;
  }

  nodoActivo(nodo: Nodo): boolean {
    const ref = this.seleccion();
    return ref?.clase === 'entidades' && ref.id === nodo.entidad;
  }

  aristaActiva(arista: Arista): boolean {
    const ref = this.seleccion();
    return (ref?.clase === 'relaciones' && ref.id === arista.id) || this.conectadas().has(arista.id);
  }
}
