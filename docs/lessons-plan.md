# Las lecciones de análisis: plan y reglas

Este documento lo lees tú, Claude Code, cuando Albert te pida trabajar en las
lecciones de contabilidad y análisis de estados financieros. **No sustituye a
`CLAUDE.md`, lo completa.** Todo lo que dice `CLAUDE.md` sigue valiendo aquí:
un paso, un commit y parar; explicar antes y después; código que Albert pueda
leer; git lo escribe él. Si algo de este documento parece contradecir
`CLAUDE.md`, manda `CLAUDE.md` y se lo dices a Albert.

---

## 1. Qué es esto y en qué punto está

Albert quiere que la web, que ahora es un buscador de cuentas del PGC, sea
también una **web didáctica para aprender contabilidad y análisis de balances
y ratios**. Para ello tiene cuatro lecciones de la asignatura de Contabilidad
de su máster, del profesor Joan Carles Bailach Aspa (Universitat de Barcelona,
Facultat de Dret). Las ha pasado de PowerPoint a Word:

| N.º | Fichero | Contenido |
|---|---|---|
| 1 | `Contabilidad - Introduccion.docx` | La información contable y sus características, los estados financieros, el balance y sus masas, la cuenta de pérdidas y ganancias, los flujos de efectivo, la memoria y el informe de auditoría. |
| 2 | `Analisis del balance de situacion.docx` | Objetivos y cautelas del análisis, relación porcentual, principios orientadores, gráfico del balance, estado de origen y aplicación de fondos, ratios de liquidez, de endeudamiento, de rotación y de cobro y pago, poder predictivo de los ratios, índice Z. |
| 3 | `Analisis de la cuenta de perdidas y ganancias.docx` | Porcentajes y base 100, comparativa entre años, ratios de ventas, umbral de rentabilidad (con un ejercicio resuelto), análisis de los gastos, productividad, eficacia y eficiencia. |
| 4 | `Analisis de la rentabilidad y el crecimiento.docx` | Rendimiento (ROA/ROI), rentabilidad financiera (ROE) y sus descomposiciones, apalancamiento financiero, conjunto de ratios de endeudamiento, autofinanciación, tipos de crecimiento empresarial. |

**Estado (07/12/2026): la primera parte ya está en la hoja de ruta**, como
la fase 2 bis, "El analizador de balances". Las decisiones de esa
conversación están en `CHANGELOG.md`: las 1, 2 y 6 de la sección 5 están
resueltas; la 4 se decide en el paso A·2; la 5 y la 7, al llegar. Lo que
sigue de esta sección explica cómo se empezó; para trabajar, manda la hoja
de ruta.

Antes de esa conversación, la regla era esta:

- **No escribas código de las lecciones** hasta que Albert y tú hayáis
  convertido esto en pasos de la hoja de ruta y él haya pedido el primero.
- La primera sesión sobre este tema es **solo de conversación**: le resumes este
  documento, le planteas las decisiones de la sección 5 una a una, y lo que
  decida se apunta en `docs/roadmap.md` y en `CHANGELOG.md` (como *Decisión*).
- Las decisiones de la tabla de la sección 4 de `CLAUDE.md` (orden de los
  módulos, sin servidor, sin framework...) **siguen cerradas**. Añadir un
  módulo nuevo y decidir dónde va es cosa de Albert.

---

## 2. Dónde está el material y cómo se guarda

Los cuatro `.docx` están en el ordenador de Albert, **fuera de git**.

**Propuesta para el primer paso de preparación** (lo decide Albert):

- Una carpeta `material/` en la raíz del proyecto, con los cuatro `.docx` y,
  si hace falta para leerlos con comodidad, una versión en `.md` de cada uno.
- `material/` va en el `.gitignore` **antes** de copiar nada dentro, para que
  un `git add .` no la suba nunca. Compruébalo con `git status` (debe salir
  solo `.gitignore` modificado, no los ficheros del material).
- Si necesitas leer un `.docx` desde Python: es un ZIP con XML dentro, y se
  abre con `zipfile` y `xml.etree` de la biblioteca estándar. No hace falta
  instalar nada (sección 5 de `CLAUDE.md`).

