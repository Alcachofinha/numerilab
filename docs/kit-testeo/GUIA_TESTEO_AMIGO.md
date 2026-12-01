# NumeriLab · Guía de pruebas manuales

**Aplicación:** https://numerilab.vercel.app  
**Preparada:** 6 de noviembre de 2026  
**Objetivo:** comprobar todos los apartados desde el punto de vista del usuario. No necesitas programar.  
**Duración orientativa:** 60–90 minutos en PC y 20–30 minutos adicionales en celular.

Esta guía contiene pruebas por ejecutar. Sus casillas no significan que ya hayan sido aprobadas. Si encuentras una diferencia, regístrala aunque el resto funcione.

## 1. Preparación y registro

1. Abre el enlace en una ventana privada/incógnita para comprobar acceso sin cuenta de Vercel.
2. Anota fecha, navegador y versión, sistema operativo y dispositivo. Usa datos de ejemplo, nunca contraseñas ni información personal.
3. Descarga y descomprime el paquete de pruebas que acompaña esta guía. La carpeta `archivos/` contiene CSV válidos e inválidos y un XLSX de dos hojas.
4. Ejecuta los casos en orden. En cada uno marca **OK**, **FALLÓ**, **BLOQUEADO** o **NO PROBADO** en `RESULTADOS.md`.
5. Antes de cada prueba negativa, restablece el ejemplo o vuelve a cargar el archivo indicado. Después del error, prueba una entrada válida para confirmar que la app se recupera.

**Cómo comparar números:** usa punto decimal en los formularios. `1e-6` significa 0.000001. Acepta diferencias de hasta 0.000001 en los resultados habituales, salvo que se indique otra tolerancia. Un número como `1e-14` puede considerarse prácticamente cero para estas pruebas. Los tiempos de cálculo varían entre dispositivos y pueden mostrarse como 0 ms; eso no es un fallo.

## 2. Inicio, navegación e identidad

| ID | Acción | Resultado esperado |
|---|---|---|
| IN-01 | Abrir el enlace en incógnito. | Aparece NumeriLab sin pedir cuenta ni mostrar errores de acceso. |
| IN-02 | Revisar la cabecera. | Escudo UNMSM junto al nombre de la universidad y logo FIEE junto al de la facultad; imágenes completas, proporcionadas y sin superponerse al título. |
| IN-03 | Pulsar Inicio, Métodos, CSV / Excel y Simulador. | Cada botón muestra su apartado; el menú señala el activo. No aparecen paneles de otros módulos mezclados. |
| IN-04 | En Inicio pulsar cada botón “Abrir…”. | Se abre el módulo correspondiente. |
| IN-05 | En Inicio pulsar “Simpson 1/3” en la lista de métodos. | Abre Métodos con Simpson seleccionado y sus campos específicos. |
| IN-06 | Abrir directamente `https://numerilab.vercel.app/#simulador`; recargar. | Se abre el simulador, sin error 404. Los datos calculados no necesitan conservarse tras recargar. |
| IN-07 | Pulsar Atrás/Adelante del navegador tras cambiar de apartado. | La sección y el menú permanecen coherentes con la dirección. |
| IN-08 | Pulsar los nombres institucionales de la cabecera. | Abren los sitios institucionales en otra pestaña y dejan NumeriLab disponible. |

## 3. Calculadora: los diez métodos

Para **cada fila**: entra en Métodos, selecciona el algoritmo, introduce todos los datos indicados y pulsa **Calcular**. Comprueba resultado, tabla, gráfico y descarga. En raíces usa tolerancia `0.000001` y máximo `100`, salvo indicación distinta.

Los puntos se escriben **sin cabecera**, una pareja por línea. Por ejemplo, `0,1 / 1,2 / 2,5` significa tres líneas, sustituyendo cada `/` por un salto de línea.

