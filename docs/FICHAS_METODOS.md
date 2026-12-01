# Fichas funcionales implementadas

Estas son las convenciones adoptadas para concretar la primera versión, no una afirmación de aprobación previa. Todos los campos numéricos son finitos. Los métodos se calculan sin redondeo intermedio y solo se redondean para mostrar.

## 1. Bisección

- **Objetivo / entradas:** raíz de f(x), extremos a<b, tolerancia positiva y máximo de iteraciones (1–1000).
- **Hipótesis:** función continua, evaluable y signos opuestos, salvo raíz en un extremo. La continuidad no se verifica automáticamente.
- **Algoritmo:** evaluar extremos; tomar m=a+(b−a)/2; guardar fila; si f(m)=0 o (b−a)/2≤tol, parar; conservar el subintervalo con cambio de signo. Detener ante estancamiento de precisión o límite y marcar no convergente.
- **Tabla:** i, a, b, m, f(m), semiancho. **Gráficos:** función y aproximación; semiancho por iteración.
- **Salida:** raíz aproximada, residuo |f(m)|, cota condicional y estado. Raíz inicial exacta: cero iteraciones.
- **Prueba:** x²−2 en [1,2], tol=1e−10 → √2 con diferencia <1e−9.

## 2. Newton-Raphson

- **Entradas:** f(x), derivada escrita f′(x), x₀, tolerancia y máximo.
- **Validaciones:** expresiones válidas; derivada distinta de cero; resultados finitos. La derivada la proporciona el usuario y no se contrasta simbólicamente.
- **Algoritmo:** x siguiente=x−f(x)/f′(x); registrar y repetir. Parada si |Δx|≤tol y |f(x siguiente)|≤tol, o evaluación exactamente cero. Sin garantía global de convergencia.
- **Tabla:** i, x, f(x), f′(x), x siguiente, |Δx|. **Gráficos:** función, primera tangente, raíz y cambio por iteración.
- **Salida:** aproximación, residuo, último cambio y estado; el cambio no es una cota del error real.
- **Prueba:** f=x²−2, f′=2x, x₀=1 → √2; f=x²+1 con x₀=0 debe rechazar derivada nula.

## 3. Secante

- **Entradas:** f(x), x₀≠x₁, tolerancia y máximo. No requiere derivada ni cambio de signo.
- **Algoritmo:** x siguiente=x₁−f(x₁)(x₁−x₀)/(f(x₁)−f(x₀)); desplazar el par. Denominador cero o resultado no finito: error. Misma parada por cambio y residuo que Newton.
- **Tabla:** i, x anterior, x actual, x siguiente, f(x siguiente), |Δx|. **Gráficos:** función/raíz y cambio por iteración.
- **Salida:** aproximación, residuo, cambio y estado.
- **Prueba:** x²−2 desde 1 y 2 → √2. x² desde −1 y 1: denominador cero.

## 4. Lagrange

- **Entradas:** 2–30 puntos de abscisas distintas y x a evaluar. Se ordenan; extrapolación permitida con advertencia.
- **Algoritmo:** normalizar abscisas, construir pesos baricéntricos wᵢ=1/∏ⱼ≠ᵢ(zᵢ−zⱼ); Lᵢ(z)=(wᵢ/(z−zᵢ))/Σⱼ(wⱼ/(z−zⱼ)); P=ΣyᵢLᵢ. En nodos devolver su valor directamente.
- **Tabla:** i, xᵢ, yᵢ, Lᵢ(x), yᵢLᵢ(x). Son pasos de construcción/evaluación, no iteraciones.
- **Gráfico / salida:** nodos, polinomio muestreado y punto evaluado. No se inventa error sin referencia.
- **Prueba:** 2x³−x+4 en −2,−1,0,2; recuperar valores intermedios dentro de 1e−10.

## 5. Splines cúbicos naturales

- **Entradas:** 2–2000 nodos distintos, x dentro del intervalo.
- **Algoritmo:** resolver sistema tridiagonal para coeficientes c con c₀=c final=0; obtener a,b,d por tramo. Evaluar a+bΔx+cΔx²+dΔx³. Búsqueda binaria del tramo.
- **Tabla:** inicio, fin, a,b,c,d. **Gráfico:** nodos, curva y evaluación.
- **Salida:** valor interpolado. No se extrapola y no se compara un residuo en nodos con validación externa.
- **Prueba:** (0,0),(1,1),(2,0) → S(0.5)=0.6875; comprobar continuidad de primera y segunda derivada y condición natural en bordes.

