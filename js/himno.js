/* =========================================
   HIMNO DEL IPN - Letra sincronizada con el audio
   Modo sincronización: himnoIpn.html?sync
========================================= */

(() => {
    /* ---------- 1. LETRA (editable) ----------
       Cada línea es [español, inglés]. El inglés se muestra al
       cambiar el sitio a EN (lo aplica js/idioma.js con data-en).
       Si la grabación repite el coro en otro lugar, agrega o quita
       un { coro: true, lineas: CORO } en el orden en que suena. */
    const CORO = [
        ["Su libertad", "Its freedom"],
        ["México crea,", "Mexico creates,"],
        ["surge la Patria", "the Homeland rises,"],
        ["nace la luz;", "the light is born;"],
        ["nos convoca tu voz, Politécnico,", "your voice calls us, Polytechnic,"],
        ["nos conduce tu amor, juventud.", "your love guides us, youth."]
    ];

    const ESTROFAS = [
        { lineas: [
            ["Politécnico, fragua encendida", "Polytechnic, forge ablaze"],
            ["con la chispa del genio creador", "with the spark of creative genius,"],
            ["en ti forja su nueva estructura", "in you it forges its new structure,"],
            ["nuestra noble y pujante nación.", "our noble and thriving nation."],
            ["En la aurora de un día venturoso", "At the dawn of a fortunate day"],
            ["te dio vida la Revolución;", "the Revolution gave you life;"],
            ["una estrella te puso en las manos,", "it placed a star in your hands,"],
            ["¡que no apague su limpio fulgor!", "may its pure glow never go out!"]
        ] },
        { coro: true, lineas: CORO },
        { lineas: [
            ["Mueve al hombre tu fe constructiva", "Your constructive faith moves mankind,"],
            ["se oye el ritmo de su despertar,", "the rhythm of its awakening is heard,"],
            ["sinfonía de las urbes fabriles", "symphony of the factory cities,"],
            ["alma agreste de un himno rural.", "rustic soul of a rural hymn."],
            ["Corazón valeroso y ardiente", "Brave and burning heart"],
            ["que edificas baluarte de paz", "that builds a bastion of peace,"],
            ["solidaria su acción con tus filas", "its action in solidarity with your ranks,"],
            ["vive el pueblo tu hermosa verdad.", "the people live your beautiful truth."]
        ] },
        { coro: true, lineas: CORO }
    ];

    /* ---------- 2. TIEMPOS ----------
       Segundo en que empieza cada línea, en el orden de la letra
       (en total 8+6+8+6 = 28 valores).
       Se generan abriendo esta página con  himnoIpn.html?sync  */
    const TIEMPOS = [
        8.40, 12.52, 16.45, 20.63, 24.54, 28.23, 32.37, 36.25,
        40.21, 41.92, 43.95, 45.89, 47.79, 51.75, 55.93, 59.58,
        63.65, 67.57, 71.93, 75.93, 79.65, 83.67, 87.32, 89.10,
        91.25, 93.11, 95.17, 99.02
    ];

    /* ---------- 3. DOM ---------- */
    const audio = document.getElementById("audio-himno");
    const caja = document.getElementById("letra-sync");
    const aviso = document.getElementById("aviso-sync");
    if (!audio || !caja) return;

    const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lineasEl = [];
    const textos = [];

    ESTROFAS.forEach((e) => {
        const bloque = document.createElement("div");
        bloque.className = "bloque" + (e.coro ? " coro" : "");
        if (e.coro) {
            const et = document.createElement("span");
            et.className = "etiqueta-coro";
            et.textContent = "Coro";
            et.dataset.en = "Chorus";
            bloque.appendChild(et);
        }
        e.lineas.forEach(([texto, textoEn]) => {
            const d = document.createElement("div");
            d.className = "linea";
            d.textContent = texto;
            d.dataset.en = textoEn;
            d.dataset.i = lineasEl.length;
            bloque.appendChild(d);
            lineasEl.push(d);
            textos.push(texto);
        });
        caja.appendChild(bloque);
    });

    const TOTAL = lineasEl.length;
    let tiempos = TIEMPOS.length === TOTAL ? TIEMPOS.slice() : [];
    const modoSync = new URLSearchParams(location.search).has("sync");
    let marcas = [];
    let actual = -2, siguiente = -2;
    let pausaScroll = 0;

    if (!tiempos.length && !modoSync && aviso) {
        aviso.textContent = "La letra aún no está sincronizada con el audio.";
    }

    /* ---------- 4. Resaltado en tiempo real ---------- */
    function indiceEn(t, arr) {
        let lo = 0, hi = arr.length - 1, r = -1;
        while (lo <= hi) {
            const m = (lo + hi) >> 1;
            if (arr[m] <= t) { r = m; lo = m + 1; } else { hi = m - 1; }
        }
        return r;
    }

    function pintar(idx, sig) {
        if (idx === actual && sig === siguiente) return;
        actual = idx; siguiente = sig;
        lineasEl.forEach((el, i) => {
            el.classList.toggle("activa", i === idx);
            el.classList.toggle("pasada", i < idx);
            el.classList.toggle("siguiente", i === sig);
        });
        const foco = sig >= 0 ? lineasEl[sig] : (idx >= 0 ? lineasEl[idx] : null);
        if (foco && Date.now() > pausaScroll) {
            const top = foco.offsetTop - caja.clientHeight / 2 + foco.clientHeight / 2;
            caja.scrollTo({ top, behavior: reducido ? "auto" : "smooth" });
        }
    }

    function actualizar() {
        const arr = modoSync ? marcas : tiempos;
        const idx = arr.length ? indiceEn(audio.currentTime, arr) : -1;
        const sig = modoSync && marcas.length < TOTAL ? marcas.length : -1;
        pintar(idx, sig);
    }

    let raf = 0;
    function bucle() { actualizar(); raf = requestAnimationFrame(bucle); }
    audio.addEventListener("play", () => { cancelAnimationFrame(raf); bucle(); });
    ["pause", "ended"].forEach((ev) => audio.addEventListener(ev, () => { cancelAnimationFrame(raf); actualizar(); }));
    ["seeked", "timeupdate", "loadedmetadata"].forEach((ev) => audio.addEventListener(ev, actualizar));
    actualizar();

    // Si la persona se desplaza a mano, no la peleamos por unos segundos
    ["wheel", "touchstart", "keydown"].forEach((ev) =>
        caja.addEventListener(ev, () => { pausaScroll = Date.now() + 3500; }, { passive: true }));

    // Clic en una línea: saltar a ese momento
    caja.addEventListener("click", (e) => {
        const l = e.target.closest(".linea");
        if (!l) return;
        const arr = modoSync ? marcas : tiempos;
        const t = arr[+l.dataset.i];
        if (t === undefined) return;
        pausaScroll = 0;
        audio.currentTime = t;
        audio.play();
    });

    /* ---------- 5. Modo sincronización (?sync) ---------- */
    if (!modoSync) return;

    const COMPENSACION = 0.2;   // segundos que se restan por el retraso al presionar
    const panel = document.createElement("div");
    panel.className = "panel-sync";
    panel.innerHTML = `
        <h4>Modo sincronización</h4>
        <ol>
            <li>Pulsa play en el reproductor (puedes bajar la velocidad aquí abajo).</li>
            <li>Cuando empiece de cantarse la línea marcada con borde punteado, presiona <b>Espacio</b> o el botón Marcar.</li>
            <li><b>Retroceso</b> deshace la última marca. Al terminar, copia el resultado.</li>
        </ol>
        <div class="fila">
            <button type="button" class="principal" id="sync-marcar">Marcar línea (Espacio)</button>
            <button type="button" id="sync-deshacer">Deshacer</button>
            <button type="button" id="sync-reiniciar">Reiniciar</button>
            <label>Velocidad
                <select id="sync-velocidad">
                    <option value="1">1x</option>
                    <option value="0.75">0.75x</option>
                    <option value="0.5">0.5x</option>
                </select>
            </label>
            <span id="sync-progreso"></span>
        </div>
        <textarea id="sync-salida" readonly placeholder="Aquí aparecerá el arreglo TIEMPOS al terminar."></textarea>
        <div class="fila"><button type="button" id="sync-copiar">Copiar resultado</button></div>`;
    caja.closest(".letra-himno").appendChild(panel);

    const progreso = panel.querySelector("#sync-progreso");
    const salida = panel.querySelector("#sync-salida");

    function refrescarPanel() {
        progreso.textContent = marcas.length + " / " + TOTAL + " líneas";
        if (marcas.length === TOTAL) {
            const filas = [];
            for (let i = 0; i < TOTAL; i += 8) {
                filas.push("    " + marcas.slice(i, i + 8).map((n) => n.toFixed(2)).join(", "));
            }
            salida.value = "const TIEMPOS = [\n" + filas.join(",\n") + "\n];";
        } else {
            salida.value = "";
        }
        actualizar();
    }

    function marcar() {
        if (marcas.length >= TOTAL) return;
        marcas.push(Math.max(0, +(audio.currentTime - COMPENSACION).toFixed(2)));
        pausaScroll = 0;
        refrescarPanel();
    }
    function deshacer() { marcas.pop(); refrescarPanel(); }

    panel.querySelector("#sync-marcar").addEventListener("click", marcar);
    panel.querySelector("#sync-deshacer").addEventListener("click", deshacer);
    panel.querySelector("#sync-reiniciar").addEventListener("click", () => {
        marcas = []; audio.pause(); audio.currentTime = 0; refrescarPanel();
    });
    panel.querySelector("#sync-velocidad").addEventListener("change", (e) => {
        audio.playbackRate = +e.target.value;
    });
    panel.querySelector("#sync-copiar").addEventListener("click", async () => {
        if (!salida.value) return;
        try { await navigator.clipboard.writeText(salida.value); }
        catch { salida.select(); document.execCommand("copy"); }
    });

    document.addEventListener("keydown", (e) => {
        if (/^(BUTTON|TEXTAREA|SELECT|INPUT|A)$/.test(e.target.tagName)) return;
        if (e.code === "Space") { e.preventDefault(); marcar(); }
        else if (e.code === "Backspace") { e.preventDefault(); deshacer(); }
    }, true);

    if (aviso) aviso.textContent = "Modo sincronización activo (quita ?sync de la dirección para el uso normal).";
    refrescarPanel();
})();
