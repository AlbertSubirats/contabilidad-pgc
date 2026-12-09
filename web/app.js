// Lee el cuadro de cuentas, lo muestra como árbol, busca cuentas con el
// buscador de la cabecera y enseña la ficha de la cuenta que pide la URL (#430).
// Lee también el modelo de balance, para la ficha de cada epígrafe
// (#balance/activo.B.III.1).

// Todas las cuentas del JSON. Está fuera de las funciones para que todas puedan
// usarla. Empieza vacía y la rellena cargarCuentas cuando llega el fichero.
let todasLasCuentas = [];

// Las mismas cuentas, pero indexadas por su código para encontrarlas al momento:
// { "430": cuenta 430, "4": grupo 4, ...}. La rellena cargarCuentas.
let cuentasPorCodigo = {};

// Los epígrafes del modelo de balance, indexados por su id: 
// { "activo.B.III.1": epígrafe, ...}. Los rellena cargarcuentas
let epigrafesPorId = {};

// Todos los epígrafes, en el orden del BOE. Hace falta la lista, además del
// índice, para recorrerlos en orden (los hijos de un epígrafe). La rellena
// cargarCuentas.
let todosLosEpigrafes = [];

// Lo que llevan delante, en la URL, los epígrafes del balance
// (#balance/activo.B.III.1). Las cuentas no llevan nada (#430).
const PREFIJO_BALANCE = "balance/";

// Cómo se escribe cada nivel en las etiquetas de la ficha.
const nombreDelNivel = {
    grupo:     "Grupo",
    subgrupo:  "Subgrupo",
    cuenta:    "Cuenta",
    subcuenta: "Subcuenta",
};

// Cómo se escribe cada plan en la ficha rápida. De momento solo hay uno.
const nombreDelPlan = {
    "pgc-general": "PGC normal",
};

// La caja de texto del buscador. Se busca una sola vez y se guarda aquí.
const cajaBuscador = document.getElementById("buscador");

// Fabrica un enlace a la ficha de una cuenta: <a href="#430">. El enlace solo
// cambia la URL; quien abre la ficha es mostrarCuentaDeLaUrl, que se entera
// por el evento hashchange. Lo usan la lista, el árbol y las contrapartidas.
function crearEnlaceACuenta(codigo, texto) {
    const enlace = document.createElement("a");
    enlace.href = "#" + codigo;
    enlace.textContent = texto;
    return enlace;
}

// Fabrica el enlace de una línea del árbol (grupo, subgrupo o cuenta). Como
// en la maqueta A, el código y el nombre van cada uno en su <span>, para que
// el CSS ponga el código en gris y en su columna, y el nombre al lado.
// La usa también la ficha rápida para su grupo y su subgrupo, así se ven
// igual a los dos lados de la página.
function crearEnlaceDelArbol(cuenta) {
    const enlace = crearEnlaceACuenta(cuenta.codigo, "");

    const codigo = document.createElement("span");
    codigo.className = "codigo-arbol";
    codigo.textContent = cuenta.codigo;
    enlace.appendChild(codigo);

    const nombre = document.createElement("span");
    nombre.className = "nombre-arbol";
    nombre.textContent = cuenta.nombre;
    enlace.appendChild(nombre);

    return enlace;
}

// Fabrica un enlace a la ficha de un epígrafe del balance:
// <a href="#balance/activo.B.III">III. Deudores comerciales...</a>.
// lo usan las migas y la lista de los epígrafes de debajo.
function crearEnlaceAEpigrafe(epigrafe) {
    const enlace = document.createElement("a");
    enlace.href = "#" + PREFIJO_BALANCE + epigrafe.id;
    enlace.textContent = epigrafe.nombre;
    return enlace;
}

// Fabrica el <li> de una cuenta del árbol, con su enlace dentro.
function crearElementoDeCuenta(cuenta) {
    const elemento = document.createElement("li");
    elemento.appendChild(crearEnlaceDelArbol(cuenta));
    return elemento;
}

// Fabrica el <li> de un resultado del buscador. Como en la maqueta B, el
// código y el nombre van cada uno en su <span>, para que el CSS los ponga en
// dos columnas: así todos los nombres empiezan a la misma altura.
function crearResultado(cuenta) {
    const elemento = document.createElement("li");
    const enlace = crearEnlaceACuenta(cuenta.codigo, "");

    const codigo = document.createElement("span");
    codigo.className = "codigo-resultado";
    codigo.textContent = cuenta.codigo;
    enlace.appendChild(codigo);

    const nombre = document.createElement("span");
    nombre.textContent = cuenta.nombre;
    enlace.appendChild(nombre);

    elemento.appendChild(enlace);
    return elemento;
}

// Vacía la lista de resultados y la vuelve a llenar con las cuentas que reciba.
function pintarLista(cuentasAMostrar) {
    const lista = document.getElementById("lista-cuentas");
    lista.replaceChildren();

    for (const cuenta of cuentasAMostrar) {
        const elemento = crearResultado(cuenta);
        lista.appendChild(elemento);
    }
}

// Escribe en la caja cuántas cuentas se han encontrado: "34 resultados", o
// "1 resultado" en singular.
function pintarContador(cantidad) {
    const contador = document.getElementById("contador-resultados");
    if (cantidad === 1) {
        contador.textContent = "1 resultado";
    } else {
        contador.textContent = cantidad + " resultados";
    }
}

// Pasa un texto a minúsculas y le quita las tildes. Así "Amortización" y
// "Amortizacion" quedan iguales y se pueden comparar.
function normalizar(texto) {
    const enMinusculas = texto.toLowerCase();
    // NFD separa cada letra con tilde en dos piezas: la letra y la tilde suelta.
    const separado = enMinusculas.normalize("NFD");
    // Borra todas las tildes sueltas y deja solo las letras.
    const sinTildes = separado.replace(/[\u0300-\u036f]/g, "");
    return sinTildes;
}

// La llama el navegador cada vez que cambia el texto de la caja de búsqueda.
// Enseña los resultados en el desplegable, o lo esconde si la caja se ha
// quedado vacía.
function filtrarCuentas() {
    const desplegable = document.getElementById("desplegable-buscador");
    const lista = document.getElementById("lista-cuentas");
    const textoBuscado = normalizar(cajaBuscador.value);

    // Sin texto no hay nada que buscar: el desplegable se esconde, el
    // contador se vacía y ya está.
    if (textoBuscado === "") {
        desplegable.hidden = true;
        document.getElementById("contador-resultados").textContent = "";
        return;
    }

    // filter recorre todas las cuentas y se queda con aquellas para las que
    // la función de dentro devuelve true.
    const encontradas = todasLasCuentas.filter(function (cuenta) {
        // El código, por el principio: "43" encuentra 430, pero no 143.
        const coincideCodigo = cuenta.codigo.startsWith(textoBuscado);
        // El nombre, en cualquier posición.
        const coincideNombre = normalizar(cuenta.nombre).includes(textoBuscado);
        return coincideCodigo || coincideNombre;
    });

    pintarLista(encontradas);
    pintarContador(encontradas.length);

    // Si nada coincide, se dice, en vez de enseñar una lista vacía.
    if (encontradas.length === 0) {
        const aviso = document.createElement("li");
        aviso.className = "aviso-sin-texto";
        aviso.textContent = "Ninguna cuenta coincide con «" + cajaBuscador.value + "».";
        lista.appendChild(aviso);
    }

    desplegable.hidden = false;
}

