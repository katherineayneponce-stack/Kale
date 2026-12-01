
document.addEventListener("DOMContentLoaded", () => {

    const CLAVE_CARRITO = "kale-carrito";

    const listaCarrito = document.querySelector("[data-lista-carrito]");
    const mensajeVacio = document.querySelector("[data-carrito-vacio]");
    const subtotalElemento = document.querySelector("[data-carrito-subtotal]");
    const envioElemento = document.querySelector("[data-carrito-envio]");
    const totalElemento = document.querySelector("[data-carrito-total]");
    const botonContinuar = document.querySelector("[data-continuar-compra]");

    const obtenerCarrito = () => {

        try {
            const carritoGuardado = JSON.parse(
                localStorage.getItem(CLAVE_CARRITO)
            );

            return Array.isArray(carritoGuardado) ? carritoGuardado : [];

        } catch {
            return [];
        }

    };

    let carrito = obtenerCarrito();

    const guardarCarrito = () => {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    };

    const formatoPrecio = precio => {
        return `Bs. ${Number(precio).toFixed(2)}`;
    };

    const escaparHTML = texto => {
        return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]);
    };

    const actualizarContador = () => {

        const contadores = document.querySelectorAll(
            "[data-contador-carrito]"
        );

        const cantidadTotal = carrito.reduce(
            (total, producto) => total + Number(producto.cantidad || 0),
            0
        );

        contadores.forEach(contador => {
            contador.textContent = cantidadTotal;
        });

    };

    const mostrarCarrito = () => {

        if (!listaCarrito) {
            actualizarContador();
            return;
        }

        listaCarrito.innerHTML = "";

        const carritoVacio = carrito.length === 0;

        if (mensajeVacio) {
            mensajeVacio.hidden = !carritoVacio;
            mensajeVacio.style.display = carritoVacio ? "" : "none";
        }

        if (botonContinuar) {
            botonContinuar.disabled = carritoVacio;
        }

        if (carritoVacio) {

            if (subtotalElemento) {
                subtotalElemento.textContent = formatoPrecio(0);
            }

            if (envioElemento) {
                envioElemento.textContent = "Por calcular";
            }

            if (totalElemento) {
                totalElemento.textContent = formatoPrecio(0);
            }

            actualizarContador();
            return;
        }

        carrito.forEach(producto => {

            const articulo = document.createElement("article");

            articulo.className = "carrito__producto";

            articulo.innerHTML = `
                <img
                    class="carrito__imagen"
                    src="${escaparHTML(producto.imagen)}"
                    alt="${escaparHTML(producto.nombre)}"
                >

                <div class="carrito__informacion">

                    <h3 class="carrito__nombre">
                        ${escaparHTML(producto.nombre)}
                    </h3>

                    <p class="carrito__material">
                        ${escaparHTML(producto.material)}
                    </p>

                    ${producto.talla ? `
                        <p class="carrito__talla">
                            Talla: ${escaparHTML(producto.talla)}
                        </p>
                    ` : ""}

                    <p class="carrito__precio">
                        ${formatoPrecio(producto.precio)}
                    </p>

                    <div class="carrito__controles">

                        <button
                            type="button"
                            class="carrito__cantidad"
                            data-accion="restar"
                            data-clave="${escaparHTML(producto.clave)}"
                            aria-label="Disminuir cantidad">
                            −
                        </button>

                        <span class="carrito__numero">
                            ${Number(producto.cantidad)}
                        </span>

                        <button
                            type="button"
                            class="carrito__cantidad"
                            data-accion="sumar"
                            data-clave="${escaparHTML(producto.clave)}"
                            aria-label="Aumentar cantidad">
                            +
                        </button>

                    </div>

                </div>

                <button
                    type="button"
                    class="carrito__eliminar"
                    data-accion="eliminar"
                    data-clave="${escaparHTML(producto.clave)}"
                    aria-label="Eliminar ${escaparHTML(producto.nombre)}">
                    <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
                </button>
            `;

            listaCarrito.appendChild(articulo);

        });

        calcularTotales();
        actualizarContador();

    };

    const calcularTotales = () => {

        const subtotal = carrito.reduce(
            (total, producto) =>
                total + Number(producto.precio) * Number(producto.cantidad),
            0
        );

        if (subtotalElemento) {
            subtotalElemento.textContent = formatoPrecio(subtotal);
        }

        if (envioElemento) {
            envioElemento.textContent = "Por calcular";
        }

        if (totalElemento) {
            totalElemento.textContent = formatoPrecio(subtotal);
        }

    };

    const agregarProducto = boton => {

        const productoHTML = boton.closest("[data-producto]");

        if (!productoHTML) {
            return;
        }

        const id = productoHTML.dataset.id;
        const nombre = productoHTML.dataset.nombre;
        const precio = Number(productoHTML.dataset.precio);
        const material = productoHTML.dataset.material;
        const imagen = productoHTML.dataset.imagen;

        if (!id || !nombre || !Number.isFinite(precio) || precio <= 0) {
            alert("No se pudo agregar este producto. Revisa sus datos.");
            return;
        }

        const talla = "";
        const clave = `${id}::${talla}`;

        const productoExistente = carrito.find(
            producto => producto.clave === clave
        );

        if (productoExistente) {

            productoExistente.nombre = nombre;
            productoExistente.precio = precio;
            productoExistente.material = material || "";
            productoExistente.imagen = imagen || "";
            productoExistente.cantidad++;

        } else {

            carrito.push({
                clave,
                id,
                nombre,
                precio,
                material: material || "",
                imagen: imagen || "",
                talla,
                cantidad: 1
            });

        }

        guardarCarrito();
        mostrarCarrito();

       /*  alert("Producto agregado al carrito."); */

    };

    document.addEventListener("click", evento => {

        const botonAgregar = evento.target.closest("[data-agregar-carrito]");

        if (botonAgregar) {
            agregarProducto(botonAgregar);
            return;
        }

        const botonAccion = evento.target.closest("[data-accion]");

        if (!botonAccion) {
            return;
        }

        const clave = botonAccion.dataset.clave;
        const accion = botonAccion.dataset.accion;

        const indice = carrito.findIndex(
            producto => producto.clave === clave
        );

        if (indice === -1) {
            return;
        }

        if (accion === "sumar") {
            carrito[indice].cantidad++;
        }

        if (accion === "restar") {

            carrito[indice].cantidad--;

            if (carrito[indice].cantidad <= 0) {
                carrito.splice(indice, 1);
            }

        }

        if (accion === "eliminar") {
            carrito.splice(indice, 1);
        }

        guardarCarrito();
        mostrarCarrito();

    });

    if (botonContinuar) {

        if (botonContinuar.tagName === "A") {
            botonContinuar.setAttribute("href", "checkout.html");
        } else {

            botonContinuar.addEventListener("click", () => {

                if (carrito.length > 0) {
                    window.location.href = "checkout.html";
                }

            });

        }

    }

    mostrarCarrito();

});
