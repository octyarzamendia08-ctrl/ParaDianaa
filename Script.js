

const boton = document.getElementById("boton-publicar");
const texto = document.getElementById("texto-publicacion");
const lista = document.getElementById("lista-publicaciones");

const modoIdentidad = document.getElementById("modo-identidad");
const nombreUsuario = document.getElementById("nombre-usuario");

const fotoPublicacion = document.getElementById("foto-publicacion");
const vistaPrevia = document.getElementById("vista-previa");

let fotoSeleccionada = null;

// Mostrar u ocultar el campo de nombre
modoIdentidad.addEventListener("change", function () {
    nombreUsuario.hidden = modoIdentidad.value !== "nombre";
});

// Obtener o crear identificador anónimo
function obtenerIdentidadAnonima() {
    let identidad = localStorage.getItem("identidad-mi-comunidad");

    if (identidad === null) {
        identidad = "Persona-" +
            Math.floor(100000 + Math.random() * 900000);

        localStorage.setItem("identidad-mi-comunidad", identidad);
    }

    return identidad;
}

// Seleccionar fotografía y mostrar vista previa
fotoPublicacion.addEventListener("change", function () {
    const archivo = fotoPublicacion.files[0];

    if (!archivo) {
        fotoSeleccionada = null;
        vistaPrevia.hidden = true;
        vistaPrevia.removeAttribute("src");
        return;
    }

    if (!archivo.type.startsWith("image/")) {
        alert("Seleccioná una imagen válida.");
        fotoPublicacion.value = "";
        fotoSeleccionada = null;
        return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
        alert("La fotografía no puede superar los 5 MB.");
        fotoPublicacion.value = "";
        fotoSeleccionada = null;
        return;
    }

    fotoSeleccionada = archivo;

    vistaPrevia.src = URL.createObjectURL(archivo);
    vistaPrevia.hidden = false;
});

// Activar las reacciones de una publicación
function activarReacciones(tarjeta) {
    let reaccionActual = null;

    const botones = tarjeta.querySelectorAll(".reaccion");

    botones.forEach(function (boton) {
        boton.addEventListener("click", function () {
            const contador = boton.querySelector("span");

            // Si vuelve a tocar la misma reacción, la quita
            if (reaccionActual === boton) {
                contador.textContent =
                    Number(contador.textContent) - 1;

                reaccionActual = null;
                boton.classList.remove("reaccion-activa");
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

            boton.classList.add("reaccion-activa");
            reaccionActual = boton;
        });
    });
}

// Activar reacciones de publicaciones existentes
document.querySelectorAll(".tarjeta").forEach(function (tarjeta) {
    activarReacciones(tarjeta);
});

// Publicar una nueva publicación
boton.addEventListener("click", function () {
    const contenido = texto.value.trim();

    if (contenido === "" && !fotoSeleccionada) {
        alert("Escribí algo o seleccioná una fotografía.");
        return;
    }

    let identidad;

    if (modoIdentidad.value === "anonimo") {
        identidad = obtenerIdentidadAnonima();
    } else {
        identidad = nombreUsuario.value.trim();

        if (identidad === "") {
            alert("Escribí tu nombre de usuario.");
            return;
        }
    }

    // Crear tarjeta
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";

    // Crear nombre de usuario
    const usuario = document.createElement("p");
    usuario.className = "usuario";
    usuario.textContent = identidad;

    tarjeta.appendChild(usuario);

    // Agregar texto si existe
    if (contenido !== "") {
        const mensaje = document.createElement("p");
        mensaje.textContent = contenido;

        tarjeta.appendChild(mensaje);
    }

    // Agregar fotografía si existe
    if (fotoSeleccionada) {
        const imagen = document.createElement("img");

        imagen.className = "foto-tarjeta";
        imagen.alt = "Fotografía de la publicación";
        imagen.src = URL.createObjectURL(fotoSeleccionada);

        tarjeta.appendChild(imagen);
    }

    // Crear reacciones
    const reacciones = document.createElement("div");
    reacciones.className = "reacciones";

    const emojis = ["❤️", "🫂", "🩵"];

    emojis.forEach(function (emoji) {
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

    // Activar las reacciones
    activarReacciones(tarjeta);

    // Mostrar publicación al principio
    lista.prepend(tarjeta);

    // Limpiar formulario
    texto.value = "";
    nombreUsuario.value = "";
    fotoPublicacion.value = "";
    fotoSeleccionada = null;

    vistaPrevia.hidden = true;
    vistaPrevia.removeAttribute("src");
});
