# NumeriLab

Plataforma académica de métodos numéricos para UNMSM / FIEE. Implementación basada en la maqueta `NumeriLab_Maqueta_Frontend` y los requisitos de `NumeriLab_Pautas_Desarrollo.md`. Conserva el estilo guinda, blanco y dorado y los tres módulos.

## Abrir localmente

Con Node.js 24, desde esta carpeta:

```sh
npm start
```

Abre http://127.0.0.1:4173. No hace falta `npm install`. Detén el servidor con Ctrl+C. No abras `index.html` mediante doble clic: los módulos JavaScript necesitan HTTP. El servidor incluido solo sirve archivos para desarrollo; no participa en los cálculos.

## Qué está implementado

1. **Calculadora:** bisección, Newton-Raphson, secante, Lagrange baricéntrico, spline cúbico natural, mínimos cuadrados lineales, trapecio compuesto, Simpson 1/3 compuesto, Euler y RK4. Formularios específicos, ejemplos, validación, tablas, gráficos SVG y exportación CSV.
2. **CSV / XLSX:** lectura local, selección de hoja y columnas, vista previa, validación numérica y ordenación. Grupo A: interpolación y ajuste con puntos reservados opcionales. Grupo B: Euler/RK4 con ecuación y condición inicial explícitas, comparación en tiempos observados y con h/2. Nunca se construye un ranking que mezcle ambos grupos.
3. **Simulador térmico:** parámetros en °C y segundos, Euler/RK4, referencia analítica, errores y convergencia con h, h/2, h/4. Mediciones compartidas con el módulo de archivos, Lagrange, spline y ajuste de k/T₀ mediante mínimos cuadrados en escala logarítmica.

Todos reutilizan `src/methods/`. Los gráficos se generan a partir de los resultados; la portada también contiene un ejemplo calculado. Los valores exactos de cada punto marcado se pueden consultar al pasar el cursor y en las tablas asociadas.

## Entradas y convenciones

- Funciones: multiplicación explícita `2*x`, potencia `x^2` o `x**2`, funciones `sin`, `cos`, `tan`, `exp`, `log`/`ln`, `sqrt`, `abs`, constantes `pi`, `e`. Ángulos en radianes. Raíces/integración usan `x`; las EDO usan `t,y`. No se utiliza `eval` ni `Function`.
- Formularios: punto decimal. Puntos manuales: una fila `x,y` por nodo, sin cabecera.
- Archivos: primera fila con encabezados únicos. CSV UTF-8 separado por coma, punto y coma o tabulación; admite campos entre comillas, comillas escapadas y saltos de línea dentro de campos. Con punto y coma se admite coma decimal. Filas completamente vacías se omiten; celdas vacías en columnas seleccionadas producen error.
- XLSX: elige hoja; solo valores almacenados, sin ejecutar macros ni recalcular fórmulas. Usa números explícitos y convierte las fechas a una unidad numérica de tiempo antes de cargar. `.xls` no se admite en esta versión.
- Se ordenan los puntos por x, se notifica la ordenación y se rechazan abscisas repetidas. Máximo 2000 filas, 100 columnas y 5 MB por archivo. Lagrange admite hasta 30 nodos de construcción; con más nodos queda deshabilitado en el comparador.
- Máximo 1000 iteraciones para raíces y 10 000 subintervalos/pasos para integración/EDO. El simulador necesita que también h/4 respete el límite de pasos. La comparación EDO debe respetarlo también con h/2.
- Se calculan valores `Number` de doble precisión y se muestran hasta 8 cifras significativas (7 en notación científica). La exportación conserva la precisión disponible. Tablas en pantalla: primeras 300 filas; CSV de procedimientos y simulación: todas las filas. Gráficos largos: hasta unos 1000 puntos por serie.

## Interpretación y límites

Bisección presupone continuidad; un cambio de signo no prueba esa propiedad. Su semiancho es una cota solo bajo las hipótesis del método. Newton y secante reportan cambio entre aproximaciones y residuo, no un error exacto. Si no se alcanza el criterio, se muestra explícitamente.

Los splines son **naturales** y no extrapolan. El ajuste manual es **lineal**; no se seleccionan automáticamente grados de polinomio. Lagrange puede oscilar y ser sensible al redondeo, incluso dentro del límite de nodos. Las curvas muestrean la función: no garantizan detectar todas sus singularidades u oscilaciones.