| ID | Método y entradas | Resultado esperado y detalle a revisar |
|---|---|---|
| MT-01 | Bisección: f=`x^2-2`, a=1, b=2. | Raíz ≈1.41421356, diferencia ≤0.000001. Tabla con intervalos, punto medio y semiancho; gráfico de función y convergencia. Indica que alcanzó el criterio. |
| MT-02 | Newton-Raphson: f=`x^2-2`, derivada=`2*x`, x₀=1. | Raíz ≈1.41421356. Primera actualización x=1.5; aparecen derivada, cambios y primera tangente. |
| MT-03 | Secante: f=`x^2-2`, x₀=1, x₁=2. | Raíz ≈1.41421356. Primera nueva aproximación ≈1.33333333; tabla con dos puntos previos y cambios. |
| MT-04 | Lagrange: puntos `0,1 / 1,2 / 2,5`; evaluar en 1.5. | Valor=3.25. Tabla de bases Lᵢ y contribuciones; las contribuciones suman 3.25. Curva pasa por los nodos. |
| MT-05 | Splines cúbicos: `0,0 / 1,1 / 2,0`; evaluar en 0.5. | Valor=0.6875. Dos tramos con coeficientes a,b,c,d. Curva suave y nodos visibles. |
| MT-06 | Mínimos cuadrados: `0,2 / 1,5 / 2,8 / 3,11`; evaluar en 1.5. | Valor=6.5; recta y=2+3x, RMSE≈0, R²≈1. Tabla y gráfico de residuos cercanos a cero. |
| MT-07 | Trapecio: f=`x^2`, a=0, b=1, n=10. | Integral=0.335; h=0.1; 10 tramos, contribuciones y acumulado. Área sombreada por trapecios. |
| MT-08 | Simpson 1/3: f=`x^2`, a=0, b=1, n=10. | Integral≈0.33333333; h=0.1; 5 paneles, no 10. Tabla con tres evaluaciones por panel. |
| MT-09 | Euler: f(t,y)=`y`, t₀=0, y₀=1, final=0.1, h=0.1. | Valor final=1.1, un paso, k₁=1. Advierte que no se especificó referencia para calcular error exacto. |
| MT-10 | Runge-Kutta 4: mismos datos que MT-09. | Valor≈1.1051708333; un paso. k₁=1, k₂=1.05, k₃=1.0525, k₄=1.10525. |

### Comportamiento compartido

| ID | Acción | Resultado esperado |
|---|---|---|
| MT-11 | Tras calcular, modificar cualquier entrada. | Se retiran los resultados anteriores y se pide recalcular. |
| MT-12 | Modificar datos y pulsar “Restablecer ejemplo”. | Vuelven los valores de ejemplo propios del método; desaparece el resultado anterior. |
| MT-13 | Descargar CSV de cada familia: raíces, datos, integración y EDO. | Archivos legibles, cabeceras pertinentes y valores correspondientes al cálculo. El archivo puede tener más decimales que la pantalla. |
| MT-14 | Euler con f=`2`, t₀=0, y₀=1, final=1, h=0.3; repetir en RK4. | Ambos terminan en t=1, y=3; cuatro pasos y último h efectivo=0.1. |
| MT-15 | Euler con f=`2`, t₀=0, y₀=1, final=4, h=0.01; descargar CSV. | 400 pasos, final=9. Pantalla muestra primeras 300 filas con aviso; CSV contiene 400 filas de datos más cabecera. |

### Errores, límites y expresiones

Un caso negativo pasa si se bloquea la operación con un mensaje comprensible, incluido un aviso de validación del navegador. No debe quedar un resultado anterior presentado como si correspondiera a los nuevos datos.

