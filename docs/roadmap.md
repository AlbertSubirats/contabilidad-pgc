# Hoja de ruta

Cada paso es **un commit**. Se hacen en orden. Al terminar uno, se para y se
espera a que Albert pida el siguiente.

Los pasos de las fases 0, 1 y 2 están detallados. Los de las fases 3, 4 y 5 están
esbozados a propósito: cuando lleguemos, sabremos mucho más y los detallaremos
entonces. Un plan que pretende saberlo todo a un año vista miente.

**Leyenda de cada paso:** *Qué* se hace · *Aprendes* qué conceptos nuevos
aparecen · *Compruebas* cómo saber que ha funcionado.

---

## Fase 0 · Que exista algo y esté publicado

El objetivo de esta fase no es contabilidad: es que Albert tenga un ciclo
completo — escribo algo, lo guardo en git, aparece en internet — antes de meterse
en nada complicado. Son cuatro pasos cortos.

### Paso 1 · Arrancar el repositorio
**Qué:** `git init`, un `.gitignore`, un `README.md` que diga qué es esto.
**Aprendes:** qué es un repositorio, qué es un commit y por qué no es lo mismo que
guardar un fichero, qué hace `.gitignore`.
**Compruebas:** `git log` muestra un commit tuyo.
`chore: iniciar el repositorio`

### Paso 2 · La primera página
**Qué:** `web/index.html` con lo mínimo: un título y un párrafo.
**Aprendes:** la estructura de un documento HTML, qué es una etiqueta, para qué
sirven `<head>` y `<body>`.
**Compruebas:** abres el fichero con doble clic y lo ves en el navegador.
`feat: añadir la página inicial`

### Paso 3 · Publicarla en internet
**Qué:** crear el repositorio en GitHub, subirlo, activar GitHub Pages.
**Aprendes:** qué es un remoto, qué hacen `push` y `pull`, qué significa que algo
esté "desplegado".
**Compruebas:** abres la URL desde el móvil y ves tu página.
`chore: publicar en GitHub Pages`

> Este paso va aquí a propósito, tan pronto. A partir de ahora cada mejora se ve
> publicada el mismo día, y eso cambia mucho las ganas de seguir.

### Paso 4 · Un poco de estilo
**Qué:** `web/styles.css` con el fondo de papel, las tipografías y poco más.
**Aprendes:** qué es CSS, cómo se enlaza, qué es un selector, qué son las
variables CSS y por qué los colores se declaran una sola vez.
**Compruebas:** la página cambia de aspecto.
`feat: añadir la hoja de estilos base`

---

## Fase 1 · Los datos

Aquí es donde vive el valor del proyecto. Todo lo demás se apoya en esto. Es la
fase con más Python, que es el lenguaje que Albert ya conoce un poco, así que es
buen sitio para consolidar.

### Paso 5 · Leer el fichero fuente
**Qué:** `tools/parser.py` que abre el texto del PGC, cuenta sus líneas y
las imprime.
**Aprendes:** `pathlib`, abrir ficheros, por qué hay que decir `encoding="utf-8"`
y qué pasa si no lo dices.
**Compruebas:** `python tools/parser.py` imprime un número de líneas
razonable.
`feat: leer el texto fuente del PGC`

### Paso 6 · Limpiar la basura del OCR
**Qué:** quitar las marcas `{300}-----`, normalizar espacios y líneas en blanco.
**Aprendes:** qué es una expresión regular y cómo leerla despacio; cómo partir el
código en funciones pequeñas con un nombre que diga lo que hacen.
**Compruebas:** buscar `{` en el texto limpio no encuentra ninguna marca de página.
`feat: limpiar las marcas de página del OCR`

### Paso 7 · Extraer el cuadro de cuentas
**Qué:** recorrer el texto y sacar grupos, subgrupos y cuentas con su código y su
denominación. Guardarlo en `data/accounts.json`.
**Aprendes:** diccionarios y listas de diccionarios, cómo se diseña la forma de
unos datos antes de escribirlos, `json.dump`.
**Compruebas:** el JSON tiene los 9 grupos y la cuenta 430 se llama "Clientes".
`feat: extraer el cuadro de cuentas a data/accounts.json`

> Aquí se decide la forma del dato. Es la decisión más importante de todo el
> proyecto. Deja sitio para el campo `plan` desde ahora, aunque solo haya un plan.

### Paso 8 · Extraer las fichas de la parte quinta
**Qué:** para cada cuenta, su definición, la frase de "Figurará en...", y los
movimientos `a1) a2)...` y `b1) b2)...` como listas separadas.
**Aprendes:** recorrer un texto guardando "dónde estoy" (una máquina de estados
sencilla), que es el patrón que resuelve la mitad de los problemas de parseo.
**Compruebas:** la 430 sale con 3 cargos y 9 abonos.
`feat: extraer las definiciones y los movimientos`

### Paso 9 · Detectar las referencias entre cuentas
**Qué:** encontrar dentro de cada movimiento las menciones a otras cuentas
("con abono a la cuenta 437") y guardarlas como enlaces.
**Aprendes:** grupos de captura en las expresiones regulares, conjuntos (`set`)
para no repetir.
**Compruebas:** la 430 apunta a 70, 437, 762, 431, 432, 436, 57, 650, 706, 708, 709.
`feat: detectar las referencias entre cuentas`