El grupo A reserva, por defecto, uno de cada tres puntos interiores, manteniendo los extremos como nodos. MAE/RMSE se miden solo en esa reserva. Sin reserva se etiquetan como residuos de construcción. La división determinista es didáctica y no sustituye validación experimental o cruzada.

El grupo B mide discrepancias con observaciones; no las denomina error exacto ni confunde el error del modelo con el de discretización. Se acorta el paso en cada tiempo medido. Los tiempos de ejecución son una sola medición, excluyen el dibujo y no sirven para sacar conclusiones de microdiferencias. La complejidad excluye la ordenación común O(n log n) y se distingue del orden de convergencia.

El modelo térmico supone temperatura uniforme, ambiente fijo y ausencia de fuentes de calor. El ajuste usa `ln|T−Ta| = a−kt`, estima `T0=Ta±exp(a)` y exige temperaturas al mismo lado del ambiente y k positiva. Minimiza residuos logarítmicos; el RMSE mostrado está en °C sobre esos mismos datos. Los ejemplos son sintéticos, sin ruido; no representan ensayos físicos ni resultados experimentales.

## Pruebas y documentación

```sh
npm test
node scripts/reference-results.js
```

Las pruebas usan `node:test`, sin dependencias: referencias analíticas, valores manuales, continuidad C1/C2 de splines, no convergencia, expresiones no válidas, CSV y un libro XLSX real creado en memoria. El segundo comando genera `docs/resultados-referencia.json` con cálculos reproducibles.

- [Fichas funcionales de los diez métodos](docs/FICHAS_METODOS.md).
- [Registro de verificación y pendientes](docs/VERIFICACION.md).
- Ejemplos en `examples/`; ambos también se cargan con botones de la aplicación.

## Desplegar en Vercel sin GitHub

El proyecto es estático: no necesita backend ni variables de entorno. `vercel.json` selecciona el preset Other, ejecuta `npm run build` y publica únicamente `dist/`.

```sh
npm run build
npx --yes vercel@latest login
npx --yes vercel@latest --prod
```

El build ejecuta las 17 pruebas, comprueba la sintaxis y las importaciones, y copia una lista explícita de recursos públicos. Los archivos de documentación, pruebas, configuración y credenciales no forman parte de `dist/`. `.vercelignore` también limita los archivos enviados al servicio de construcción. `.vercel/` y `.env*` están excluidos de Git; no copies tokens al código ni a la configuración del despliegue.

La primera ejecución enlaza la carpeta con un proyecto de tu cuenta de Vercel. La CLI guarda los identificadores de proyecto localmente en `.vercel/`, y gestiona la sesión de inicio fuera de la aplicación. Para futuras actualizaciones, repite `npx --yes vercel@latest --prod` desde esta carpeta. No hace falta conectar GitHub.

Los datos CSV/XLSX que un visitante carga en la aplicación siguen procesándose en su navegador; no se envían al alojamiento.

## Publicación alternativa en GitHub Pages

Los recursos usan rutas relativas y se incluye `.nojekyll`. GitHub Pages sigue siendo una alternativa compatible, aunque no se requiere GitHub para Vercel.

1. Sube el contenido de esta carpeta a tu repositorio de GitHub, conservando `index.html` en la raíz.
2. En **Settings → Pages**, selecciona **Deploy from a branch**, la rama con los archivos y la carpeta **/(root)**.
3. Guarda y comprueba el enlace que GitHub entregue. Prueba los tres módulos, carga ambos formatos y revisa la descarga CSV en el enlace público.

No se requiere backend, compilación ni secretos. Los datos cargados y cálculos se mantienen en memoria del navegador y se pierden al recargar; no se envían a servicios externos.

## Identidad, dependencias y fuentes

Se conserva identificación institucional en texto. Los símbolos ilustrativos de la maqueta se retiraron; quedan pendientes los emblemas auténticos y la autorización para incorporarlos. El artículo IEEE no se modificó ni se presenta como validado.

SheetJS CE **0.20.3**, descargado de su [distribución oficial](https://docs.sheetjs.com/docs/getting-started/installation/standalone/), está incluido en `vendor/` con su licencia Apache 2.0. No se carga desde una CDN durante el uso. Los demás algoritmos, el parser restringido y los gráficos SVG están implementados en el proyecto.

Referencias para contrastar fórmulas: [material de métodos numéricos de ETH Zürich](https://people.math.ethz.ch/~grsam/NCSE20/NumCSE_Lecture_Document.pdf), [EDO y métodos de un paso de UBC](https://www.cs.ubc.ca/~ascher/520/chap16.pdf). Publicación estática: [documentación oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