**Por qué fuera de git:** el repositorio y la web son públicos. Las lecciones
son material del curso y en gran parte son **páginas escaneadas de un libro
publicado** (las figuras citan *Amat, O., Análisis de estados financieros:
Fundamentos y aplicaciones*, Ediciones Gestión 2000). Subirlas a GitHub sería
publicarlas. Ver la sección 3.

`sources/` no es el sitio. Allí está el texto legal que se versiona y del que
sale la web; este material no se publica.

---

## 3. Las reglas del contenido

### 3.1 No se copia el texto del material

La web es pública. Por eso:

- **No se pegan párrafos del material en la web**, ni en el JSON, ni en el
  HTML. Las explicaciones se escriben de nuevo, con palabras propias, y Albert
  las revisa.
- **No se reproducen las figuras escaneadas** (gráficos, esquemas, tablas del
  libro). Si una idea necesita un gráfico, se dibuja de nuevo (SVG o CSS) con
  datos propios.
- **Los ejemplos numéricos son propios.** Se puede seguir la idea de un
  ejemplo del material (un hotel que calcula su umbral de rentabilidad, tres
  empresas con la misma rentabilidad por caminos distintos), pero con
  enunciado y cifras nuevos.
- Lo que sí se usa tal cual: **las fórmulas de los ratios, los nombres de los
  conceptos y los valores orientativos**. Son la materia que se estudia, no la
  forma en que la redactó el autor.
- La página "Acerca de" (paso 20·14) cita la bibliografía de la que bebe la
  parte de análisis.

### 3.2 No se inventa contenido contable (la regla de la sección 7 de `CLAUDE.md`, ampliada)

En el PGC la única fuente de verdad es el BOE. **En las lecciones, la fuente
de verdad es este material.** Por tanto:

- Cada ratio, fórmula, valor orientativo o regla de interpretación que entre
  en la web **tiene que estar en el material**, y el dato guarda de dónde
  sale (lección y figura o apartado). Ver la sección 6.
- **Nada de completar de memoria.** No añadas ratios que no estén (EBITDA,
  ROCE, *working capital needs*...). Tampoco cambies una fórmula porque
  "normalmente se calcula de otra forma". Si crees que el material está mal o
  incompleto, se lo dices a Albert, con el porqué, y decide él.
- **Los valores orientativos son del autor, no son leyes.** La web los presenta
  así: "como orientación, el material propone entre 1,5 y 2". No se presentan
  como verdades universales ni se usan para dar un aprobado o un suspenso a
  una empresa sin decirlo.
- **Los textos cortados no se completan.** Varios recortes del libro empiezan
  o terminan a mitad de frase (marcados con […] en los `.docx`). Si un
  apartado depende de lo que falta, se avisa a Albert. Él puede mirarlo en el
  libro o preguntarlo en clase.

### 3.3 El vocabulario del material es antiguo

El material mezcla términos del PGC de 2007 (activo corriente, patrimonio neto)
con términos anteriores: activo *circulante*, *exigible* a corto y a largo
plazo, *no exigible*, fondos propios / capitales propios, *suspensión de
pagos*, *quiebra técnica*, provisiones para insolvencias, inmovilizado
inmaterial, gastos amortizables. La web está construida sobre el PGC vigente.

- No se "modernizan" los términos en silencio. Es una decisión para Albert
  (sección 5): o se respetan con un glosario de equivalencias, o se traducen
  al vocabulario actual indicándolo.
- **Una equivalencia entre un término antiguo y uno actual es contenido
  contable.** Solo entra si tiene fuente (el propio material o el PGC del BOE).
  Lo mismo vale para lo jurídico (la suspensión de pagos y la quiebra ya no
  existen con ese nombre): no se afirma de memoria; se busca la fuente o se
  dice que es así en el material.

### 3.4 Erratas y discrepancias conocidas

Detectadas al pasar las lecciones a Word. **No se corrigen en silencio:** cada
una se plantea a Albert cuando toque, y lo que decida queda en `CHANGELOG.md`.