### Paso 10 · Verificar los datos
**Qué:** un script que informa: cuántas cuentas hay, cuántas sin definición,
cuántas referencias apuntan a cuentas que no existen.
**Aprendes:** por qué se verifica en vez de confiar, y cómo un informe pequeño te
ahorra horas.
**Compruebas:** el informe sale y las cifras tienen sentido.
`feat: añadir el verificador de los datos extraídos`

> Este paso parece prescindible y no lo es. El parser va a fallar en casos raros
> y este script es lo que te los enseña.

### Paso 11 · Revisión a mano
**Qué:** Albert revisa una muestra de fichas contra el texto original y se
corrigen los fallos que aparezcan.
**Aprendes:** que ningún parser sale bien a la primera. Y de paso, contabilidad.
`fix: corregir los casos que el parser no cogía bien`

---

## Fase 2 · El buscador y las fichas (módulo 1)

### Paso 12 · Cargar los datos desde el navegador
**Qué:** JavaScript que lee `accounts.json` y pinta una lista sin formato.
**Aprendes:** qué es el DOM, `fetch`, por qué hace falta `python -m http.server`
para esto y no basta con abrir el fichero (la primera lección de seguridad web).
**Compruebas:** ves la lista de cuentas en la página.
`feat: cargar y listar las cuentas en la web`

### Paso 13 · El buscador
**Qué:** una caja de texto que filtra por código y por nombre según escribes.
**Aprendes:** eventos, `addEventListener`, `filter`, normalizar texto para que
"amortizacion" encuentre "amortización".
**Compruebas:** escribes "clien" y salen las cuentas de clientes.
`feat: añadir el buscador de cuentas`

### Paso 14 · El árbol del cuadro de cuentas
**Qué:** la barra lateral con grupos → subgrupos → cuentas, plegable.
**Aprendes:** agrupar datos en memoria, generar HTML desde JavaScript.
**Compruebas:** despliegas el grupo 4 y ves el subgrupo 43.
`feat: añadir el árbol del cuadro de cuentas`

### Paso 15 · La ficha de cuenta
**Qué:** al pulsar una cuenta, su ficha: título, etiquetas, definición,
presentación en balance. Entre las etiquetas, **el grupo al que pertenece**
("Grupo 4 · Acreedores y deudores por operaciones comerciales"), buscado a
partir de la primera cifra del código: no se guarda en cada cuenta del JSON.
**Aprendes:** plantillas de HTML en JavaScript, separar "los datos" de "cómo se
pintan".
**Compruebas:** pulsas 430 y ves su ficha.
`feat: añadir la ficha de cuenta`

### Paso 16 · El movimiento en dos columnas
**Qué:** "Se cargará" y "Se abonará" enfrentados, con las contrapartidas como
etiquetas de color.
**Aprendes:** CSS flex, que es la herramienta con la que se resuelve el 80% de los
problemas de colocación.
**Compruebas:** la 430 muestra sus dos columnas con los colores cruzados.
`feat: mostrar el movimiento en columnas enfrentadas`

## Fase 1 bis · El BOE como fuente

Se añade a mitad de la fase 2. Al ver las fichas completas aparecieron fallos
que venían del OCR del texto refundido (títulos perdidos, párrafos partidos,
numeración reconstruida). En lugar de ir arreglándolos uno a uno, se cambia de
fuente: el texto consolidado del BOE en XML, sin OCR. El parser conserva su
lógica; cambia la parte que lee el texto.

### Paso 1b·1 · Descargar el BOE
**Qué:** `tools/download_boe.py` pide a la API de datos abiertos del BOE el
índice y el texto completo de `BOE-A-2007-19884` y los guarda tal cual en
`sources/boe/indice.xml` y `sources/boe/texto.xml`.
**Aprendes:** qué es una API, qué es una petición HTTP, `urllib`, los códigos de
respuesta (200, 404).
**Compruebas:** existen los dos ficheros y el texto pesa unos 4 MB.
`feat: descargar el texto del PGC desde el BOE`

### Paso 1b·2 · Leer un bloque del XML
**Qué:** encontrar un bloque por su `id`, quedarse con su última versión y
sacar sus párrafos sin las notas del BOE.
**Aprendes:** qué es XML, `xml.etree.ElementTree`, recorrer un árbol (el mismo
concepto que el DOM).
**Compruebas:** el bloque `grupo4-2` da, entre otros, el párrafo
"430. Clientes".
`feat: leer los bloques del XML del BOE`

### Paso 1b·3 · El cuadro de cuentas desde las tablas
**Qué:** recorrer las tablas de la cuarta parte (una fila por cuenta) y sacar
grupos, subgrupos, cuentas y subcuentas con la misma forma de dato de siempre.
**Aprendes:** recorrer filas y celdas; deducir el nivel por la columna.
**Compruebas:** 9 grupos, y la 430 se llama "Clientes" y cuelga del 43.
`feat: extraer el cuadro de cuentas del BOE`

