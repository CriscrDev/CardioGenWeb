// Interacciones de la página CardioGen

(function () {
  "use strict";

  var reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menú móvil
  var botonMenu = document.getElementById("menu-boton");
  var menu = document.getElementById("menu");

  function alternarMenu(abrir) {
    var estaAbierto = typeof abrir === "boolean" ? abrir : !menu.classList.contains("abierto");
    menu.classList.toggle("abierto", estaAbierto);
    botonMenu.classList.toggle("abierto", estaAbierto);
    botonMenu.setAttribute("aria-expanded", String(estaAbierto));
    botonMenu.setAttribute("aria-label", estaAbierto ? "Cerrar menú" : "Abrir menú");
  }

  botonMenu.addEventListener("click", function () { alternarMenu(); });

  // Cierra el menú al elegir una opción
  menu.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", function () { alternarMenu(false); });
  });

  // Sombra del encabezado al desplazarse
  var encabezado = document.getElementById("encabezado");
  function revisarEncabezado() {
    encabezado.classList.toggle("desplazado", window.scrollY > 20);
  }
  window.addEventListener("scroll", revisarEncabezado, { passive: true });
  revisarEncabezado();

  // Revelado de elementos al entrar en pantalla
  var elementosRevelar = document.querySelectorAll(".revelar");
  if ("IntersectionObserver" in window && !reducirMovimiento) {
    var observadorRevelar = new IntersectionObserver(function (entradas, observador) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    // Escalonado sencillo para tarjetas dentro del mismo grupo
    elementosRevelar.forEach(function (elemento, indice) {
      elemento.style.transitionDelay = (indice % 3) * 0.08 + "s";
      observadorRevelar.observe(elemento);
    });
  } else {
    elementosRevelar.forEach(function (elemento) { elemento.classList.add("visible"); });
  }

  // Contadores animados
  var formatoNumero = function (valor, decimales) {
    return valor.toLocaleString("es-MX", {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales
    });
  };

  function animarContador(elemento) {
    var destino = parseFloat(elemento.dataset.count);
    var prefijo = elemento.dataset.prefijo || "";
    var sufijo = elemento.dataset.sufijo || "";
    var decimales = parseInt(elemento.dataset.decimales || "0", 10);
    var duracion = 1600;
    var inicio = null;

    function paso(marca) {
      if (inicio === null) inicio = marca;
      var progreso = Math.min((marca - inicio) / duracion, 1);
      // Curva suave al final
      var eased = 1 - Math.pow(1 - progreso, 3);
      var actual = destino * eased;
      elemento.textContent = prefijo + formatoNumero(actual, decimales) + sufijo;
      if (progreso < 1) {
        requestAnimationFrame(paso);
      } else {
        elemento.textContent = prefijo + formatoNumero(destino, decimales) + sufijo;
      }
    }
    requestAnimationFrame(paso);
  }

  // Barras de distribución de costos
  function animarBarras(contenedor) {
    contenedor.querySelectorAll(".barra-parte").forEach(function (parte) {
      parte.style.width = parte.dataset.ancho + "%";
    });
  }

  var contadores = document.querySelectorAll("[data-count]");
  var barra = document.querySelector(".barra-distribucion");

  if ("IntersectionObserver" in window && !reducirMovimiento) {
    var observadorDatos = new IntersectionObserver(function (entradas, observador) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        var objetivo = entrada.target;
        if (objetivo.hasAttribute("data-count")) {
          animarContador(objetivo);
        } else {
          animarBarras(objetivo);
        }
        observador.unobserve(objetivo);
      });
    }, { threshold: 0.4 });

    contadores.forEach(function (contador) { observadorDatos.observe(contador); });
    if (barra) observadorDatos.observe(barra);
  } else {
    contadores.forEach(function (contador) {
      contador.textContent = contador.dataset.prefijo + formatoNumero(parseFloat(contador.dataset.count), parseInt(contador.dataset.decimales || "0", 10)) + (contador.dataset.sufijo || "");
    });
    if (barra) animarBarras(barra);
  }

  // Parallax suave del banner
  var imagenBanner = document.getElementById("banner-img");
  if (imagenBanner && !reducirMovimiento) {
    var seccionBanner = imagenBanner.closest(".banner");
    var pendiente = false;

    function actualizarParallax() {
      pendiente = false;
      var rect = seccionBanner.getBoundingClientRect();
      var altoVentana = window.innerHeight;
      if (rect.bottom < 0 || rect.top > altoVentana) return;
      // Progreso del banner dentro de la ventana, de -1 a 1
      var progreso = (rect.top + rect.height / 2 - altoVentana / 2) / altoVentana;
      imagenBanner.style.transform = "translate3d(0, " + (progreso * -6).toFixed(2) + "%, 0)";
    }

    window.addEventListener("scroll", function () {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizarParallax);
      }
    }, { passive: true });
    actualizarParallax();
  }

  // Videos de RCP: si una tarjeta tiene data-youtube con el ID del video, se muestra el reproductor
  document.querySelectorAll(".video-marco[data-youtube]").forEach(function (marco) {
    var idVideo = (marco.dataset.youtube || "").trim();
    if (!idVideo) return;
    var reproductor = document.createElement("iframe");
    reproductor.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(idVideo);
    reproductor.title = "Video de primeros auxilios";
    reproductor.loading = "lazy";
    reproductor.allow = "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    reproductor.allowFullscreen = true;
    marco.innerHTML = "";
    marco.appendChild(reproductor);
  });

  // Formulario de contacto
  // Correo que recibe las solicitudes. Reemplazar por el correo real antes de publicar.
  var CORREO_DESTINO = "";

  var formulario = document.getElementById("formulario-contacto");
  var estado = document.getElementById("estado-formulario");

  if (formulario) {
    var expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();
      estado.className = "estado-formulario";

      var nombre = formulario.nombre.value.trim();
      var correo = formulario.correo.value.trim();
      var telefono = formulario.telefono.value.trim();
      var interes = formulario.interes.options[formulario.interes.selectedIndex].text;
      var mensaje = formulario.mensaje.value.trim();

      formulario.nombre.classList.toggle("invalido", nombre === "");
      formulario.correo.classList.toggle("invalido", !expresionCorreo.test(correo));

      if (nombre === "" || !expresionCorreo.test(correo)) {
        estado.textContent = "Revisa tu nombre y tu correo electrónico.";
        estado.classList.add("error");
        return;
      }

      if (!CORREO_DESTINO) {
        estado.textContent = "No pudimos enviar tu solicitud. Intenta más tarde.";
        estado.classList.add("error");
        return;
      }

      // Abre el correo del visitante con la información ya escrita
      var asunto = "Solicitud de información CardioGen - " + interes;
      var cuerpo = "Nombre: " + nombre + "\n" +
        "Correo: " + correo + "\n" +
        "Teléfono: " + (telefono || "No indicado") + "\n" +
        "Plan de interés: " + interes + "\n\n" +
        "Mensaje:\n" + (mensaje || "Sin mensaje");

      window.location.href = "mailto:" + CORREO_DESTINO +
        "?subject=" + encodeURIComponent(asunto) +
        "&body=" + encodeURIComponent(cuerpo);

      estado.textContent = "Se abrió tu correo con la solicitud lista para enviar.";
      estado.classList.add("ok");
      formulario.reset();
    });
  }
  // Carrito de compra y pago simulado
  // Los precios son de demostración. Ajustarlos antes de publicar.
  var CLAVE_CARRITO = "cardiogen-carrito";
  var carrito = [];

  try {
    carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
  } catch (error) {
    carrito = [];
  }

  var panelCarrito = document.getElementById("carrito");
  var fondoCarrito = document.getElementById("carrito-fondo");
  var listaCarrito = document.getElementById("carrito-lista");
  var textoVacio = document.getElementById("carrito-vacio");
  var totalCarrito = document.getElementById("carrito-total");
  var botonPagar = document.getElementById("boton-pagar");
  var contadorCarrito = document.getElementById("carrito-contador");

  var formatoPesos = function (valor) {
    return valor.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
  };

  function guardarCarrito() {
    try {
      localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch (error) {
      // Si el navegador no permite guardar, el carrito solo dura mientras la página esté abierta
    }
  }

  function abrirCarrito(abrir) {
    panelCarrito.classList.toggle("abierto", abrir);
    fondoCarrito.classList.toggle("abierto", abrir);
    panelCarrito.setAttribute("aria-hidden", String(!abrir));
    if (abrir) {
      fondoCarrito.hidden = false;
      document.body.style.overflow = "hidden";
    } else {
      setTimeout(function () { fondoCarrito.hidden = true; }, 350);
      document.body.style.overflow = "";
    }
  }

  function dibujarCarrito(itemNuevo) {
    listaCarrito.innerHTML = "";
    var total = 0;
    var cantidadTotal = 0;

    carrito.forEach(function (item) {
      total += item.precio * item.cantidad;
      cantidadTotal += item.cantidad;

      var li = document.createElement("li");
      li.className = "carrito-item";
      if (itemNuevo && itemNuevo.id === item.id) li.style.animationDelay = "0s";

      var nombre = document.createElement("span");
      nombre.className = "carrito-item-nombre";
      nombre.textContent = item.nombre;

      var precio = document.createElement("span");
      precio.className = "carrito-item-precio";
      precio.textContent = formatoPesos(item.precio * item.cantidad);

      var controles = document.createElement("div");
      controles.className = "carrito-item-controles";

      var menos = document.createElement("button");
      menos.type = "button";
      menos.textContent = "-";
      menos.setAttribute("aria-label", "Quitar una unidad de " + item.nombre);
      menos.addEventListener("click", function () { cambiarCantidad(item.id, -1); });

      var cantidad = document.createElement("span");
      cantidad.textContent = item.cantidad;

      var mas = document.createElement("button");
      mas.type = "button";
      mas.textContent = "+";
      mas.setAttribute("aria-label", "Agregar una unidad de " + item.nombre);
      mas.addEventListener("click", function () { cambiarCantidad(item.id, 1); });

      var quitar = document.createElement("button");
      quitar.type = "button";
      quitar.className = "quitar";
      quitar.textContent = "Quitar";
      quitar.addEventListener("click", function () { eliminarItem(item.id); });

      controles.appendChild(menos);
      controles.appendChild(cantidad);
      controles.appendChild(mas);
      controles.appendChild(quitar);

      li.appendChild(nombre);
      li.appendChild(precio);
      li.appendChild(controles);
      listaCarrito.appendChild(li);
    });

    textoVacio.hidden = carrito.length > 0;
    totalCarrito.textContent = formatoPesos(total) + "";
    botonPagar.disabled = carrito.length === 0;

    contadorCarrito.textContent = cantidadTotal;
    contadorCarrito.classList.toggle("visible", cantidadTotal > 0);
  }

  function agregarAlCarrito(producto) {
    var existente = carrito.find(function (item) { return item.id === producto.id; });
    if (existente) {
      existente.cantidad += 1;
    } else {
      carrito.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
    }
    guardarCarrito();
    dibujarCarrito(producto);
    contadorCarrito.classList.remove("rebote");
    void contadorCarrito.offsetWidth;
    contadorCarrito.classList.add("rebote");
  }

  function cambiarCantidad(id, cambio) {
    var item = carrito.find(function (i) { return i.id === id; });
    if (!item) return;
    item.cantidad += cambio;
    if (item.cantidad <= 0) {
      carrito = carrito.filter(function (i) { return i.id !== id; });
    }
    guardarCarrito();
    dibujarCarrito();
  }

  function eliminarItem(id) {
    carrito = carrito.filter(function (i) { return i.id !== id; });
    guardarCarrito();
    dibujarCarrito();
  }

  // Botones "Agregar al carrito"
  document.querySelectorAll(".boton-agregar").forEach(function (boton) {
    boton.addEventListener("click", function () {
      agregarAlCarrito({
        id: boton.dataset.id,
        nombre: boton.dataset.nombre,
        precio: parseFloat(boton.dataset.precio)
      });
      var textoOriginal = boton.textContent;
      boton.textContent = "Agregado";
      boton.classList.add("agregado");
      setTimeout(function () {
        boton.textContent = textoOriginal;
        boton.classList.remove("agregado");
      }, 1200);
    });
  });

  document.getElementById("abrir-carrito").addEventListener("click", function () { abrirCarrito(true); });
  document.getElementById("cerrar-carrito").addEventListener("click", function () { abrirCarrito(false); });
  fondoCarrito.addEventListener("click", function () { abrirCarrito(false); });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
      abrirCarrito(false);
      cerrarModal();
    }
  });

  // Pago simulado: no se captura ningún dato de tarjeta ni se cobra nada
  var modalPago = document.getElementById("modal-pago");
  var pasoMetodo = document.getElementById("pago-paso-metodo");
  var pasoExito = document.getElementById("pago-paso-exito");

  function abrirModal() {
    pasoMetodo.hidden = false;
    pasoExito.hidden = true;
    modalPago.hidden = false;
  }

  function cerrarModal() {
    modalPago.hidden = true;
  }

  botonPagar.addEventListener("click", function () {
    if (carrito.length === 0) return;
    abrirCarrito(false);
    abrirModal();
  });

  document.getElementById("cancelar-pago").addEventListener("click", cerrarModal);
  document.getElementById("cerrar-exito").addEventListener("click", cerrarModal);
  modalPago.addEventListener("click", function (evento) {
    if (evento.target === modalPago) cerrarModal();
  });

  document.getElementById("confirmar-pago").addEventListener("click", function () {
    // Número de pedido de demostración
    var numero = "SIM-" + Math.floor(100000 + Math.random() * 900000);
    document.getElementById("numero-pedido").textContent = numero;
    pasoMetodo.hidden = true;
    pasoExito.hidden = false;

    carrito = [];
    guardarCarrito();
    dibujarCarrito();
  });

  dibujarCarrito();
})();