| Lección | Dónde | Qué pasa |
|---|---|---|
| 2 | Ratio de liquidez | Dice "el pasivo corriente, también denominado pasivo corriente". Seguramente quería decir "circulante". |
| 2 | Ratios de tesorería y de disponibilidad | El material dice que los dos reciben el nombre de "prueba del ácido". |
| 2 | Principios orientadores 1 y 2 | Se anuncian "tres situaciones" y solo se ven dos. |
| 2 | Estado de origen y aplicación de fondos | Falta el paso 1 del ejemplo (empieza en el 2). |
| 2 y 4 | Valor óptimo del endeudamiento | Lección 4: deudas / total, entre 0,4 y 0,6. Lección 2: fondos propios entre el 40 % y el 50 %, lo que equivale a un endeudamiento de 0,5 a 0,6. No coinciden del todo. |
| 2 | Figura 4.7 | Usa "activo circulante / deudas a corto ≥ 1,47". El ratio de liquidez, en cambio, recomienda entre 1,5 y 2. Son dos referencias distintas, y hay que decir de dónde sale cada una. |
| 3 | Figura 5.1 | Algunos porcentajes no cuadran: 160/1.200 = 13,33 % (pone 13,37) y 150/1.200 = 12,5 % (pone 12,57). |
| 4 | Figura 6.2 | En N-1 el rendimiento sale "1,157": 1,06 × 0,148 = 0,157, que es además la cifra que da el texto. |
| 4 | Diapositiva 27 | "Tipología de crecimiento empresarial" no tiene contenido propio (la imagen está rota en el original); el contenido es la tabla siguiente. |

---

## 4. Inventario: qué hay en las lecciones

Esta sección sirve para que sepas qué existe sin abrir los `.docx`. Las
fórmulas y los valores se pueden usar tal cual (sección 3.1). **Para el texto
explicativo hay que ir al material**, y aun así no se copia.

### 4.1 Conceptos (sobre todo lecciones 1 y 2)

- Características de la información contable (utilidad, pertinencia, claridad,
  comparabilidad, oportunidad, objetividad, confiabilidad, integridad,
  certidumbre, prudencia).
- Los estados financieros: balance, PyG, ECPN, EFE, memoria, informe de gestión,
  informe de auditoría. Elaboración y depósito de las cuentas anuales, con sus
  plazos. Normativa aplicable según el tipo de empresa. Estructura del PGC y
  marco conceptual. *Ojo:* parte de esto está en el PGC del BOE (marco
  conceptual, cuentas anuales) y parte en otras leyes (los plazos de
  formulación y depósito). Para la web manda el texto oficial (`CLAUDE.md`,
  sección 7): la lección sirve de guion, no de fuente. Lo que venga de una ley
  que no está en `sources/` no entra hasta que Albert decida de dónde sacarlo.
- Masas patrimoniales: activo no corriente; activo corriente (existencias,
  realizable, disponible); patrimonio neto; pasivo no corriente; pasivo
  corriente. Ordenación por liquidez y por exigibilidad. Fondo de maniobra.
- Estructura de la PyG para el análisis: ventas → margen bruto → BAII → BAI →
  beneficio neto.
- Flujo de caja financiero (cobros − pagos de explotación) y económico
  (beneficio neto de explotación + amortizaciones).
- Cautelas antes de analizar: fiabilidad, normas de valoración, calidad de las
  masas, inflación, criterios del país, grupos de empresas.
- Análisis vertical (porcentajes) y horizontal (comparativa entre años, base 100).
- Principios orientadores: AC ≈ 2 × PC; realizable + disponible ≈ PC; fondos
  propios entre el 40 % y el 50 % del total. Cada uno con su "correcto" y su
  "precaución".
- Estado de origen y aplicación de fondos: variaciones entre dos balances,
  aplicaciones a la izquierda y orígenes a la derecha.
- Umbral de rentabilidad, apalancamiento financiero, autofinanciación, tipos de
  crecimiento (equilibrado, excesivamente rápido, huida hacia adelante, exceso
  de estructura, débil, externo).

### 4.2 Catálogo de ratios

Abreviaturas: AC activo corriente, PC pasivo corriente, ANC activo no
corriente, FP fondos propios, BN beneficio neto, BAII beneficio antes de
intereses e impuestos, BAI beneficio antes de impuestos, GF gastos financieros.

**Liquidez (lección 2)**

| Ratio | Fórmula | Orientación según el material |
|---|---|---|
| Liquidez | AC / PC | Próximo a 2 (entre 1,5 y 2); por debajo de 1,5, más riesgo |
| Tesorería | (Realizable + Disponible) / PC | ≈ 1 (principio orientador 2) |
| Disponibilidad | Disponible / PC | Sin valor ideal; usar un valor medio del año |
| Días de disponible | Disponible / Pagos anuales × 365 | — |
| Fondo de maniobra sobre activo | FM / Activo | Depende del sector |
| Fondo de maniobra sobre deudas a c. p. | FM / Deudas a corto plazo | Entre 0,5 y 1 (texto cortado) |

