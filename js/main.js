
document.addEventListener("DOMContentLoaded", () => {

   

    const normalizar = texto => {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    };


   

    const buscadores = document.querySelectorAll("[data-buscador]");

    const buscarProductos = (buscador) => {

        const texto = normalizar(buscador.value);
        const productos = document.querySelectorAll("[data-producto]");
        const mensaje = document.querySelector("[data-mensaje-productos]");

        if (!productos.length) {
            return;
        }

        let resultados = 0;

        productos.forEach(producto => {

            const nombre = normalizar(producto.dataset.nombre || "");
            const material = normalizar(producto.dataset.material || "");

            const coincide =
                texto === "" ||
                nombre.includes(texto) ||
                material.includes(texto);

            producto.style.display = coincide ? "" : "none";

            if (coincide) {
                resultados++;
            }

        });

        if (mensaje) {

            if (texto === "") {
                mensaje.textContent = "";
            } else if (resultados === 0) {
                mensaje.textContent = "No se encontraron productos.";
            } else {
                mensaje.textContent =
                    `Se encontraron ${resultados} productos.`;
            }

        }

    };



    const identificarPagina = texto => {

        const categorias = [
            {
                palabras: [
                    "anillo",
                    "anillos",
                    "noche estrellada",
                    "aura"
                ],
                pagina: "anillos.html"
            },
            {
                palabras: [
                    "pulsera",
                    "pulseras",
                    "eterna",
                    "serena",
                    "dorada"
                ],
                pagina: "pulseras.html"
            },
            {
                palabras: [
                    "pendiente",
                    "pendientes",
                    "brisa",
                    "aurora",
                    "mini"
                ],
                pagina: "pendientes.html"
            },
            {
                palabras: [
                    "collar",
                    "collares",
                    "cisne",
                    "luna"
                ],
                pagina: "collares.html"
            },
            {
                palabras: [
                    "plata",
                    "oro",
                    "coleccion",
                    "colecciones"
                ],
                pagina: "colecciones.html"
            }
        ];

        for (const categoria of categorias) {

            const coincide = categoria.palabras.some(palabra =>
                texto.includes(normalizar(palabra))
            );

            if (coincide) {
                return categoria.pagina;
            }

        }

        return null;

    };


    buscadores.forEach(buscador => {

        const parametros = new URLSearchParams(window.location.search);
        const busquedaInicial = parametros.get("buscar");

        if (busquedaInicial) {
            buscador.value = busquedaInicial;
            buscarProductos(buscador);
        }

        buscador.addEventListener("input", () => {
            buscarProductos(buscador);
        });

        buscador.addEventListener("keydown", evento => {

            if (evento.key !== "Enter") {
                return;
            }

            evento.preventDefault();

            const texto = buscador.value.trim();

            if (!texto) {
                return;
            }

            const pagina = identificarPagina(normalizar(texto));

            if (pagina) {

                const destino = `${pagina}?buscar=${encodeURIComponent(texto)}`;

                if (window.location.pathname.endsWith(pagina)) {
                    buscarProductos(buscador);
                } else {
                    window.location.href = destino;
                }

            } else {

                buscarProductos(buscador);

            }

        });

    });


    

   const formulario = document.querySelector("[data-suscripcion]");

if (formulario) {

    formulario.addEventListener("submit", function(evento) {

        evento.preventDefault();

        const correo = formulario.querySelector('input[type="email"]');

        if (!correo || !correo.checkValidity()) {
            correo?.reportValidity();
            return;
        }

        alert("¡Gracias por suscribirte a KALE!");

        formulario.reset();

    });

    }
 });
