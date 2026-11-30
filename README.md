# Metaboltree

Atlas interactivo de rutas metabólicas y enciclopedia de moléculas, reacciones y ciclos. La versión 0.3.0 publica un primer lote de reconstrucción vectorial en glucólisis, los destinos del piruvato y Krebs.

## Ejecutar

- Node.js 24 LTS compatible con Angular 22.3.
- Python 3.15.2 para validar y compilar el contenido.
- Ejecutar `npm ci` al preparar el entorno y `npm start` para abrir el visor.
- Ejecutar `npm run check` para comprobar el catálogo y `npm run build` para compilar la web.

El [visor publicado](https://alejandropico.github.io/Metaboltree/) se despliega desde `main`. El despliegue de proyecto en GitHub Pages usa la base `/Metaboltree/`. Para configurar la publicación por primera vez, la fuente de Pages debe ser GitHub Actions.

## Puntos de entrada

- [agentes.md](agentes.md) contiene el contrato técnico, científico y editorial.
- [tareas.md](tareas.md) contiene el estado, los criterios de entrega y las fases.
- [mols](mols) contiene registros y geometrías versionadas.
- [i18n](i18n) contiene el español de referencia y admite nuevos locales.
- [enciclopedia](enciclopedia) contiene el texto y las figuras de los artículos.

El visor dibuja en SVG estructuras químicas, rótulos, curvas, puntas de flecha y anotaciones. Al seleccionar una molécula, un elemento de reacción o un cofactor se abre su ficha. La lámina de Roche se utiliza como referencia editorial de posiciones y convenciones. El mapa se amplía por sectores.