**Endeudamiento (lecciones 2 y 4)**

| Ratio | Fórmula | Orientación |
|---|---|---|
| Endeudamiento | Total deudas / Total PN + pasivo | 0,4 a 0,6 (lección 4); ver erratas |
| Autonomía | FP / Deudas | Entre 0,7 y 1,5 |
| Garantía | Activo real / Deudas | Cerca de 1, la quiebra se acerca; < 1, quiebra técnica |
| Inmuebles libres de cargas | Inmuebles libres / Total inmuebles | — |
| Calidad de la deuda | Deudas a c. p. / Deudas totales | Cuanto menor, mejor |
| Peso de los recursos permanentes | Recursos permanentes / Pasivo total | — |
| Capacidad de devolución de los préstamos | (BN + Amortizaciones) / Préstamos recibidos | Cuanto mayor, mejor |
| Gastos financieros sobre ventas | GF / Ventas | < 0,015 bien; 0,015 a 0,025 precaución; > 0,025 excesivo |
| Coste de la deuda | GF / Deuda con coste | — |
| Coste medio del pasivo | (GF + Dividendos) / Total pasivo | Cuanto menor, mejor |
| Valor añadido económico (VAE/EVA) | BAII − IS − (PN + pasivo) × coste medio | — |
| Cobertura de gastos financieros | BAII / GF | Lo más alto posible y > 1 |
| Apalancamiento financiero | (BAI / BAII) × (Activo / FP) | > 1 la deuda conviene; < 1 no; = 1 indiferente |

**Rotación (lección 2)**

| Ratio | Fórmula | Orientación |
|---|---|---|
| Rotación del ANC | Ventas / ANC | Cuanto mayor, mejor |
| Antigüedad media del inmovilizado | Amortización acumulada / Amortización anual | — |
| Rotación del AC | Ventas / AC | — |
| Rotación de stocks | Ventas / Stocks | — |
| Rotación de clientes | Ventas / Clientes | Cuanto mayor, mejor |
| Inversión en clientes por u. m. de venta | Clientes / Ventas | Cuanto menor, mejor |

**Cobro y pago (lección 2)**

| Ratio | Fórmula | Orientación |
|---|---|---|
| Plazo de cobro | (Clientes + Efectos) / Ventas × 365 | Ventas con IVA; comparar con el sector |
| Impagados | Impagados del período / Ventas que vencían en el período | Lo más bajo posible |
| Insolvencias definitivas | Incobrables del período / Ventas | Lo más bajo posible |
| Plazo de pago | Proveedores / Compras × 365 | Compras con IVA |
| Financiación de clientes por proveedores | Proveedores / Clientes | Interesa elevado |
| Financiación de existencias por proveedores | Proveedores / Existencias | Interesa elevado |

**Cuenta de resultados (lección 3)**

| Ratio | Fórmula | Orientación |
|---|---|---|
| Expansión de ventas | Ventas año n / Ventas año n−1 | — |
| Evolución de VA, MB, BAII, BAI y BN | Magnitud N / Magnitud N−1 | — |
| Política de precios | Incremento medio de precios de venta / Inflación | — |
| Ventas por empleado | Ventas / N.º de empleados | Lo más alto posible |
| Cuota de mercado | Ventas empresa / Ventas sector | — |
| Punto de equilibrio | Costes fijos / (1 − Costes variables / Ventas) | — |
| Cobertura del umbral | Ventas / Umbral de rentabilidad | > 1, y cuanto mayor, mejor |
| Gastos sobre ventas o por unidad | Gasto / Ventas, gasto / n.º de clientes... | — |
| Eficacia | Previsto / Real (beneficios, ventas, producción, clientes) | — |
| Eficiencia | Gastos previstos / Gastos reales | ≥ 1 |
| Eficiencia de la mano de obra | Horas facturadas / (Horas trabajadas + tiempos muertos) | Próximo a 1 |

**Rentabilidad y autofinanciación (lección 4)**