// Cierra el buscador: vacía la caja y el contador y esconde el desplegable.
// Se llama al pulsar un resultado, porque entonces ya se ha encontrado lo que
// se buscaba.
function cerrarBuscador() {
    cajaBuscador.value = "";
    document.getElementById("contador-resultados").textContent = "";
    document.getElementById("desplegable-buscador").hidden = true;
}

// La llama el navegador cada vez que se pulsa una tecla dentro de la caja.
// Si es Enter, abre la ficha del primer resultado de la lista.
// "evento" lo pone el navegador: es un objeto con los detalles de lo que ha
// pasado. evento.key dice qué tecla ha sido ("Enter", "a", "Escape"...).
function abrirPrimerResultado(evento) {
    if (evento.key !== "Enter") {
        return;
    }

    // Con el desplegable escondido no hay resultados que abrir. Hay que
    // mirarlo: al cerrar el buscador, se esconde pero sus enlaces se quedan.
    if (document.getElementById("desplegable-buscador").hidden) {
        return;
    }

    const lista = document.getElementById("lista-cuentas");

    // querySelector busca dentro de la lista el primer elemento que cumpla
    // el selector, escrito igual que en el CSS: "a" es el primer enlace. Si
    // no hay ninguno (solo el aviso "Ninguna cuenta coincide"), da null.
    const primerEnlace = lista.querySelector("a");
    if (primerEnlace === null) {
        return;
    }

    // El mismo camino que al pulsar el resultado con el ratón: se cierra el
    // buscador y se cambia la URL. primerEnlace.hash es la parte "#430" de
    // su dirección, y el enrutador se entera por el evento hashchange.
    cerrarBuscador();
    location.hash = primerEnlace.hash;
}

// Abre el árbol en el móvil: le pone la clase "abierto" (y el CSS lo enseña)
// y cambia el botón, el texto que se ve y el aria-expanded que lee el lector
// de pantalla. setAttribute cambia un atributo del HTML por su nombre.
function abrirArbol() {
    const boton = document.getElementById("boton-arbol");
    document.getElementById("panel-arbol").classList.add("abierto");
    boton.textContent = "✕ Cerrar el índice";
    boton.setAttribute("aria-expanded", "true");
}

// Lo contrario: quita la clase y deja el botón como al principio.
function cerrarArbol() {
    const boton = document.getElementById("boton-arbol");
    document.getElementById("panel-arbol").classList.remove("abierto");
    boton.textContent = "☰ Índice";
    boton.setAttribute("aria-expanded", "false");
}

// La llama el navegador al pulsar el botón: si el árbol está abierto lo
// cierra, y si está cerrado lo abre. classList.contains dice si el elemento
// tiene esa clase (true) o no (false).
function abrirOCerrarArbol() {
    const estaAbierto = document.getElementById("panel-arbol").classList.contains("abierto");
    if (estaAbierto) {
        cerrarArbol();
    } else {
        abrirArbol();
    }
}

// La llama el navegador al pulsar cualquier cosa dentro del árbol. Si lo
// pulsado es una cuenta (un enlace), ya se ha elegido: el árbol se cierra.
// Si es un triángulo, no, porque solo se está plegando o desplegando.
// evento.target es el elemento exacto que se ha pulsado: puede ser el
// <span> del código, que está dentro del enlace; closest("a") sube hasta el
// enlace, y da null si lo pulsado no estaba dentro de ninguno.
function cerrarArbolSiSeEligeCuenta(evento) {
    if (evento.target.closest("a") !== null) {
        cerrarArbol();
    }
}

// Construye un índice para encontrar rápido los hijos de cualquier código:
// { "4": [subgrupos del 4], "43": [cuentas del 43], ...}
// Sirve igual para los epígrafes del balance, que también saben quién es su
// padre: { "activo.B.III": [sus epígrafes 1. a 6.], ...}
function agruparPorPadre(cuentas) {
    const hijosPorPadre = {};

    for (const cuenta of cuentas) {
        const padre = cuenta.padre;

        // Los grupos no tienen padre: no son hijos de nadie, así que se saltan.
        if (padre === null) {
            continue;
        }

        // La primera vez que aparece un padre, todavía no tiene lista: se la creamos vacía.
        if (hijosPorPadre[padre] === undefined) {
            hijosPorPadre[padre] = [];
        }

        hijosPorPadre[padre].push(cuenta);
    }
    return hijosPorPadre;
}

// Construye un índice para encontrar cualquier cuenta por su código.
function indexarPorCodigo(cuentas) {
    const indice = {};

    for (const cuenta of cuentas) {
        indice[cuenta.codigo] = cuenta;
    }

    return indice;
}

// El mismo índice para los epígrafes del balance, por su id.
function indexarPorId(epigrafes) {
    const indice = {};

    for (const epigrafe of epigrafes) {
        indice[epigrafe.id] = epigrafe;
    }

    return indice;
}

// Construye el árbol del cuadro de cuentas dentro del <nav>: grupos y
// subgrupos como cajas plegables (<details>), y las cuentas como lista.
function pintarArbol() {
    const arbol = document.getElementById("arbol-cuentas");
    arbol.replaceChildren();

    const grupos = todasLasCuentas.filter(function (cuenta) {
        return cuenta.nivel === "grupo";
    });

    const hijosPorPadre = agruparPorPadre(todasLasCuentas);

    for (const grupo of grupos) {
        const cajaGrupo = document.createElement("details");
        // El título es un enlace a la ficha del grupo; el triángulo de la
        // izquierda es el que pliega y despliega.
        // La clase titulo-grupo es para el CSS: los grupos van con serifa.
        const tituloGrupo = document.createElement("summary");
        tituloGrupo.className = "titulo-grupo";
        tituloGrupo.appendChild(crearEnlaceDelArbol(grupo));

        cajaGrupo.appendChild(tituloGrupo);

        // Los subgrupos de este grupo, cada uno en su propia caja plegable
        // colgada dentro de la caja del grupo.
        const subgrupos = hijosPorPadre[grupo.codigo];
        for (const subgrupo of subgrupos) {
            const cajaSubgrupo = document.createElement("details");
            // La clase titulo-subgrupo es para el CSS: el BOE escribe los
            // subgrupos en mayúsculas, y en el árbol se enseñan en minúsculas.
            const tituloSubgrupo = document.createElement("summary");
            tituloSubgrupo.className = "titulo-subgrupo";
            tituloSubgrupo.appendChild(crearEnlaceDelArbol(subgrupo));
            cajaSubgrupo.appendChild(tituloSubgrupo);

            // Las cuentas de este subgrupo, como una lista normal dentro de su caja.
            const listaCuentas = document.createElement("ul");
            const cuentas = hijosPorPadre[subgrupo.codigo];

            for (const cuenta of cuentas) {
                const elemento = crearElementoDeCuenta(cuenta);
                listaCuentas.appendChild(elemento);
            }

            cajaSubgrupo.appendChild(listaCuentas);
            cajaGrupo.appendChild(cajaSubgrupo);
        }

        arbol.appendChild(cajaGrupo);
    }
}

