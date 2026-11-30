import { Component, computed, ElementRef, HostListener, input, output, signal, viewChild } from '@angular/core';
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
  readonly mostrarDetalle = signal(false);
  readonly estadoImagen = signal<'cargando' | 'lista' | 'error'>('cargando');
  private readonly aspecto = signal(innerWidth / Math.max(1, innerHeight));
  private readonly punteros = new Map<number, Punto>();
  private arrastrado = false;

  readonly ajuste = computed(() => {
    const {ancho, alto} = this.atlas().mapa;
    const vistaAncho = Math.max(ancho, alto * this.aspecto());
    const vistaAlto = vistaAncho / this.aspecto();
    return {x: (ancho - vistaAncho) / 2, y: (alto - vistaAlto) / 2, ancho: vistaAncho, alto: vistaAlto};
  });
  readonly caja = computed(() => this.camara() ?? this.ajuste());
  readonly viewBox = computed(() => {
    const {x, y, ancho, alto} = this.caja();
    return [x, y, ancho, alto].join(' ');
  });
  readonly origenes = computed(() => new Set(this.reaccionActiva()?.sustratos.map(p => p.entidad)));
  readonly destinos = computed(() => new Set(this.reaccionActiva()?.productos.map(p => p.entidad)));
  readonly conectadas = computed(() => {
    const ref = this.seleccion();
    if (ref?.clase !== 'entidades') return new Set<string>();
    return new Set(Object.values(this.atlas().relaciones).filter(r =>
      [...r.sustratos, ...r.productos].some(p => p.entidad === ref.id)
    ).map(r => r.id));
  });
  private readonly reaccionActiva = computed(() => {
    const ref = this.seleccion();
    return ref?.clase === 'relaciones' ? this.atlas().relaciones[ref.id] : undefined;
  });

  @HostListener('window:resize')
  actualizarAspecto(): void {
    const box = this.camara();
    this.aspecto.set(innerWidth / Math.max(1, innerHeight));
    if (!box) return;
    const h = box.ancho / this.aspecto();
    this.camara.set({...box, y: box.y + (box.alto - h) / 2, alto: h});
  }

  ajustar(): void { this.camara.set(null); }

  centrar(ref: Referencia): void {
    const mapa = this.atlas().mapa;
    if (ref.clase === 'rutas') {
      const zona = mapa.zonas.find(z => z.id === ref.id);
      if (zona) this.centrarZona(zona);
      return;
    }
    const nodo = mapa.nodos.find(n => n.entidad === ref.id && n.ruta === this.zona())
      ?? mapa.nodos.find(n => n.entidad === ref.id);
    const arista = mapa.aristas.find(a => a.id === ref.id);
    if (ref.clase === 'entidades' && nodo) this.centrarPunto(nodo.x, nodo.y, 10);
    if (ref.clase === 'relaciones' && arista) this.centrarPunto(...arista.etiqueta, 10);
  }

  centrarLeyenda(): void {
    this.centrarZona({id: 'leyenda', x: 472, y: 12, ancho: 522, alto: 178});
  }

  private centrarZona(zona: Zona): void {
    const ancho = Math.max(zona.ancho * 1.32, zona.alto * 1.32 * this.aspecto());
    this.centrarPunto(zona.x + zona.ancho / 2, zona.y + zona.alto / 2, this.ajuste().ancho / ancho);
  }

  private centrarPunto(x: number, y: number, factor: number): void {
    const {ancho, alto} = this.ajuste();
    this.posicionar({x: x - ancho / (2 * factor), y: y - alto / (2 * factor),
      ancho: ancho / factor, alto: alto / factor});
  }

  private posicionar(caja: Caja): void {
    if (this.ajuste().ancho / caja.ancho >= 1.7) this.mostrarDetalle.set(true);
    this.camara.set(caja);
  }

  private zoom(factor: number, anchor?: Punto): void {
    const box = this.caja();
    const ajuste = this.ajuste();
    const ancho = Math.max(ajuste.ancho / 36, Math.min(ajuste.ancho * 1.35, box.ancho / factor));
    const ratio = ancho / box.ancho;
    const x = anchor?.x ?? box.x + box.ancho / 2;
    const y = anchor?.y ?? box.y + box.alto / 2;
    this.posicionar({x: x - (x - box.x) * ratio, y: y - (y - box.y) * ratio,
      ancho, alto: box.alto * ratio});
  }

  private coordenadas(p: Punto): Punto {
    const matrix = this.svg().nativeElement.getScreenCTM();
    return matrix ? new DOMPoint(p.x, p.y).matrixTransform(matrix.inverse()) : p;
  }

  rueda(event: WheelEvent): void {
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1);
    this.zoom(Math.exp(-Math.max(-120, Math.min(120, delta)) * 0.003),
      this.coordenadas({x: event.clientX, y: event.clientY}));
  }

  teclado(event: KeyboardEvent): void {
    if (event.key === 'Home') this.ajustar();
    else if (event.key === '+' || event.key === '=') this.zoom(1.35);
    else if (event.key === '-') this.zoom(1 / 1.35);
    else return;
    event.preventDefault();
  }

  reencuadrar(event: MouseEvent): void {
    if (event.target instanceof Element && !event.target.closest('.punto-mapa')) this.ajustar();
  }

  iniciar(event: PointerEvent): void {
    if (event.button !== 0) return;
    if (!this.punteros.size) this.arrastrado = false;
    this.punteros.set(event.pointerId, {x: event.clientX, y: event.clientY});
  }

  mover(event: PointerEvent): void {
    const antes = this.punteros.get(event.pointerId);
    if (!antes) return;
    const ahora = {x: event.clientX, y: event.clientY};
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
    const box = this.caja();
    this.camara.set({...box, x: box.x + a.x - b.x, y: box.y + a.y - b.y});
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

  nodoActivo(nodo: Nodo): boolean {
    const ref = this.seleccion();
    return ref?.clase === 'entidades' && ref.id === nodo.entidad;
  }

  aristaActiva(arista: Arista): boolean {
    const ref = this.seleccion();
    return (ref?.clase === 'relaciones' && ref.id === arista.id) || this.conectadas().has(arista.id);
  }
}
