
const boton = document.getElementById("boton-publicar");
const texto = document.getElementById("texto-publicacion");
const lista = document.getElementById("lista-publicaciones");

// Dirección de nuestro servidor
const API_URL = "http://127.0.0.1:5000";

// Control de las publicaciones cargadas
let ultimaPublicacionId = 0;
let primeraCarga = true;
let cargandoPublicaciones = false;


// Obtener identidad anónima
function obtenerIdentidadAnonima() {

    let identidad = localStorage.getItem("identidad-mi-comunidad");

    if (identidad === null) {

        identidad = "Persona-" +
            Math.floor(100000 + Math.random() * 900000);

        localStorage.setItem("identidad-mi-comunidad", identidad);
    }

    return identidad;
}


// Crear y mostrar una publicación
function mostrarPublicacion(datos) {

    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";

    const usuario = document.createElement("p");
    usuario.className = "usuario";
    usuario.textContent = datos.usuario;

    const mensaje = document.createElement("p");
    mensaje.textContent = datos.contenido;

    tarjeta.append(usuario, mensaje);

    const reacciones = document.createElement("div");
    reacciones.className = "reacciones";

    ["❤️", "🫂", "🩵"].forEach(function(emoji) {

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

    activarReacciones(tarjeta);

    lista.prepend(tarjeta);
}


// Activar reacciones
function activarReacciones(tarjeta) {

    let reaccionActual = null;

    tarjeta.querySelectorAll(".reaccion").forEach(function(boton) {

        boton.addEventListener("click", function() {

            const contador = boton.querySelector("span");

            // Quitar una reacción existente
            if (reaccionActual === boton) {

                contador.textContent =
                    Number(contador.textContent) - 1;

                boton.classList.remove("reaccion-activa");

                reaccionActual = null;

                return;
            }

            // Quitar la reacción anterior
            if (reaccionActual !== null) {

                const anterior =
                    reaccionActual.querySelector("span");

                anterior.textContent =
                    Number(anterior.textContent) - 1;

                reaccionActual.classList.remove("reaccion-activa");
            }

            // Activar la nueva reacción
            contador.textContent =
                Number(contador.textContent) + 1;

            boton.classList.add("reaccion-activa");

            reaccionActual = boton;

        });

    });
}


// Cargar publicaciones guardadas en el servidor
async function cargarPublicaciones() {

    // Evitar solicitudes simultáneas
    if (cargandoPublicaciones) {
        return;
    }

    cargandoPublicaciones = true;

    try {

        const respuesta = await fetch(
            API_URL + "/api/publicaciones"
        );

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las publicaciones.");
        }

        const publicaciones = await respuesta.json();

        // Primera carga de la página
        if (primeraCarga) {

            lista.innerHTML = "";

            [...publicaciones].reverse().forEach(function(publicacion) {
                mostrarPublicacion(publicacion);
            });

            if (publicaciones.length > 0) {

                ultimaPublicacionId = Math.max(
                    ...publicaciones.map(p => p.id)
                );

            }

            primeraCarga = false;

            return;
        }

        // Identificar publicaciones nuevas
        const nuevasPublicaciones = publicaciones
            .filter(function(publicacion) {
                return publicacion.id > ultimaPublicacionId;
            })
            .reverse();

        // Mostrar las nuevas publicaciones
        nuevasPublicaciones.forEach(function(publicacion) {
            mostrarPublicacion(publicacion);
        });

        // Actualizar el último identificador
        if (nuevasPublicaciones.length > 0) {

            ultimaPublicacionId = Math.max(
                ...nuevasPublicaciones.map(p => p.id)
            );

        }

    } catch (error) {

        console.error("Error al cargar publicaciones:", error);

    } finally {

        cargandoPublicaciones = false;

    }
}


// Enviar publicación al servidor Python
boton.addEventListener("click", async function() {

    const contenido = texto.value.trim();

    if (contenido === "") {

        alert("Escribí algo antes de publicar.");

        return;
    }

    const datos = {
        usuario: obtenerIdentidadAnonima(),
        contenido: contenido
    };

    boton.disabled = true;

    try {

        const respuesta = await fetch(
            API_URL + "/api/publicaciones",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(datos)
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.error);
        }

        texto.value = "";

        alert(resultado.mensaje);

        // Actualizar las publicaciones inmediatamente
        await cargarPublicaciones();

    } catch (error) {

        console.error("Error:", error);

        alert(
            "No se pudo conectar con el servidor. Comprobá que esté funcionando."
        );

    } finally {

        boton.disabled = false;

    }

});


// Cargar publicaciones al abrir la página
cargarPublicaciones();


// Consultar nuevas publicaciones cada 5 segundos
setInterval(cargarPublicaciones, 5000);