// Fabrica el enlace de un epígrafe en el árbol del balance, con el mismo
// aspecto que las cuentas: el número en gris y en su columna, y el nombre al
// lado. El BOE da el nombre entero ("III. Deudores comerciales..."), así que
// se corta por el primer espacio: lo de antes es el número ("III."), y lo de
// después, el nombre. indexOf dice en qué posición está el primer espacio.
function crearEnlaceDelArbolDeBalance(epigrafe) {
    const enlace = crearEnlaceAEpigrafe(epigrafe);
    enlace.textContent = "";

    const posicionEspacio = epigrafe.nombre.indexOf(" ");

    const numero = document.createElement("span");
    numero.className = "codigo-arbol";
    numero.textContent = epigrafe.nombre.slice(0, posicionEspacio);
    enlace.appendChild(numero);

    const nombre = document.createElement("span");
    nombre.className = "nombre-arbol";
    nombre.textContent = epigrafe.nombre.slice(posicionEspacio + 1);
    enlace.appendChild(nombre);

    return enlace;
}

// Fabrica la caja plegable de un epígrafe que tiene otros debajo, con todos
// ellos dentro. Es una función RECURSIVA: para pintar a sus hijos se llama a
// sí misma, y cada hijo hace lo mismo con los suyos. Así sirve para cualquier
// profundidad, sin saber de antemano cuántos niveles hay (el balance tiene
// hasta cuatro, y no en todas las ramas los mismos). Se para sola: un
// epígrafe sin hijos no vuelve a llamarla, va como línea de una lista.
// Los hijos sin hijos que van seguidos se juntan en una misma lista (<ul>),
// para que queden como las cuentas del otro árbol; listaDeHojas es la lista
// que se está llenando, y null cuando toca empezar otra.
function crearRamaDeEpigrafe(epigrafe, hijosPorPadre) {
    const caja = document.createElement("details");

    const titulo = document.createElement("summary");
    titulo.appendChild(crearEnlaceDelArbolDeBalance(epigrafe));
    // Los de arriba del todo ("A) ACTIVO NO CORRIENTE") vienen en mayúsculas
    // en el BOE: la clase titulo-mayusculas los enseña como los subgrupos.
    if (epigrafe.padre === null) {
        titulo.className = "titulo-mayusculas";
    }
    caja.appendChild(titulo);

    let listaDeHojas = null;

    for (const hijo of hijosPorPadre[epigrafe.id]) {
        if (hijosPorPadre[hijo.id] !== undefined) {
            // Tiene hijos: su propia caja, hecha por esta misma función.
            caja.appendChild(crearRamaDeEpigrafe(hijo, hijosPorPadre));
            listaDeHojas = null;
        } else {
            // No tiene: una línea en la lista de hojas, que se crea si no hay.
            if (listaDeHojas === null) {
                listaDeHojas = document.createElement("ul");
                caja.appendChild(listaDeHojas);
            }
            const elemento = document.createElement("li");
            elemento.appendChild(crearEnlaceDelArbolDeBalance(hijo));
            listaDeHojas.appendChild(elemento);
        }
    }

    return caja;
}

// Construye el árbol del modelo de balance: dos cajas, "Activo" y
// "Patrimonio neto y pasivo", y dentro de cada una las ramas de sus
// epígrafes de arriba (A), B)...). Las dos cajas no son epígrafes y no
// tienen ficha: su título es texto, sin enlace. Llevan id para que
// marcarEpigrafeEnArbol pueda abrirlas.
function pintarArbolBalance() {
    const arbol = document.getElementById("arbol-balance");
    arbol.replaceChildren();

    const hijosPorPadre = agruparPorPadre(todosLosEpigrafes);

    const lados = [
        { prefijo: "activo", titulo: "Activo" },
        { prefijo: "pasivo", titulo: "Patrimonio neto y pasivo" },
    ];

    for (const lado of lados) {
        const cajaLado = document.createElement("details");
        cajaLado.id = "arbol-balance-" + lado.prefijo;

        const tituloLado = document.createElement("summary");
        // Con serifa como los grupos (titulo-grupo), y con su aire
        // (titulo-lado). Un elemento puede llevar varias clases, separadas
        // por un espacio.
        tituloLado.className = "titulo-grupo titulo-lado";
        tituloLado.textContent = lado.titulo;
        cajaLado.appendChild(tituloLado);

        // Los epígrafes de arriba de este lado: sin padre, y con el id
        // empezando por el lado ("activo.A", "activo.B").
        for (const epigrafe of todosLosEpigrafes) {
            if (epigrafe.padre === null && epigrafe.id.startsWith(lado.prefijo)) {
                cajaLado.appendChild(crearRamaDeEpigrafe(epigrafe, hijosPorPadre));
            }
        }

        arbol.appendChild(cajaLado);
    }
}

// Quita del árbol las marcas de la cuenta anterior: la "actual" y las "en
// camino". querySelectorAll es como querySelector pero devuelve TODOS los
// elementos que cumplen el selector, no solo el primero. La coma del
// selector quiere decir "o", como en el CSS.
// classList es la lista de clases de un elemento; remove quita una sin
// tocar las demás que tenga.
// Se buscan en todo el margen (panel-arbol), no en un solo árbol: la marca
// anterior puede estar en el de las cuentas o en el del balance.
function quitarMarcasDelArbol() {
    const arbol = document.getElementById("panel-arbol");
    const marcados = arbol.querySelectorAll(".actual, .en-camino");

    for (const enlace of marcados) {
        enlace.classList.remove("actual");
        enlace.classList.remove("en-camino");
    }
}

// Marca en el árbol la cuenta que se está viendo y el camino hasta ella, y
// abre las cajas plegables de ese camino: entras en la 430 y el árbol se
// despliega por el grupo 4 y el subgrupo 43, con la 430 resaltada.
// Se sube por los padres como en pintarMigas. Las cajas que el usuario haya
// abierto a mano se quedan abiertas: aquí solo se abre, nunca se cierra.
function marcarEnArbol(cuenta) {
    const arbol = document.getElementById("arbol-cuentas");
    quitarMarcasDelArbol();

    let actual = cuenta;
    while (actual !== undefined) {
        // El enlace de esta cuenta en el árbol: el que apunta a "#430". Entre
        // corchetes, un selector de atributo, como el [hidden] del CSS.
        const enlace = arbol.querySelector('a[href="#' + actual.codigo + '"]');

        // Las subcuentas no están en el árbol: si no hay enlace, se sigue
        // subiendo sin marcar nada.
        if (enlace !== null) {
            if (actual === cuenta) {
                enlace.classList.add("actual");
            } else {
                enlace.classList.add("en-camino");
            }

            // closest sube desde el enlace hasta la primera caja <details>
            // que lo contenga, y open = true la despliega. Para un grupo o un
            // subgrupo es su propia caja; para una cuenta, la de su subgrupo.
            enlace.closest("details").open = true;
        }

        // Al llegar al grupo, padre es null y cuentasPorCodigo[null] no
        // existe: da undefined y el while se para.
        actual = cuentasPorCodigo[actual.padre];
    }

    // Si la cuenta queda fuera de la vista del árbol (el grupo 7 está muy
    // abajo), el árbol se desplaza hasta ella. block: "nearest" mueve lo
    // justo para que se vea, y nada si ya se ve.
    const enlaceActual = arbol.querySelector(".actual");
    if (enlaceActual !== null) {
        enlaceActual.scrollIntoView({ block: "nearest" });
    }
}

