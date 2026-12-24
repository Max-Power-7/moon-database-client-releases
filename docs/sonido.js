/**
 * Sonidos de la página, generados al momento con Web Audio: gotas del mar, estrellas de vidrio y el canto de la luna.
 *
 * Solo suenan como respuesta a algo que hace la persona; no hay música ni grabaciones. Se cargan antes de
 * `landing.js`, que llama a `sonar(nombre, datos)`. Los datos posibles son `x` (0 izquierda, 1 derecha), `y`
 * (0 arriba, 1 abajo), `n` (posición en la escala) y `fuerza`.
 */
const ACORDES = { dia: [0, 2, 4, 7], noche: [6, 4, 2, 0] };
// Pentatónica mayor: dos sonidos que coinciden nunca chocan entre sí.
const ESCALA = [0, 2, 4, 7, 9];
const audio = { activo: true, contexto: null, seco: null, eco: null, ruido: null, canto: null, ultima: 0 };
try {
    audio.activo = localStorage.getItem("moon:sonido") !== "no";
} catch {
    // Sin almacenamiento, el sonido empieza encendido.
}

/** Frecuencia de un grado de la escala, contado desde un la grave. */
const grado = (n) => 220 * 2 ** ((ESCALA[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);

/** Crea la salida, el eco y el ruido la primera vez; los navegadores no dejan hacerlo antes de un gesto. */
function abrirAudio() {
    if (!audio.contexto) {
        const c = (audio.contexto = new AudioContext());
        const limite = c.createDynamicsCompressor();
        audio.seco = c.createGain();
        audio.seco.gain.value = 0.75;
        audio.seco.connect(limite).connect(c.destination);

        // 1. Ruido blanco: la base del agua.
        audio.ruido = c.createBuffer(1, c.sampleRate, c.sampleRate);
        const blanco = audio.ruido.getChannelData(0);
        for (let i = 0; i < blanco.length; i++) blanco[i] = Math.random() * 2 - 1;

        // 2. Eco de lugar abierto: ruido que se apaga en dos segundos, distinto en cada oído.
        const sala = c.createBuffer(2, c.sampleRate * 2, c.sampleRate);
        for (let canal = 0; canal < 2; canal++) {
            const datos = sala.getChannelData(canal);
            for (let i = 0; i < datos.length; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / datos.length) ** 3.5;
        }
        const reverberacion = c.createConvolver();
        reverberacion.buffer = sala;
        audio.eco = c.createGain();
        audio.eco.gain.value = 0.3;
        audio.eco.connect(reverberacion).connect(audio.seco);
    }
    if (audio.contexto.state === "suspended") audio.contexto.resume();
    return audio.contexto.currentTime + 0.005;
}

/** Volumen con ataque y caída, ubicado entre los dos oídos y conectado a la salida y al eco. */
function envolver(t, duracion, volumen, x = 0.5, ataque = 0.005) {
    const ganancia = audio.contexto.createGain();
    const lado = audio.contexto.createStereoPanner();
    lado.pan.value = (x - 0.5) * 1.4;
    ganancia.gain.setValueAtTime(0.0001, t);
    ganancia.gain.exponentialRampToValueAtTime(volumen, t + ataque);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    ganancia.connect(lado);
    lado.connect(audio.seco);
    lado.connect(audio.eco);
    return ganancia;
}

/** Una nota; con `hasta`, la frecuencia se desliza durante `desliz` segundos. */
function nota(t, desde, duracion, volumen, { x, tipo = "sine", hasta = desde, desliz = duracion, ataque } = {}) {
    const oscilador = audio.contexto.createOscillator();
    oscilador.type = tipo;
    oscilador.frequency.setValueAtTime(desde, t);
    oscilador.frequency.exponentialRampToValueAtTime(hasta, t + desliz);
    oscilador.connect(envolver(t, duracion, volumen, x, ataque));
    oscilador.start(t);
    oscilador.stop(t + duracion + 0.05);
}

/** Campana de vidrio: la nota y un armónico que se apaga antes. */
function campana(t, n, volumen, x) {
    nota(t, grado(n), 1.3, volumen, { x });
    nota(t, grado(n) * 2.76, 0.35, volumen * 0.35, { x });
}

/** Agua que se mueve: ruido que pasa por un filtro que baja. */
function salpicar(t, duracion, volumen, x, agudo = 1800) {
    const fuente = audio.contexto.createBufferSource();
    const filtro = audio.contexto.createBiquadFilter();
    fuente.buffer = audio.ruido;
    fuente.loop = true;
    filtro.type = "bandpass";
    filtro.Q.value = 0.8;
    filtro.frequency.setValueAtTime(agudo, t);
    filtro.frequency.exponentialRampToValueAtTime(260, t + duracion);
    fuente.connect(filtro).connect(envolver(t, duracion, volumen, x, 0.012));
    fuente.start(t, Math.random() * 0.5);
    fuente.stop(t + duracion + 0.05);
}

/** Gota: un tono corto que sube. Más lejos (`y` = 0) suena más aguda y más suave. */
function gota(t, x, y, fuerza) {
    const base = 1050 - y * 640 + Math.random() * 60;
    nota(t, base, 0.16 + y * 0.1, (0.1 + y * 0.2) * fuerza, { x, hasta: base * 1.9, desliz: 0.09 });
}

const SONIDOS = {
    /** Pasar por encima de algo que se puede tocar. */
    roce: (t, { n = 7 }) => nota(t, grado(n) * 2, 0.07, 0.022),
    /** Pestañas y enlaces: una celda que se elige. */
    celda: (t, { n = 5, x }) => nota(t, grado(n), 0.28, 0.16, { x, tipo: "triangle" }),
    abrir: (t) => [4, 7].forEach((n, i) => nota(t + i * 0.07, grado(n), 0.25, 0.12, { tipo: "triangle" })),
    cerrar: (t) => [7, 4].forEach((n, i) => nota(t + i * 0.07, grado(n), 0.25, 0.12, { tipo: "triangle" })),
    /** Mover el cursor por el mar: gotas muy suaves. */
    onda: (t, { x, y }) => gota(t, x, y, 0.28),
    /** Tocar el mar: la gota, su rebote y el agua. */
    agua(t, { x, y }) {
        gota(t, x, y, 1);
        gota(t + 0.13, x, y * 0.6, 0.4);
        salpicar(t, 0.5, 0.1 + y * 0.12, x);
    },
    /** Una estrella nueva; más alta en el cielo, más aguda. */
    estrella: (t, { x, y }) => campana(t, 5 + Math.round((1 - y) * 9), 0.15, x),
    /** Una relación llega a la otra estrella. */
    relacion: (t, { x, n = 0 }) => campana(t, 7 + n * 2, 0.07, x),
    /** Quince deseos que se vuelven estrellas. */
    lluvia(t) {
        for (let i = 0; i < 15; i++) {
            campana(t + i * 0.055 + Math.random() * 0.04, 8 + Math.floor(Math.random() * 10), 0.05, Math.random());
        }
    },
    /** La sentencia no hizo nada: ya no entran más estrellas. */
    vacio: (t) => nota(t, 150, 0.3, 0.3, { hasta: 82 }),
    /** La luna gira: una nota larga por fase, con su quinta. */
    luna(t, { n }) {
        nota(t, grado(n) / 2, 2, 0.24, { ataque: 0.25, hasta: grado(n + 1) / 2, desliz: 1.2 });
        nota(t + 0.12, grado(n + 3) / 2, 1.9, 0.12, { ataque: 0.35 });
        campana(t + 0.9, n + 8, 0.06);
    },
    /** Amanece subiendo y anochece bajando. */
    dia: (t) => ACORDES.dia.forEach((n, i) => campana(t + i * 0.09, n + 5, 0.11, 0.2 + i * 0.2)),
    noche: (t) => ACORDES.noche.forEach((n, i) => campana(t + i * 0.13, n, 0.13, 0.8 - i * 0.2)),
    /** La luna se hunde en el mar. */
    hundir(t, { x }) {
        nota(t, 190, 0.9, 0.4, { x, hasta: 48, desliz: 0.5 });
        salpicar(t, 1.3, 0.34, x, 2600);
        for (let i = 0; i < 6; i++) gota(t + 0.3 + i * 0.11 + Math.random() * 0.06, Math.random(), Math.random(), 0.5);
    },
    /** La luna vuelve a su sitio al soltarla. */
    soltar: (t, { x }) => nota(t, 330, 0.45, 0.13, { x, hasta: 440, desliz: 0.12, tipo: "triangle" }),
    /** Descargar: las celdas del botón se sueltan y terminan en un acorde. */
    descarga(t) {
        for (let i = 0; i < 10; i++) nota(t + i * 0.032, grado(4 + i), 0.16, 0.08, { tipo: "triangle", x: i / 9 });
        for (const n of [5, 7, 9]) campana(t + 0.38, n, 0.09);
    },
};

/** Toca un sonido, si están encendidos y la persona ya hizo algún gesto en la página. */
function sonar(nombre, datos = {}) {
    if (!audio.activo || !navigator.userActivation?.hasBeenActive) return;
    // Los roces y las ondas llegan de a muchos: se dejan pasar unos ocho por segundo.
    if (nombre === "roce" || nombre === "onda") {
        const ahora = performance.now();
        if (ahora - audio.ultima < 120) return;
        audio.ultima = ahora;
    }
    SONIDOS[nombre](abrirAudio(), datos);
}

/**
 * Canto de la luna mientras se arrastra: `x` la ubica entre los oídos y `y` baja la nota al acercarse al agua.
 * Sin datos, se calla.
 */
function cantar(datos) {
    if (!datos || !audio.activo) {
        if (!audio.canto) return;
        const { osciladores, ganancia } = audio.canto;
        const t = audio.contexto.currentTime;
        ganancia.gain.cancelScheduledValues(t);
        ganancia.gain.setTargetAtTime(0, t, 0.08);
        for (const o of osciladores) o.stop(t + 0.6);
        audio.canto = null;
        return;
    }
    const t = abrirAudio();
    if (!audio.canto) {
        const ganancia = audio.contexto.createGain();
        const lado = audio.contexto.createStereoPanner();
        ganancia.gain.value = 0;
        ganancia.gain.setTargetAtTime(0.09, t, 0.15);
        ganancia.connect(lado);
        lado.connect(audio.seco);
        lado.connect(audio.eco);
        const osciladores = [1, 1.5].map((razon) => {
            const o = audio.contexto.createOscillator();
            o.frequency.value = 300 * razon;
            o.connect(ganancia);
            o.start();
            return o;
        });
        audio.canto = { osciladores, ganancia, lado };
    }
    const frecuencia = 440 * 2 ** (-1.6 * Math.max(0, Math.min(1.1, datos.y)));
    audio.canto.osciladores.forEach((o, i) => o.frequency.setTargetAtTime(frecuencia * [1, 1.5][i], t, 0.05));
    audio.canto.lado.pan.setTargetAtTime((datos.x - 0.5) * 1.4, t, 0.05);
}

/* ───────── Botón y sonidos generales ───────── */

const botonSonido = document.querySelector("#sonido");

/** Enciende o apaga los sonidos y muestra el estado en el botón. */
function ponerSonido(encendido) {
    audio.activo = encendido;
    botonSonido.setAttribute("aria-pressed", encendido);
    if (!encendido) cantar();
}
if (botonSonido) {
    botonSonido.hidden = false;
    ponerSonido(audio.activo);
    botonSonido.addEventListener("click", () => {
        ponerSonido(!audio.activo);
        try {
            localStorage.setItem("moon:sonido", audio.activo ? "si" : "no");
        } catch {
            // Sin almacenamiento, vale hasta cerrar la página.
        }
        sonar("abrir");
    });
}

const TOCABLES = "a, button, summary";
document.addEventListener("pointerover", (evento) => {
    const objeto = evento.pointerType === "mouse" && evento.target.closest(TOCABLES);
    if (objeto && !objeto.contains(evento.relatedTarget)) sonar("roce", { n: objeto.matches(".boton") ? 4 : 7 });
});
document.addEventListener("click", (evento) => {
    if (evento.target.closest(".boton")) sonar("descarga");
    else if (evento.target.closest("a")) sonar("celda");
    const pregunta = evento.target.closest("summary")?.parentElement;
    if (pregunta) sonar(pregunta.open ? "cerrar" : "abrir");
});
