# Metaboltree · Cuaderno de tareas

## Estado a 30 de noviembre de 2026

Versión de aplicación **0.1.0**. Rama **main**. Primer visor de sectores centrales, con glucólisis, destinos del piruvato, Krebs y Calvin agrupado. Inventario de 39 moléculas o clases de participantes, 26 relaciones, 27 apariciones cartográficas y cuatro zonas. Dos artículos piloto. La ficha del agua incorpora fórmula, SMILES, InChI, composición, enlaces y descriptores. Las demás fichas siguen en inventario estructural.

Siguiente lote **01.1–01.3**. Identificar ediciones de ambas referencias y cuadricular la lámina principal antes de transcribir el siguiente sector.

Estados **pendiente**, **en curso**, **revisión**, **cerrado** y **bloqueado**. Cada agente actualiza estado, fecha, versión, fuentes, criterios comprobados y sublote siguiente. Conservar los IDs aunque se desdoble un alcance. Usar lotes de un sector, una rama breve o un grupo editorial. Al cerrar una tarea se anota su evidencia reproducible y, si se ha publicado, el commit y el resultado de Actions.

## 00 · Fundaciones del proyecto · 0.1.0

| ID | Estado | Entrega y criterio |
| --- | --- | --- |
| 00.1 | Cerrado | Analizar el menú de Techtree y el lector de Relitree. Definir separación entre datos, posiciones, idiomas y artículos en agentes.md. |
| 00.2 | Cerrado | Angular standalone, compilador de contenido en Python, favicon raíz y flujo de CI/Pages. |
| 00.3 | Cerrado | Mantener un registro por molécula y reacción. Resolver todos los IDs, roles y fuentes en el compilador. Agua como caso de ficha estructural. |
| 00.4 | Cerrado | Visor de cuatro zonas, trazos y entidades seleccionables, zoom, arrastre, búsqueda y ficha. |
| 00.5 | Cerrado | Enciclopedia navegable por secciones y enlazada a los objetos. Dos artículos piloto y un esquema original. |
| 00.6 | Cerrado | Compilación y publicación correctas en [Actions](https://github.com/AlejandroPico/Metaboltree/actions/runs/46353966092). Comprobadas selección de reacción, ficha del agua y lectura en [Pages](https://alejandropico.github.io/Metaboltree/). Los datos generados se publican bajo rutas con hash para emparejar la web con su catálogo. |

## 01 · Inventario y control de la lámina

| ID | Estado | Entrega y criterio |
| --- | --- | --- |
| 01.1 | Revisión | Identificada la lámina Roche, parte 1. Hay [una copia de 13.659 × 9.574 píxeles](https://github.com/usnish/biochemical-pathways-poster/blob/master/README.md). Queda cotejar la edición exacta y el recorte del JPG aportado con el original. |
| 01.2 | Pendiente | Identificar el libro o documento de la Figura 16.13. Registrar sus categorías y cómo se corresponden con la lámina principal. |
| 01.3 | Pendiente | Definir coordenadas normalizadas y cuadrícula de sectores de tamaño manejable. Preparar un listado con campos transcrito, cotejado, ilegible y fuera de lámina. |
| 01.4 | Pendiente | Inventariar símbolos, abreviaturas, flechas, compuestos, etiquetas de enzimas y variantes. Registrar denominadores por zona y tipo de elemento. |
| 01.5 | Pendiente | Cotejar coordenadas y trazos de un sector piloto con la referencia ampliada. Documentar diferencias entre diagramas, apariciones y entidades. |

## 02 · Metabolismo central y correspondencia gráfica

| ID | Estado | Entrega y criterio |
| --- | --- | --- |
| 02.1 | Pendiente | Cotejar glucólisis y puntos de entrada con el original. Añadir trazado de cofactores, anclas e intersecciones verificadas. |
| 02.2 | Pendiente | Cotejar destinos de piruvato y puentes a Krebs. Distinguir transporte, fermentación y oxidación según contexto. |
| 02.3 | Pendiente | Completar variantes y revisión por especie del ciclo de Krebs. Añadir respiración y oxidación de quinonas como lotes conectados. |
| 02.4 | Pendiente | Desglosar Calvin en fijación, reducción y regeneración de pentosas. Registrar cada enzima y las cantidades en contexto. |
| 02.5 | Pendiente | Incorporar gluconeogénesis, vía de las pentosas fosfato, glucógeno y almidón por cuatro sublotes con pruebas de anclaje. |
| 02.6 | Pendiente | Incorporar galactosa, fructosa, sacarosa, celulosa, aminoazúcares e interconversiones de azúcares. |
| 02.7 | Pendiente | Auditar equivalencia gráfica del bloque completo y cuadrar sustratos, productos, estados y cobertura. |

## 03 · Resto de familias y ampliación de atlas

| ID | Estado | Entrega y criterio |
| --- | --- | --- |
| 03.1 | Pendiente | Ácidos grasos, síntesis y degradación. Trazar entradas, salidas y conexiones con Krebs. |
| 03.2 | Pendiente | Lípidos complejos, glicerofosfolípidos, esfingolípidos y esteroles. Abrir un sublote por familia. |
| 03.3 | Pendiente | Aminoácidos aromáticos, del aspartato y ramificados. Un sector comprobado por sublote. |
| 03.4 | Pendiente | Aminoácidos del glutamato, aminoácidos pequeños y ciclo de la urea. Revisar conexiones cruzadas. |
| 03.5 | Pendiente | Purinas, pirimidinas, síntesis, rescate y degradación. Separar cada familia y contexto. |
| 03.6 | Pendiente | Porfirinas, clorofilas, corrinoides, vitaminas y cofactores. Resolver clases y compuestos individuales. |
| 03.7 | Pendiente | Sectores microbianos, vegetales y otros del inventario. Definir el alcance por organismo y ruta a partir de referencias. |
| 03.8 | Pendiente | Revisar todos los sectores inventariados, repetir el cotejo sobre zonas densas y documentar las lagunas. |
| 03.9 | Pendiente | Diseñar ampliaciones fuera de la lámina con su propia procedencia y registro de cobertura. |

## 04 · Datos moleculares, servicio editorial y rendimiento

| ID | Estado | Entrega y criterio |
| --- | --- | --- |
| 04.1 | Pendiente | Documentar y versionar el esquema de especies, carga, estereoquímica, métodos, condiciones, licencias y mapeo de sinónimos. |
| 04.2 | Pendiente | Implementar importador editorial de PubChem con caché, cuota, identificadores exigidos, selección de propiedades, mapeo revisable y registro de cambios. |
| 04.3 | Pendiente | Cotejar Rhea y ChEBI por lote, con dirección, balance, identificadores de especie y fuentes a nivel de registro. |
| 04.4 | Pendiente | Completar estructuras del bloque central y revisar fichas por molécula. Descriptores ambiguos quedan con nota de procedencia. |
| 04.5 | Pendiente | Añadir filtros de masa, composición, clase, estado, ruta y propiedades verificadas. Comprobar unidades y condiciones. |
| 04.6 | Pendiente | Preparar contrato con Molecular. Validar intercambio de SMILES, enlace profundo y grafo atómico en agua y dos estructuras estereoquímicas. |
| 04.7 | Pendiente | Particionar geometría y catálogos por sector. Medir carga y memoria en móvil y 4K. Conservar renderizado DOM accesible mediante un índice paralelo si se introduce otra tecnología gráfica. |

## 05 · Enciclopedia

Cada lote editorial tendrá ID del artículo, responsable, idioma, borrador, revisión de hechos, verificación de figuras, revisión en el visor y estado de publicación. Marcar una ficha completa únicamente cuando se hayan verificado sus secciones y fuentes. Publicar capítulos por entregas si una entrada alcanza una extensión difícil de revisar de una vez.

| ID | Estado | Entrega y criterio |
| --- | --- | --- |
| 05.1 | Pendiente | Definir plantillas diferenciadas de molécula, ruta y reacción, con bibliografía, introducción, secciones técnicas y figuras con crédito. |
| 05.2 | Pendiente | Expandir el artículo del agua y cubrir moléculas centrales. Probar una revisión por entregas con referencias y figuras. |
| 05.3 | Pendiente | Expandir artículos marco de glucólisis, piruvato, Krebs y Calvin. Añadir capítulos y navegación interna extensa. |
| 05.4 | Pendiente | Completar artículos para las entidades y reacciones de 02. Registrar por bloque el conjunto total y cuántos textos tienen revisión completa. |
| 05.5 | Pendiente | Repetir publicación por familias de 03. Incorporar diagramas originales, material reutilizable y revisiones por especie. |
| 05.6 | Pendiente | Indexación de texto completo, cortes por idioma y familia, enlaces persistentes a capítulos y verificación de carga a escala de millones de palabras. |
| 05.7 | Pendiente | Mejorar lector con ajustes tipográficos, índice plegable y ficha lateral en escritorio. Comprobar navegación móvil por secciones. |
| 05.8 | Pendiente | Primer idioma adicional, inventario de cobertura editorial y revisión de fallback, glosario y convenciones de nombre. |

## 06 · Visualizaciones y publicación continua

| ID | Estado | Entrega y criterio |
| --- | --- | --- |
| 06.1 | Pendiente | Completar paridad de navegación con Techtree y comprobar interacción con lector, accesos compartidos, historia y zoom a 1080p, 4K y móvil. |
| 06.2 | Pendiente | Añadir vista radial al ojo cuando se solicite. Mantener IDs, fichas, filtros y enlaces. |
| 06.3 | Pendiente | Seleccionar otras vistas con el usuario y fijar reglas de traducción entre vistas y estados. |
| 06.4 | Pendiente | Verificar accesibilidad con teclado y lector de pantalla, contraste y rendimiento de un catálogo completo. |
| 06.5 | Pendiente | Preparar instalación PWA, actualización controlada y funcionamiento sin conexión por paquetes, si pasa a formar parte del alcance. |
| 06.6 | Pendiente | Automatizar verificación de enlaces, medios, contratos y publicación a partir de main. |

## Historial

| Fecha | Versión | Resultado |
| --- | --- | --- |
| 2026-11-30 | 0.1.0 | Primer visor, catálogo, locales, enciclopedia piloto, flujo de compilación y plan de transcripción. |