// Lo mismo que marcarEnArbol, para un epígrafe en el árbol del balance:
// resalta el epígrafe, pone en el color de enlace los de encima y abre sus
// cajas. Aquí todos los epígrafes están en el árbol, así que siempre hay
// enlace. Al final se abre también la caja del lado (Activo, o Patrimonio
// neto y pasivo), que no es un epígrafe y no sale al subir por los padres.
function marcarEpigrafeEnArbol(epigrafe) {
    const arbol = document.getElementById("arbol-balance");
    quitarMarcasDelArbol();

    let actual = epigrafe;
    while (actual !== undefined) {
        const enlace = arbol.querySelector('a[href="#' + PREFIJO_BALANCE + actual.id + '"]');

        if (actual === epigrafe) {
            enlace.classList.add("actual");
        } else {
            enlace.classList.add("en-camino");
        }
        enlace.closest("details").open = true;

        // Como en marcarEnArbol: arriba del todo, padre es null y
        // epigrafesPorId[null] da undefined, y el while se para.
        actual = epigrafesPorId[actual.padre];
    }

    if (epigrafe.id.startsWith("activo")) {
        document.getElementById("arbol-balance-activo").open = true;
    } else {
        document.getElementById("arbol-balance-pasivo").open = true;
    }

    arbol.querySelector(".actual").scrollIntoView({ block: "nearest" });
}

// Llena un hueco de la ficha con un <p> por cada párrafo de la lista, con las
// remisiones a otras cuentas convertidas en enlaces ("...para la cuenta [100]").
// Si la lista está vacía, pone el aviso: si algo no está en el PGC, se dice.
function rellenarConParrafos(contenedor, parrafos, remisiones, avisoSiNoHay) {
    contenedor.replaceChildren();

    if (parrafos.length === 0) {
        const aviso = document.createElement("p");
        aviso.className = "aviso-sin-texto";
        aviso.textContent = avisoSiNoHay;
        contenedor.appendChild(aviso);
        return;
    }

    for (const texto of parrafos) {
        const parrafo = document.createElement("p");
        parrafo.appendChild(crearTextoConEnlaces(texto, remisiones, "remision"));
        contenedor.appendChild(parrafo);
    }
}

// Crea un texto con algunos de sus números convertidos en enlaces a su
// cuenta: "...con abono a la cuenta [437]." Solo son enlace los números que
// están en la lista de códigos (las contrapartidas de una columna, o las
// remisiones de un apartado); los demás (artículos, porcentajes...) se quedan
// como texto. La clase dice cómo se pinta el enlace: "contrapartida" o "remision".
function crearTextoConEnlaces(texto, codigos, clase) {
    const frase = document.createElement("span");

    // Partir por los números. El paréntesis hace que los números se queden en
    // la lista: "...a la cuenta 437." → ["...a la cuenta ", "437", "."]
    const trozos = texto.split(/(\d+)/);

    for (const trozo of trozos) {
        if (codigos.includes(trozo)) {
            // Al dejar el ratón encima sale la tarjeta de la cuenta (ver
            // programarTarjeta): por la clase, que es la que la reconoce.
            const enlace = crearEnlaceACuenta(trozo, trozo);
            enlace.className = clase;
            frase.appendChild(enlace);
        } else {
            const textoNormal = document.createTextNode(trozo);
            frase.appendChild(textoNormal);
        }
    }

    return frase;
}

// Llena una columna del movimiento: un <li> por movimiento, con su etiqueta
// delante ("a1", "b3"...) tal como la escribe el PGC. En las cuentas de pasivo
// los cargos son la "b", así que la etiqueta no se puede deducir de la columna.
// Si no hay movimientos, pone el aviso.
function pintarMovimientos(lista, movimientos, contrapartidas, avisoSiNoHay) {
    lista.replaceChildren();

    if (movimientos.length === 0) {
        const aviso = document.createElement("li");
        aviso.className = "aviso-sin-texto";
        aviso.textContent = avisoSiNoHay;
        lista.appendChild(aviso);
        return;
    }

    for (const movimiento of movimientos) {
        const elemento = document.createElement("li");

        // Un movimiento sin etiqueta es la frase de entrada de la columna, lo
        // que va detrás de "Se cargará" ("por el importe íntegro..."). Va sin
        // número, ocupando todo el ancho.
        if (movimiento.etiqueta === null) {
            elemento.className = "entrada-movimiento";
        } else {
            const etiquetaDelMovimiento = document.createElement("span");
            etiquetaDelMovimiento.className = "numero-movimiento";
            etiquetaDelMovimiento.textContent = movimiento.etiqueta;
            elemento.appendChild(etiquetaDelMovimiento);
        }

        const frase = crearTextoConEnlaces(movimiento.texto, contrapartidas, "contrapartida");
        elemento.appendChild(frase);

        lista.appendChild(elemento);
    }
}

// Pinta las migas de pan encima del título: "Grupo 4 › Subgrupo 43 › 430".
// Para saber de quién cuelga una cuenta se sube por el árbol: el padre, el
// padre del padre... hasta el grupo, que no tiene padre.
function pintarMigas(cuenta) {
    const migas = document.getElementById("ficha-migas");
    migas.replaceChildren();

    // Primero se apuntan los antepasados, de abajo arriba. No se sabe cuántos
    // hay (un subgrupo tiene uno; una subcuenta, tres), por eso es un while:
    // se repite mientras la cuenta de la que vamos tenga padre.
    // unshift mete cada uno al PRINCIPIO de la lista (push lo mete al final):
    // así, aunque se suba de la 430 al 43 y luego al 4, la lista queda
    // en el orden en que se lee: [grupo 4, subgrupo 43].
    const antepasados = [];
    let actual = cuenta;
    while (actual.padre !== null) {
        actual = cuentasPorCodigo[actual.padre];
        antepasados.unshift(actual);
    }

    // Cada antepasado, como enlace a su ficha y seguido de la flecha.
    for (const antepasado of antepasados) {
        const texto = nombreDelNivel[antepasado.nivel] + " " + antepasado.codigo;
        migas.appendChild(crearEnlaceACuenta(antepasado.codigo, texto));

        const separador = document.createElement("span");
        separador.className = "separador-migas";
        separador.textContent = " › ";
        migas.appendChild(separador);
    }

    // Y al final la cuenta en la que estamos, sin enlace: ya estás en ella.
    const actualSinEnlace = document.createElement("span");
    actualSinEnlace.textContent = cuenta.codigo;
    migas.appendChild(actualSinEnlace);
}

