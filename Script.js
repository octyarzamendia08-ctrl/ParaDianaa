
const boton = document.getElementById("boton-publicar");
const texto = document.getElementById("texto-publicacion");
const lista = document.getElementById("lista-publicaciones");

// Dirección del servidor
const API_URL = "http://127.0.0.1:5000";

// Control de publicaciones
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

    // Guardar ID de la publicación
    tarjeta.dataset.id = datos.id;

    const usuario = document.createElement("p");
    usuario.className = "usuario";
    usuario.textContent = datos.usuario;

    const mensaje = document.createElement("p");
    mensaje.textContent = datos.contenido;

    tarjeta.append(usuario, mensaje);

    const reacciones = document.createElement("div");
    reacciones.className = "reacciones";

    // Tipos de reacciones
    const tiposReaccion = [
        { emoji: "❤️", tipo: "corazon" },
        { emoji: "🫂", tipo: "abrazo" },
        { emoji: "🩵", tipo: "celeste" }
    ];

    tiposReaccion.forEach(function(reaccion) {

        const botonReaccion = document.createElement("button");

        botonReaccion.type = "button";
        botonReaccion.className = "reaccion";
        botonReaccion.dataset.tipo = reaccion.tipo;

        const contador = document.createElement("span");
        contador.textContent = "0";

        botonReaccion.append(
            document.createTextNode(reaccion.emoji + " "),
            contador
        );

        reacciones.appendChild(botonReaccion);

    });

    tarjeta.appendChild(reacciones);

    // Activar botones y recuperar contadores
    activarReacciones(tarjeta);
    cargarReacciones(tarjeta);

    lista.prepend(tarjeta);
}


// Guardar una reacción
function activarReacciones(tarjeta) {

    const botones = tarjeta.querySelectorAll(".reaccion");

    botones.forEach(function(boton) {

        boton.addEventListener("click", async function() {

            const publicacionId = tarjeta.dataset.id;
            const usuario = obtenerIdentidadAnonima();
            const tipo = boton.dataset.tipo;

            if (!publicacionId || !tipo) {
                console.error("Faltan datos de la reacción.");
                return;
            }

            // Evitar clics repetidos mientras se guarda
            if (boton.disabled) {
                return;
            }

            botones.forEach(b => b.disabled = true);

            try {

                const respuesta = await fetch(
                    `${API_URL}/api/reacciones`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            publicacion_id: Number(publicacionId),
                            usuario: usuario,
                            tipo: tipo
                        })
                    }
                );

                const resultado = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(
                        resultado.error || "No se pudo guardar la reacción."
                    );
                }

                // Recuperar los contadores actualizados
                await cargarReacciones(tarjeta);

                console.log(resultado.mensaje);

            } catch (error) {

                console.error("Error al guardar la reacción:", error);

            } finally {

                botones.forEach(b => b.disabled = false);

            }

        });

    });
}


// Recuperar los contadores desde SQLite
async function cargarReacciones(tarjeta) {

    const publicacionId = tarjeta.dataset.id;

    try {

        const respuesta = await fetch(
            `${API_URL}/api/reacciones/${publicacionId}`
        );

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las reacciones.");
        }

        const datos = await respuesta.json();

        tarjeta.querySelectorAll(".reaccion").forEach(function(boton) {

            const tipo = boton.dataset.tipo;
            const contador = boton.querySelector("span");

            contador.textContent = datos[tipo] || 0;

        });

    } catch (error) {

        console.error("Error al cargar las reacciones:", error);

    }
}


// Actualizar los contadores de todas las publicaciones
async function actualizarTodasLasReacciones() {

    const tarjetas = lista.querySelectorAll(".tarjeta");

    for (const tarjeta of tarjetas) {
        await cargarReacciones(tarjeta);
    }

}


// Cargar publicaciones desde Flask
async function cargarPublicaciones() {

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

        // Primera carga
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

        // Buscar publicaciones nuevas
        const nuevasPublicaciones = publicaciones
            .filter(function(publicacion) {
                return publicacion.id > ultimaPublicacionId;
            })
            .reverse();

        nuevasPublicaciones.forEach(function(publicacion) {
            mostrarPublicacion(publicacion);
        });

        // Actualizar último ID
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


// Publicar contenido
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
            throw new Error(resultado.error || "Error al publicar.");
        }

        texto.value = "";

        alert(resultado.mensaje);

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


// Carga inicial
cargarPublicaciones();


// Actualización automática cada 5 segundos
setInterval(async function() {

    await cargarPublicaciones();
    await actualizarTodasLasReacciones();

}, 5000);