| ID | Entrada o acción | Resultado esperado |
|---|---|---|
| ER-01 | Bisección f=`x^2+1`, a=−1,b=1. | Rechaza por falta de signos opuestos. |
| ER-02 | Bisección f=`x^2-2`, a=1,b=2, máximo=1. | Muestra aproximación y aviso de que NO alcanzó la tolerancia. |
| ER-03 | Newton f=`x^2+1`, derivada=`2*x`, x₀=0. | Error de derivada nula; interfaz operativa. |
| ER-04 | Secante f=`x^2`, x₀=−1,x₁=1. | Error de denominador cero. |
| ER-05 | Lagrange con `0,1 / 0,2 / 1,3`; repetir en spline y ajuste. | Rechaza coordenadas x repetidas. |
| ER-06 | Spline con puntos de MT-05 y evaluación x=3. | Rechaza evaluación fuera del intervalo. |
| ER-07 | Lagrange con puntos de MT-04 y evaluación x=3. | Calcula 10 y advierte extrapolación. |
| ER-08 | Simpson con n=3. | Rechaza n impar. |
| ER-09 | Trapecio con a=1,b=0; luego n=0 y luego n=2.5. | Rechaza los tres casos. |
| ER-10 | Euler/RK4 con h=0 o negativo; luego final=t₀. | Rechaza cada caso. |
| ER-11 | Euler final=1,h=0.00001,t₀=0. | Rechaza por superar 10 000 pasos, sin congelar la página. |
| ER-12 | Vaciar un campo obligatorio y calcular. | Pide completarlo; no interpreta silenciosamente un vacío como dato válido. |
| ER-13 | Trapecio con `sin(x)`, a=0,b=`3.141592653589793`, n=100. | Integral≈1.9998355; acepta funciones y radianes. Tolerancia para este valor: 0.000001. |
| ER-14 | Usar `2x`, `sqrt(-1)` y `alert(1)` como función, una a la vez. | Rechaza multiplicación implícita, dominio inválido y símbolo no permitido. `alert(1)` no debe abrir ninguna alerta ejecutada por la expresión. |
| ER-15 | Mínimos cuadrados con `0,2 / 1,2 / 2,2`. | Recta constante, RMSE≈0 y R² indicado como no definido/“—”; no debe inventar R²=1. |

## 4. CSV y Excel: lectura y columnas

Los archivos indicados están en `archivos/` del paquete. No hace falta generarlos manualmente.

| ID | Acción | Resultado esperado |
|---|---|---|
| AR-01 | Recargar la aplicación y abrir CSV / Excel sin cargar nada. | Comparar deshabilitado. |
| AR-02 | Cargar `datos_interpolacion.csv` usando el selector. | 9 pares válidos, columnas x/y y vista previa de las primeras 8 filas. |
| AR-03 | Arrastrar el mismo CSV a la zona de carga de Inicio; repetir en CSV / Excel. | Ambos caminos cargan el archivo y permiten analizarlo. |
| AR-04 | Volver a seleccionar el mismo archivo; luego cancelar el selector sin elegir otro. | La recarga del mismo archivo funciona; cancelar no bloquea la aplicación. |
| AR-05 | Cargar `datos_ejemplo.xlsx`. Elegir hoja Temperatura y luego Interpolacion. | 11 pares térmicos y 9 pares de interpolación respectivamente; columnas y vista previa se actualizan. |
| AR-06 | Elegir la misma columna para x e y. | Mensaje de columnas distintas y Comparar deshabilitado. |
| AR-07 | Cargar `desordenados.csv`. | Ordena por x y lo informa; no altera la asociación entre cada x y su y. |
| AR-08 | Cargar `decimal_coma.csv`. | Interpreta separador `;` y coma decimal: (0,1), (0.5,1.25), (1,2), (1.5,3.25). |
| AR-09 | Cargar `texto_citado.csv`, seleccionar x/y. | Lee nota con comas, comillas y salto de línea sin desplazar columnas. |
| AR-10 | Cargar por separado `duplicados.csv`, `vacios.csv`, `no_numericos.csv`. | Rechaza x duplicada, celda vacía o texto en columna numérica, con un mensaje identificable. |
| AR-11 | Cargar `cabecera_repetida.csv` y `comillas_incompletas.csv`. | Rechaza cabecera duplicada y CSV mal formado. |
| AR-12 | Arrastrar `formato_no_admitido.txt`. | Rechaza formato; solo se admiten CSV y XLSX. No se exige soporte XLS. |
| AR-13 | Cargar `exceso_filas.csv`. | Rechaza 2001 filas de datos; el máximo es 2000. |
| AR-14 | Cargar un archivo inválido después de calcular con uno válido. | No permite seguir comparando los datos anteriores como si fueran del archivo nuevo. Volver a cargar uno válido recupera el flujo. |

