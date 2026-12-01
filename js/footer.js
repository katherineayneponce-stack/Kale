
document.addEventListener("DOMContentLoaded", () => {

    const columnas = document.querySelectorAll(".footer__columna");
    const botones = document.querySelectorAll(".footer__titulo");
    const pantallaMovil = window.matchMedia("(max-width: 600px)");

    if (!columnas.length || !botones.length) {
        return;
    }

    const cerrarColumnas = () => {

        columnas.forEach(columna => {
            columna.classList.remove("footer__columna--activa");

            const boton = columna.querySelector(".footer__titulo");

            if (boton) {
                boton.setAttribute("aria-expanded", "false");
            }
        });

    };

    botones.forEach(boton => {

        boton.addEventListener("click", () => {

            if (!pantallaMovil.matches) {
                return;
            }

            const columnaActual = boton.closest(".footer__columna");

            if (!columnaActual) {
                return;
            }

            const estabaAbierta =
                columnaActual.classList.contains("footer__columna--activa");

            cerrarColumnas();

            if (!estabaAbierta) {
                columnaActual.classList.add("footer__columna--activa");
                boton.setAttribute("aria-expanded", "true");
            }

        });

    });

    pantallaMovil.addEventListener("change", cerrarColumnas);

});