| Ratio | Fórmula | Orientación |
|---|---|---|
| Rendimiento (ROA/ROI) | BAII / Activo total | Cuanto mayor, mejor; > coste medio de la financiación |
| Rendimiento neto | (BN + GF) / Activo | — |
| Rendimiento del activo neto | BAII / (Activo − Proveedores) | — |
| Descomposición del rendimiento | (Ventas / Activo) × (BAII / Ventas) = rotación × margen | — |
| Rentabilidad financiera (ROE) | BN / FP | El ratio clave para el propietario |
| Descomposición en tres | (BN / Ventas) × (Ventas / Activo) × (Activo / FP) | Margen × rotación × apalancamiento |
| Descomposición en cinco | (Ventas / Activo) × (BAII / Ventas) × (Activo / FP) × (BAI / BAII) × (BN / BAI) | + efecto fiscal |
| Autofinanciación sobre ventas | (Flujo de caja − Dividendos) / Ventas | Cuanto mayor, mejor |
| Autofinanciación sobre activo | (Flujo de caja − Dividendos) / Activo | — |
| Política de dividendo (*pay-out*) | Dividendos / BN | Alto, para el accionista; bajo, para la solvencia |

**Predicción (lección 2):** Deudas / Activo (con 0,65, alta probabilidad de
suspender pagos en unos dos años; por debajo de 0,37, alta probabilidad de no
hacerlo antes de cinco); BN / Activo, flujo de
caja / deudas, FM / Activo; la tabla de la figura 4.7 (empresas saneadas y con
problemas); el índice Z de Altman y el índice Z de Amat para empresas
españolas, con los coeficientes tal como vienen en el material. Si no
coinciden con otra fuente, se avisa y no se cambian.

---

## 5. Decisiones abiertas para hablar con Albert

Plantéalas **una a una**, con lo que cuesta y lo que aporta cada opción, sin
empujar hacia la que te parezca mejor. Lo que decida va a la hoja de ruta y al
CHANGELOG.

1. **Dónde va el módulo.** ¿Es un módulo nuevo ("Análisis" o "Lecciones")? ¿Va
   antes o después del simulador? Hay que saber que los ratios calculados
   *desde los asientos del simulador* necesitan el balance y la PyG de la
   fase 4 (pasos 30 a 32). En cambio, unas lecciones con una calculadora en la
   que se escriben las cifras a mano no dependen de nada. Una opción es partirlo:
   lecciones y calculadora antes, y la conexión con el simulador después de la
   fase 4.
2. **Qué se construye.** Ideas, sin orden ni compromiso:
   - páginas de lección con la teoría, escrita de nuevo;
   - un catálogo de ratios navegable, como el buscador de cuentas, con una
     ficha por ratio (fórmula, qué mide, orientación, de qué lección sale);
   - una calculadora: escribes las masas del balance y la PyG y salen los
     ratios, con su orientación;
   - el gráfico del balance en proporción (masas como bloques), dibujado con
     CSS o SVG;
   - el umbral de rentabilidad con su gráfico (ventas, costes fijos, costes
     totales);
   - ejercicios resueltos propios, con el formato de ejercicio que ya se
     decidió para el simulador (enunciado opcional);
   - enlaces de la lección a las fichas de cuentas (de "existencias" al grupo 3,
     de "clientes" a la 430).
3. **El formato del texto de las lecciones.** Opciones:
   - HTML a mano (una página o un fragmento por lección): nada nuevo que
     aprender, pero el texto se mezcla con etiquetas;
   - JSON con párrafos, como `accounts.json`: reutiliza el motor de las fichas,
     pero es incómodo de escribir;
   - Markdown: es lo más cómodo de escribir, pero el navegador no lo entiende.
     Haría falta una librería (choca con la sección 3.4 de `CLAUDE.md`) o
     escribir un convertidor pequeño propio. Escribirlo puede ser un paso de
     aprendizaje en sí, o convertirse en un agujero.
4. **Los datos escritos a mano.** Hasta ahora todo lo que hay en `data/` lo
   produce un script a partir de `sources/`. Un `data/ratios.json` se escribiría
   a mano. Es un cambio de criterio. Si se acepta, conviene un verificador
   (como `tools/verify.py`) que compruebe que cada ratio tiene todos los campos
   y su origen.
5. **El vocabulario** (sección 3.3): respetar el del material con glosario, o
   traducirlo al del PGC vigente con fuente.
