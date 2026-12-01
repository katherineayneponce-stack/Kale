
document.addEventListener("DOMContentLoaded", () => {

    const CLAVE_CARRITO = "kale-carrito";
    const CLAVE_PERFIL = "kale-perfil";

    const formulario = document.querySelector("[data-checkout-form]");
    const listaProductos = document.querySelector("[data-checkout-productos]");
    const subtotalElemento = document.querySelector("[data-checkout-subtotal]");
    const envioElemento = document.querySelector("[data-checkout-envio]");
    const totalElemento = document.querySelector("[data-checkout-total]");
    const mensaje = document.querySelector("[data-mensaje-checkout]");
    const botonConfirmar = document.querySelector("[data-confirmar-pedido]");
    const contadorCarrito = document.querySelectorAll("[data-contador-carrito]");

    if (!formulario || !listaProductos) {
        return;
    }

    let carrito = obtenerCarrito();
    let pedidoConfirmado = false;

    function obtenerCarrito() {

        try {
            const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
            return Array.isArray(datos) ? datos : [];
        } catch {
            return [];
        }

    }

    function formatoPrecio(precio) {
        return `Bs. ${Number(precio).toFixed(2)}`;
    }

    function escaparHTML(texto) {

        return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]);

    }

    function cargarDatosPerfil() {

        try {

            const perfil = JSON.parse(
                localStorage.getItem(CLAVE_PERFIL)
            ) || {};

            const nombre = formulario.elements.namedItem("nombre");
            const correo = formulario.elements.namedItem("correo");
            const telefono = formulario.elements.namedItem("telefono");
            const direccion = formulario.elements.namedItem("direccion");

            if (nombre) {
                nombre.value = [perfil.nombre, perfil.apellido]
                    .filter(Boolean)
                    .join(" ");
            }

            if (correo) {
                correo.value = perfil.correo || "";
            }

            if (telefono) {
                telefono.value = perfil.telefono || "";
            }

            if (direccion) {
                direccion.value = perfil.direccion || "";
            }

        } catch (error) {
            console.error("No se pudieron cargar los datos del perfil.");
        }

    }

    function actualizarContador() {

        contadorCarrito.forEach(contador => {
            contador.textContent = carrito.reduce(
                (total, producto) => total + Number(producto.cantidad || 0),
                0
            );
        });

    }

    function mostrarProductos() {

        listaProductos.innerHTML = "";

        if (carrito.length === 0) {

            listaProductos.innerHTML = `
                <p class="checkout__vacio">
                    Tu carrito está vacío.
                    <a href="colecciones.html">Seguir comprando</a>
                </p>
            `;

            if (subtotalElemento) {
                subtotalElemento.textContent = formatoPrecio(0);
            }

            if (envioElemento) {
                envioElemento.textContent = "Por calcular";
            }

            if (totalElemento) {
                totalElemento.textContent = formatoPrecio(0);
            }

            if (botonConfirmar) {
                botonConfirmar.disabled = true;
            }

            return;
        }

        carrito.forEach(producto => {

            const articulo = document.createElement("article");

            articulo.className = "checkout__producto";

            articulo.innerHTML = `
                <img
                    src="${escaparHTML(producto.imagen)}"
                    alt="${escaparHTML(producto.nombre)}"
                >

                <div>
                    <p class="checkout__producto-nombre">
                        ${escaparHTML(producto.nombre)}
                    </p>

                    <p class="checkout__producto-detalle">
                        ${escaparHTML(producto.material)}
                        ${producto.talla
                            ? ` · Talla: ${escaparHTML(producto.talla)}`
                            : ""}
                        · Cantidad: ${Number(producto.cantidad)}
                    </p>

                    <p class="checkout__producto-precio">
                        ${formatoPrecio(
                            Number(producto.precio) * Number(producto.cantidad)
                        )}
                    </p>
                </div>
            `;

            listaProductos.appendChild(articulo);

        });

        calcularTotales();

        if (botonConfirmar) {
            botonConfirmar.disabled = false;
        }

    }

    function calcularTotales() {

        const subtotal = carrito.reduce(
            (total, producto) =>
                total + Number(producto.precio) * Number(producto.cantidad),
            0
        );

        const envioGratis = subtotal >= 300;

        if (subtotalElemento) {
            subtotalElemento.textContent = formatoPrecio(subtotal);
        }

        if (envioElemento) {
            envioElemento.textContent = envioGratis
                ? "Gratis"
                : "Por calcular";
        }

        if (totalElemento) {
            totalElemento.textContent = formatoPrecio(subtotal);
        }

    }

    function confirmarPedido(evento) {

        evento.preventDefault();

        if (pedidoConfirmado) {
            return;
        }

        if (carrito.length === 0) {

            mensaje.textContent = "Tu carrito está vacío. Agrega productos antes de continuar.";
            return;

        }

        if (!formulario.reportValidity()) {
            return;
        }

        const datosFormulario = new FormData(formulario);

        const pedido = {
            productos: carrito,
            cliente: {
                nombre: datosFormulario.get("nombre"),
                correo: datosFormulario.get("correo"),
                telefono: datosFormulario.get("telefono")
            },
            entrega: {
                departamento: datosFormulario.get("departamento"),
                ciudad: datosFormulario.get("ciudad"),
                direccion: datosFormulario.get("direccion"),
                referencia: datosFormulario.get("referencia")
            },
            pago: datosFormulario.get("pago"),
            subtotal: carrito.reduce(
                (total, producto) =>
                    total + Number(producto.precio) * Number(producto.cantidad),
                0
            )
        };

        if (!pedido.cliente.nombre.trim() ||
            !pedido.cliente.correo.trim() ||
            !pedido.cliente.telefono.trim()) {

            mensaje.textContent = "Completa todos los datos obligatorios.";
            return;

        }

        try {

            localStorage.removeItem(CLAVE_CARRITO);

            carrito = [];
            pedidoConfirmado = true;

            mostrarProductos();
            actualizarContador();

            mensaje.textContent =
                "¡Gracias por tu compra! Tu pedido ha sido registrado correctamente. Esta es una confirmación de demostración.";

            mensaje.classList.add("checkout__mensaje--exito");

            botonConfirmar.textContent = "PEDIDO CONFIRMADO";
            botonConfirmar.disabled = true;

        } catch (error) {

            mensaje.textContent =
                "No se pudo completar la confirmación. Inténtalo nuevamente.";

            mensaje.classList.add("checkout__mensaje--error");

        }

    }

    formulario.addEventListener("submit", confirmarPedido);

    cargarDatosPerfil();
    mostrarProductos();
    actualizarContador();

});
