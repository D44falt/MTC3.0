(() => {
    let temaGuardado = null;
    let almacenamientoDisponible = true;

    // Aplica la preferencia antes de que se inicialice el fondo o se ponga el contenido.
    try {
        temaGuardado = localStorage.getItem("tema");
    } catch (error) {
        almacenamientoDisponible = false;
        console.warn("No se pudo leer el tema guardado.", error);
    }

    const modoOscuroInicial = temaGuardado !== "claro";
    document.body.classList.toggle("modo-oscuro", modoOscuroInicial);

    if (!temaGuardado && almacenamientoDisponible) {
        try {
            localStorage.setItem("tema", "oscuro");
        } catch (error) {
            console.warn("No se pudo guardar el tema predeterminado.", error);
        }
    }

    function guardarTema(tema) {
        try {
            localStorage.setItem("tema", tema);
        } catch (error) {
            console.warn("No se pudo guardar la preferencia de tema.", error);
        }
    }

    function actualizarBoton(botonTema) {
        const modoOscuro = document.body.classList.contains("modo-oscuro");

        botonTema.setAttribute("aria-pressed", String(modoOscuro));
        botonTema.setAttribute(
            "aria-label",
            modoOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
        );
        botonTema.setAttribute(
            "title",
            modoOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
        );
    }

    // El control aparece más tarde en el HTML, así que se conecta al terminar de cargar el documento.
    document.addEventListener("DOMContentLoaded", () => {
        const botonTema = document.getElementById("boton-tema");
        if (!botonTema) return;

        actualizarBoton(botonTema);

        botonTema.addEventListener("click", () => {
            const modoOscuro = document.body.classList.toggle("modo-oscuro");
            guardarTema(modoOscuro ? "oscuro" : "claro");
            actualizarBoton(botonTema);
        });
    });
})();