// Añade un par "dato: valor" a la lista de definiciones de la ficha rápida:
// <dt>Grupo</dt><dd>4 · Acreedores...</dd>. El valor llega ya fabricado
// (un texto o un enlace), para que sirva para los dos casos.
function anadirDato(lista, termino, valor) {
    const elementoTermino = document.createElement("dt");
    elementoTermino.textContent = termino;
    lista.appendChild(elementoTermino);

    const elementoValor = document.createElement("dd");
    elementoValor.appendChild(valor);
    lista.appendChild(elementoValor);
}

// Llena una lista de la ficha rápida con las contrapartidas de una columna del
// movimiento: cada una, solo con su código en cajita (el mismo enlace que en
// las frases). Al dejar el ratón encima sale la tarjeta de la cuenta, con su
// nombre (ver programarTarjeta). Si no hay, pone el aviso.
function pintarContrapartidas(lista, codigos, avisoSiNoHay) {
    lista.replaceChildren();

    if (codigos.length === 0) {
        const aviso = document.createElement("li");
        aviso.className = "aviso-sin-texto";
        aviso.textContent = avisoSiNoHay;
        lista.appendChild(aviso);
        return;
    }

    for (const codigo of codigos) {
        const elemento = document.createElement("li");

        const enlace = crearEnlaceACuenta(codigo, codigo);
        enlace.className = "contrapartida";

        elemento.appendChild(enlace);
        lista.appendChild(elemento);
    }
}

// Busca los epígrafes del balance donde entra una cuenta. Una cuenta entra
// si el BOE la nombra a ella o a uno de sus antepasados: la 440 entra por el
// "44" de "3. Deudores varios". Se pregunta si el código de la cuenta EMPIEZA
// por el código citado, y no al revés: que la 2801 esté en "1. Desarrollo"
// no dice nada de la 280, y la 280 no debe salir ahí.
// Devuelve una lista; en cada elemento, el epígrafe y si la cuenta resta en él.
function buscarEpigrafesDeCuenta(codigo) {
    const encontrados = [];

    for (const epigrafe of todosLosEpigrafes) {
        for (const citado of epigrafe.suman) {
            if (codigo.startsWith(citado)) {
                encontrados.push({ epigrafe: epigrafe, resta: false });
            }
        }
        for (const citado of epigrafe.restan) {
            if (codigo.startsWith(citado)) {
                encontrados.push({ epigrafe: epigrafe, resta: true });
            }
        }
    }

    return encontrados;
}

// Rellena la ficha rápida del margen derecho: solo datos que están en el
// JSON o que salen del código (el grupo es su primera cifra; el subgrupo, sus
// dos primeras). Nada que haya que deducir del texto del PGC.
function pintarFichaRapida(cuenta) {
    const datos = document.getElementById("ficha-rapida-datos");
    datos.replaceChildren();

    // createTextNode fabrica un trozo de texto suelto, para los valores que
    // no son enlace.
    anadirDato(datos, "Plan", document.createTextNode(nombreDelPlan[cuenta.plan]));
    anadirDato(datos, "Nivel", document.createTextNode(nombreDelNivel[cuenta.nivel]));

    // El grupo y el subgrupo, como enlaces a su ficha, hechos igual que en el
    // árbol (código y nombre en dos piezas). Cada uno solo si la cuenta está
    // por debajo: un grupo no lleva grupo, porque sería él mismo.
    // La clase enlace-subgrupo es para el CSS: el nombre del subgrupo se
    // enseña con la inicial en mayúscula, como en el árbol.
    if (cuenta.nivel !== "grupo") {
        const grupo = cuentasPorCodigo[cuenta.codigo.slice(0, 1)];
        anadirDato(datos, "Grupo", crearEnlaceDelArbol(grupo));
    }
    if (cuenta.nivel === "cuenta" || cuenta.nivel === "subcuenta") {
        const subgrupo = cuentasPorCodigo[cuenta.codigo.slice(0, 2)];
        const enlaceSubgrupo = crearEnlaceDelArbol(subgrupo);
        enlaceSubgrupo.classList.add("enlace-subgrupo");
        anadirDato(datos, "Subgrupo", enlaceSubgrupo);
    }

    // Dónde se presenta en el balance: cada epígrafe en su renglón, como
    // enlace a su ficha. Van todos dentro de una caja (<div>) porque
    // anadirDato recibe un solo valor, y aquí puede haber dos: la 551 está
    // en el activo y en el pasivo.
    const epigrafes = buscarEpigrafesDeCuenta(cuenta.codigo);
    const enBalance = document.createElement("div");

    if (epigrafes.length === 0) {
        const aviso = document.createElement("span");
        aviso.className = "aviso-sin-texto";
        aviso.textContent = "No aparece en el modelo de balance.";
        enBalance.appendChild(aviso);
    }

    for (const encontrado of epigrafes) {
        const renglon = document.createElement("div");
        renglon.className = "renglon-balance";
        renglon.appendChild(crearEnlaceAEpigrafe(encontrado.epigrafe));
        if (encontrado.resta) {
            renglon.appendChild(document.createTextNode(" (resta)"));
        }
        enBalance.appendChild(renglon);
    }

    anadirDato(datos, "En el balance", enBalance);

    const cargos = document.getElementById("ficha-rapida-cargos");
    const abonos = document.getElementById("ficha-rapida-abonos");

    pintarContrapartidas(cargos, cuenta.contrapartidas_cargos, "Ninguna.");
    pintarContrapartidas(abonos, cuenta.contrapartidas_abonos, "Ninguna.");
}

// Rellena los huecos de la ficha con los datos de una cuenta y la muestra.
function mostrarFicha(cuenta) {
    const ficha = document.getElementById("ficha-cuenta");
    const titulo = document.getElementById("ficha-titulo");
    const etiquetas = document.getElementById("ficha-etiquetas");

    // El título, como en la maqueta A: el código grande y en negrita, y el
    // nombre al lado, más fino y en marrón. Cada uno en su <span> para que
    // el CSS los pinte distinto. Entre los dos, un espacio y no el "·": en la
    // maqueta los separa solo el aire.
    titulo.replaceChildren();

    const codigoTitulo = document.createElement("span");
    codigoTitulo.className = "codigo-titulo";
    codigoTitulo.textContent = cuenta.codigo;
    titulo.appendChild(codigoTitulo);

    titulo.appendChild(document.createTextNode(" "));

    const nombreTitulo = document.createElement("span");
    nombreTitulo.className = "nombre-titulo";
    nombreTitulo.textContent = cuenta.nombre;
    titulo.appendChild(nombreTitulo);

    // El título de la pestaña: así cada pestaña dice qué ficha tiene abierta.
    document.title = cuenta.codigo + " " + cuenta.nombre + " · Cuentas PGC";

    // Las etiquetas se vacían primero: si antes se mostró otra cuenta,
    // sus etiquetas no deben quedarse.
    etiquetas.replaceChildren();

    const etiquetaNivel = document.createElement("span");
    etiquetaNivel.className = "etiqueta";
    etiquetaNivel.textContent = nombreDelNivel[cuenta.nivel];
    etiquetas.appendChild(etiquetaNivel);

    const definicion = document.getElementById("ficha-definicion");
    const presentacion = document.getElementById("ficha-presentacion");

    rellenarConParrafos(definicion, cuenta.definicion, cuenta.remisiones_definicion, "Sin definición en el texto del PGC.");
    rellenarConParrafos(presentacion, cuenta.presentacion, cuenta.remisiones_presentacion, "Sin indicación de presentación en el balance en el texto del PGC.");

    const cargos = document.getElementById("ficha-cargos");
    const abonos = document.getElementById("ficha-abonos");

    pintarMovimientos(cargos, cuenta.cargos, cuenta.contrapartidas_cargos, "Sin cargos en el texto del PGC.");
    pintarMovimientos(abonos, cuenta.abonos, cuenta.contrapartidas_abonos, "Sin abonos en el texto del PGC.");

    pintarMigas(cuenta);
    pintarFichaRapida(cuenta);
    // Antes de subir al principio de la página (abajo): si fuera después,
    // desplazar el árbol podría mover también la página y no quedaría arriba.
    marcarEnArbol(cuenta);

    ficha.hidden = false;
    document.getElementById("ficha-rapida").hidden = false;

    // Si se pulsa una contrapartida al final de un movimiento largo, la página
    // está desplazada hacia abajo: sube para que la ficha nueva se lea desde
    // el principio. Se sube al principio de la PÁGINA (scrollTo(0, 0): cero
    // píxeles desde la izquierda y cero desde arriba), no al de la ficha: con
    // ficha.scrollIntoView() la ficha quedaba pegada al borde de arriba de
    // la ventana y la cabecera, con el buscador, se iba fuera de la vista.
    window.scrollTo(0, 0);
}