## 5. Comparador: grupo A (aproximación y ajuste)

Base para estos casos: pulsa **Ejemplo de datos**, elige **A · Aproximación y ajuste de datos**, marca los tres métodos y activa **Reservar puntos de validación**.

| ID | Acción | Resultado esperado |
|---|---|---|
| CA-01 | Comparar con la configuración base. | 6 puntos de construcción y 3 de validación; tres curvas, tabla de métricas y residuos. |
| CA-02 | Revisar RMSE de CA-01. | Lagrange <0.0000000001; spline≈0.067597154; mínimos cuadrados≈1.0897247. Acepta diferencia de 0.000001 en los dos últimos. |
| CA-03 | Desactivar reserva y comparar. | Advierte que son residuos sobre los mismos datos de construcción. Lagrange y spline cerca de cero no se presentan como prueba de generalización. |
| CA-04 | Dejar solo Splines marcado. | Solo se calculan métricas y curva de ese método, además de los puntos de referencia. |
| CA-05 | Desmarcar todos y comparar. | Pide elegir al menos un método. |
| CA-06 | Cargar `tres_puntos.csv` con reserva activa; luego desactivarla. | Con reserva rechaza por cantidad insuficiente; sin reserva permite comparar. |
| CA-07 | Cargar `muchos_nodos.csv` y desactivar reserva. | Lagrange queda deshabilitado por 31 nodos; spline y ajuste siguen disponibles. |
| CA-08 | Cambiar método, reserva, columna u hoja después de calcular. | Se invalida el resultado previo y se requiere ejecutar nuevamente. |
| CA-09 | Descargar métricas CSV. | Contiene nombres y métricas de los métodos seleccionados. Esta descarga es de métricas, no de toda la tabla de residuos. |

## 6. Comparador: grupo B (EDO)

Base: pulsa **Ejemplo térmico**, selecciona **B · Solución de ecuaciones diferenciales**, escribe modelo `-0.08*(y-20)`, y₀=`90`, h=`0.5`, y marca Euler y RK4.

| ID | Acción | Resultado esperado |
|---|---|---|
| CB-01 | Comparar. | Solo Euler y RK4 como métodos; gráfico con mediciones y tabla de MAE, RMSE(h), RMSE(h/2), pasos y órdenes. |
| CB-02 | Revisar métricas de CB-01. | Euler RMSE(h)≈0.33583656 y RMSE(h/2)≈0.16689549; tolerancia 0.000001. RK4 RMSE(h)<0.000001 y disminuye con h/2. |
| CB-03 | Revisar textos. | Se aclara que se compara con mediciones, no necesariamente con una solución exacta. Orden global O(h)/O(h⁴) separado de costo O(N). |
| CB-04 | Seleccionar solo RK4; luego ninguno. | Solo RK4 se muestra; sin selección aparece un error. |
| CB-05 | Vaciar el modelo; luego escribir `noexiste(t)`. | No calcula sin modelo válido; una tabla sola no define la EDO. |
| CB-06 | Cargar `tiempos_irregulares.csv`; modelo=`2`, y₀=1,h=0.2. | Ambas soluciones coinciden con (0,1),(0.35,1.7),(1,3), residuos <0.000001. Los pasos se acortan al llegar a cada tiempo medido. |
| CB-07 | Cambiar entre A y B. | No mezcla los cinco métodos en un ranking común ni arrastra métricas incompatibles. |