### Paso 1b·4 · Las fichas desde la quinta parte
**Qué:** definición, presentación y movimientos de cada cuenta, con la máquina
de estados adaptada. Los movimientos guardan su etiqueta original:
`{"etiqueta": "a1", "texto": "..."}`, y `null` en la frase de entrada.
**Aprendes:** adaptar código que ya funciona a una entrada nueva.
**Compruebas:** la 430 sale con a1-a3 y b1-b9; la 642 tiene su propia ficha.
`feat: extraer las fichas del BOE con sus etiquetas originales`

> **Ojo, esto no lo arregla el BOE:** frases de presentación que no empiezan por
> "Figurará" ("Las cuentas de este subgrupo figurarán en el pasivo corriente
> del balance", unas 40, sobre todo en subgrupos) acababan en la definición.
> Es la regla del parser, no el OCR. Hay que resolverlo en este paso para que
> la ficha no diga "sin presentación" cuando sí la hay.

### Paso 1b·5 · Comparar con los datos anteriores
**Qué:** `tools/compare.py` compara, cuenta a cuenta, el JSON nuevo con el que
salía del texto refundido, y se revisa la lista de diferencias con Albert.
Después se decide si el Markdown viejo se retira.
**Aprendes:** por qué se contrasta con una segunda fuente.
**Compruebas:** cada diferencia tiene explicación (un fallo del OCR que
desaparece o un caso nuevo que arreglar).
`feat: comparar los datos del BOE con los del texto refundido`

### Paso 1b·6 · La web con los datos nuevos
**Qué:** la web pinta la etiqueta que viene en el dato; se retira la regla de
la minúscula de `pintarMovimientos`. Se retiran también el texto del OCR y
`parser.py`, con lo que dependa de ellos (decidido en el paso 1b·5).
**Aprendes:** cambiar el formato de unos datos sin romper quien los usa.
**Compruebas:** la 430 y la 640 se ven igual que antes, ahora con la
numeración del propio PGC.
`refactor: usar las etiquetas del BOE en el movimiento`

---

## Fase 2 (continuación)

### Paso 17 · Navegar entre cuentas
**Qué:** las etiquetas de contrapartida llevan a la ficha de esa cuenta, y la URL
cambia (`#430`), así que el botón "atrás" funciona y se puede compartir un enlace.
**Aprendes:** el `hash` de la URL y qué es "enrutar" en una página.
**Compruebas:** de la 430 llegas a la 436, vuelves con "atrás", y el enlace
directo a `#436` funciona.
`feat: navegar entre cuentas por la URL`

> **Decidido en este paso:** en el árbol, el título de un grupo o subgrupo es
> el enlace a su ficha y el triángulo es el que pliega. Un enlace a una cuenta
> que no existe enseña un aviso. Las remisiones del texto van en un paso propio,
> el 17 bis.

### Paso 17 bis · Las remisiones del texto, como enlaces
**Qué:** idea de Albert. En la definición y la presentación, las remisiones a
otras cuentas ("análogo al señalado para la cuenta 100", en la 101; "cuentas
663 y 763"; "subgrupo 58") pasan a ser enlaces, como las contrapartidas. El
parser las detecta y las guarda en el JSON, como hizo con las contrapartidas
en el paso 9.
**Aprendes:** una regla de datos que mira el contexto, no solo el número: de
los 448 números que coinciden con una cuenta, unos 15 no son remisiones
("artículo 170", "artículos 239 a 243", "Ley 46/1998").
**Compruebas:** en la 101, el 100 es un enlace; en la que cite el "artículo
239", el 239 no lo es.
`feat: convertir en enlaces las remisiones del texto`

### Paso 18 · El índice y la ficha rápida
**Qué:** el índice de contenidos a la izquierda de la ficha y el panel de ficha
rápida + contrapartidas a la derecha.
**Compruebas:** se parece a la maqueta.
`feat: añadir el índice y el panel lateral de la ficha`

> **Decidido en este paso:** a la izquierda va el árbol del cuadro de cuentas,
> no el índice de la ficha (la ficha tiene tres apartados y cabe en una
> pantalla). La ficha rápida lleva solo datos del JSON: plan, nivel, grupo,
> subgrupo y las contrapartidas con su nombre. El buscador sube a la cabecera,
> con los resultados en una lista desplegable. De lo que dibujan las maquetas
> entran las migas de pan; "Ver también", "Vecinas" y el menú de módulos se
> quedan fuera. La etiqueta del grupo de debajo del título (paso 15) se quita.
> El commit cambia de nombre: `feat: repartir la página en árbol, ficha y ficha rápida`.

### Paso 19 · Que funcione en el móvil
**Qué:** las columnas se apilan, la barra lateral se esconde.
**Aprendes:** media queries y por qué se diseña primero para pantalla estrecha.
**Compruebas:** lo abres en tu móvil desde la URL publicada.
`feat: adaptar la interfaz a pantallas estrechas`

> **Decidido en este paso:** dos puntos de corte, 64em (tres columnas) y 40em
> (movimiento enfrentado). En el móvil no se ven el árbol ni la ficha rápida.
> La cabecera se queda solo con el buscador, centrado: el título y el
> subtítulo se quitan.

### Paso 19 bis · El árbol en el móvil
**Qué:** un botón "☰ Cuadro de cuentas" en la cabecera, solo en pantalla
estrecha, que abre el árbol por encima de la ficha. Se cierra al elegir una
cuenta. Idea de Albert (él lo pensó como un gesto con el dedo; se cambió por
un botón, ver CHANGELOG).
**Aprendes:** cambiar el aspecto desde JavaScript poniendo y quitando una
clase, y dejar el "cómo se ve" en el CSS.
**Compruebas:** en el móvil, pulsas el botón, eliges la 430 y el árbol se cierra.
`feat: abrir el árbol desde un botón en el móvil`

> **Decidido en este paso:** el árbol no flota por encima de la ficha: se
> abre en su sitio, entre la cabecera y la ficha, y la empuja hacia abajo.
> Es mucho más sencillo y, como se cierra al elegir una cuenta, basta.

### Paso 19 ter · La ficha rápida como en la maqueta D
**Qué:** idea de Albert. La ficha rápida en dos cajas con su título
("Ficha rápida" y "Contrapartidas"); las contrapartidas, solo con el
número en cajitas de colores cruzados, y el nombre al pasar el ratón.
**Aprendes:** el atributo `title`, `flex-wrap`, `overflow: hidden` para
recortar por el borde redondeado.
**Compruebas:** en la 430, los números van en dos apartados y al dejar el
ratón sobre el 431 sale "Clientes, efectos comerciales a cobrar".
`feat: mostrar la ficha rápida en cajas, como en la maqueta D`

### Paso 19 quater · Enter abre el primer resultado
**Qué:** idea de Albert. En el buscador, Enter abre la ficha del primer
resultado de la lista; si no hay ninguno, no hace nada.
**Aprendes:** el evento `keydown` y `event.key`.
**Compruebas:** escribes "clien", pulsas Enter y se abre la ficha del
primer resultado, el subgrupo 43 (la lista va por orden de código).
`feat: abrir el primer resultado del buscador con Enter`

### Paso 20 · Pulido
Partido en cuatro pasos, un commit cada uno (decidido con Albert al cerrar
el 19 quater).

#### Paso 20·1 · El buscador como en la maqueta B
**Qué:** una lupa dentro de la caja y el número de resultados a la derecha;
en la lista, el título "Cuentas" y cada fila con el código y el nombre en dos
columnas; el primer resultado resaltado (es el que abre Enter). Con la piel
de papel de la maqueta A; "En el articulado" no entra (es de la fase 5).
`feat: dar al buscador el aspecto de la maqueta B`

#### Paso 20·2 · Las migas de pan en color de enlace
**Qué:** las migas en un azul de enlace propio, distinto del azul del Debe,
para que el azul del movimiento siga queriendo decir Debe.
`feat: poner las migas de pan en color de enlace`

#### Paso 20·3 · El árbol como en la maqueta A
**Qué:** "Cuadro de cuentas" pequeño y en mayúsculas; el código en gris en su
columna y el nombre al lado; los grupos con serifa; el triángulo, más
pequeño y en gris (sigue siendo el que pliega, decidido en el paso 17). El
árbol se abre solo por la rama de la cuenta abierta, que va resaltada, y el
camino hasta ella va en el color de enlace.
`feat: dar al árbol el aspecto de la maqueta A`

#### Paso 20·3 bis · Hacer más legible el árbol
**Qué:** idea de Albert, al ver el 20·3: la columna más ancha (22em) y la
letra algo menor; aire entre cuentas y líneas de un nombre más juntas; una
línea guía en lugar de tanta sangría; los subgrupos con la inicial en
mayúscula; la fila se oscurece al pasar el ratón.
**Compruebas:** en la 403, el subgrupo sale "40 Proveedores" y la 401 ocupa
dos líneas.
`fix: hacer más legible el árbol`

#### Paso 20·4 · Lo que quedaba del pulido
**Qué:** tipografías y espaciados definitivos, estados de foco visibles para
quien navegue con teclado. **Pendiente del paso 19:** la página se quedó sin
`<h1>`; hay que decidir cómo se presenta la web y devolverle un título principal.
`feat: pulir el aspecto de la web`

#### Paso 20·5 · El título de la ficha y las zonas, como en la maqueta A
**Qué:** idea de Albert. En el título, el código grande y en negrita y el
nombre en marrón; la cabecera, el árbol y las cajas de la ficha rápida en un
papel más claro que el centro, para que se distingan las zonas.
`feat: dar al título y a las zonas el aspecto de la maqueta A`

#### Paso 20·6 · La barra de desplazamiento de los márgenes, discreta
**Qué:** idea de Albert. Fina y transparente; aparece al pasar el ratón.
`feat: hacer discreta la barra de desplazamiento de los márgenes`

#### Paso 20·7 · Al abrir una ficha, la página sube del todo
**Qué:** lo vio Albert: al abrir una ficha desde el buscador, la cabecera se
quedaba fuera de la vista. Se sube al principio de la página, no al de la ficha.
`fix: subir al principio de la página al abrir una ficha`

#### Paso 20·8 · La ficha centrada y el texto de la norma justificado
**Qué:** idea de Albert. La ficha, centrada en su columna; la definición y la
presentación, justificadas y con guiones automáticos.
`feat: centrar la ficha y justificar el texto de la norma`

#### Paso 20·9 · Los títulos de la ficha, como en la maqueta A
**Qué:** idea de Albert ("todo un poco mazacote"). Los títulos de apartado
se esconden a la vista (no al lector de pantalla); la definición va como
entradilla y la presentación empieza por "Presentación.". El marrón del
nombre, más oscuro.
`feat: quitar a la vista los títulos de los apartados de la ficha`

#### Paso 20·10 · El nombre de la cuenta al pasar el ratón por el movimiento
**Qué:** idea de Albert. Los números del movimiento (y las remisiones del
texto) enseñan el nombre de su cuenta en el `title`, como en la ficha rápida.
`feat: enseñar el nombre de la cuenta al pasar el ratón por el movimiento`

#### Paso 20·11 · La tarjeta de una cuenta al pasar el ratón
**Qué:** idea de Albert. Al dejar el ratón (o llegar con el teclado) sobre un
número de la ficha, una tarjeta con el código, el nombre, de dónde cuelga y
el principio de la definición. Sustituye a los `title` del 19 ter y el 20·10.
**Aprendes:** temporizadores (`setTimeout`, `clearTimeout`), medir dónde
está algo en la ventana (`getBoundingClientRect`), escuchar en el
`document` y mirar de dónde venía el evento, `matchMedia`.
`feat: enseñar una tarjeta de la cuenta al pasar el ratón por sus números`

#### Paso 20·12 · La ficha rápida, armonizada con el resto de la web
**Qué:** idea de Albert. Las cajitas sin franja, como la tarjeta flotante;
el grupo y el subgrupo como líneas del árbol, en el color de enlace.
`feat: armonizar la ficha rápida con el resto de la web`

> **Decidido en el paso 20·4:** la web se llama "Cuentas PGC" (en la
> cabecera, como enlace al inicio, y en la pestaña); el `<h1>` es el título
> de la ficha. Tipografía de la maqueta A con Georgia, sin fuentes de Google.
>
> **Pendiente, sin paso todavía:** la portada. Sin cuenta elegida, el centro
> de la página está vacío; hay que decidir qué se enseña ahí.

> **Aquí ya hay algo que enseñar a los compañeros del máster.** Buen momento para
> parar, usarlo unas semanas y apuntar qué echas en falta antes de seguir.

### Que la encuentre quien la necesite

Añadido el 15/10/2026, al hablar de cómo dar a conocer la web. Se queda en
GitHub Pages: cambiar de alojamiento no trae visitas. Lo primero es contarlo
(el máster, profesores y academias, LinkedIn); estos pasos ayudan a que,
además, Google la entienda y quien llegue se fíe.

#### Paso 20·13 · Que Google y las pestañas sepan qué hay en cada ficha
**Qué:** cada ficha cambia el título de la pestaña ("430 Clientes · Cuentas
PGC") y vuelve a "Cuentas PGC" sin cuenta. Una descripción de la web en
`<meta name="description">`. Fuera del código, dar de alta la web en Google
Search Console (lo hace Albert, con su cuenta de Google).
**Aprendes:** `document.title`; qué lee Google de una página y por qué una
web con `#430` es, para él, una sola página.
**Compruebas:** al abrir la 430, la pestaña dice "430 Clientes · Cuentas PGC".
`feat: poner en la pestaña el título de cada ficha`

#### Paso 20·14 · La página "Acerca de"
**Qué:** una página que diga de dónde salen los datos (el texto consolidado
del BOE, `BOE-A-2007-19884`, con su fecha de actualización), quién la ha
hecho, que es una ayuda para estudiar y consultar y no sustituye al texto
oficial, y que no usa cookies ni recoge datos. Enlazada desde la cabecera.
**Compruebas:** se llega a ella desde cualquier ficha y se vuelve con "atrás".
`feat: añadir la página acerca de`

> **Pendiente, como decisión:** una página HTML propia para cada cuenta
> (`430.html`...), generada por un script de Python como el que hace el JSON.
> Es lo que haría que la web saliera en Google al buscar una cuenta concreta.
> Pero es un cambio grande, que roza la regla de "sin paso de compilación"
> (sección 5 de CLAUDE.md), y se decide con Albert, con su coste y su
> beneficio, cuando se sepa si la web se usa.
>
> **Para más adelante, si hace falta:** un dominio propio (unos 10-15 € al
> año, la web seguiría en GitHub Pages) y contar visitas con una herramienta
> sin cookies; Google Analytics obligaría a poner aviso de cookies.

---

## Fase 2 bis · El analizador de balances

Añadida el 07/12/2026. El curso del máster va de análisis de balances y
ratios, y para estudiarlo hace falta poder meter un balance y mirarlo de
muchas formas. Por eso va **antes del simulador**. No lo necesita: el
simulador va de los asientos al balance; el analizador parte de un balance
ya hecho, el del enunciado. Las reglas del contenido están en
`docs/lessons-plan.md` (no se copia el material; las fórmulas y orientaciones
llevan su origen).

**La idea:** un **caso** es una empresa con sus partidas y los importes de
varios años. Albert hace lo mismo que en el ejercicio: coloca cada partida en
su **epígrafe del modelo normal de balance** (que sale del BOE), y de los
epígrafes salen las **masas** del análisis. Sobre el mismo caso, cada parte
del curso es una vista. La web no clasifica sola: clasificar es el ejercicio.

**El analizador vive en su propia página**, `web/analysis.html`, como
`about.html`. Enlaza a las fichas de cuentas (`index.html#430`), pero no toca
el enrutador ni los enlaces que ya existen.

Los primeros pasos están detallados; los del final, esbozados.

### Preparación

#### Paso A·0 · El material, fuera de git
**Qué:** `material/` entra en el `.gitignore` y, **después**, Albert copia
dentro los cuatro `.docx` de las lecciones.
**Aprendes:** por qué el orden importa: un `git add .` antes del
`.gitignore` los habría subido a un repositorio público.
**Compruebas:** `git status` solo enseña el `.gitignore` modificado.
`chore: reservar la carpeta del material del curso`

### Los datos

#### Paso A·1 · El modelo de balance, desde el BOE
**Qué:** el parser saca del bloque `balance` del BOE el árbol del modelo
normal (A) → I. → 1. → a)) y lo guarda en `data/balance-model.json`. De
cada línea guarda también **las cuentas que la forman**, que el BOE da en
su primera columna, separando las que suman de las que restan (las que van
entre paréntesis).
**Aprendes:** reutilizar `boe_reader.py`; montar un árbol a partir de una
numeración; limpiar una columna irregular: subgrupos enteros ("44"),
espacios sobrantes ("(2818 )"), líneas partidas en varias filas, epígrafes
sin cuentas.
**Compruebas:** el activo no corriente sale con sus seis epígrafes, del I
al VI (el VII, "Deudores comerciales no corrientes", no está en el modelo:
la norma 8 de elaboración dice que se crea solo si hace falta); "1. Clientes por ventas y prestaciones de servicios" suma la 430,
431, 432, 435 y 436 y resta la 437, 490 y 4935.
`feat: extraer el modelo de balance del BOE`

> Esa columna es la **tabla de correspondencias cuenta → línea del balance**,
> con el signo, que el paso 30 daba por pendiente de fuente. Está en el BOE.

> Las líneas que añaden los modelos del Registro Mercantil ("Clientes... a
> largo plazo / a corto plazo", "Reserva de capitalización") no están en el
> BOE y no entran.

### El modelo de balance en la wiki

Idea de Albert: que los epígrafes se puedan consultar como las cuentas, con
lo que ya hay (fichas, enlaces, tarjeta al pasar el ratón). Van en
`index.html`, no solo en el analizador, para que la ficha de una cuenta
diga dónde se presenta en el balance.

#### Paso A·1 bis · La ficha de un epígrafe
**Qué:** una ficha para cada línea del modelo: su nombre, de qué cuelga
(migas de pan) y sus cuentas en dos apartados, las que suman y las que
restan, con los números como enlaces a sus fichas. El enrutador aprende una
ruta nueva para los epígrafes (por ejemplo `#balance/B.III.1`; la forma
exacta se decide en el paso). **`#430` sigue igual:** solo los epígrafes
llevan prefijo, y ningún enlace compartido se rompe.
**Aprendes:** ampliar un enrutador sin romper lo que ya funciona.
**Compruebas:** en la ficha de "1. Clientes por ventas y prestaciones de
servicios", el 437 está entre las que restan y lleva a la ficha de la 437.
`feat: añadir la ficha de los epígrafes del balance`

#### Paso A·1 ter · De la cuenta a su epígrafe
**Qué:** en la ficha rápida de una cuenta, una línea "En el balance" con el
epígrafe (o los epígrafes) donde se presenta, como enlace.
**Aprendes:** buscar al revés en unos datos; reconocer que una cuenta entra
por su subgrupo (la 440 está en el "44" de "Deudores varios").
**Compruebas:** la 430 lleva a "1. Clientes por ventas y prestaciones de
servicios"; la 440, a "3. Deudores varios".
`feat: enlazar cada cuenta con su epígrafe del balance`

#### Paso A·1 quater · El modelo de balance en el árbol
**Qué:** el margen izquierdo enseña también el modelo de balance, plegable,
para llegar a cualquier epígrafe sin conocer su ruta. Cómo conviven el
cuadro de cuentas y el modelo en el mismo margen se decide en el paso.
`feat: añadir el modelo de balance al árbol`

> **Pendiente, sin paso:** que el buscador de la cabecera encuentre también
> los epígrafes.

> **Pendiente, sin paso (idea de Albert, 09/12/2026):** ahora las
> subcuentas (2801, 2802...) solo se encuentran con el buscador: ni el árbol
> ni la ficha de su cuenta las enseñan. Para estudiar es un fallo de diseño.
> Posibilidad: una tarjeta a la izquierda de la pantalla con las subcuentas
> de la cuenta abierta. Dónde va exactamente y cómo convive con el árbol se
> decide al hacer el paso.

#### Paso A·2 · Las masas del análisis
**Qué:** a qué masa va cada epígrafe: activo no corriente, existencias,
realizable, disponible, patrimonio neto, pasivo no corriente y pasivo
corriente. Sale del material (lección 1) y lo revisa Albert. El verificador
comprueba que no queda ningún epígrafe sin masa.
**Aprendes:** cómo un dato puede depender de otro sin repetirlo.
**Compruebas:** "VII. Efectivo y otros activos líquidos equivalentes" va al
disponible.

> **Se decide en este paso:** si se aceptan datos escritos a mano en `data/`.
> Hasta ahora todo lo que hay ahí lo genera un script a partir de `sources/`.

#### Paso A·2 bis · La ficha de cada masa
**Qué:** idea de Albert. Una ficha en la wiki para cada una de las siete
masas, como las de las cuentas y los epígrafes: qué es, explicado con
palabras propias a partir de la lección 1; qué epígrafes la forman, como
enlaces; y de qué lección y apartado sale. La ficha de un epígrafe dice,
además, a qué masa pertenece.
**Aprendes:** que un texto escrito a mano también es un dato, y por eso
lleva su origen.
**Compruebas:** desde la ficha de "Realizable" llegas a "III. Deudores
comerciales y otras cuentas a cobrar", y desde ese epígrafe vuelves al
realizable.
`feat: añadir la ficha de cada masa`

> **Ojo, contenido:** las masas no están en el BOE (el modelo llega hasta
> "B) Activo corriente" y sus epígrafes). Salen del material del curso, y
> las reglas de `docs/lessons-plan.md` mandan: no se copia el texto, se
> escribe de nuevo, y Albert lo revisa contra la lección antes del commit.

#### Paso A·3 · La forma de un caso
**Qué:** una empresa, sus años y sus partidas (nombre, importe de cada año
y el epígrafe que le pone Albert). Sin interfaz: solo los datos y las
funciones que los manejan. Con un ejemplo clásico **inventado**, no el de un
ejercicio del curso.
**Aprendes:** diseñar un dato antes de pintarlo, como en el paso 7.

> El caso guarda las partidas igual vengan de donde vengan: del formulario
> o, algún día, del importador.

### La interfaz

#### Paso A·4 · La página del analizador
**Qué:** `web/analysis.html`, enlazada desde la cabecera, que pinta el
modelo de balance vacío.

> **Decidido antes de empezar (07/12/2026):** la página sigue la estructura
> de la wiki, como la de las fichas: las vistas del caso a la izquierda
> (donde va el árbol), el trabajo en el centro y, a la derecha, una ficha
> rápida con el cuadre y las masas siempre a la vista (se queda pegada al
> bajar). El centro es el de la maqueta del cuaderno: apartados numerados,
> uno debajo de otro. La maqueta, fusión de las dos, es
> `docs/mockups/e-analyzer.html`. **Pendiente:** en el móvil el cuadre importa
> más que en las fichas, y probablemente tiene que verse encima del trabajo,
> no esconderse.

#### Paso A·5 · Escribir las partidas
**Qué:** un formulario para añadir partidas y años.
**Aprendes:** formularios; leer números escritos en castellano ("1.400,50").

#### Paso A·6 · Clasificar
**Qué:** un desplegable de epígrafe en cada partida. El balance ordenado se
rellena solo, con sus totales, y avisa si cuadra o no cuadra. Junto al
desplegable se puede consultar qué cuentas lleva el epígrafe elegido, con
enlace a su ficha de la wiki: es consultar el PGC, no clasificar. La web no
elige ni corrige.

> **Decidido antes de empezar (07/12/2026):** una sola vista, "Clasificar",
> con dos apartados. Arriba, las partidas **en el orden del enunciado**, con
> el epígrafe debajo del nombre y el aviso "Quedan N por clasificar". Las
> filas no cambian de sitio al clasificarlas. Debajo, el balance ordenado en
> dos columnas (activo frente a patrimonio neto y pasivo), con un selector
> de año y solo los epígrafes con importe. Lo que se ordena a medida que se
> clasifica es el balance, no la lista. Así, el centro enseña partida →
> epígrafe y la ficha rápida, epígrafe → masa.

#### Paso A·6 bis · Iluminar el camino
**Qué:** idea de Albert, para que quede claro de dónde sale cada masa. Al
pasar el ratón (o llegar con el teclado) por una masa de la ficha rápida,
se iluminan sus epígrafes en el balance ordenado y sus partidas en la
lista. Al revés también: una partida ilumina su epígrafe y su masa
(*Clientes → B) III. Deudores comerciales → Realizable*). Al pulsar una
masa se abre su ficha de la wiki (paso A·2 bis).
**Aprendes:** guardar en el HTML a qué pertenece cada cosa (atributos
`data-`) y buscar por ese atributo; reutilizar lo del paso 20·11
(escuchar en el `document` y mirar de dónde venía el evento).
**Compruebas:** al pasar por "Realizable" se iluminan "III. Deudores
comerciales..." y la partida "Clientes", y nada más.
`feat: iluminar el camino de cada partida hasta su masa`

> Las masas **no llevan colores**: siete colores nuevos serían ruido y
> competirían con el azul y el ámbar, que en esta web quieren decir Debe y
> Haber. La luz es un sombreado de papel más oscuro.

#### Paso A·7 · Guardar
**Qué:** el caso se guarda en `localStorage` y sigue ahí al volver.

#### Paso A·8 · Exportar e importar el caso
**Qué:** el caso entero, con su clasificación, como fichero, para guardarlo
o pasárselo a un compañero.

### El análisis del balance (lección 2)

#### Paso A·8 bis · Las masas de tu caso
**Qué:** idea de Albert. La primera vista del análisis, antes de calcular
nada: cada masa del caso con su importe, el principio de su explicación y
las partidas que la forman (*Realizable · 7.200 · Clientes 7.200 → B) III.
Deudores comerciales*). La explicación **no se escribe otra vez**: es el
mismo texto de la ficha de la masa (paso A·2 bis), con un enlace para leer
el resto. Las partidas se iluminan como en el paso A·6 bis.
**Aprendes:** que un texto tenga un solo sitio y se use en varios.
**Compruebas:** el texto del realizable es el mismo en la vista y en su
ficha, y al cambiar la clasificación de "Clientes", la vista cambia.
`feat: explicar las masas del caso`

