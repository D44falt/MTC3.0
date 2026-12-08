// Genera un QR y un enlace hacia el ejemplo publicado de realidad aumentada.
document.addEventListener("DOMContentLoaded", () => {
    const destino = "https://d44falt.github.io/MTC3.0/Ejemploar.html";
    const contenedorQR = document.getElementById("qr-ra-codigo");
    const enlace = document.getElementById("qr-ra-enlace");

    if (!contenedorQR || !enlace) {
        throw new Error("Faltan los elementos necesarios para mostrar el código QR de realidad aumentada.");
    }

    new QRCode(contenedorQR, {
        text: destino,
        width: 180,
        height: 180,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
    });

    enlace.href = destino;
    enlace.textContent = destino;
});