## 7. Simulador térmico

Base: T₀=`90`, Tₐ=`20`, k=`0.08`, final=`50`, h=`0.5`; marcar Euler y RK4. Restablece estos valores manualmente antes de cada caso que diga “base”.

| ID | Acción | Resultado esperado |
|---|---|---|
| SI-01 | Ejecutar con la base. | Aparecen referencia analítica, Euler y RK4; las curvas descienden hacia 20 °C. |
| SI-02 | Revisar resumen y tabla. | Referencia final≈21.28209472 °C; Euler final≈21.18092236 °C; RK4 final≈21.28209484 °C. Error máximo Euler≈0.5237907 °C; RK4<0.000001 °C. |
| SI-03 | Revisar convergencia de la base. | Filas h=0.5,0.25,0.125 con 100,200,400 pasos. Error final Euler≈0.10117237,0.05093846,0.02555599. RK4≈1.131155e-7,6.952789e-9,4.309477e-10; admite 5% de diferencia relativa en estos errores diminutos. Órdenes próximos a 1 y 4. |
| SI-04 | Desmarcar Euler y ejecutar; luego dejar solo Euler. | Gráfico y columnas muestran el método elegido y conservan la referencia analítica. |
| SI-05 | Desmarcar ambos. | Pide seleccionar al menos un método. |
| SI-06 | Cambiar un parámetro tras calcular. | Solicita ejecutar de nuevo y no mantiene resultados antiguos como actuales. |
| SI-07 | T₀=20,Tₐ=20, resto base. | Temperatura constante=20, errores cero; orden observado puede aparecer “—”. |
| SI-08 | T₀=10,Tₐ=20, resto base. | La temperatura aumenta hacia el ambiente; referencia final≈19.81684361. |
| SI-09 | k=0 o negativo; luego h=0 y tiempo final=0. | Bloquea cada entrada inválida. |
| SI-10 | T₀=90,Tₐ=20,k=1,final=4,h=2. | Advierte posible inestabilidad de Euler. Oscilaciones con ese paso son una advertencia numérica, no un resultado físico fiable. |
| SI-11 | Base con h=0.0001. | Rechaza exceso de pasos sin congelarse. La verificación incluye también h/4. |
| SI-12 | Base con final=1,h=0.3. | Llega a t=1 con último paso acortado. |
| SI-13 | Descargar CSV de la base. | 101 filas de datos (incluye t=0) más cabecera; tiempos, soluciones y errores con unidades identificables. |

## 8. Mediciones y calibración térmica

| ID | Acción | Resultado esperado |
|---|---|---|
| ME-01 | Recargar, abrir Simulador y pulsar “Analizar datos cargados” sin cargar archivo. | Solicita cargar datos primero. |
| ME-02 | Con ambiente=20, pulsar “Ejemplo térmico” dentro del simulador. | Ajusta k≈0.08 y T₀≈90; RMSE<0.000001 °C. Curvas de ajuste térmico, spline y Lagrange junto a mediciones. |
| ME-03 | Pulsar “Usar parámetros ajustados y simular”. | Actualiza T₀, k y tiempo final=50 y ejecuta la simulación. |
| ME-04 | Cargar `datos_temperatura.csv` en CSV / Excel, seleccionar tiempo/temperatura; volver al simulador y analizar con ambiente=20. | Reutiliza las columnas elegidas; reproduce el ajuste del ejemplo. |
| ME-05 | Cargar `temperaturas_incompatibles.csv`; analizar con ambiente=20. | Rechaza valores que llegan al ambiente o lo cruzan en este ajuste logarítmico. |
| ME-06 | Después de un ajuste cambiar el ambiente o cargar otro archivo. | Se retira el análisis previo y hay que volver a analizar. |
| ME-07 | Leer la explicación del ajuste y supuestos. | Indica mínimos cuadrados en ln\|T−Tₐ\|, RMSE de ajuste en °C, ambiente constante y necesidad de validación física. No llama “medición real” al ejemplo sintético. |