6. **Las rutas de la web.** Ahora la URL es `#430`. Con lecciones y ratios
   habrá que distinguir (`#cuenta/430`, `#ratio/liquidez`, `#leccion/2`...).
   Cambiarlo rompe los enlaces que ya se hayan compartido. Hay que decidir
   cómo, y si los enlaces viejos siguen funcionando.
7. **El nombre de la web.** Se llama "Cuentas PGC" (paso 20·4). Si pasa a
   enseñar análisis, quizá se quede corto.

---

## 6. Si se aprueba el catálogo de ratios: forma propuesta del dato

Es una propuesta para discutir en el paso en que toque, no un diseño cerrado.
Se enseña antes de escribirla, como se hizo con `accounts.json` en el paso 7.

```json
{
  "id": "liquidez",
  "nombre": "Ratio de liquidez",
  "familia": "liquidez",
  "numerador": "Activo corriente",
  "denominador": "Pasivo corriente",
  "multiplicador": null,
  "que_mide": "texto propio, revisado por Albert",
  "orientacion": "Próximo a 2, entre 1,5 y 2",
  "origen": { "leccion": 2, "apartado": "Ratios de liquidez" },
  "cuentas_relacionadas": []
}
```

- `origen` es obligatorio: es lo que permite cumplir la sección 3.2.
- `orientacion` es texto, no un número con el que la web dé notas. Si algún día
  la calculadora pinta "correcto / precaución", los límites se guardan aparte y
  también llevan `origen`.
- `cuentas_relacionadas` solo se rellena con relaciones que Albert haya
  revisado. Relacionar "existencias" con el grupo 3 es una afirmación contable.

---

## 7. Lo técnico, en lo que este módulo podría tentar

Las restricciones de la sección 5 de `CLAUDE.md` siguen igual. Aquí van las
tentaciones concretas que traen las lecciones:

- **Fórmulas:** nada de MathJax ni KaTeX. Una fracción se pinta con HTML y CSS
  (numerador, raya y denominador en una caja con `flex`). Enséñalo como
  concepto la primera vez.
- **Gráficos:** nada de Chart.js ni similares. SVG escrito a mano, explicando
  qué es SVG (es HTML para dibujar) y su sistema de coordenadas, con la `y`
  hacia abajo.
- **Cálculos:** funciones de JavaScript pequeñas y separadas de las que pintan,
  como se separaron los datos de la presentación en el paso 15. Cuidado con los
  decimales (`0.1 + 0.2`) y con dividir por cero. Las dos cosas son buenas
  lecciones de programación: enséñalas cuando aparezcan, no las escondas.
- **Números en castellano:** la coma decimal y el punto de miles
  (`toLocaleString("es-ES")`), explicado la primera vez que se use.
- **Aspecto:** el de la maqueta A (sección 6 de `CLAUDE.md`). Las fórmulas y
  las tablas de ratios con la misma piel de papel. En el estado de origen y
  aplicación de fondos, si se dibujan dos columnas enfrentadas, piensa si
  deben usar los colores del Debe y el Haber. Esos colores significan algo en
  esta web, y no se gastan en otra cosa sin hablarlo.

---

## 8. Cómo trabajar los pasos de contenido

- **Un trozo pequeño por paso.** Por ejemplo, una familia de ratios por paso, o
  una lección por paso. Nunca las cuatro lecciones de golpe (sección 3.4 de
  `CLAUDE.md`: nada de diez ficheros a la vez).
- **Albert revisa el contenido contra el material** antes del commit, como en
  el paso 11 ("revisión a mano"). Dile qué tiene que comparar y dónde.
- **Cada paso de contenido deja en el CHANGELOG** qué lección y qué apartados
  cubre, y cualquier errata o discrepancia que se haya decidido.
- Si una explicación propia **simplifica** algo del material, se dice en el
  propio paso. Simplificar para enseñar está bien; cambiar el sentido, no.

---

## 9. Al empezar una sesión sobre las lecciones

1. Lo de siempre (sección 9 de `CLAUDE.md`): `docs/roadmap.md`,
   `git log --oneline`, y decirle a Albert en qué paso estáis.
2. Si las lecciones **todavía no están en la hoja de ruta**: lo que toca es la
   conversación de la sección 5, no código.
3. Si ya están: el siguiente paso de la hoja de ruta, y nada más.