// Pinta las migas de pan de un epígrafe: "Activo › B) ACTIVO CORRIENTE ›
// III. Deudores comerciales...". Se sube por los padres como en pintarMigas.
function pintarMigasEpigrafe(epigrafe) {
    const migas = document.getElementById("epigrafe-migas");
    migas.replaceChildren();

    // Primero, el lado del balance, sin enlace: no es un epígrafe y no
    // tiene ficha. El id dice en qué lado está.
    const lado = document.createElement("span");
    if (epigrafe.id.startsWith("activo")) {
        lado.textContent = "Activo";
    } else {
        lado.textContent = "Patrimonio neto y pasivo";
    }
    migas.appendChild(lado);

    const antepasados = [];
    let actual = epigrafe;
    while (actual.padre !== null) {
        actual = epigrafesPorId[actual.padre];
        antepasados.unshift(actual);
    }

    // Cada antepasado, precedido de la flecha. Aquí la flecha va delante, y
    // no detrás como en pintarMigas, porque el primero de todo es el lado.
    for (const antepasado of antepasados) {
        const separador = document.createElement("span");
        separador.className = "separador-migas";
        separador.textContent = " › ";
        migas.appendChild(separador);

        migas.appendChild(crearEnlaceAEpigrafe(antepasado));
    }
}

// Llena una de las dos listas de cuentas de un epígrafe: cada cuenta como en el árbol: 
// un enlace con su código y su nombre ("430 Clientes"). Si no
// hay ninguna, lo dice, como pintarContrapartidas.
function pintarCuentasEpigrafe(lista, codigos) {
    lista.replaceChildren();

    if (codigos.length === 0) {
        const aviso = document.createElement("li");
        aviso.className = "aviso-sin-texto";
        aviso.textContent = "Ninguna.";
        lista.appendChild(aviso);
        return;
    }

        for (const codigo of codigos) {
        const cuenta = cuentasPorCodigo[codigo];
        // El enlace del árbol: código y nombre juntos, cada uno en su <span>.
        const enlace = crearEnlaceDelArbol(cuenta);
        // Como en la ficha rápida: el nombre de un subgrupo, que el BOE
        // escribe en mayúsculas, con solo la inicial en mayúscula.
        if (cuenta.nivel === "subgrupo") {
            enlace.classList.add("enlace-subgrupo");
        }
        const elemento = document.createElement("li");
        elemento.appendChild(enlace);
        lista.appendChild(elemento);
    }
}

// Llena la lista de los epígrafes que cuelgan de este, en el orden del BOE,
// cada uno como enlace a su ficha. Los epígrafes sólo saben quién es su
// padre, así que se recorren todos y se cogen los que tienen este por padre.
// Devuelve cuántos ha puesto, para saber si hay que esconder el apartado.
function pintarHijosEpigrafe(epigrafe) {
    const lista = document.getElementById("epigrafe-hijos");
    lista.replaceChildren();

    let cuantos = 0;
    for (const otro of todosLosEpigrafes) {
        if (otro.padre === epigrafe.id) {
            const elemento = document.createElement("li");
            elemento.appendChild(crearEnlaceAEpigrafe(otro));
            lista.appendChild(elemento);
            cuantos = cuantos + 1;
        }
    }

    return cuantos;
}

// Enseña la ficha de un epígrafe del balance. De momento, solo su título;
// lo demás lo van rellenando los trozos siguientes.
// La ficha de cuenta y la ficha rápida se esconden: son de las cuentas. En
// el margen, se marca el epígrafe en el árbol del balance (y se quita la
// marca de la cuenta que hubiera).
function mostrarFichaEpigrafe(epigrafe) {
    document.getElementById("ficha-cuenta").hidden = true;
    document.getElementById("ficha-rapida").hidden = true;
    marcarEpigrafeEnArbol(epigrafe);

    const titulo = document.getElementById("epigrafe-titulo");
    titulo.textContent = epigrafe.nombre;
    document.title = epigrafe.nombre + " · Cuentas PGC";
    pintarMigasEpigrafe(epigrafe);
    pintarCuentasEpigrafe(document.getElementById("epigrafe-suman"), epigrafe.suman);
    pintarCuentasEpigrafe(document.getElementById("epigrafe-restan"), epigrafe.restan);

    // El apartado de las cuentas solo sale si el epígrafe tiene alguna: los
    // que solo agrupan a otros ("III. Deudores comerciales...") no tienen.
    const apartadoCuentas = document.getElementById("epigrafe-apartado-cuentas");
    if (epigrafe.suman.length > 0 || epigrafe.restan.length > 0) {
        apartadoCuentas.hidden = false;
    } else {
        apartadoCuentas.hidden = true;
    }

    const cuantosHijos = pintarHijosEpigrafe(epigrafe);
    const apartadoHijos = document.getElementById("epigrafe-apartado-hijos");
    if (cuantosHijos > 0) {
        apartadoHijos.hidden = false;
    } else {
        apartadoHijos.hidden = true;
    }

    // El aviso, sólo si no hay nada que enseñar: ni hijos ni cuentas. Pasa en
    // tres epígrafes, como los "4. Derivados." de los grupos IV del activo.
    const avisoSinCuentas = document.getElementById("epigrafe-sin-cuentas");
    if (cuantosHijos === 0 && apartadoCuentas.hidden === true) {
        avisoSinCuentas.hidden = false;
    } else {
        avisoSinCuentas.hidden = true;
    }

    document.getElementById("ficha-epigrafe").hidden = false;
    window.scrollTo(0, 0);
}

// ---------------------------------------------------------------------------
// La tarjeta de una cuenta: sale al dejar el ratón (o llegar con el teclado)
// sobre un número de la ficha, como las vistas previas de la Wikipedia.
// ---------------------------------------------------------------------------

