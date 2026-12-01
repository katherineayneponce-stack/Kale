
document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.querySelector("[data-perfil-formulario]");
    const mensaje = document.querySelector("[data-mensaje-perfil]");
    const campos = formulario.querySelectorAll("[data-perfil-campo]");

    const CLAVE_PERFIL = "kale-perfil";

    const obtenerPerfil = () => {

        try {
            return JSON.parse(localStorage.getItem(CLAVE_PERFIL)) || {};
        } catch (error) {
            return {};
        }

    };

    const cargarPerfil = () => {

        const perfil = obtenerPerfil();

        campos.forEach(campo => {

            campo.value = perfil[campo.name] || "";

        });

    };

    const guardarPerfil = (evento) => {

        evento.preventDefault();

        const perfil = {};

        campos.forEach(campo => {

            perfil[campo.name] = campo.value.trim();

        });

        try {

            localStorage.setItem(CLAVE_PERFIL, JSON.stringify(perfil));

            mensaje.textContent = "Tus datos se guardaron correctamente.";
            mensaje.classList.remove("perfil__mensaje--error");
            mensaje.classList.add("perfil__mensaje--exito");

        } catch (error) {

            mensaje.textContent = "No se pudieron guardar tus datos.";
            mensaje.classList.remove("perfil__mensaje--exito");
            mensaje.classList.add("perfil__mensaje--error");

        }

    };

    formulario.addEventListener("submit", guardarPerfil);

    cargarPerfil();

});
