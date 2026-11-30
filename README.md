# Metaboltree

Atlas interactivo de rutas metabólicas y enciclopedia de moléculas, reacciones y ciclos. La versión 0.2.0 muestra la lámina completa de Roche a pantalla completa. La primera capa seleccionable sigue las posiciones originales de la glucólisis, la rama a lactato y la mayor parte del ciclo de Krebs.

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

La base visual se carga desde [la copia de archivo del póster de Gerhard Michal](https://github.com/usnish/biochemical-pathways-poster/blob/master/README.md). El visor escala la copia íntegra y carga el detalle de 13.659 × 9.574 al ampliar. Las capas de selección conservan sus coordenadas en mols/mapa. La figura resumen queda excluida del diseño visual.