> La ficha (A·2 bis) explica qué es una masa en general, y es de consulta.
> Esta vista enseña las masas **de tu caso**. Va antes de los porcentajes:
> primero se entiende qué es cada masa y después se ve cuánto pesa.

- **A·9.** Las masas y sus porcentajes (análisis vertical).
- **A·10.** El gráfico del balance en bloques, en SVG.
- **A·11.** La comparativa entre años, base 100 (análisis horizontal).
- **A·12.** El fondo de maniobra y los principios orientadores.
- **A·13.** El estado de origen y aplicación de fondos.

### Esbozado, se detalla al llegar

- Los ratios del balance: liquidez, endeudamiento, rotación, cobro y pago.
- La cuenta de pérdidas y ganancias, con su modelo también sacado del BOE.
- El análisis de las ventas y el umbral de rentabilidad (lección 3).
- Los gastos, la productividad, la eficacia y la eficiencia (lección 3).
- La rentabilidad y el crecimiento (lección 4).

> **Pendiente, sin paso:** el importador de partidas. Primero, pegar desde
> Excel (Excel copia las celdas como texto con tabuladores); después, si
> hace falta, un fichero CSV. El `.xlsx` no: es un ZIP con XML y obligaría a
> meter una librería. Encaja después del A·8.
>
> **Para después de la fase 4:** que el balance que salga del simulador
> pueda abrirse en el analizador.
>
> **Se decide al llegar:** el nombre de la web ("Cuentas PGC" se queda
> corto) y qué hacer con el vocabulario antiguo del material (circulante,
> exigible...).

