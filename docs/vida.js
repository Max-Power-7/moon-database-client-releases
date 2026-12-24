/**
 * Movimiento de la página. Todo es adorno: sin este archivo, o con «reducir movimiento», se lee y funciona igual.
 *
 * La idea es una sola: la página es una base de datos de noche. El mar son filas que ondulan, las estrellas se
 * relacionan como tablas de un diagrama ER, y lo que aparece lo hace como celdas que se llenan.
 *
 * Se carga después de `landing.js` y usa sus funciones (`buscar`, `ubicar`, `cambiarTema`, `esDia`)
 * y las de `sonido.js` (`sonar`, `cantar`).
 */
if (!quieto.matches) {
    const todos = (selector, dentro = document) => [...dentro.querySelectorAll(selector)];
    const entre = (n, min, max) => Math.max(min, Math.min(max, n));
    const azar = (desde, hasta) => desde + Math.random() * (hasta - desde);
    raiz.classList.add("viva");

    /** Llama a `accion` una sola vez, cuando el elemento entra en la ventana. */
    const alVer = (elemento, accion, margen = "-12%") => {
        const vigia = new IntersectionObserver(
            ([entrada]) => {
                if (!entrada.isIntersecting) return;
                vigia.disconnect();
                accion(elemento);
            },
            { rootMargin: `0px 0px ${margen} 0px` }
        );
        vigia.observe(elemento);
    };

    /** Lienzo a la densidad de la pantalla que se mide solo cuando cambia de tamaño. */
    function lienzo(padre, clase) {
        const nodo = document.createElement("canvas");
        nodo.className = clase;
        nodo.setAttribute("aria-hidden", "true");
        padre.append(nodo);
        const hoja = { nodo, pincel: nodo.getContext("2d"), ancho: 0, alto: 0 };
        new ResizeObserver(() => {
            const densidad = Math.min(devicePixelRatio || 1, 2);
            hoja.ancho = nodo.clientWidth;
            hoja.alto = nodo.clientHeight;
            nodo.width = hoja.ancho * densidad;
            nodo.height = hoja.alto * densidad;
            hoja.pincel.setTransform(densidad, 0, 0, densidad, 0, 0);
        }).observe(nodo);
        return hoja;
    }

    /* ───────── Mar de filas ───────── */

    const FILAS = 24;

    /**
     * Un mar hecho de celdas en perspectiva. La luna ilumina las que tiene debajo, y cada onda levanta las
     * filas por las que pasa.
     */
    class Mar {
        constructor(padre) {
            this.hoja = lienzo(padre, "mar__filas");
            this.ondas = [];
            this.lunaX = 0;
            this.luz = 0.9;
        }

        /** Profundidad (0 lejos, 1 cerca) de una altura del lienzo. */
        hondura(y) {
            return entre(y / this.hoja.alto, 0, 1) ** (1 / 1.6);
        }

        /** Tamaño aparente a esa profundidad. */
        escala(d) {
            return 0.3 + 0.9 * d;
        }

        /** Suelta una onda en un punto del lienzo. */
        tocar(x, y, fuerza) {
            const d = this.hondura(y);
            this.ondas.push({ x: (x - this.hoja.ancho / 2) / this.escala(d), z: d * 520, t: 0, fuerza });
            if (this.ondas.length > 9) this.ondas.shift();
        }

        /** Altura del agua en un punto del plano. */
        altura(x, z, tiempo) {
            let h = Math.sin(x / 120 + tiempo * 0.9) * 0.16 + Math.sin(z / 60 - tiempo * 1.3) * 0.2;
            for (const o of this.ondas) {
                const dist = Math.hypot(x - o.x, (z - o.z) * 1.4);
                const frente = o.t * 260 - dist;
                if (frente < 0 || frente > 190) continue;
                h += Math.sin(frente / 15) * o.fuerza * (1 - frente / 190) * Math.exp(-o.t * 1.1);
            }
            return h;
        }

        dibujar(tiempo, delta) {
            const { pincel, ancho, alto } = this.hoja;
            this.ondas = this.ondas.filter((o) => (o.t += delta) < 3.4);
            pincel.clearRect(0, 0, ancho, alto);
            if (!ancho) return;

            for (let f = 0; f < FILAS; f++) {
                const d = (f + 0.6) / FILAS;
                const y = alto * d ** 1.6;
                const s = this.escala(d);
                const paso = 46 * s;
                const alta = 1.6 + 8.5 * d;
                const camino = (60 + 190 * d) * (ancho < 700 ? 0.7 : 1);
                const mitad = Math.ceil(ancho / 2 / paso) + 1;

                for (let c = -mitad; c <= mitad; c++) {
                    // Las filas van corridas entre sí, como ladrillos: parece agua y no un tablero.
                    const px = ancho / 2 + (c + (f % 2) * 0.5) * paso;
                    const h = this.altura((px - ancho / 2) / s, d * 520, tiempo);
                    const semilla = Math.abs(Math.sin(c * 12.9 + f * 78.2) * 43758.5) % 1;
                    const lejos = Math.abs(px + paso / 2 - this.lunaX) / camino;
                    const titila = 0.72 + 0.28 * Math.sin(tiempo * (1 + semilla * 2) + semilla * 30);
                    const brillo = Math.exp(-lejos * lejos * 1.5) * this.luz * titila * (semilla > 0.16 ? 1 : 0.15);
                    const opaco = entre(0.05 + brillo * 0.9 + Math.max(0, h) * 0.5, 0, 1);
                    if (opaco < 0.02) continue;

                    pincel.globalAlpha = opaco;
                    pincel.fillStyle = semilla > 0.9 ? "#f5b94a" : tinta.luna;
                    pincel.beginPath();
                    pincel.roundRect(px, y - h * 9 * s, paso * (0.62 + semilla * 0.26), alta, alta / 3);
                    pincel.fill();
                }
            }
            pincel.globalAlpha = 1;
        }
    }

    const tinta = { luna: "#c8efff", acento: "#5cc8f5" };

    /** Relee los colores del tema activo. */
    function leerTinta() {
        const estilo = getComputedStyle(raiz);
        tinta.luna = estilo.getPropertyValue("--luna-1").trim();
        tinta.acento = estilo.getPropertyValue("--acento").trim();
    }
    leerTinta();
    new MutationObserver(leerTinta).observe(raiz, { attributeFilter: ["data-tema"] });

    /* ───────── Portada ───────── */

    const portada = buscar(".portada");
    const franja = buscar(".mar");
    const luna = buscar(".luna");
    const mar = new Mar(franja);
    const cartas = lienzo(portada, "cielo__relaciones");
    const puntero = { x: 0, y: 0, dentro: false };
    const arrastre = { x: 0, y: 0, vx: 0, vy: 0, desde: null };
    /** Relaciones que dejó quien visita: pares de estrellas. */
    const relaciones = [];
    let fugaz = null;

    /** Punto de la ventana en coordenadas de la portada. */
    const enPortada = (evento) => {
        const caja = portada.getBoundingClientRect();
        return { x: evento.clientX - caja.left, y: evento.clientY - caja.top };
    };
    const horizonte = () => portada.clientHeight - franja.clientHeight;
    const centro = (estrella) => ({
        x: (parseFloat(estrella.dataset.x) / 100) * portada.clientWidth,
        y: (parseFloat(estrella.dataset.y) / 100) * portada.clientHeight,
    });

    /** Las estrellas más cercanas a un punto, con su distancia. */
    const cercanas = (punto, cuantas, tope) =>
        todos("i", cielo)
            .map((nodo) => {
                const c = centro(nodo);
                return { nodo, ...c, dist: Math.hypot(c.x - punto.x, c.y - punto.y) };
            })
            .filter((e) => e.dist < tope)
            .sort((a, b) => a.dist - b.dist)
            .slice(0, cuantas);

    portada.addEventListener("pointermove", (evento) => {
        const antes = { ...puntero };
        Object.assign(puntero, enPortada(evento), { dentro: true });
        const hondo = puntero.y - horizonte();
        const recorrido = Math.hypot(puntero.x - antes.x, puntero.y - antes.y);
        if (hondo > 0 && recorrido > 5 && Math.random() < 0.3) {
            mar.tocar(puntero.x, hondo, 0.35);
            if (!arrastre.desde) sonar("onda", { x: puntero.x / portada.clientWidth, y: mar.hondura(hondo) });
        }
    });
    portada.addEventListener("pointerleave", () => (puntero.dentro = false));

    portada.addEventListener("click", (evento) => {
        if (evento.target.closest("a, button, .hoja, .luna") || String(getSelection())) return;
        const punto = enPortada(evento);

        // 1. En el mar, una onda que levanta las filas.
        const hondo = punto.y - horizonte();
        const lado = punto.x / portada.clientWidth;
        if (hondo > 0) {
            sonar("agua", { x: lado, y: mar.hondura(hondo) });
            return mar.tocar(punto.x, hondo, 1.5);
        }
        if (esDia()) return;

        // 2. En el cielo, una estrella nueva relacionada con las dos más cercanas.
        const vecinas = cercanas(punto, 2, 320);
        const estrella = document.createElement("i");
        const [x, y] = [(punto.x / portada.clientWidth) * 100, (punto.y / portada.clientHeight) * 100];
        Object.assign(estrella.dataset, { x, y, t: 4 });
        estrella.className = "nueva elegida";
        ubicar(estrella);
        cielo.append(estrella);
        sonar("estrella", { x: lado, y: punto.y / horizonte() });
        vecinas.forEach(({ nodo, x: otra }, n) => {
            relaciones.push({ a: estrella, b: nodo, crece: 0 });
            // La línea tarda unos 0,4 s en llegar a la otra estrella.
            setTimeout(sonar, 420 + n * 90, "relacion", { x: otra / portada.clientWidth, n });
        });
        if (relaciones.length > 60) relaciones.splice(0, 2);
    });

    // La luna se arrastra. Si se hunde en el mar, amanece (o anochece) y vuelve a salir.
    luna.addEventListener("pointerdown", (evento) => {
        arrastre.desde = { x: evento.clientX - arrastre.x, y: evento.clientY - arrastre.y };
        luna.setPointerCapture(evento.pointerId);
        luna.classList.add("agarrada");
    });
    luna.addEventListener("pointermove", (evento) => {
        if (!arrastre.desde) return;
        const caja = portada.getBoundingClientRect();
        const izquierda = luna.getBoundingClientRect().left - arrastre.x - caja.left;
        arrastre.x = entre(
            evento.clientX - arrastre.desde.x,
            -izquierda - 60,
            caja.width - izquierda - luna.clientWidth + 60
        );
        arrastre.y = entre(evento.clientY - arrastre.desde.y, -60, caja.height);
        cantar({ x: (evento.clientX - caja.left) / caja.width, y: alturaLuna() / horizonte() });
    });
    const soltar = () => {
        if (!arrastre.desde) return;
        arrastre.desde = null;
        luna.classList.remove("agarrada");
        cantar();
        const lado = mar.lunaX / portada.clientWidth;
        if (alturaLuna() > horizonte() - 20) {
            cambiarTema();
            sonar("hundir", { x: lado });
            setTimeout(sonarTema, 520);
            mar.tocar(mar.lunaX, 40, 2.2);
            Object.assign(arrastre, { x: 0, vx: 0, vy: 0 });
        } else if (Math.hypot(arrastre.x, arrastre.y) > 12) sonar("soltar", { x: lado });
    };
    luna.addEventListener("pointerup", soltar);
    luna.addEventListener("pointercancel", soltar);

    /** Altura del centro de la luna dentro de la portada. */
    const alturaLuna = () => {
        const caja = luna.getBoundingClientRect();
        return caja.top + caja.height / 2 - portada.getBoundingClientRect().top;
    };

    /** La luna flota; al soltarla, vuelve a la altura de siempre con un rebote. */
    function moverLuna(tiempo) {
        if (!arrastre.desde) {
            arrastre.vy = (arrastre.vy - arrastre.y * 0.012) * 0.93;
            arrastre.y += arrastre.vy;
        }
        const flota = Math.sin(tiempo * 0.7) * 7;
        const ladeo = puntero.dentro ? (puntero.x / portada.clientWidth - 0.5) * -14 : 0;
        luna.style.transform = `translate(${(arrastre.x + ladeo).toFixed(1)}px, ${(arrastre.y + flota).toFixed(1)}px)`;

        const caja = luna.getBoundingClientRect();
        mar.lunaX = caja.left + caja.width / 2 - portada.getBoundingClientRect().left;
        // Al bajar hacia el agua se apaga de a poco, y el reflejo con ella.
        const hundida = entre((alturaLuna() - horizonte() + 130) / 170, 0, 1);
        luna.style.opacity = (1 - hundida * 0.75).toFixed(2);
        mar.luz = Number(portada.style.getPropertyValue("--luz") || 0.9) * (1 - hundida * 0.7);
    }

    /** Tabla diminuta sobre una estrella: encabezado y dos filas. */
    function dibujarTabla(pincel, x, y, opaco) {
        pincel.globalAlpha = opaco;
        pincel.fillStyle = tinta.acento;
        pincel.fillRect(x - 8, y - 7, 16, 4);
        pincel.strokeStyle = tinta.acento;
        pincel.lineWidth = 1;
        pincel.strokeRect(x - 7.5, y - 6.5, 15, 13);
        pincel.beginPath();
        pincel.moveTo(x - 7, y + 1.5);
        pincel.lineTo(x + 7, y + 1.5);
        pincel.stroke();
    }

    /** Une con líneas las estrellas cercanas al cursor, más las relaciones ya creadas. */
    function dibujarCielo(tiempo) {
        const { pincel, ancho, alto } = cartas;
        pincel.clearRect(0, 0, ancho, alto);
        if (esDia()) return;

        // 1. Relaciones que dejó quien visita: la línea crece hasta la otra estrella.
        pincel.lineWidth = 1.3;
        for (const r of relaciones) {
            r.crece = Math.min(1, r.crece + 0.04);
            const [a, b] = [centro(r.a), centro(r.b)];
            pincel.globalAlpha = 0.75;
            pincel.strokeStyle = tinta.acento;
            pincel.beginPath();
            pincel.moveTo(a.x, a.y);
            pincel.lineTo(a.x + (b.x - a.x) * r.crece, a.y + (b.y - a.y) * r.crece);
            pincel.stroke();
            dibujarTabla(pincel, a.x, a.y, 0.95);
            if (r.crece === 1) dibujarTabla(pincel, b.x, b.y, 0.7);
        }

        // 2. Vista previa alrededor del cursor.
        if (puntero.dentro && puntero.y < horizonte()) {
            const grupo = cercanas(puntero, 6, 210);
            grupo.forEach((e, i) => {
                const fuerza = 1 - e.dist / 210;
                const otra = grupo[i + 1];
                if (otra) {
                    pincel.globalAlpha = fuerza * 0.6;
                    pincel.strokeStyle = tinta.luna;
                    pincel.setLineDash([4, 5]);
                    pincel.lineDashOffset = -tiempo * 14;
                    pincel.beginPath();
                    pincel.moveTo(e.x, e.y);
                    pincel.lineTo(otra.x, otra.y);
                    pincel.stroke();
                    pincel.setLineDash([]);
                }
                dibujarTabla(pincel, e.x, e.y, fuerza);
            });
        }

        // 3. Estrella fugaz, cada tanto.
        if (!fugaz && Math.random() < 0.0022) {
            fugaz = { x: azar(0.45, 1) * ancho, y: azar(0, 0.22) * alto, t: 0 };
        }
        if (fugaz) {
            fugaz.t += 0.022;
            const x = fugaz.x - fugaz.t * 420;
            const y = fugaz.y + fugaz.t * 190;
            const cola = pincel.createLinearGradient(x, y, x + 130, y - 59);
            cola.addColorStop(0, "#ffffff");
            cola.addColorStop(1, "#ffffff00");
            pincel.globalAlpha = Math.sin(Math.min(1, fugaz.t) * Math.PI);
            pincel.strokeStyle = cola;
            pincel.lineWidth = 2;
            pincel.beginPath();
            pincel.moveTo(x, y);
            pincel.lineTo(x + 130, y - 59);
            pincel.stroke();
            if (fugaz.t >= 1) fugaz = null;
        }
        pincel.globalAlpha = 1;
    }

    // La hoja SQL se escribe sola y, si nadie la tocó, ejecuta la segunda sentencia como muestra.
    const hojaSql = buscar("#hoja");
    let tocada = false;
    hojaSql.classList.add("escribiendo");
    hojaSql.addEventListener("click", (evento) => {
        const boton = evento.target.closest("button");
        if (!boton) return;
        tocada = true;
        boton.classList.remove("ejecutada");
        void boton.offsetWidth;
        boton.classList.add("ejecutada");
        mar.tocar(mar.lunaX, 60, 1.6);
    });
    setTimeout(() => {
        if (!tocada && scrollY < 200) buscar("[data-orden=estrellas]").click();
    }, 4200);

    // Segundo mar, al pie: la página termina donde empezó, con la luna en el centro.
    const pie = buscar("footer");
    const marPie = new Mar(pie);
    pie.addEventListener("pointermove", (evento) => {
        const caja = pie.getBoundingClientRect();
        const [x, y] = [evento.clientX - caja.left, evento.clientY - caja.top];
        if (Math.random() < 0.2) {
            marPie.tocar(x, y, 0.5);
            sonar("onda", { x: x / caja.width, y: marPie.hondura(y) });
        }
        marPie.lunaX += (evento.clientX - caja.left - marPie.lunaX) * 0.08;
    });

    /* ───────── Bucle: solo dibuja lo que se está viendo ───────── */

    const aLaVista = new Set();
    const vista = new IntersectionObserver((entradas) => {
        for (const e of entradas) aLaVista[e.isIntersecting ? "add" : "delete"](e.target);
    });
    vista.observe(portada);
    vista.observe(pie);

    let anterior = performance.now();
    function cuadro(ahora) {
        requestAnimationFrame(cuadro);
        const delta = Math.min(0.05, (ahora - anterior) / 1000);
        anterior = ahora;
        const tiempo = ahora / 1000;
        if (aLaVista.has(portada)) {
            moverLuna(tiempo);
            mar.dibujar(tiempo, delta);
            dibujarCielo(tiempo);
        }
        if (aLaVista.has(pie)) {
            marPie.lunaX ||= marPie.hoja.ancho / 2;
            marPie.dibujar(tiempo, delta);
        }
    }
    requestAnimationFrame(cuadro);

    /* ───────── Títulos: cada palabra es una celda que se selecciona ───────── */

    for (const titulo of todos("h1, h2")) {
        const palabras = titulo.textContent.trim().split(/\s+/);
        titulo.replaceChildren(
            ...palabras.flatMap((texto, i) => {
                const celda = document.createElement("span");
                celda.className = "celda";
                celda.style.setProperty("--n", i);
                celda.textContent = texto;
                return i ? [" ", celda] : [celda];
            })
        );
        alVer(titulo, () => titulo.classList.add("leida"), "-6%");
    }

    /* ───────── Capturas: se levantan al bajar y se miran con una lupa ───────── */

    const muestra = buscar(".muestra");
    const [ventana, movil] = [buscar(".ventana"), buscar(".telefono")];

    /** Endereza la ventana y acerca el teléfono según cuánto de la sección ya se ve. */
    function levantar() {
        const caja = muestra.getBoundingClientRect();
        if (caja.bottom < 0 || caja.top > innerHeight) return;
        const avance = entre((innerHeight - caja.top) / (innerHeight * 0.85), 0, 1);
        const resta = (1 - avance) ** 2;
        ventana.style.transform = `perspective(1400px) rotateX(${(resta * 38).toFixed(2)}deg) scale(${(1 - resta * 0.12).toFixed(3)})`;
        const paso = (caja.top + caja.height / 2 - innerHeight / 2) / innerHeight;
        movil.style.transform = `translateY(${(paso * 90).toFixed(1)}px) rotate(${(resta * 14 + paso * 5).toFixed(2)}deg)`;
    }
    addEventListener("scroll", () => requestAnimationFrame(levantar), { passive: true });
    addEventListener("resize", levantar);
    levantar();

    // La lupa es la luna: aumenta la captura bajo el cursor. Solo con mouse; con el dedo taparía la imagen.
    const lupa = document.createElement("div");
    lupa.className = "lupa";
    lupa.setAttribute("aria-hidden", "true");
    document.body.append(lupa);
    for (const imagen of [ventana, ...todos(".panel img")]) {
        imagen.addEventListener("pointermove", (evento) => {
            if (evento.pointerType !== "mouse") return;
            const caja = imagen.getBoundingClientRect();
            const [x, y] = [(evento.clientX - caja.left) / caja.width, (evento.clientY - caja.top) / caja.height];
            const aumento = Math.max(1.6, (imagen.naturalWidth / caja.width) * 1.5);
            const [w, h] = [caja.width * aumento, caja.height * aumento];
            const radio = lupa.offsetWidth / 2;
            Object.assign(lupa.style, {
                backgroundImage: `url("${imagen.currentSrc || imagen.src}")`,
                backgroundSize: `${w}px ${h}px`,
                backgroundPosition: `${radio - x * w}px ${radio - y * h}px`,
                left: `${evento.clientX - radio}px`,
                top: `${evento.clientY - radio}px`,
            });
            lupa.classList.add("activa");
        });
        imagen.addEventListener("pointerleave", () => lupa.classList.remove("activa"));
    }
    addEventListener("scroll", () => lupa.classList.remove("activa"), { passive: true });

    /* ───────── Cuidado de los datos: cada promesa, contada con celdas ───────── */

    const COLUMNAS = 7;
    const CELDAS = 35;
    const CANDADO = "0011100 0010100 0111110 0110110 0111110".replaceAll(" ", "");

    /**
     * Estado de una celda (`""`, `"llena"` o `"duda"`) en el instante `t` de cada historia. Van en el orden de
     * la página y cada una dura los cuadros que indica.
     */
    const HISTORIAS = [
        // Producción pide permiso: la escritura se detiene en ámbar hasta que la aceptan.
        [
            64,
            (i, t) => {
                if (t > 56) return "";
                if (i === 17 && t > 8 && t < 32) return t % 6 < 4 ? "duda" : "";
                return i < 17 ? (t > i / 2 ? "llena" : "") : t > 32 + (i - 17) / 2 ? "llena" : "";
            },
        ],
        // Todo o nada: una falla deshace todas; a la segunda entran completas.
        [
            74,
            (i, t) => {
                if (t < 20) return i === 26 && t > 13 ? "duda" : i < 26 && t > i / 2 ? "llena" : "";
                return t > 30 + i / 2 && t < 66 ? "llena" : "";
            },
        ],
        // Bajo llave: el ruido se ordena en un candado.
        [58, (i, t) => ((t < 20 ? (i * 7 + t * 5) % 11 < 4 : CANDADO[i] === "1") ? "llena" : "")],
        // Directo a tu servidor: va y vuelve entre dos equipos, sin nadie en medio.
        [
            20,
            (i, t) => {
                const columna = i % COLUMNAS;
                if (columna === 0 || columna === COLUMNAS - 1) return "llena";
                const lugar = t < 10 ? 1 + t / 2 : 6 - (t - 10) / 2;
                return Math.floor(i / COLUMNAS) === 2 && columna === Math.floor(lugar) ? "duda" : "";
            },
        ],
    ];

    const cuidado = buscar(".cuidado");
    const tableros = todos("dl > div", cuidado).map((bloque, n) => {
        const tablero = document.createElement("div");
        tablero.className = "tablero";
        tablero.setAttribute("aria-hidden", "true");
        tablero.append(...Array.from({ length: CELDAS }, () => document.createElement("i")));
        bloque.prepend(tablero);
        return { celdas: [...tablero.children], historia: HISTORIAS[n], t: 0 };
    });
    vista.observe(cuidado);
    setInterval(() => {
        if (!aLaVista.has(cuidado) || document.hidden) return;
        for (const tablero of tableros) {
            const [duracion, estado] = tablero.historia;
            tablero.t = (tablero.t + 1) % duracion;
            tablero.celdas.forEach((celda, i) => {
                const clase = estado(i, tablero.t);
                if (celda.className !== clase) celda.className = clase;
            });
        }
    }, 95);

    /* ───────── Teléfonos, tarjetas y descargas ───────── */

    alVer(buscar(".telefonos"), (grupo) => grupo.classList.add("repartidos"), "-25%");

    // Luz de luna sobre las tarjetas de descarga.
    for (const tarjeta of todos(".equipos article")) {
        tarjeta.addEventListener("pointermove", (evento) => {
            const caja = tarjeta.getBoundingClientRect();
            tarjeta.style.setProperty("--mx", `${evento.clientX - caja.left}px`);
            tarjeta.style.setProperty("--my", `${evento.clientY - caja.top}px`);
        });
    }

    // Al descargar, el botón se deshace en celdas.
    for (const boton of todos(".boton")) {
        boton.addEventListener("click", (evento) => {
            for (let i = 0; i < 22; i++) {
                const celda = document.createElement("i");
                celda.className = "chispa";
                celda.style.left = `${evento.clientX || boton.getBoundingClientRect().left + 40}px`;
                celda.style.top = `${evento.clientY || boton.getBoundingClientRect().top + 20}px`;
                celda.style.setProperty("--dx", `${azar(-190, 190)}px`);
                celda.style.setProperty("--dy", `${azar(-190, 60)}px`);
                if (i % 5 === 0) celda.classList.add("ambar");
                celda.addEventListener("animationend", () => celda.remove());
                document.body.append(celda);
            }
        });
    }
}
