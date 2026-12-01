
document.addEventListener("DOMContentLoaded", () => {

    const botonMenu = document.querySelector(".header__hamburguesa");
    const menuCategorias = document.querySelector("#menu-categorias");

    if (!botonMenu || !menuCategorias) {
        return;
    }

    botonMenu.addEventListener("click", () => {

        const menuAbierto = botonMenu.getAttribute("aria-expanded") === "true";

        botonMenu.setAttribute("aria-expanded", String(!menuAbierto));

        botonMenu.setAttribute(
            "aria-label",
            menuAbierto ? "Abrir menú" : "Cerrar menú"
        );

        menuCategorias.classList.toggle(
            "header__menu--activo",
            !menuAbierto
        );

    });

    menuCategorias.querySelectorAll(".header__menu-enlace").forEach(enlace => {

        enlace.addEventListener("click", () => {

            botonMenu.setAttribute("aria-expanded", "false");
            botonMenu.setAttribute("aria-label", "Abrir menú");

            menuCategorias.classList.remove("header__menu--activo");

        });

    });

});