---

## Fase 3 · El simulador (módulo 3)

Esbozado. Se detalla al llegar.

- **21.** Diseñar la forma de un ejercicio y de un asiento. Sin interfaz todavía,
  solo los datos y las funciones que los manipulan.
- **22.** Formulario para registrar un asiento, con validación de que cuadra.
- **23.** Guardar el ejercicio en `localStorage`.
- **24.** El libro diario: la lista de asientos, editar y borrar.
- **25.** El libro mayor, **derivado** de los asientos. No se guarda: se calcula.
- **26.** El balance de sumas y saldos, derivado del mayor.
- **27.** Subcuentas propias (4300001 Molins SL) que heredan la naturaleza de su
  cuenta oficial.
- **28.** Exportar e importar el ejercicio como fichero. Con esto ya se pueden
  intercambiar ejercicios con los compañeros.
- **29.** Conectar con el módulo 1: autocompletar la cuenta al escribir el asiento
  y ver su definición sin salir del ejercicio.

## Fase 4 · Cierre y cuentas anuales

- **30.** La tabla de correspondencias cuenta → línea del balance. **Contempla
  desde el principio el signo** (las 28x y 29x restan) y las cuentas que cambian
  de lado según el saldo. Si esto se hace mal, hay que rehacerlo entero.
  **Visto el 07/12/2026:** la tabla está en el BOE, en la primera columna
  del modelo de balance, con el signo (entre paréntesis, las que restan). La
  extrae el paso A·1.