## 6. Mínimos cuadrados lineales

- **Entradas:** 2–2000 puntos con x distintas y punto a evaluar.
- **Algoritmo:** medias x̄,ȳ; pendiente=Σ(x−x̄)(y−ȳ)/Σ(x−x̄)²; intercepto=ȳ−pendiente·x̄. Evaluación centrada para evitar cancelación innecesaria.
- **Tabla:** x, y observado, y ajustado, residuo observado−ajustado. **Gráficos:** recta y puntos; residuos.
- **Salida:** recta, evaluación, RMSE de ajuste y R²; R² se omite si la respuesta es constante. Extrapolación advertida.
- **Prueba:** puntos de y=2+3x → pendiente 3, intercepto 2, RMSE=0, R²=1.

## 7. Trapecio compuesto

- **Entradas:** f(x), a<b, n entero entre 1 y 10 000. h=(b−a)/n.
- **Algoritmo:** sumar h[f(xᵢ)+f(xᵢ₊₁)]/2 por subintervalo; rechazar evaluaciones no finitas.
- **Tabla:** tramo, extremos, evaluaciones, contribución y acumulado.
- **Gráfico / salida:** función, nodos y trapecios sombreados (hasta 200 subintervalos); integral con signo, h y n. No se conoce error exacto sin referencia.
- **Prueba:** ∫₀¹(2x+1)dx=2; para x² y n=10 → 0.335.

## 8. Simpson 1/3 compuesto

- **Entradas:** f(x), a<b, n entero par entre 2 y 10 000.
- **Algoritmo:** por cada par de subintervalos sumar h[f(aᵢ)+4f(mᵢ)+f(bᵢ)]/3.
- **Tabla:** panel, extremos, tres evaluaciones, contribución y acumulado.
- **Gráfico / salida:** función, nodos, paneles parabólicos (hasta 200 subintervalos); integral, h y n.
- **Prueba:** ∫₀¹x³dx=1/4 e ∫₀¹x²dx=1/3, con n=10. Rechazar n impar.

## 9. Euler explícito

- **Entradas:** f(t,y), t₀, y₀, tiempo final>t₀, h>0. EDO escalar, máximo 10 000 pasos.
- **Algoritmo:** h efectivo=min(h, tiempo restante); k₁=f(t,y); y siguiente=y+h efectivo·k₁. Los tiempos se construyen desde t₀ para limitar acumulación de redondeo.
- **Tabla:** paso, t, h efectivo, y, k₁, tiempo siguiente, y siguiente.
- **Gráfico / salida:** trayectoria, valor final y cantidad de pasos. Orden global O(h) bajo hipótesis regulares/estables; costo O(N). No hay estimación automática del error para una EDO arbitraria.
- **Prueba:** y′=y, y(0)=1, un paso de 0.1 → 1.1. y′=2 hasta 1 con h=0.3 termina exactamente en t=1.

## 10. Runge-Kutta de orden 4

- **Entradas / límites:** iguales a Euler.
- **Algoritmo:** k₁=f(t,y); k₂=f(t+h/2,y+hk₁/2); k₃=f(t+h/2,y+hk₂/2); k₄=f(t+h,y+hk₃); y siguiente=y+h(k₁+2k₂+2k₃+k₄)/6, usando h efectivo.
- **Tabla:** paso, t, h efectivo, y, k₁–k₄, tiempo siguiente, y siguiente. k son pendientes sin factor h incorporado.
- **Gráfico / salida:** trayectoria, resultado final y pasos. Orden global O(h⁴); costo O(N) con cuatro evaluaciones por paso.
- **Prueba:** y′=y, y(0)=1, un paso de 0.1 → 1.1051708333333334. Hasta t=1 con h=0.1: diferencia respecto de e <3e−6.

## Criterios comunes y simulador

No se ofrecen métodos adaptativos ni diagnóstico automático de rigidez. Se distinguen validación matemática de entradas, hipótesis que el usuario debe comprobar y advertencias de estabilidad. El simulador agrega una referencia analítica conocida y estudia h,h/2,h/4; la calculadora de EDO general no inventa esa referencia.
