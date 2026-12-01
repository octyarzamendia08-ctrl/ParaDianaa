
const boton = document.getElementById("boton-publicar");
const texto = document.getElementById("texto-publicacion");
const lista = document.getElementById("lista-publicaciones");

// Función para activar las reacciones
function activarReacciones(tarjeta) {

    let reaccionActual = null;

    const botones = tarjeta.querySelectorAll(".reaccion");

    botones.forEach(function(botonReaccion) {

        botonReaccion.addEventListener("click", function() {

            const contador = botonReaccion.querySelector("span");

            // Si vuelve a presionar la misma reacción
            if (reaccionActual === botonReaccion) {

                let cantidad = Number(contador.textContent);
                contador.textContent = cantidad - 1;

                botonReaccion.classList.remove("activo");
                reaccionActual = null;

            } else {

                // Quitar la reacción anterior
                if (reaccionActual !== null) {

                    const contadorAnterior =
                        reaccionActual.querySelector("span");

                    let cantidadAnterior =
                        Number(contadorAnterior.textContent);

                    contadorAnterior.textContent = cantidadAnterior - 1;

                    reaccionActual.classList.remove("activo");
                }

                // Agregar nueva reacción
                let cantidad = Number(contador.textContent);
                contador.textContent = cantidad + 1;

                botonReaccion.classList.add("activo");
                reaccionActual = botonReaccion;

            }

        });

    });

}


// Activar reacciones de publicaciones existentes
document.querySelectorAll(".tarjeta").forEach(function(tarjeta) {

    activarReacciones(tarjeta);

});


// Crear nuevas publicaciones
boton.addEventListener("click", function() {

    const contenido = texto.value.trim();

    if (contenido === "") {

        alert("Primero escribí cómo te sentís.");
        return;

    }

    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";

    const usuario = document.createElement("p");
    usuario.className = "usuario";
    usuario.textContent = "Usuario anónimo";

    const mensaje = document.createElement("p");
    mensaje.textContent = contenido;


    // Crear reacciones
    const reacciones = document.createElement("div");
    reacciones.className = "reacciones";

    const meGusta = document.createElement("button");
    meGusta.className = "reaccion";
    meGusta.type = "button";
    meGusta.innerHTML = '❤️ <span>0</span>';

    const meEncanta = document.createElement("button");
    meEncanta.className = "reaccion";
    meEncanta.type = "button";
    meEncanta.innerHTML = '🫂 <span>0</span>';

    const meAcompaña = document.createElement("button");
    meAcompaña.className = "reaccion";
    meAcompaña.type = "button";
    meAcompaña.innerHTML = '🩵 <span>0</span>';


    // Agregar reacciones
    reacciones.appendChild(meGusta);
    reacciones.appendChild(meEncanta);
    reacciones.appendChild(meAcompaña);


    // Construir publicación
    tarjeta.appendChild(usuario);
    tarjeta.appendChild(mensaje);
    tarjeta.appendChild(reacciones);


    // Activar botones de esta publicación
    activarReacciones(tarjeta);


    // Mostrar publicación
    lista.prepend(tarjeta);

    texto.value = "";

});