// Los enlaces de la ficha que sacan tarjeta: las contrapartidas (en el
// movimiento y en la ficha rápida), las remisiones de la definición y la
// presentación, y el grupo y el subgrupo de la ficha rápida (los enlaces de
// su lista de datos). Es un selector, escrito igual que en el CSS: la coma
// quiere decir "o".
const enlacesConTarjeta = "a.contrapartida, a.remision, #ficha-rapida-datos a, #epigrafe-apartado-cuentas a";

// El temporizador de la tarjeta. setTimeout devuelve un número que lo
// identifica; se guarda aquí para poder cancelarlo con clearTimeout si el
// ratón se va antes de que se cumpla. null quiere decir "no hay ninguno".
let temporizadorTarjeta = null;

// Rellena la tarjeta con una cuenta: su código y su nombre, de dónde cuelga
// ("Cuenta · Grupo 4 › Subgrupo 43") y el principio de su definición. La
// definición va como texto normal, sin enlaces: así no hay tarjetas que salen
// de dentro de una tarjeta.
function rellenarTarjeta(tarjeta, cuenta) {
    tarjeta.replaceChildren();

    const titulo = document.createElement("p");
    titulo.className = "tarjeta-titulo";
    const codigo = document.createElement("span");
    codigo.className = "codigo-titulo";
    codigo.textContent = cuenta.codigo;
    titulo.appendChild(codigo);
    titulo.appendChild(document.createTextNode(" "));
    const nombre = document.createElement("span");
    nombre.className = "nombre-titulo";
    nombre.textContent = cuenta.nombre;
    titulo.appendChild(nombre);
    tarjeta.appendChild(titulo);

    // De dónde cuelga: se sube por los padres como en pintarMigas.
    let lugar = nombreDelNivel[cuenta.nivel];
    const antepasados = [];
    let actual = cuenta;
    while (actual.padre !== null) {
        actual = cuentasPorCodigo[actual.padre];
        antepasados.unshift(nombreDelNivel[actual.nivel] + " " + actual.codigo);
    }
    if (antepasados.length > 0) {
        // join pega los elementos de una lista en un solo texto, con lo que
        // se le dé entre uno y otro: ["Grupo 4", "Subgrupo 43"] → "Grupo 4 › Subgrupo 43".
        lugar = lugar + " · " + antepasados.join(" › ");
    }
    const parrafoLugar = document.createElement("p");
    parrafoLugar.className = "tarjeta-lugar";
    parrafoLugar.textContent = lugar;
    tarjeta.appendChild(parrafoLugar);

    // El primer párrafo de la definición, entero, o el aviso si el PGC no
    // trae definición: si algo no está, se dice. Entero y no recortado,
    // porque un párrafo cortado a media frase se lee raro; el más largo del
    // PGC (el de la 559) tiene unas 740 letras, y cabe en la tarjeta.
    const definicion = document.createElement("p");
    definicion.className = "tarjeta-definicion";
    if (cuenta.definicion.length > 0) {
        definicion.textContent = cuenta.definicion[0];
    } else {
        definicion.classList.add("aviso-sin-texto");
        definicion.textContent = "Sin definición en el texto del PGC.";
    }
    tarjeta.appendChild(definicion);
}

// Coloca la tarjeta justo debajo del número. Si por la derecha se saldría de
// la ventana, se mueve a la izquierda lo que haga falta; si por abajo, se pone
// encima del número.
// getBoundingClientRect dice dónde está un elemento en la ventana, en
// píxeles: left y right (sus bordes izquierdo y derecho), top y bottom.
// La tarjeta es position: fixed (styles.css), así que se coloca con esas
// mismas medidas de la ventana, sin contar lo que se haya bajado la página.
function colocarTarjeta(tarjeta, enlace) {
    const sitioEnlace = enlace.getBoundingClientRect();
    const anchoVentana = document.documentElement.clientWidth;
    const altoVentana = document.documentElement.clientHeight;
    const separacion = 6;

    // offsetWidth y offsetHeight: lo que mide la tarjeta. Solo se puede medir
    // cuando se ve, por eso mostrarTarjeta la enseña antes de llamar aquí.
    let izquierda = sitioEnlace.left;
    if (izquierda + tarjeta.offsetWidth > anchoVentana - separacion) {
        izquierda = anchoVentana - tarjeta.offsetWidth - separacion;
    }

    let arriba = sitioEnlace.bottom + separacion;
    if (arriba + tarjeta.offsetHeight > altoVentana) {
        arriba = sitioEnlace.top - tarjeta.offsetHeight - separacion;
    }
    // Una tarjeta muy alta (una definición larga) puede no caber ni debajo
    // ni encima: entonces, pegada arriba de la ventana, para que al menos
    // se lea desde el principio.
    if (arriba < separacion) {
        arriba = separacion;
    }

    tarjeta.style.left = izquierda + "px";
    tarjeta.style.top = arriba + "px";
}

// Enseña la tarjeta de la cuenta a la que lleva un enlace.
// enlace.hash es "#430": slice(1) le quita la "#".
// aria-describedby une el enlace con la tarjeta: el lector de pantalla, al
// leer el número, lee también la tarjeta.
function mostrarTarjeta(enlace) {
    const cuenta = cuentasPorCodigo[enlace.hash.slice(1)];
    if (cuenta === undefined) {
        return;
    }

    const tarjeta = document.getElementById("tarjeta-cuenta");
    rellenarTarjeta(tarjeta, cuenta);
    tarjeta.hidden = false;
    colocarTarjeta(tarjeta, enlace);
    enlace.setAttribute("aria-describedby", "tarjeta-cuenta");
}

// Esconde la tarjeta y cancela la que estuviera a punto de salir.
// removeAttribute quita el aria-describedby del enlace que lo tuviera.
function esconderTarjeta() {
    clearTimeout(temporizadorTarjeta);
    document.getElementById("tarjeta-cuenta").hidden = true;

    const enlaceDescrito = document.querySelector('[aria-describedby="tarjeta-cuenta"]');
    if (enlaceDescrito !== null) {
        enlaceDescrito.removeAttribute("aria-describedby");
    }
}

// La llama el navegador cada vez que el ratón entra en un elemento de la
// página (mouseover) o el foco del teclado llega a uno (focusin). Si es uno
// de los números con tarjeta, se programa la tarjeta para dentro de 300
// milisegundos: si el ratón solo estaba pasando, se habrá ido antes y no
// saldrá. Sin esta espera, al cruzar un párrafo con el ratón irían saltando
// tarjetas por todas partes.
// En un móvil no hay ratón que "pase por encima": matchMedia pregunta al
// navegador lo mismo que una media query del CSS, y (hover: hover) quiere
// decir "este aparato puede pasar por encima de las cosas". Si no puede, no
// se hace nada: tocar el número abre la ficha, como siempre. Con el teclado
// (focusin) sí sale, también en el móvil, porque ahí no hay duda.
function programarTarjeta(evento) {
    const enlace = evento.target.closest(enlacesConTarjeta);
    if (enlace === null) {
        return;
    }
    if (evento.type === "mouseover" && !window.matchMedia("(hover: hover)").matches) {
        return;
    }

    clearTimeout(temporizadorTarjeta);
    // setTimeout recibe la función que hay que hacer y cuándo, en
    // milisegundos. La función se escribe ahí mismo, sin nombre, como en el
    // filter del buscador.
    temporizadorTarjeta = setTimeout(function () {
        mostrarTarjeta(enlace);
    }, 300);
}