- **31.** El Balance de Situación, modelo normal.
- **32.** La Cuenta de Pérdidas y Ganancias, modelo normal.
- **33.** Asientos de regularización y de cierre.
- **34.** Exportar el mayor y el balance a Excel o CSV.

## Fase 5 · La wiki del articulado (módulo 2)

- **35.** Trocear el Marco Conceptual y las Normas de Registro y Valoración en
  fichas, con el mismo motor de la fase 1.
- **36.** Enlazar en las dos direcciones: de la NRV a sus cuentas y de la cuenta a
  su NRV.
- **37.** Búsqueda unificada sobre cuentas y articulado.

## Fase 6 · PGC de PYMES

- **38.** Conseguir el texto consolidado del RD 1515/2007 y meterlo en `sources/`.
- **39.** Extenderlo todo a dos planes. **PYMES no es un subconjunto del normal**:
  tiene su propio cuadro de cuentas y sus propias normas simplificadas.
- **40.** Selector de plan en la interfaz.

---

## Cosas que NO están en esta hoja de ruta

Y que no deben colarse sin hablarlo antes:

- Corrección automática de ejercicios.
- Cuentas de usuario, servidor, base de datos.
- Amortizaciones, periodificaciones o IVA automáticos.
- Cualquier framework de JavaScript.
