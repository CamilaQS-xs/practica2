document.addEventListener("DOMContentLoaded", () => {
  // 1. Restaurar ajustes visuales compartidos entre páginas (tamaño de texto y contraste)
  const htmlEl = document.documentElement;
  let fontSize = parseInt(localStorage.getItem("cm_font_size"), 10) || 18;
  const savedContrast = localStorage.getItem("cm_high_contrast") === "true";

  htmlEl.style.fontSize = fontSize + "px";
  if (savedContrast) {
    htmlEl.classList.add("high-contrast");
  }

  // 2. Comportamiento global para todos los botones desplegables con aria-expanded
  const toggleButtons = document.querySelectorAll("[aria-controls]");
  toggleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const panel = document.getElementById(targetId);
      if (!panel) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      panel.hidden = isExpanded;
    });
  });

  // =========================================================
  // PANTALLA 1: VIAJEROS (index.html)
  // =========================================================
  if (document.body.dataset.page === "viajeros") {
    const selectDestino = document.getElementById("destino-viajero");
    const btnDictar = document.getElementById("btn-dictar");
    const estadoDictado = document.getElementById("estado-dictado");
    const btnIniciarRuta = document.getElementById("btn-iniciar-ruta");
    const feedbackInicio = document.getElementById("feedback-inicio-ruta");
    const detalleReservaRuta = document.getElementById("detalle-reserva-ruta");

    const rutasPorDestino = {
      centro: {
        titulo: "Bus 12 + Metro L1",
        salida: "Sale en 4 min",
        llegada: "Llega 6:45 pm",
        meta: "1 transbordo en Estación Plaza · Duración total: 32 min · Ocupación media"
      },
      universidad: {
        titulo: "Metro L1 + Alimentador U4",
        salida: "Sale en 2 min",
        llegada: "Llega 6:52 pm",
        meta: "1 transbordo en Estación Norte · Duración total: 39 min · Alta frecuencia"
      },
      parque: {
        titulo: "Expreso Sur 08",
        salida: "Sale en 6 min",
        llegada: "Llega 6:40 pm",
        meta: "0 transbordos · Duración total: 27 min · Carril exclusivo"
      }
    };

    // Actualizar tarjeta cuando cambia destino
    function actualizarDestino(valor) {
      const info = rutasPorDestino[valor];
      if (!info) return;
      document.getElementById("ruta-titulo").textContent = info.titulo;
      document.getElementById("ruta-salida").textContent = info.salida;
      document.getElementById("ruta-llegada").textContent = info.llegada;
      document.getElementById("ruta-transbordos").textContent = info.meta;
      detalleReservaRuta.textContent = "Tramo: Paradero Los Álamos → " + selectDestino.options[selectDestino.selectedIndex].text;
    }

    selectDestino.addEventListener("change", (e) => {
      actualizarDestino(e.target.value);
    });

    // Simulación de dictado por voz
    btnDictar.addEventListener("click", () => {
      estadoDictado.textContent = "Escuchando voz (simulación)...";
      setTimeout(() => {
        selectDestino.value = "universidad";
        actualizarDestino("universidad");
        estadoDictado.textContent = "Voz reconocida: «Ir a Campus Norte». Ruta actualizada.";
      }, 900);
    });

    // Botón principal: Procesando... -> Confirmada (bloquea reenvíos)
    btnIniciarRuta.addEventListener("click", () => {
      btnIniciarRuta.disabled = true;
      btnIniciarRuta.querySelector("span").textContent = "Procesando…";
      feedbackInicio.textContent = "Validando horarios y pase activo…";

      setTimeout(() => {
        btnIniciarRuta.querySelector("span").textContent = "Confirmada";
        document.getElementById("badge-reserva").textContent = "En viaje · Confirmada";
        feedbackInicio.textContent = "Ruta iniciada y confirmada. No se realizarán cargos duplicados.";
      }, 1000);
    });

    // Elección manual en opciones secundarias
    document.querySelectorAll(".btn-elegir-manual").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nombreRuta = btn.dataset.ruta;
        document.getElementById("ruta-titulo").textContent = nombreRuta + " (Manual)";
        feedbackInicio.textContent = "Has seleccionado manualmente: " + nombreRuta + ".";
      });
    });

    // Bloque B: Alerta con aceptar, modificar, mantener y deshacer
    const btnAceptarAlt = document.getElementById("btn-aceptar-alt");
    const btnModificarAlt = document.getElementById("btn-modificar-alt");
    const btnMantenerRuta = document.getElementById("btn-mantener-ruta");
    const btnDeshacerAlerta = document.getElementById("btn-deshacer-alerta");
    const panelManual = document.getElementById("panel-modificar-manual");
    const btnConfirmarManual = document.getElementById("btn-confirmar-manual");
    const estadoAlertaLive = document.getElementById("estado-alerta-live");

    function registrarDecisionAlerta(mensaje) {
      estadoAlertaLive.textContent = mensaje;
      btnDeshacerAlerta.hidden = false;
      panelManual.hidden = true;
    }

    btnAceptarAlt.addEventListener("click", () => {
      registrarDecisionAlerta("Alternativa aceptada: desvío por Línea Verde confirmado.");
    });

    btnMantenerRuta.addEventListener("click", () => {
      registrarDecisionAlerta("Mantienes tu ruta original por Bus 12 (+10 min estimados).");
    });

    btnModificarAlt.addEventListener("click", () => {
      panelManual.hidden = !panelManual.hidden;
    });

    btnConfirmarManual.addEventListener("click", () => {
      const elegida = document.getElementById("select-desvio-manual").value;
      registrarDecisionAlerta("Desvío manual confirmado: " + elegida + ".");
    });

    btnDeshacerAlerta.addEventListener("click", () => {
      estadoAlertaLive.textContent = "Decisión deshecha. La alerta vuelve a estar pendiente de tu confirmación.";
      btnDeshacerAlerta.hidden = true;
    });
  }

  // =========================================================
  // PANTALLA 2: ACCESIBLE (accesible.html)
  // =========================================================
  if (document.body.dataset.page === "accesible") {
    const estadoA11y = document.getElementById("estado-a11y");
    const btnContrast = document.getElementById("btn-contrast");

    if (savedContrast) {
      btnContrast.setAttribute("aria-pressed", "true");
    }

    // Aumentar y reducir texto (guardado en localStorage)
    document.getElementById("btn-font-inc").addEventListener("click", () => {
      if (fontSize < 24) {
        fontSize += 2;
        htmlEl.style.fontSize = fontSize + "px";
        localStorage.setItem("cm_font_size", fontSize);
        estadoA11y.textContent = "Tamaño de texto aumentado a " + fontSize + " píxeles.";
      }
    });

    document.getElementById("btn-font-dec").addEventListener("click", () => {
      if (fontSize > 16) {
        fontSize -= 2;
        htmlEl.style.fontSize = fontSize + "px";
        localStorage.setItem("cm_font_size", fontSize);
        estadoA11y.textContent = "Tamaño de texto reducido a " + fontSize + " píxeles.";
      }
    });

    // Alto contraste
    btnContrast.addEventListener("click", () => {
      const activo = htmlEl.classList.toggle("high-contrast");
      btnContrast.setAttribute("aria-pressed", String(activo));
      localStorage.setItem("cm_high_contrast", String(activo));
      estadoA11y.textContent = activo ? "Modo alto contraste activado." : "Modo alto contraste desactivado.";
    });

    // Lectura en voz alta (Web Speech API con respaldo simulado)
    function leerTextoEnVozAlta(texto, elementoFeedback) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const mensaje = new SpeechSynthesisUtterance(texto);
        mensaje.lang = "es-ES";
        window.speechSynthesis.speak(mensaje);
        elementoFeedback.textContent = "Leyendo en voz alta…";
      } else {
        elementoFeedback.textContent = "Lectura simulada activa: " + texto;
      }
    }

    document.getElementById("btn-read-page").addEventListener("click", () => {
      const resumen = document.getElementById("texto-asistente-simple").textContent;
      leerTextoEnVozAlta(resumen, estadoA11y);
    });

    // Filtrado dinámico de la tabla de estaciones
    const checkboxesFiltro = document.querySelectorAll(".filtro-acc");
    const filasEstaciones = document.querySelectorAll("#tabla-estaciones tbody tr");
    const contadorEstaciones = document.getElementById("contador-estaciones");

    function filtrarTablaEstaciones() {
      const activos = Array.from(checkboxesFiltro)
        .filter((cb) => cb.checked)
        .map((cb) => cb.value);

      let visibles = 0;
      filasEstaciones.forEach((fila) => {
        const cumple = activos.every((filtro) => {
          if (filtro === "sin-escaleras") return fila.dataset.sinEscaleras === "true";
          if (filtro === "con-ascensor") return fila.dataset.conAscensor === "true";
          if (filtro === "con-asientos") return fila.dataset.conAsientos === "true";
          return true;
        });
        fila.hidden = !cumple;
        if (cumple) visibles++;
      });

      contadorEstaciones.textContent = "Mostrando " + visibles + " estaciones";
    }

    checkboxesFiltro.forEach((cb) => cb.addEventListener("change", filtrarTablaEstaciones));

    // Validación del Paso 1
    const formAcc = document.getElementById("form-planificar-acc");
    const errorFormAcc = document.getElementById("error-form-acc");
    const confirmacionPaso1 = document.getElementById("confirmacion-paso1");

    formAcc.addEventListener("submit", (e) => {
      e.preventDefault();
      const origen = document.getElementById("acc-origen").value.trim();
      const destino = document.getElementById("acc-destino").value.trim();

      if (!origen || !destino) {
        errorFormAcc.textContent = "Por favor, completa tanto el origen como el destino antes de continuar.";
        confirmacionPaso1.textContent = "";
        if (!origen) document.getElementById("acc-origen").focus();
        else document.getElementById("acc-destino").focus();
        return;
      }

      errorFormAcc.textContent = "";
      confirmacionPaso1.textContent = "Paso 1 validado: viaje accesible de " + origen + " hacia " + destino + ". Listo para el paso 2.";
    });

    // Controles del bloque Asistente que explica
    const feedbackAsistente = document.getElementById("feedback-asistente");
    const btnNoSirve = document.getElementById("btn-no-sirve");
    const btnDeshacerAsistente = document.getElementById("btn-deshacer-asistente");
    const textoSimpleEl = document.getElementById("texto-asistente-simple");
    const textoOriginalGuardado = textoSimpleEl.innerHTML;

    document.getElementById("btn-escuchar-asistente").addEventListener("click", () => {
      leerTextoEnVozAlta(textoSimpleEl.textContent, feedbackAsistente);
    });

    btnNoSirve.addEventListener("click", () => {
      textoSimpleEl.innerHTML = "<strong>Explicación alternativa por pasos:</strong> 1) Entra por el ascensor de Estación Jardines. 2) Sube al tren L1. 3) Baja en Paradero Alameda, donde la salida está al mismo nivel de la calle.";
      feedbackAsistente.textContent = "Hemos reformulado la explicación paso a paso.";
      btnDeshacerAsistente.hidden = false;
    });

    btnDeshacerAsistente.addEventListener("click", () => {
      textoSimpleEl.innerHTML = textoOriginalGuardado;
      feedbackAsistente.textContent = "Explicación anterior restaurada.";
      btnDeshacerAsistente.hidden = true;
    });
  }

  // =========================================================
  // PANTALLA 3: ALTERNATIVAS Y PRIVACIDAD (alternativas.html)
  // =========================================================
  if (document.body.dataset.page === "alternativas") {
    // Control de privacidad: Ubicación apagada / Compartir solo ahora
    const btnUbicacion = document.getElementById("btn-compartir-ubicacion");
    const textoUbicacion = document.getElementById("estado-ubicacion-texto");
    const feedbackUbicacion = document.getElementById("feedback-ubicacion");
    let ubicacionActiva = false;

    btnUbicacion.addEventListener("click", () => {
      ubicacionActiva = !ubicacionActiva;
      if (ubicacionActiva) {
        textoUbicacion.textContent = "Ubicación: activa solo para esta consulta";
        btnUbicacion.textContent = "Apagar ubicación";
        feedbackUbicacion.textContent = "Ubicación puntual consultada (simulación). No se almacena historial.";
      } else {
        textoUbicacion.textContent = "Ubicación: apagada";
        btnUbicacion.textContent = "Compartir solo ahora";
        feedbackUbicacion.textContent = "Ubicación apagada nuevamente.";
      }
    });

    // Recalcular sugerencia IA al editar criterios
    const critPrecio = document.getElementById("crit-precio");
    const critEsfuerzo = document.getElementById("crit-esfuerzo");
    const critSeguridad = document.getElementById("crit-seguridad");
    const textoSugerencia = document.getElementById("texto-sugerencia-ia");
    const textoCalculo = document.getElementById("texto-calculo-ia");

    function recalcularSugerenciaIA() {
      const precio = critPrecio.value;
      const esfuerzo = critEsfuerzo.value;
      const seguridad = critSeguridad.value;

      if (precio === "alta" && esfuerzo === "alto" && seguridad === "media") {
        textoSugerencia.innerHTML = "<strong>Recomendación actual: Bici compartida + Bus 18 (S/ 2.50).</strong> Prioriza el ahorro económico y menor tiempo total aceptando un tramo de pedaleo.";
        textoCalculo.textContent = "Al marcar prioridad de precio alta y esfuerzo alto, la IA selecciona la opción más económica de S/ 2.50.";
        document.getElementById("radio-ruta-2").checked = true;
      } else if (precio === "alta" && seguridad === "alta") {
        textoSugerencia.innerHTML = "<strong>Recomendación actual: Alimentador Sur + Caminata (S/ 2.00).</strong> Combina la tarifa más baja con calles comerciales iluminadas.";
        textoCalculo.textContent = "Equilibra tu prioridad de ahorro alto con seguridad alta, evitando tramos oscuros mediante 850 m de caminata peatonal iluminada.";
        document.getElementById("radio-ruta-3").checked = true;
      } else {
        textoSugerencia.innerHTML = "<strong>Recomendación actual: Corredor Azul + Metro L1 (S/ 4.20).</strong> Cumple con seguridad alta e iluminación continua, manteniendo el esfuerzo físico en nivel bajo.";
        textoCalculo.textContent = "El cálculo prioriza seguridad alta y esfuerzo bajo (250 m planos), descartando rutas con poca luz.";
        document.getElementById("radio-ruta-1").checked = true;
      }
    }

    document.querySelectorAll(".criterio-select").forEach((sel) => {
      sel.addEventListener("change", recalcularSugerenciaIA);
    });

    // Acciones de la tarjeta IA: Aceptar, Editar criterios, Descartar y Deshacer
    const feedbackIaAlt = document.getElementById("feedback-ia-alt");
    const btnDescartar = document.getElementById("btn-descartar-sugerencia");
    const btnDeshacerSug = document.getElementById("btn-deshacer-sugerencia");

    document.getElementById("btn-aceptar-sugerencia-alt").addEventListener("click", () => {
      feedbackIaAlt.textContent = "Sugerencia aceptada y marcada en la tabla comparativa.";
    });

    document.getElementById("btn-editar-criterios-focus").addEventListener("click", () => {
      critPrecio.focus();
      feedbackIaAlt.textContent = "Edita tus prioridades arriba para actualizar la recomendación.";
    });

    btnDescartar.addEventListener("click", () => {
      textoSugerencia.style.opacity = "0.55";
      feedbackIaAlt.textContent = "Sugerencia descartada. Puedes elegir cualquier fila manualmente en la tabla.";
      btnDeshacerSug.hidden = false;
    });

    btnDeshacerSug.addEventListener("click", () => {
      textoSugerencia.style.opacity = "1";
      feedbackIaAlt.textContent = "Sugerencia restaurada.";
      btnDeshacerSug.hidden = true;
    });

    // Botón principal: Comparar y elegir ruta
    document.getElementById("btn-elegir-comparada").addEventListener("click", () => {
      const seleccionada = document.querySelector('input[name="ruta-elegida"]:checked');
      const feedbackComp = document.getElementById("feedback-comparativa");
      if (seleccionada) {
        feedbackComp.textContent = "Ruta elegida y confirmada: " + seleccionada.value + ". Ningún dato de ubicación fue guardado.";
      }
    });
  }
});
