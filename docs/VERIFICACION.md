# Registro de verificación

Entrega local de implementación. Fecha de la sesión: 5 de noviembre de 2026 (America/Lima).

## Pruebas automatizadas

`npm test`: **17 pruebas aprobadas, 0 fallos**, con Node.js 24.11.1. Comprobación sintáctica `node --check` aprobada en los módulos de `src/`.

Cobertura comprobada:

- Parser: precedencia, unarios, exponentes, funciones, rechazo de código y dominio no finito.
- Raíces: las tres variantes recuperan √2; extremos exactos, denominadores nulos y falta de convergencia.
- Lagrange: reproducción de cúbico y suma de bases igual a uno; duplicados y límite de nodos.
- Spline natural: valores de nodos, S(0.5)=0.6875 para (0,0),(1,1),(2,0), continuidad C1/C2, bordes naturales y rechazo de extrapolación.
- Ajuste lineal: recuperación de recta, evaluación con abscisas desplazadas y R² indefinido para respuesta constante.
- Integración: integral de recta por trapecio, exactitud de Simpson en cúbicos, n impar/inválido y dominio.
- EDO: pasos conocidos, referencia exponencial, último paso acortado y límites.
- Enfriamiento: referencia analítica, órdenes al reducir h, advertencias de estabilidad, recuperación de k/T₀ y datos térmicos incompatibles.
- Comparación: separación entre nodos y reserva, rechazo de grupos incompatibles, tiempos observados no uniformes, MAE/RMSE.
- Archivos: UTF-8 con BOM, CSV citado/multilínea, tabulaciones, punto y coma, coma decimal, vacíos, duplicados, columnas incompatibles y exportación.
- XLSX: libro real de dos hojas en memoria, hoja con valores vacíos, tamaño/formato no admitidos y error del lector.

`node scripts/reference-results.js` produce resultados reales reproducibles y ejemplos CSV/XLSX. En el escenario T₀=90 °C, Tₐ=20 °C, k=0.08 s⁻¹, final=50 s:

| h (s) | Error final Euler (°C) | Error final RK4 (°C) |
|---|---:|---:|
| 0.5 | 0.10117237 | 1.131155e−7 |
| 0.25 | 0.05093846 | 6.952789e−9 |
| 0.125 | 0.025555993 | 4.309477e−10 |

Los valores completos se guardan en `resultados-referencia.json`. Son casos sintéticos, no ensayos experimentales. El orden observado de las dos reducciones es aproximadamente 0.99/1.00 para Euler y 4.02/4.01 para RK4.

## Revisión de interfaz

Verificada en el navegador integrado sobre un servidor HTTP local:

- Portada con las tres herramientas, identidad en texto y gráfico calculado.
- Los diez ejemplos manuales producen resultado, tabla y gráfico.
- Bisección incompatible muestra un error comprensible. Cambiar sus entradas retira los resultados anteriores y pide recalcular.
- Grupo A: 6 puntos de construcción y 3 de validación en el ejemplo y=1+x²; resultados de los tres métodos y residuos.
- Grupo B: Euler y RK4 con modelo térmico, métricas frente a mediciones sintéticas y h/2.
- Simulador: referencia, errores, tabla y convergencia; ajuste sintético recupera k=0.08 y T₀=90.
- Carga mediante selector de `datos_interpolacion.csv` y `datos_ejemplo.xlsx`; cambio a la hoja `Interpolacion`.
- Elegir la misma columna para ambos ejes deshabilita Comparar y muestra el motivo.
- Descarga real de `numerilab-procedimiento.csv` completada; lectura del archivo descargado comprobada.
- Revisión visual de escritorio y viewport móvil solicitado de 390×844 (ancho de contenido observado 375 por scrollbar). Sin desbordamiento horizontal de la página en simulación y comparación con resultados; tablas con desplazamiento propio.
- Sin avisos ni errores de consola registrados al cerrar la revisión.

Captura: `vista-previa.jpg`. Las pruebas automatizadas no sustituyen revisión en teléfonos físicos ni validación matemática de todo el dominio de entradas.

## Pendientes externos y límites de entrega

- Publicar en un repositorio GitHub identificado por el usuario y verificar su URL de Pages; esta carpeta no tenía Git ni remoto al comenzar. Se incluye `.nojekyll` y guía de publicación.
- Incorporar emblemas institucionales auténticos con autorización; se retiraron los símbolos de maqueta para no presentarlos como oficiales.
- El artículo IEEE encontrado en Descargas no fue modificado. Una actualización debe distinguir pruebas sintéticas de mediciones reales y citar únicamente resultados comprobados.
- No se hicieron ensayos con hardware, diagnóstico de rigidez, validación de modelos reales, pruebas exhaustivas en todos los navegadores ni auditoría completa de accesibilidad.
- No hay persistencia de sesiones, zoom de gráficos, métodos adaptativos ni regresión de grado seleccionable; no forman parte de esta primera implementación.
