const boton = document.getElementById("boton-publicar");
const texto = document.getElementById("texto-publicacion");
const lista = document.getElementById("lista-publicaciones");

// Obtener o crear una identidad anónima permanente
function obtenerIdentidadAnonima() {
    let identidad = localStorage.getItem("identidad-mi-comunidad");

    if (identidad === null) {
        identidad = "Persona-" +
            Math.floor(100000 + Math.random() * 900000);

        localStorage.setItem("identidad-mi-comunidad", identidad);
    }

    return identidad;
}

// Activar las reacciones de cada publicación
function activarReacciones(tarjeta) {

    let reaccionActual = null;

    const botones = tarjeta.querySelectorAll(".reaccion");

    botones.forEach(function(botonReaccion) {

        botonReaccion.addEventListener("click", function() {

            const contador = botonReaccion.querySelector("span");

            // Quitar la reacción si se vuelve a pulsar
            if (reaccionActual === botonReaccion) {

                contador.textContent =
                    Number(contador.textContent) - 1;

                botonReaccion.classList.remove("reaccion-activa");

                reaccionActual = null;

                return;
            }

            // Quitar la reacción anterior
            if (reaccionActual !== null) {

                const contadorAnterior =
                    reaccionActual.querySelector("span");

                contadorAnterior.textContent =
                    Number(contadorAnterior.textContent) - 1;

                reaccionActual.classList.remove("reaccion-activa");
            }

            // Agregar la nueva reacción
            contador.textContent =
                Number(contador.textContent) + 1;

            botonReaccion.classList.add("reaccion-activa");

            reaccionActual = botonReaccion;

        });

    });

}

// Activar reacciones de las publicaciones existentes
document.querySelectorAll(".tarjeta").forEach(function(tarjeta) {
    activarReacciones(tarjeta);
});

// Publicar mensajes nuevos
boton.addEventListener("click", function() {

    const contenido = texto.value.trim();

    // Comprobar que no esté vacío
    if (contenido === "") {

        alert("Escribí algo antes de publicar.");

        return;
    }

    // Obtener identidad
    const identidad = obtenerIdentidadAnonima();

    // Crear tarjeta
    const tarjeta = document.createElement("article");

    tarjeta.className = "tarjeta";

    // Crear nombre de usuario
    const usuario = document.createElement("p");

    usuario.className = "usuario";

    usuario.textContent = identidad;

    tarjeta.appendChild(usuario);

    // Crear mensaje
    const mensaje = document.createElement("p");

    mensaje.textContent = contenido;

    tarjeta.appendChild(mensaje);

    // Crear sección de reacciones
    const reacciones = document.createElement("div");

    reacciones.className = "reacciones";

    const emojis = ["❤️", "🫂", "🩵"];

    emojis.forEach(function(emoji) {

        const botonReaccion = document.createElement("button");

        botonReaccion.type = "button";

        botonReaccion.className = "reaccion";

        const contador = document.createElement("span");

        contador.textContent = "0";

        botonReaccion.append(
            document.createTextNode(emoji + " "),
            contador
        );

        reacciones.appendChild(botonReaccion);

    });

    tarjeta.appendChild(reacciones);

    // Activar las reacciones de la nueva tarjeta
    activarReacciones(tarjeta);

    // Mostrar publicación al principio
    lista.prepend(tarjeta);

    // Limpiar el campo de escritura
    texto.value = "";

});
