/**
 * Interacción de la página: cielo de la portada, tema y fichas de funciones.
 *
 * La hoja SQL de la portada es de juguete: cada sentencia cambia el dibujo y ninguna sale del navegador.
 * La política de contenido prohíbe estilos en línea, por eso las posiciones se aplican desde aquí.
 */
const buscar = (selector) => document.querySelector(selector);
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const cielo = buscar("#estrellas");

/** Ubica una estrella según sus datos: posición en porcentaje y tamaño en píxeles. */
function ubicar(estrella) {
    const { x, y, t } = estrella.dataset;
    Object.assign(estrella.style, { left: `${x}%`, top: `${y}%`, width: `${t}px`, height: `${t}px` });
}
cielo?.querySelectorAll("i").forEach(ubicar);

/* ───────── Luna ───────── */

// Fases en vueltas: 0 nueva, 0,25 creciente, 0,5 llena y 0,75 menguante. En el hemisferio sur la creciente se
// ilumina por la izquierda, como en el ícono de Moon.
const FASES = [
    ["nueva", 1],
    ["creciente", 1.16],
    ["llena", 1.5],
    ["menguante", 1.84],
];
let fase = 0.16;

/** Dibuja la parte iluminada: medio borde de la luna más la curva que separa la luz de la sombra. */
function dibujarLuna(vuelta) {
    const f = ((vuelta % 1) + 1) % 1;
    const crece = f < 0.5;
    const curva = Math.cos(2 * Math.PI * f) * 120;
    const borde = crece ? 0 : 1;
    // La curva se abomba hacia la luz (menos de media luna) o hacia la sombra (más de media).
    const giro = crece ? (curva > 0 ? 1 : 0) : curva > 0 ? 0 : 1;
    const ancho = Math.abs(curva).toFixed(2);
    buscar("#fase").setAttribute("d", `M0-120A120 120 0 0 ${borde} 0 120A${ancho} 120 0 0 ${giro} 0-120Z`);
    // El reflejo y el halo brillan según cuánta luna está iluminada.
    const luz = (1 - Math.cos(2 * Math.PI * f)) / 2;
    buscar(".portada")?.style.setProperty("--luz", (0.12 + 0.88 * Math.min(1, luz * 1.6 + 0.35)).toFixed(2));
    if (f < 0.02 || f > 0.98) buscar(".portada")?.style.setProperty("--luz", "0.1");
}

/** Lleva la luna hasta otra fase, siempre hacia adelante. */
function girarLuna(hasta) {
    const desde = fase;
    const meta = hasta - Math.floor(hasta - desde);
    fase = meta;
    if (quieto.matches) return dibujarLuna(meta);
    const inicio = performance.now();
    const paso = (ahora) => {
        const t = Math.min(1, (ahora - inicio) / 1400);
        dibujarLuna(desde + (meta - desde) * (1 - (1 - t) ** 3));
        if (t < 1 && fase === meta) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
}

if (buscar("#fase")) dibujarLuna(fase);

/* ───────── Tema ───────── */

const raiz = document.documentElement;
const esDia = () => raiz.dataset.tema === "dia";

/** Pone el texto del botón y de la sentencia de la hora según el tema actual. */
function anunciarTema() {
    const otro = esDia() ? "noche" : "día";
    buscar("#tema")?.setAttribute("aria-label", `Cambiar a ${otro}`);
    const valor = buscar("[data-orden=hora] i");
    if (valor) valor.textContent = `'${otro}'`;
    buscar("meta[name=theme-color]")?.setAttribute("content", esDia() ? "#a9dcf2" : "#0b1220");
}

/** Cambia entre noche y día, y lo recuerda. */
function cambiarTema() {
    raiz.dataset.tema = esDia() ? "noche" : "dia";
    try {
        localStorage.setItem("moon:tema", raiz.dataset.tema);
    } catch {
        // Sin almacenamiento, el tema dura lo que la visita.
    }
    anunciarTema();
}
/** Sonido del momento del día al que se acaba de pasar. */
const sonarTema = () => sonar(esDia() ? "dia" : "noche");
buscar("#tema")?.addEventListener("click", () => {
    cambiarTema();
    sonarTema();
});
anunciarTema();

/* ───────── Hoja de la portada ───────── */

const NUEVAS = 15;
const TOPE = 240;
let siguiente = 2;

/** Cada sentencia hace su cambio en el cielo y devuelve el texto del resultado. */
const ORDENES = {
    luna() {
        const [nombre, vuelta] = FASES[siguiente];
        girarLuna(vuelta);
        buscar(".luna").setAttribute("aria-label", `Luna ${nombre}`);
        siguiente = (siguiente + 1) % FASES.length;
        buscar("[data-orden=luna] i").textContent = `'${FASES[siguiente][0]}'`;
        return `1 fila afectada: luna ${nombre}.`;
    },
    estrellas() {
        if (cielo.childElementCount >= TOPE) return "0 filas insertadas: ya no quedan deseos.";
        for (let i = 0; i < NUEVAS; i++) {
            const estrella = document.createElement("i");
            const y = Math.random() ** 1.3 * 78;
            Object.assign(estrella.dataset, { x: Math.random() * 100, y, t: 1.4 + Math.random() * 2 });
            estrella.className = "nueva";
            ubicar(estrella);
            cielo.append(estrella);
        }
        return `${NUEVAS} filas insertadas: ${esDia() ? "esas estrellas se verán de noche" : "más estrellas"}.`;
    },
    hora() {
        cambiarTema();
        return `1 fila afectada: es de ${esDia() ? "día" : "noche"}.`;
    },
};
buscar("#hoja")?.addEventListener("click", (evento) => {
    const orden = evento.target.closest("[data-orden]")?.dataset.orden;
    if (!orden) return;
    const antes = cielo.childElementCount;
    buscar("#resultado").textContent = ORDENES[orden]();
    // La muestra que se ejecuta sola va en silencio.
    if (!evento.isTrusted) return;
    if (orden === "luna") sonar("luna", { n: siguiente });
    else if (orden === "hora") sonarTema();
    else sonar(cielo.childElementCount > antes ? "lluvia" : "vacio");
});

/* ───────── Fichas de funciones ───────── */

const fichas = [...document.querySelectorAll("[role=tab]")];

/** Muestra el panel de una ficha y esconde los demás. Sin JavaScript se ven todos, uno debajo de otro. */
function elegir(ficha, enfocar = false) {
    for (const f of fichas) {
        const activa = f === ficha;
        f.setAttribute("aria-selected", activa);
        f.tabIndex = activa ? 0 : -1;
        document.getElementById(f.getAttribute("aria-controls")).hidden = !activa;
    }
    if (enfocar) ficha.focus();
}
fichas.forEach((ficha, i) => {
    ficha.addEventListener("click", () => {
        elegir(ficha);
        sonar("celda", { n: 3 + i, x: i / (fichas.length - 1) });
    });
    ficha.addEventListener("keydown", (evento) => {
        const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
        if (!paso) return;
        const otra = (i + paso + fichas.length) % fichas.length;
        elegir(fichas[otra], true);
        sonar("celda", { n: 3 + otra, x: otra / (fichas.length - 1) });
    });
});
if (fichas.length) elegir(fichas[0]);