## 9. Celular, teclado y recuperación

Repite al menos IN-01/02/03, MT-01/08/10, AR-02/05, CA-01, CB-01 y SI-01 en un celular real. Si no tienes uno, usa la vista adaptable del navegador y registra que fue emulación.

| ID | Acción | Resultado esperado |
|---|---|---|
| UX-01 | Usar anchos aproximados de 360–390 px, 768 px y escritorio. | Logos, etiquetas y botones legibles; no se superponen ni se cortan. |
| UX-02 | Revisar una tabla extensa y el gráfico en celular. | La tabla permite desplazamiento horizontal propio; la página completa no se desborda. Gráfico y leyenda caben. |
| UX-03 | Ampliar al 200% en PC y girar el celular. | Se reacomoda el contenido; botones y campos siguen accesibles. |
| UX-04 | Recorrer con Tab y Shift+Tab, activar botones con Enter y casillas con Espacio. | Foco visible y controles utilizables sin ratón. Comprobar también “Saltar al contenido”; reportar si envía a una sección equivocada. |
| UX-05 | Descargar CSV desde celular. | El navegador ofrece guardar/abrir el archivo; no se pierde la página. |
| UX-06 | Tras tres entradas inválidas consecutivas, introducir una válida. | Se recupera sin tener que cerrar la aplicación. |
| UX-07 | Abrir en otro navegador y repetir la prueba rápida de los tres módulos. | Mismos resultados dentro de las tolerancias; tiempos de cálculo pueden variar. |
| UX-08 | Recargar después de cargar datos y calcular. | Se reinicia la sesión en memoria. La falta de persistencia es esperada en esta versión. |

## 10. Cómo reportar un problema

Copia esta plantilla por cada fallo. Si observas el mismo problema en varios casos, registra un reporte y enumera los IDs afectados.

```text
ID de reporte: BUG-001
Caso(s) de la guía:
Título breve:
Fecha/hora:
Dispositivo y sistema operativo:
Navegador y versión:
URL/apartado:
Pasos exactos para reproducir:
1.
2.
3.
Entradas/archivo usado:
Resultado esperado:
Resultado observado (incluye el mensaje exacto):
¿Se repite después de recargar?:
Impacto: Bloqueante / Alto / Medio / Bajo
Captura o grabación adjunta:
```

- **Bloqueante:** no se puede abrir la app o usar un módulo completo.
- **Alto:** resultado matemático incorrecto, lectura incorrecta de datos o resultado anterior presentado como actual.
- **Medio:** un flujo o validación falla, aunque existe otra forma de continuar.
- **Bajo:** detalle visual o texto que no impide trabajar.

Al finalizar, entrega `RESULTADOS.md`, los reportes y las capturas. Indica cuántos casos pasaron, fallaron, quedaron bloqueados o no se probaron. No marques como OK un caso bloqueado por otro error.

## 11. Criterio de cierre

La revisión puede considerarse satisfactoria cuando se probaron los diez métodos y los tres módulos, pasan los casos numéricos principales, se leen CSV/XLSX, se rechazan datos inválidos, funcionan las descargas y no quedan fallos bloqueantes ni resultados matemáticos incorrectos sin resolver. Registra por separado cualquier caso no probado en móvil.

No son fallos por sí mismos: ausencia de zoom en gráficos; no admitir XLS antiguo; perder datos al recargar; no extrapolar con spline; tiempos de cálculo variables; residuos minúsculos por redondeo; tablas limitadas a 300 filas visibles; comparación de métricas sin un “ganador” universal. Estos límites no justifican un cálculo incorrecto ni mensajes confusos.
