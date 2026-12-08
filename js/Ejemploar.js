// Sincroniza el mensaje de ayuda con la detección del marcador Hiro.
document.addEventListener("DOMContentLoaded", () => {
    const marcador = document.getElementById("marcador-hiro");
    const mensaje = document.getElementById("mensaje-marcador");

    if (!marcador || !mensaje) {
        throw new Error("Faltan los elementos necesarios para mostrar el estado del marcador Hiro.");
    }

    marcador.addEventListener("markerFound", () => {
        mensaje.classList.add("oculto");
    });

    marcador.addEventListener("markerLost", () => {
        mensaje.classList.remove("oculto");
    });
});