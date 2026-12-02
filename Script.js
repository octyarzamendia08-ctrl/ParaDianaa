
const boton = document.getElementById("boton-publicar");
const texto = document.getElementById("texto-publicacion");
const lista = document.getElementById("lista-publicaciones");


const API_URL = "http://127.0.0.1:5000";

let ultimaPublicacionId = 0;
let primeraCarga = true;
let cargandoPublicaciones = false;



function obtenerIdentidadAnonima() {

    let identidad = localStorage.getItem("identidad-mi-comunidad");

    if (identidad === null) {

        identidad = "Persona-" +
            Math.floor(100000 + Math.random() * 900000);

        localStorage.setItem("identidad-mi-comunidad", identidad);
    }

    return identidad;
}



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

    lista.prepend(tarjeta);
}



function activarReacciones(tarjeta) {

    const botones = tarjeta.querySelectorAll(".reaccion");

    let reaccionActual = null;

    botones.forEach(function(boton) {

        boton.addEventListener("click", async function() {

            const publicacionId = tarjeta.dataset.id;
            const usuario = obtenerIdentidadAnonima();
            const tipo = boton.dataset.tipo;

            if (!publicacionId || !tipo) {
                console.error("Faltan datos de la reacción.");
                return;
            }

          
            if (reaccionActual === boton) {
                return;
            }

            boton.disabled = true;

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

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(
                        datos.error || "No se pudo guardar la reacción."
                    );
                }

               
                if (reaccionActual !== null) {

                    const contadorAnterior =
                        reaccionActual.querySelector("span");

                    contadorAnterior.textContent =
                        Number(contadorAnterior.textContent) - 1;

                    reaccionActual.classList.remove("reaccion-activa");
                }

                // Activar la nueva reacción
                const contador = boton.querySelector("span");

                contador.textContent =
                    Number(contador.textContent) + 1;

                boton.classList.add("reaccion-activa");

                reaccionActual = boton;

                console.log(datos.mensaje);

            } catch (error) {

                console.error("Error al guardar la reacción:", error);

            } finally {

                boton.disabled = false;

            }

        });

    });
}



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


cargarPublicaciones();


setInterval(cargarPublicaciones, 5000);
