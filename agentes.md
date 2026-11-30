# Metaboltree · Contrato del proyecto

## 1. Punto de partida

Versión de aplicación 0.1.0. Leer este archivo y [tareas.md](tareas.md) antes de cambiar datos, interfaz, artículos o infraestructura. El mapa es la entrada principal. El objetivo es transcribir la lámina de referencia por sectores y ampliar posteriormente la cobertura a rutas acreditadas que queden fuera de la lámina. El estado de cada sector se declara en el plan. La numeración de hitos es estable y se conserva después del cierre.

El primer mapa incluye el recorrido de glucólisis, dos destinos del piruvato, el ciclo de Krebs con la aconitasa desdoblada y una vista agrupada del ciclo de Calvin. La ficha del agua prueba el formato completo de estructura y los primeros textos prueban el lector. Una ruta incluida puede contener variantes y subpasos pendientes. El mapa de cobertura guiará la ampliación.

## 2. Referencias y alcance

| Material | Función |
| --- | --- |
| Rutas metabolicas.jpg, 2048 × 1422 | Lámina principal aportada por Alejandro. Los rótulos coinciden con *Biochemical Pathways*, Roche, parte 1. Candidata a la 4.ª edición. Cotejar edición y recorte antes de transcribir coordenadas. |
| [Archivo de la lámina](https://github.com/usnish/biochemical-pathways-poster/blob/master/README.md) y [copia de los PDF originales](https://zenodo.org/records/4446230) | Fuentes de cotejo. El PNG archivado ofrece 13.659 × 9.574 píxeles. |
| Rutas metabolicas resumen.jpg, 890 × 645 | Figura 16.13 aportada por Alejandro. Orienta agrupación temática, accesibilidad de las zonas y recorrido introductorio. Obra y crédito por documentar. |
| [Techtree](https://github.com/AlejandroPico/Techtree) | Menú de iconos fijo arriba a la derecha, paneles flotantes, selección, filtros, cámara y navegación. |
| [Relitree](https://github.com/AlejandroPico/Relitree) | Índice lateral, ficha y lector de enciclopedia enlazados al visor. |
| [Molecular](https://github.com/AlejandroPico/Molecular) | Futuro visor de estructuras, mediante un contrato de intercambio basado en SMILES, IDs y grafo atómico. |
| [Rhea](https://www.rhea-db.org/), [ChEBI](https://www.ebi.ac.uk/chebi/), [Reactome](https://reactome.org/) | Identidad química, reacciones, variantes, dirección y evidencia. |
| [PubChem PUG REST](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest) | Identificadores y descriptores moleculares mediante propiedades explícitas. |

Registrar edición, orientación, resolución y procedencia de una lámina antes de un cotejo. Guardar un sistema de coordenadas normalizado, inventarios por sectores, recortes privados para control editorial y una tabla de discrepancias. La lámina histórica y la evidencia bioquímica pueden divergir. Conservar ambos testimonios con su procedencia, aclarar el conflicto y documentar quién verificó la decisión. Para la distribución pública usar trazados y diagramas propios y medios con derechos documentados. Para un texto ilegible usar estado pendiente, coordenadas y consulta a fuentes paralelas. Cualquier cifra de cobertura indicará su denominador, edición y reglas de inclusión.

## 3. Repositorio y ejecución

| Ruta | Responsabilidad |
| --- | --- |
| `src/` | Angular standalone, TypeScript estricto, estado mediante signals y reglas de accesibilidad. |
| `src/mapa.*` | Cartografía SVG con cámara, zonas, ocurrencias, trazados y selección. |
| `src/app.*` | Orquestación, navegación con fragmentos, menú superior derecho, búsqueda, ficha y lector. |
| `mols/entidades/<familia>/<id>.json` | Una entidad canónica por archivo, independiente de idioma y posición. |
| `mols/relaciones/<ruta>/<id>.json` | Una reacción o transformación por archivo, con roles estequiométricos y procedencia. |
| `mols/rutas/<id>.json` | Metadatos de rutas, categoría visual, alcance y fuentes. |
| `mols/mapa/atlas.json` | Ocurrencias cartográficas, zonas, coordenadas y segmentos de aristas. |
| `mols/fuentes.json` | Referencias bibliográficas por clave estable, con URL y fecha de consulta. |
| `i18n/<locale>/interfaz.json` | Diccionario de interfaz por clave. El español es el idioma inicial. |
| `i18n/<locale>/atlas.json` | Rótulos, nombres, sinónimos y subtítulos por tipo e ID. |
| `enciclopedia/<locale>/<clase>/<id>.md` | Artículos originales de entidad, relación o ruta, cargados por pieza. |
| `enciclopedia/medios/` | Figuras reutilizables con procedencia y texto alternativo. |
| `tools/compilar.py` | Comprueba integridad y produce artefactos estáticos de lectura bajo `.generado/`. |
| `favicon.svg` | SVG público de marca en la raíz, copiado desde ahí para Pages y Portfolio. |

Angular 22.3.0 y TypeScript 6.0, sobre Node 24 LTS compatible con Angular. CLI y builder de la serie 22.3. Python 3.15.2 de referencia. Antes de subir una versión, comprobar las notas oficiales y fijar una combinación estable de versiones compatibles. Actualizar manifest, lockfile y el flujo en un solo cambio al cambiar dependencias. Angular sirve contenido compilado por Python. El arranque inicial funciona como web estática, sin servicio Python ni base de datos remota. La compilación estática vincula el catálogo, artículos y medios a un mismo hash de contenido para que una caché de Pages no mezcle versiones. El backend editorial de Python se amplía con importadores y particionado conforme crezca el catálogo.

Usar UTF-8 y LF, fechas ISO 8601, IDs ASCII en minúscula separados por guiones. Trabajar en `main` en el repositorio de Alejandro. Publicar cambios acotados, con verificación de la versión y del despliegue. Conservar cambios previos de otros colaboradores. Si hay sesiones concurrentes, comprobar la punta de `main` y no sobrescribir cambios. Versionar como MAJOR.MINOR.PATCH. Mantener la versión en `package.json`, que alimenta la vista Acerca de y la generación de datos.

## 4. Modelo científico

Una entidad canónica puede aparecer en diferentes rutas sin duplicar su ficha. El ID cartográfico identifica la aparición. Los nombres de uso común y alias pertenecen al locale. La fórmula es una representación de una especie o forma de referencia, con una convención declarada. La composición da símbolo y cantidad. La conectividad atómica exige átomos identificados y pares de enlaces con órdenes explícitos. El campo de grafo se mantiene vacío hasta contar con evidencia suficiente. Representar carga, isótopo y estereoquímica en los formatos químicos adecuados cuando se amplíe el esquema. Distinguir compuesto individual, especie protonada, clase y mezcla.

Separar SMILES con estereoquímica de SMILES de conectividad, InChI, InChIKey e identificadores externos. Guardar descriptores como registros con ID, valor, unidad, tipo, fuente y, cuando existan, condiciones, incertidumbre, método y licencia. Las etapas posteriores documentarán molaridad, pH, temperatura y fuerza iónica cuando aporten contexto al descriptor. No interpretar un valor ausente como cero. No derivar conectividad a partir de la fórmula empírica. Conservar isómeros, enantiómeros y protonaciones como registros distintos cuando el significado de la reacción lo requiera.

Una relación representa una transformación, evento agrupado o, en futuras versiones, transporte o regulación. El primer esquema exige lados con coeficientes positivos, referencia de ruta, tipo, dirección y fuentes. Los cofactores consumidos o producidos son participantes, igual que el agua, protones y grupos salientes. Un catalizador puede agrupar varias relaciones. La reversibilidad mostrada describe la convención de la reacción, cuya interpretación debe considerar organismo, isoenzima y contexto celular. El estado `representacion-bioquimica` declara la convención de inventario. La revisión de balance por especies y compartimentos es un hito explícito y debe preceder cualquier afirmación de balance químico completo.

Al incorporar una zona, asociar cada conexión a IDs canónicos y comprobar que las intersecciones visuales no simulan una unión química. Distinguir cofactor fuera del lienzo de participante desconocido. Separar la dirección de la reacción de cómo se dibuja. Los procesos agrupados deben declararse y, al desglosarlos, conservar un enlace visible con sus pasos.

## 5. Visor y navegación

La visualización inicial es una lámina panorámica, con agrupación cromática, rectángulos de entidades y flechas seleccionables. Glucólisis, Krebs y Calvin tienen tratamiento espacial propio. La cámara permite rueda, arrastre, pellizco, botones y ajuste. Mostrar sentido, resaltar origen y destino con estilos y palabras, y atenuar áreas fuera del foco. Los nodos y aristas tienen nombre accesible y activación por teclado. La búsqueda reconoce nombres, alias, fórmula y números EC. El panel contextual lleva a la enciclopedia, sus fuentes y vínculos.

Menú de iconos fijo arriba a la derecha con búsqueda, zonas, ojo, enciclopedia, pantalla completa, tema y Acerca de. El ojo ofrece la lámina. Las vistas alternativas requieren una fase propia y comparten identidad, selección, enlaces y filtros. Mantener la pantalla utilizable en escritorio, tablet y móvil. Usar paneles cuadrados y evitar textos decorativos. La base de los fragmentos es `#mapa/<clase>/<id>` o `#enciclopedia/<clase>/<id>`. La cámara queda independiente de los datos científicos y de las traducciones.

## 6. Internacionalización y enciclopedia

El locale de referencia es `es`. Añadir variantes con etiquetas BCP 47 y respetar el fallback al español de etiquetas e interfaz. Preparar artículos independientes por idioma. Los títulos, nombres, resúmenes y alias traducidos conservan el ID y distinguen la lengua del origen de cada cita. Las nomenclaturas científicas y cadenas químicas permanecen en los registros canónicos. Usar Intl para formatear cantidades cuando se añadan filtros cuantitativos. El lector actual carga el artículo solicitado, su tabla de contenidos y el índice. Preparar índices por letra, familia y tema y búsqueda de texto por idioma antes de llegar a millones de palabras.

Cada molécula, reacción y ruta del atlas tiene entrada consultable. Una ficha de inventario se distingue de un artículo publicado. Usar Markdown UTF-8 con un H1 y jerarquía H2 a H4. Separar bloques por línea en blanco. El compilador inicial admite texto, enlaces HTTPS, enlaces al atlas, listas simples y figuras locales con alt. Escribir y revisar cada artículo extenso por entregas, con índice, identidad, estructura, propiedades, contexto biológico, reacciones, matices, figuras originales o reutilizables y bibliografía. En rutas incluir balance contextual, variantes, organismos, regulación y conexiones cuando haya fuentes. Usar capítulos enlazados cuando el tamaño perjudique la navegación. Los textos iniciales son pilotos editoriales.

Cada figura externa necesita título, autor, URL, licencia, fecha de consulta y alt descriptivo. Mantener esos metadatos y el historial editorial cerca de la pieza. Para cifras indicar especie, sistema de unidades y protocolo. Las generalizaciones científicas requieren evidencia; los artículos son originales y las citas deben ajustarse al uso autorizado.

## 7. Relevo entre agentes

1. Leer ambos archivos y el estado de `main`. Identificar el próximo hito y sus dependencias. Mantener el estado real si ya hay trabajo parcial.
2. Tomar un sublote con límites que se puedan verificar: sector, rango de reacciones, propiedad o conjunto de artículos. Anotar fuentes y discrepancias en los registros del hito.
3. Ampliar el catálogo, traducciones, cartografía y enlaces de forma coordinada. No editar la salida generada.
4. Validar `npm run check`, compilar con `npm run build` y comprobar la navegación, teclado, móvil y carga de datos para los cambios de UI. En revisión científica contrastar la fórmula, especie, dirección, coeficientes y licencia de las fuentes. Evitar que una transcripción extrapole datos ilegibles.
5. Actualizar tareas, versión, resultados, bloqueos, próximo sublote y cualquier cambio de contrato en este archivo. Si la compilación o el despliegue queda pendiente, anotar la fase y su resultado real. Publicar en `main` con un mensaje que mencione el hito.
