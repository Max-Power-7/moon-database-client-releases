/** Tema antes del primer dibujo, para que la página no parpadee. Noche por defecto: es la cara de Moon. */
try {
    if (localStorage.getItem("moon:tema") === "dia") document.documentElement.dataset.tema = "dia";
} catch {
    // Sin almacenamiento (navegación privada): queda la noche.
}
