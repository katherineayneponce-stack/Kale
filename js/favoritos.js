
document.addEventListener("DOMContentLoaded", () => {

    const obtenerFavoritos = () => {

        try {
            const guardados = JSON.parse(
                localStorage.getItem("kale-favoritos")
            );

            return Array.isArray(guardados) ? guardados : [];

        } catch (error) {
            return [];
        }

    };

    let favoritos = obtenerFavoritos();

    const guardarFavoritos = () => {

        localStorage.setItem(
            "kale-favoritos",
            JSON.stringify(favoritos)
        );

    };

    const actualizarContador = () => {

        const contadores = document.querySelectorAll(
            "[data-contador-favoritos]"
        );

        contadores.forEach(contador => {
            contador.textContent = favoritos.length;
        });

    };

    const actualizarCorazones = () => {

        const botones = document.querySelectorAll("[data-favorito]");

        botones.forEach(boton => {

            const producto = boton.closest("[data-producto]");

            if (!producto) {
                return;
            }

            const id = producto.dataset.id;

            const estaGuardado = favoritos.some(
                favorito => favorito.id === id
            );

            boton.setAttribute("aria-pressed", String(estaGuardado));

            boton.setAttribute(
                "aria-label",
                estaGuardado
                    ? `Quitar ${producto.dataset.nombre} de favoritos`
                    : `Agregar ${producto.dataset.nombre} a favoritos`
            );

            const icono = boton.querySelector("i");

            if (icono) {
                icono.classList.toggle("fa-solid", estaGuardado);
                icono.classList.toggle("fa-regular", !estaGuardado);
            }

            boton.classList.toggle("favorito--activo", estaGuardado);

        });

    };

    const cambiarFavorito = producto => {

        const id = producto.dataset.id;

        if (!id) {
            return;
        }

        const indice = favoritos.findIndex(
            favorito => favorito.id === id
        );

        if (indice !== -1) {

            favoritos.splice(indice, 1);

        } else {

            favoritos.push({
                id: id,
                nombre: producto.dataset.nombre || "Producto KALE",
                precio: producto.dataset.precio || "",
                material: producto.dataset.material || "",
                imagen: producto.dataset.imagen || ""
            });

        }

        guardarFavoritos();
        actualizarCorazones();
        actualizarContador();
        mostrarFavoritos();

    };

    const mostrarFavoritos = () => {

        const lista = document.querySelector("[data-lista-favoritos]");
        const mensajeVacio = document.querySelector("[data-favoritos-vacio]");

        if (!lista) {
            return;
        }

        lista.replaceChildren();

        if (favoritos.length === 0) {

            if (mensajeVacio) {
                mensajeVacio.hidden = false;
                mensajeVacio.style.display = "";
            }

            return;
        }

        if (mensajeVacio) {
            mensajeVacio.hidden = true;
            mensajeVacio.style.display = "none";
        }

        favoritos.forEach(producto => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "favoritos__producto";

            tarjeta.dataset.producto = "";
            tarjeta.dataset.id = producto.id;
            tarjeta.dataset.nombre = producto.nombre;
            tarjeta.dataset.precio = producto.precio;
            tarjeta.dataset.material = producto.material;
            tarjeta.dataset.imagen = producto.imagen;

            const imagen = document.createElement("img");
            imagen.className = "favoritos__imagen";
            imagen.src = producto.imagen;
            imagen.alt = producto.nombre;

            const informacion = document.createElement("div");
            informacion.className = "favoritos__informacion";

            const nombre = document.createElement("h3");
            nombre.className = "favoritos__nombre";
            nombre.textContent = producto.nombre;

            const material = document.createElement("p");
            material.className = "favoritos__material";
            material.textContent = producto.material;

            const precio = document.createElement("p");
            precio.className = "favoritos__precio";

            precio.textContent = producto.precio
                ? `Bs. ${producto.precio}`
                : "Precio por definir";

            const botonAgregar = document.createElement("button");
            botonAgregar.className = "favoritos__agregar";
            botonAgregar.type = "button";
            botonAgregar.dataset.agregarCarrito = "";
            botonAgregar.textContent = "AGREGAR AL CARRITO";

            if (!producto.precio || Number(producto.precio) <= 0) {
                botonAgregar.disabled = true;
                botonAgregar.textContent = "NO DISPONIBLE";
            }

            const botonQuitar = document.createElement("button");
            botonQuitar.className = "favoritos__quitar";
            botonQuitar.type = "button";
            botonQuitar.dataset.favorito = "";
            botonQuitar.setAttribute("aria-pressed", "true");
            botonQuitar.setAttribute(
                "aria-label",
                `Quitar ${producto.nombre} de favoritos`
            );

            const icono = document.createElement("i");
            icono.className = "fa-solid fa-heart";
            icono.setAttribute("aria-hidden", "true");

            botonQuitar.appendChild(icono);

            informacion.append(
                nombre,
                material,
                precio,
                botonAgregar
            );

            tarjeta.append(
                imagen,
                informacion,
                botonQuitar
            );

            lista.appendChild(tarjeta);

        });

    };

    document.addEventListener("click", evento => {

        const boton = evento.target.closest("[data-favorito]");

        if (!boton) {
            return;
        }

        const producto = boton.closest("[data-producto]");

        if (!producto) {
            return;
        }

        cambiarFavorito(producto);

    });

    actualizarCorazones();
    actualizarContador();
    mostrarFavoritos();

});
