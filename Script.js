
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
    tarjeta.dataset.id = datos.id;

    const usuario = document.createElement("p");
    usuario.className = "usuario";
    usuario.textContent = datos.usuario;

    const mensaje = document.createElement("p");
    mensaje.textContent = datos.contenido;

    tarjeta.append(usuario, mensaje);

    // Botón para eliminar publicaciones propias
    if (datos.usuario === obtenerIdentidadAnonima()) {

        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";
        botonEliminar.className = "eliminar-publicacion";
        botonEliminar.textContent = "🗑️ Eliminar";

        botonEliminar.addEventListener("click", function() {
            eliminarPublicacion(datos.id, tarjeta);
        });

        tarjeta.appendChild(botonEliminar);
    }

    const reacciones = document.createElement("div");
    reacciones.className = "reacciones";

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

    activarReacciones(tarjeta);
    cargarReacciones(tarjeta);

    lista.prepend(tarjeta);
}


// Eliminar una publicación
async function eliminarPublicacion(publicacionId, tarjeta) {

    const confirmar = confirm(
        "¿Estás seguro de que querés eliminar esta publicación? Esta acción no se puede deshacer."
    );

    if (!confirmar) {
        return;
    }

    try {

        const respuesta = await fetch(
            `${API_URL}/api/publicaciones/${publicacionId}`,
            {
                method: "DELETE",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    usuario: obtenerIdentidadAnonima()
                })
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.error || "No se pudo eliminar la publicación."
            );
        }

        tarjeta.remove();

        console.log(resultado.mensaje);

    } catch (error) {

        console.error("Error al eliminar la publicación:", error);

        alert(error.message);
    }
}


// Activar botones de reacciones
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

            if (botones[0].disabled) {
                return;
            }

            botones.forEach(b => b.disabled = true);

            try {

                const respuestaEstado = await fetch(
                    `${API_URL}/api/reacciones/usuario/${publicacionId}/${encodeURIComponent(usuario)}`
                );

                if (!respuestaEstado.ok) {
                    throw new Error("No se pudo consultar la reacción actual.");
                }

                const estado = await respuestaEstado.json();

                let respuesta;

                if (estado.tipo === tipo) {

                    respuesta = await fetch(
                        `${API_URL}/api/reacciones`,
                        {
                            method: "DELETE",

                            headers: {
                                "Content-Type": "application/json"
                            },

                            body: JSON.stringify({
                                publicacion_id: Number(publicacionId),
                                usuario: usuario
                            })
                        }
                    );

                } else {

                    respuesta = await fetch(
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
                }

                const resultado = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(
                        resultado.error || "No se pudo actualizar la reacción."
                    );
                }

                await cargarReacciones(tarjeta);

                console.log(resultado.mensaje);

            } catch (error) {

                console.error("Error al actualizar la reacción:", error);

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