// La llama el navegador cuando el ratón sale de un elemento (mouseout) o el
// foco se va de él (focusout). Si era uno de los números con tarjeta, la
// tarjeta se va.
function quitarTarjeta(evento) {
    if (evento.target.closest(enlacesConTarjeta) !== null) {
        esconderTarjeta();
    }
}

// La llama el navegador al pulsar una tecla en cualquier sitio: con Escape,
// la tarjeta se va, aunque el foco siga en el número.
function quitarTarjetaConEscape(evento) {
    if (evento.key === "Escape") {
        esconderTarjeta();
    }
}

// El enrutador: mira qué hay en la URL, una cuenta (#430) o un epígrafe del
// balance (#balance/activo.B.III.1), y decide qué se enseña.
// La llama el navegador cada vez que cambia la URL (un enlace, el botón
// "atrás", alguien que lo escribe a mano), y cargarCuentas al empezar, por si
// se ha abierto un enlace directo a una cuenta.
function mostrarCuentaDeLaUrl() {
    const ficha = document.getElementById("ficha-cuenta");
    const fichaRapida = document.getElementById("ficha-rapida");
    const aviso = document.getElementById("aviso-cuenta");

    // location.hash es "#430": slice(1) quita la "#". El navegador codifica
    // en la URL las letras que no son simples ("é" → "%C3%A9");
    // decodeURIComponent las devuelve a como se escribieron. Pero si alguien
    // escribe un "%" suelto (#50%), decodeURIComponent lanza un error; con
    // try/catch, en vez de cortarlo todo, se usa el texto tal cual.
    let codigo;
    try {
        codigo = decodeURIComponent(location.hash.slice(1));
    } catch (error) {
        codigo = location.hash.slice(1);
    }

    aviso.hidden = true;
    // La ficha del epígrafe se esconde siempre al empezar; sólo vuelve a
    // salir si la URL pide un epígrafe (más abajo).
document.getElementById("ficha-epigrafe").hidden = true;

    // El título vuelve al de la web; si luego se abre una ficha,
    // mostrarFicha lo cambia por el de la cuenta.
    document.title = "Cuentas PGC";

    // Sin código, la página queda como al entrar: sin ficha.
    if (codigo === "") {
        ficha.hidden = true;
        fichaRapida.hidden = true;
        quitarMarcasDelArbol();
        return;
    }

    // Un epígrafe del balance: #balance/activo.B.III.1. Se mira antes que
    // las cuentas, y las cuentas no llevan prefijo, así que #430 sigue
    // funcionando como siempre.
    if (codigo.startsWith(PREFIJO_BALANCE)) {
        const idDelEpigrafe = codigo.slice(PREFIJO_BALANCE.length);
        const epigrafe = epigrafesPorId[idDelEpigrafe];

        if (epigrafe === undefined) {
            ficha.hidden = true;
            fichaRapida.hidden = true;
            quitarMarcasDelArbol();
            aviso.textContent = "No hay ningún epígrafe «" + idDelEpigrafe + "» en el modelo de balance.";
            aviso.hidden = false;
            Window.scrollTo(0, 0);
            return;
        }

        mostrarFichaEpigrafe(epigrafe);
        return;
    }

    const cuenta = cuentasPorCodigo[codigo];
    if (cuenta === undefined) {
        ficha.hidden = true;
        fichaRapida.hidden = true;
        quitarMarcasDelArbol();
        aviso.textContent = "No hay ninguna cuenta con el código «" + codigo + "» en el PGC.";
        aviso.hidden = false;
        // Arriba del todo, como con una ficha: el aviso queda justo bajo la cabecera.
        window.scrollTo(0, 0);
        return;
    }

    mostrarFicha(cuenta);
}

async function cargarCuentas() {
    const respuesta = await fetch("../data/accounts.json");
    todasLasCuentas = await respuesta.json();
    cuentasPorCodigo = indexarPorCodigo(todasLasCuentas);
    const respuestaBalance = await fetch("../data/balance-model.json");
    todosLosEpigrafes = await respuestaBalance.json();
    epigrafesPorId = indexarPorId(todosLosEpigrafes);
    pintarArbol();
    pintarArbolBalance();

    // Ahora que ya hay cuentas, se mira si la URL pide alguna.
    mostrarCuentaDeLaUrl();
}

cargarCuentas();

// Encargo al navegador: cuando cambie el código de la URL, enseña su cuenta.
window.addEventListener("hashchange", mostrarCuentaDeLaUrl);

// Encargo al navegador: cuando cambie el texto de la caja, llama a filtrarCuentas.
cajaBuscador.addEventListener("input", filtrarCuentas);

// Encargo al navegador: cuando se pulse una tecla en la caja, llama a
// abrirPrimerResultado. "keydown" es "tecla hacia abajo": salta en cuanto
// se pulsa, sea la que sea; la función mira si ha sido Enter.
cajaBuscador.addEventListener("keydown", abrirPrimerResultado);

// Encargo al navegador: cuando se pulse dentro de la lista de resultados,
// cierra el buscador. Se escucha el clic y no el cambio de URL porque, si
// pulsas la cuenta que ya está abierta, la URL no cambia y la lista se
// quedaría abierta. El enlace sigue funcionando: primero se cierra la lista
// y después el navegador cambia la URL como siempre.
document.getElementById("lista-cuentas").addEventListener("click", cerrarBuscador);

// Encargo al navegador: al pulsar el botón del árbol (solo se ve en el
// móvil), ábrelo o ciérralo.
document.getElementById("boton-arbol").addEventListener("click", abrirOCerrarArbol);

// Encargo al navegador: al pulsar dentro del árbol, ciérralo si se ha
// elegido una cuenta. Como con el buscador, se escucha el clic y no el
// cambio de URL: pulsar la cuenta que ya está abierta no cambia la URL.
// Se escucha en todo el margen, para que valga en los dos árboles.
document.getElementById("panel-arbol").addEventListener("click", cerrarArbolSiSeEligeCuenta);

// Encargos al navegador para la tarjeta de una cuenta. Se escucha en toda la
// página (document) y no en cada número, porque los números se crean de nuevo
// cada vez que se abre una ficha: así no hay que volver a encargar nada.
// Cuando el ratón entra en un número, el evento "sube" desde el número hasta
// el document, y programarTarjeta mira con closest si venía de un número.
document.addEventListener("mouseover", programarTarjeta);
document.addEventListener("mouseout", quitarTarjeta);
document.addEventListener("focusin", programarTarjeta);
document.addEventListener("focusout", quitarTarjeta);
document.addEventListener("keydown", quitarTarjetaConEscape);

// Y la tarjeta se va al cambiar de ficha (se ha pulsado el número) o al
// desplazar la página: está colocada junto al número, y si la página se
// mueve, el número se iría y la tarjeta se quedaría flotando sola.
window.addEventListener("hashchange", esconderTarjeta);
window.addEventListener("scroll", esconderTarjeta);
