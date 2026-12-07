/*
  INTERFAZ 2D Y HUD RESPONSIVO (equivalente a Interfaz.pde)
  Renderiza el menú principal, selección de niveles, HUD en partida,
  editor de tramos, panel de pruebas, pausa, ayuda (3 pestañas),
  opciones (imagen y audio), resultados y controles táctiles móviles.
*/
window.VDR = window.VDR || {};

window.VDR.Interfaz = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;

  var capa = null;
  var ultimaFirma = "";

  function inicializar() {
    capa = document.getElementById("interfaz-capa");
    capa.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-accion]");
      if (!btn || btn.disabled) return;
      window.VDR.Audio.reproducirEfecto(CFG.SONIDO_CLIC);
      window.VDR.Juego.ejecutarAccion(btn.getAttribute("data-accion"));
      actualizar(true);
    });

    // Soporte táctil para el D-Pad en dispositivos móviles
    capa.addEventListener("pointerdown", function (ev) {
      var pad = ev.target.closest("[data-tecla]");
      if (!pad) return;
      ev.preventDefault();
      var k = pad.getAttribute("data-tecla");
      Estado.teclas[k] = true;
      pad.classList.add("activo");
    });

    var soltarPad = function () {
      var activos = capa.querySelectorAll(".dpad-btn.activo");
      for (var i = 0; i < activos.length; i++) {
        var k = activos[i].getAttribute("data-tecla");
        Estado.teclas[k] = false;
        activos[i].classList.remove("activo");
      }
    };
    window.addEventListener("pointerup", soltarPad);
    window.addEventListener("pointercancel", soltarPad);

    actualizar(true);
  }

  function svgVehiculo(tipo, color) {
    if (tipo === CFG.BICICLETA) {
      return (
        '<svg width="116" height="72" viewBox="-58 -42 116 72" fill="none">' +
        '<circle cx="-29" cy="10" r="11.5" stroke="' + color + '" stroke-width="3"/>' +
        '<circle cx="29" cy="10" r="11.5" stroke="' + color + '" stroke-width="3"/>' +
        '<polygon points="-29,10 -10,-19 5,10" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="-10" y1="-19" x2="17" y2="-19" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="5" y1="10" x2="17" y2="-19" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="17" y1="-19" x2="29" y2="10" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="17" y1="-19" x2="14" y2="-29" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="14" y1="-29" x2="24" y2="-29" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="-17" y1="-22" x2="-6" y2="-22" stroke="' + color + '" stroke-width="3"/>' +
        "</svg>"
      );
    }
    if (tipo === CFG.MOTO) {
      return (
        '<svg width="116" height="72" viewBox="-58 -42 116 72" fill="none">' +
        '<circle cx="-29" cy="10" r="11.5" stroke="' + color + '" stroke-width="3"/>' +
        '<circle cx="29" cy="10" r="11.5" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="-29" y1="10" x2="-11" y2="-12" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="-11" y1="-12" x2="12" y2="-12" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="12" y1="-12" x2="29" y2="10" stroke="' + color + '" stroke-width="3"/>' +
        '<rect x="-19" y="-14" width="25" height="9" rx="3" fill="' + color + '"/>' +
        '<rect x="-6" y="-24" width="20" height="12" rx="5" fill="' + color + '"/>' +
        '<line x1="16" y1="-18" x2="20" y2="-30" stroke="' + color + '" stroke-width="3"/>' +
        '<line x1="20" y1="-30" x2="28" y2="-30" stroke="' + color + '" stroke-width="3"/>' +
        "</svg>"
      );
    }
    return (
      '<svg width="116" height="72" viewBox="-58 -44 116 74" fill="none">' +
      '<rect x="-46" y="-18" width="92" height="23" rx="6" fill="' + color + '"/>' +
      '<polygon points="-29,-18 -17,-39 18,-39 33,-18" fill="' + color + '"/>' +
      '<polygon points="-21,-20 -12,-33 12,-33 23,-20" fill="#233a44"/>' +
      '<circle cx="-29" cy="10" r="11.5" fill="#1a2c36" stroke="' + color + '" stroke-width="3"/>' +
      '<circle cx="29" cy="10" r="11.5" fill="#1a2c36" stroke="' + color + '" stroke-width="3"/>' +
      "</svg>"
    );
  }

  function botonHTML(accion, texto, destacado, habilitado, clasesExtra) {
    var cls = "btn" + (destacado ? " btn-acento" : "") + (clasesExtra ? " " + clasesExtra : "");
    return (
      '<button type="button" class="' + cls + '" data-accion="' + accion + '"' +
      (habilitado === false ? " disabled" : "") + ">" + texto + "</button>"
    );
  }

  function renderMenu() {
    var principal = Estado.hayPartida ? "Continuar partida" : "Comenzar aventura";
    var accionPrincipal = Estado.hayPartida ? "continuar" : "jugar";
    return (
      '<div class="velo-pantalla velo-menu">' +
        '<div class="tarjeta menu-panel">' +
          '<div>' +
            '<div class="etiqueta-acento">UN PEQUEÑO VALLE. UN GRAN RETO.</div>' +
            '<h1 class="titulo-grande" style="margin-top:8px;">Valle del Río</h1>' +
            '<div style="font-size:15px;font-weight:700;letter-spacing:0.08em;margin-top:4px;">CONSTRUCTOR DE PUENTES</div>' +
            '<p class="subtitulo" style="margin-top:10px;">Une dos orillas. Elige tus materiales y construye un camino para cada viaje.</p>' +
          '</div>' +
          '<div class="menu-acciones">' +
            botonHTML(accionPrincipal, principal, true, true, "btn-ancho") +
            '<div class="menu-grid-2">' +
              botonHTML("niveles", "Elegir nivel", false, true) +
              botonHTML("libre", "Modo libre", false, true) +
            '</div>' +
            '<div class="menu-grid-2">' +
              botonHTML("ayuda", "Cómo jugar", false, true) +
              botonHTML("opciones", "Opciones del juego", false, true) +
            '</div>' +
          '</div>' +
          '<div class="menu-pie">' +
            '<div class="separador"></div>' +
            '<div class="etiqueta-acento">01 BICICLETA &nbsp;&nbsp; 02 MOTO &nbsp;&nbsp; 03 CARRO</div>' +
            '<div>Tu progreso se conserva mientras la página esté abierta.</div>' +
            '<div>M · Silenciar o activar todo el sonido · Arrastra para rotar la cámara</div>' +
          '</div>' +
        '</div>' +
        '<div class="tarjeta menu-insignia">' +
          '<div class="etiqueta-acento">EXPLORA · CONSTRUYE · MEJORA</div>' +
          '<div style="font-size:14px;margin-top:6px;">Tres viajes a través del mismo valle.</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderNiveles() {
    var Pruebas = window.VDR.Pruebas;
    var Juego = window.VDR.Juego;
    var tarjetas = "";

    for (var i = 0; i < 3; i++) {
      var abierto = Juego.nivelDesbloqueado(i);
      var estadoTxt = Estado.nivelesSuperados[i]
        ? "COMPLETADO"
        : abierto
          ? "DISPONIBLE"
          : "BLOQUEADO";
      var colorIcono = abierto ? "#a3dfbc" : "#6c8089";

      tarjetas +=
        '<div class="tarjeta nivel-card">' +
          '<div class="nivel-encabezado">' +
            '<span class="' + (abierto ? "etiqueta-acento" : "etiqueta-sec") + '">NIVEL 0' + (i + 1) + '</span>' +
            '<span class="' + (abierto ? "etiqueta-acento" : "etiqueta-sec") + '">' + estadoTxt + '</span>' +
          '</div>' +
          '<div class="nivel-icono">' + svgVehiculo(i, colorIcono) + '</div>' +
          '<div class="titulo-medio">' + Pruebas.nombreVehiculo(i) + '</div>' +
          '<div style="font-size:14.5px;">' + CFG.TITULOS_NIVEL[i] + '</div>' +
          '<div class="subtitulo" style="font-size:13.5px;">Carga ' + Pruebas.cargaVehiculo(i) + ' u. · Límite ' + CFG.PRESUPUESTOS[i] + ' cr.</div>' +
          '<div style="margin-top:auto;padding-top:6px;">' +
            botonHTML("nivel:" + i, abierto ? "Construir este puente" : "Supera el nivel anterior", abierto, abierto, "btn-ancho") +
          '</div>' +
        '</div>';
    }

    return (
      '<div class="velo-pantalla">' +
        '<div class="niveles-contenedor">' +
          '<div>' +
            '<div class="etiqueta-acento">CAMPAÑA / SELECCIÓN DE NIVEL</div>' +
            '<h2 class="titulo-medio" style="margin-top:6px;">Cada viaje exige un puente mejor</h2>' +
            '<p class="subtitulo" style="margin-top:4px;">Al avanzar conservas tu puente. Al elegir una tarjeta comienzas ese nivel desde cero.</p>' +
          '</div>' +
          '<div class="niveles-grid">' + tarjetas + '</div>' +
          '<div class="niveles-pie">' +
            botonHTML("volver", "Volver al menú", false, true) +
            '<span class="subtitulo">También puedes experimentar sin límite en Modo libre.</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderHUD() {
    var Construccion = window.VDR.Construccion;
    var Pruebas = window.VDR.Pruebas;
    var Accion = window.VDR.AccionConstructor;
    var Juego = window.VDR.Juego;

    var ocupado = Accion.trabajoEnCurso();
    var enPrueba = Pruebas.pruebaEnCurso();
    var subNivel = Estado.nivelActual < 0
      ? "MODO LIBRE"
      : "NIVEL 0" + (Estado.nivelActual + 1) + " / " + Pruebas.nombreVehiculo(Estado.nivelActual).toUpperCase();
    var tituloNivel = Estado.nivelActual < 0 ? "Tu puente, tus reglas" : CFG.TITULOS_NIVEL[Estado.nivelActual];
    var costoTxt = Construccion.costoPuente() + (Estado.nivelActual < 0 ? " cr." : " / " + CFG.PRESUPUESTOS[Estado.nivelActual] + " cr.");
    var claseCosto = "hud-costo-valor" + (Juego.dentroDelPresupuesto() ? "" : " excedido");

    var html =
      '<div class="tarjeta hud-superior">' +
        '<div class="hud-bloque-titulo">' +
          '<div class="etiqueta-acento">' + subNivel + '</div>' +
          '<div class="hud-titulo-nivel">' + tituloNivel + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="etiqueta-sec">COSTO DEL PUENTE</div>' +
          '<div class="' + claseCosto + '">' + costoTxt + '</div>' +
        '</div>' +
        '<div class="hud-botones">' +
          botonHTML("construir", Estado.modoConstruccion ? "Explorar · B" : "Construir · B", false, !enPrueba && !ocupado) +
          botonHTML(enPrueba ? "detener" : "probar", enPrueba ? "Detener · O" : "Probar · P", true, !ocupado) +
          botonHTML("pausa", "Pausa", false, true) +
        '</div>' +
      '</div>';

    if (Estado.segundosAviso > 0) {
      html += '<div class="tarjeta hud-aviso">' + Estado.avisoJuego + '</div>';
    }

    if (Estado.modoConstruccion) {
      var botonesMat = "";
      for (var m = 0; m < 3; m++) {
        botonesMat += botonHTML(
          "material:" + m,
          Construccion.nombreMaterial(m) + " · " + Construccion.costoMaterial(m) + " cr.",
          Estado.materialSeleccionado === m,
          !ocupado
        );
      }
      var refActivo = Estado.refuerzos[Estado.tramoSeleccionado];
      var puedeRef = Estado.plataformas[Estado.tramoSeleccionado] !== CFG.VACIO && !ocupado;

      var botonesTramo = "";
      for (var t = 0; t < CFG.NUMERO_TRAMOS; t++) {
        botonesTramo +=
          '<div class="tramo-btn-wrap">' +
            botonHTML("tramo:" + t, "" + (t + 1), Estado.tramoSeleccionado === t, !ocupado, "tramo-btn") +
            '<div class="tramo-indicador" style="background:' + Construccion.colorMaterialCSS(Estado.plataformas[t]) + ';"></div>' +
          '</div>';
      }

      var estadoLinea = ocupado
        ? Accion.nombreFaseTrabajo()
        : Construccion.nombreMaterial(Estado.plataformas[Estado.tramoSeleccionado]) +
          " · Capacidad " + Pruebas.capacidadTramo(Estado.tramoSeleccionado) + " u.";
      var atajosLinea = ocupado
        ? "El constructor instala la pieza. Esc pausa la acción; M silencia el audio."
        : "1 / 2 / 3 Material · ← / → Tramo · F Refuerzo · I Ayuda · M Sonido";

      html +=
        '<div class="tarjeta hud-editor">' +
          '<div class="editor-fila">' +
            '<span class="etiqueta-sec" style="margin-right:4px;">MATERIAL</span>' +
            botonesMat +
            botonHTML("refuerzo", "Refuerzo " + (refActivo ? "sí" : "+8 cr."), refActivo, puedeRef) +
            botonHTML("colocar", ocupado ? "Colocando…" : "Colocar · Enter", true, !ocupado) +
            botonHTML("quitar", "Quitar · X", false, !ocupado) +
            botonHTML("construir", "Listo", false, !ocupado) +
          '</div>' +
          '<div class="editor-fila">' +
            '<span class="etiqueta-sec" style="margin-right:4px;">TRAMO</span>' +
            '<div class="editor-tramos">' + botonesTramo + '</div>' +
            '<div class="editor-info">' +
              '<div class="editor-estado">' + estadoLinea + '</div>' +
              '<div class="editor-atajos">' + atajosLinea + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else if (Estado.panelPruebas) {
      var bloqueVehiculo = "";
      if (Estado.nivelActual < 0) {
        bloqueVehiculo = '<div class="editor-fila">';
        for (var v = 0; v < 3; v++) {
          bloqueVehiculo += botonHTML("vehiculo:" + v, Pruebas.nombreVehiculo(v), Estado.vehiculoSeleccionado === v, !enPrueba);
        }
        bloqueVehiculo += "</div>";
      } else {
        bloqueVehiculo =
          '<div style="font-size:20px;font-weight:800;">' +
          Pruebas.nombreVehiculo(Estado.vehiculoSeleccionado) + " · " +
          Pruebas.cargaVehiculo(Estado.vehiculoSeleccionado) + " u.</div>";
      }

      var pct = Math.round(Estado.progresoRecorrido * 100);
      html +=
        '<div class="tarjeta hud-prueba">' +
          '<div>' +
            '<div class="etiqueta-sec" style="margin-bottom:4px;">VEHÍCULO / CARGA</div>' +
            bloqueVehiculo +
          '</div>' +
          '<div class="prueba-progreso-wrap">' +
            '<div class="etiqueta-sec">RECORRIDO</div>' +
            '<div class="progreso-fila">' +
              '<div class="barra-fondo"><div class="barra-relleno" style="width:' + pct + '%;"></div></div>' +
              '<strong style="min-width:42px;font-size:13.5px;">' + pct + '%</strong>' +
            '</div>' +
            '<div class="etiqueta-sec" style="text-transform:none;">Carga ' +
              Pruebas.cargaVehiculo(Estado.vehiculoSeleccionado) + " u. / Capacidad mínima " +
              Pruebas.capacidadMinimaPuente() + " u.</div>" +
          '</div>' +
          botonHTML("construir", "Editar puente · B", false, !enPrueba) +
        '</div>';
    } else {
      // Modo exploración + D-Pad táctil en dispositivos móviles
      html +=
        '<div class="dpad-tactil">' +
          '<div></div>' +
          '<button type="button" class="dpad-btn" data-tecla="w" aria-label="Adelante">▲</button>' +
          '<div></div>' +
          '<button type="button" class="dpad-btn" data-tecla="a" aria-label="Izquierda">◀</button>' +
          '<button type="button" class="dpad-btn" data-tecla="s" aria-label="Atrás">▼</button>' +
          '<button type="button" class="dpad-btn" data-tecla="d" aria-label="Derecha">▶</button>' +
        '</div>' +
        '<div class="tarjeta hud-explorar-barra">' +
          '<span>WASD Caminar · B Construir · V Vehículos · I Ayuda · M Sonido</span>' +
          botonHTML("vistaPrueba", "Vehículos", false, true) +
        '</div>';
    }

    return html;
  }

  function renderPausa() {
    return (
      '<div class="velo-pantalla">' +
        '<div class="tarjeta modal-chico">' +
          '<div class="etiqueta-acento">TÓMATE UN MOMENTO</div>' +
          '<h2 class="titulo-medio">Partida en pausa</h2>' +
          '<p class="subtitulo">Tu puente y el vehículo te esperan.</p>' +
          botonHTML("continuar", "Continuar · Esc", true, true, "btn-ancho") +
          '<div class="menu-grid-2">' +
            botonHTML("ayuda", "Cómo jugar", false, true) +
            botonHTML("opciones", "Opciones", false, true) +
          '</div>' +
          botonHTML("niveles", "Elegir otro nivel", false, true, "btn-ancho") +
          botonHTML("menu", "Volver al menú", false, true, "btn-ancho") +
          '<div class="subtitulo" style="font-size:12.5px;margin-top:6px;">La simulación está detenida.</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderResultado() {
    var Pruebas = window.VDR.Pruebas;
    var Construccion = window.VDR.Construccion;
    var exito = Estado.estadoPrueba === CFG.PRUEBA_EXITOSA;
    var mensaje = exito
      ? Pruebas.nombreVehiculo(Estado.vehiculoSeleccionado) + " llegó a la otra orilla. Tu diseño soportó todo el recorrido."
      : Estado.resultadoPrueba;

    var btnPrincipal;
    if (exito && Estado.nivelActual >= 0 && Estado.nivelActual < 2) {
      btnPrincipal = botonHTML("siguiente", "Siguiente nivel →", true, true, "btn-ancho");
    } else if (exito && Estado.nivelActual === 2) {
      btnPrincipal = botonHTML("niveles", "Campaña completada · Ver niveles", true, true, "btn-ancho");
    } else {
      btnPrincipal = botonHTML("editar", exito ? "Seguir construyendo" : "Corregir el puente", true, true, "btn-ancho");
    }

    var accionSec = exito && Estado.nivelActual >= 0 ? "editar" : "niveles";
    var textoSec = exito && Estado.nivelActual >= 0 ? "Revisar mi diseño" : "Elegir nivel";

    return (
      '<div class="velo-pantalla">' +
        '<div class="tarjeta modal-resultado">' +
          '<div class="etiqueta-acento" style="color:' + (exito ? "#a3dfbc" : "#ffb895") + ';">' +
            (exito ? "CONEXIÓN COMPLETADA" : "CADA INTENTO ENSEÑA ALGO") +
          '</div>' +
          '<h2 class="titulo-medio">' + (exito ? "¡Buen trabajo, constructor!" : "El puente necesita un ajuste") + '</h2>' +
          '<p class="subtitulo">' + mensaje + '</p>' +
          '<div class="separador"></div>' +
          '<div class="resultado-metricas">' +
            '<div>' +
              '<div class="etiqueta-sec">COSTO TOTAL</div>' +
              '<div class="titulo-medio" style="margin-top:4px;">' + Construccion.costoPuente() + ' cr.</div>' +
            '</div>' +
            '<div>' +
              '<div class="etiqueta-sec">CARGA DEL VEHÍCULO</div>' +
              '<div class="titulo-medio" style="margin-top:4px;">' + Pruebas.cargaVehiculo(Estado.vehiculoSeleccionado) + ' u.</div>' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:8px;">' + btnPrincipal + '</div>' +
          '<div class="menu-grid-2">' +
            botonHTML(accionSec, textoSec, false, true) +
            botonHTML("menu", "Menú principal", false, true) +
          '</div>' +
          (exito && Estado.nivelActual >= 0
            ? '<div class="etiqueta-acento" style="margin-top:4px;">Nivel guardado durante esta sesión.</div>'
            : "") +
        '</div>' +
      '</div>'
    );
  }

  function renderAyuda() {
    var bloques = "";
    if (Estado.paginaAyuda === 0) {
      bloques =
        '<div class="bloque-ayuda"><div class="etiqueta-acento">01 EXPLORA</div><p>' +
        "W / A / S / D: caminar por las orillas y por el puente terminado.\n" +
        "Arrastra el mapa para girar la cámara y usa la rueda (o pellizco en móvil) para acercarte.\n" +
        "C: vista general. R: restaurar cámara. T: volver al inicio.</p></div>" +
        '<div class="bloque-ayuda"><div class="etiqueta-acento">02 CONSTRUYE</div><p>' +
        "B: editor. 1 / 2 / 3: material. Flechas: tramo. Enter: colocar.\n" +
        "El constructor lleva e instala la pieza: espera a que termine.\n" +
        "F: agregar o quitar refuerzo. X: quitar el tramo seleccionado.</p></div>" +
        '<div class="bloque-ayuda"><div class="etiqueta-acento">03 PONLO A PRUEBA</div><p>' +
        "P: iniciar. O: detener. V: vehículos. M: silenciar todo el sonido.\n" +
        "En modo libre, 1 / 2 / 3 eligen bici, moto o carro en la vista de prueba.\n" +
        "Esc: pausa / volver. I: ayuda. G: ejes. Audio y volumen en Opciones.</p></div>";
    } else if (Estado.paginaAyuda === 1) {
      bloques =
        '<div class="bloque-ayuda"><div class="etiqueta-acento">EL MATERIAL CUENTA</div><p>' +
        "Madera: " + CFG.COSTO_MADERA + " cr. y capacidad " + CFG.CAPACIDAD_MADERA + " u. " +
        "Acero: " + CFG.COSTO_ACERO + " cr. y capacidad " + CFG.CAPACIDAD_ACERO + " u.\n" +
        "Concreto: " + CFG.COSTO_CONCRETO + " cr. y capacidad " + CFG.CAPACIDAD_CONCRETO + " u. " +
        "El refuerzo suma " + CFG.BONO_REFUERZO + " u. y cuesta " + CFG.COSTO_REFUERZO + " cr.\n" +
        "Se revisa la carga completa en cada tramo que toca el vehículo.</p></div>" +
        '<div class="bloque-ayuda"><div class="etiqueta-acento">TRES RETOS</div><p>' +
        "Nivel 1: bicicleta (" + CFG.CARGA_BICICLETA + " u.), presupuesto " + CFG.PRESUPUESTOS[0] + " cr.\n" +
        "Nivel 2: moto (" + CFG.CARGA_MOTO + " u.), presupuesto " + CFG.PRESUPUESTOS[1] + " cr.\n" +
        "Nivel 3: carro (" + CFG.CARGA_CARRO + " u.), presupuesto " + CFG.PRESUPUESTOS[2] + " cr. Avanzar conserva tu puente.</p></div>" +
        '<div class="bloque-ayuda"><div class="etiqueta-acento">ANTES DE PROBAR</div><p>' +
        "Coloca los seis tramos y espera a que termine su animación.\n" +
        "Si superas el presupuesto, cambia materiales antes de iniciar.\n" +
        "Un fallo señala el tramo débil: corrígelo y vuelve a probar.</p></div>";
    } else {
      bloques =
        '<div class="bloque-ayuda"><div class="etiqueta-acento">TRANSFORMACIONES 3D</div><p>' +
        "Traslación coloca personajes, piezas y casas. Rotación orienta los modelos y hace girar las ruedas.\n" +
        "Escala anima el crecimiento de plataformas; espejo duplica refuerzos con scale(1, 1, -1); sesgado (shearX) deforma el tramo fallido.</p></div>" +
        '<div class="bloque-ayuda"><div class="etiqueta-acento">ANIMACIÓN Y CÁMARA</div><p>' +
        "El movimiento usa delta de tiempo en segundos, velocidad y lerp(). La cámara interpola su foco para seguir al constructor y al vehículo.\n" +
        "Pausar detiene la simulación mientras el agua y el paisaje conservan una animación suave.</p></div>" +
        '<div class="bloque-ayuda"><div class="etiqueta-acento">APARIENCIA Y AUDIO</div><p>' +
        "Todas las texturas se generan proceduralmente en código (HTML5 Canvas). Hay luz ambiental y solar, brillo especular y sombras proyectadas.\n" +
        "Los 8 archivos WAV originales suenan en bucle y por evento con control de volumen y silencio.</p></div>";
    }

    return (
      '<div class="velo-pantalla">' +
        '<div class="tarjeta modal-grande">' +
          '<div class="etiqueta-acento">GUÍA DEL CONSTRUCTOR</div>' +
          '<h2 class="titulo-medio">Todo listo para construir</h2>' +
          '<div class="tabs-fila">' +
            botonHTML("ayuda:0", "Controles", Estado.paginaAyuda === 0, true) +
            botonHTML("ayuda:1", "Materiales y retos", Estado.paginaAyuda === 1, true) +
            botonHTML("ayuda:2", "Cómo funciona", Estado.paginaAyuda === 2, true) +
          '</div>' +
          bloques +
          '<div class="modal-pie">' + botonHTML("volver", "Volver · Esc", true, true) + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderOpciones() {
    var contenido = "";
    if (Estado.paginaOpciones === 0) {
      var filas = [
        ["Sombras proyectadas", "Sombras del constructor, vehículos y paisaje. [H]", Estado.mostrarSombras],
        ["Detalle del entorno", "Casas, árboles, vallas, flores y carteles. [J]", Estado.mostrarDetalles],
        ["Texturas de los materiales", "Patrones procedurales de madera, metal, piedra y terreno. [K]", Estado.usarTexturas],
        ["Brillo de las superficies", "Reflejo de la luz solar en los materiales. [L]", Estado.brilloEspecular]
      ];
      for (var i = 0; i < filas.length; i++) {
        contenido +=
          '<div class="opcion-fila">' +
            '<div class="opcion-texto"><h4>' + filas[i][0] + '</h4><p>' + filas[i][1] + '</p></div>' +
            botonHTML("efecto:" + i, filas[i][2] ? "Activado" : "Desactivado", filas[i][2], true) +
          '</div>' +
          (i < filas.length - 1 ? '<div class="separador"></div>' : "");
      }
    } else {
      var volM = Math.round(Estado.volumenMusica * 100);
      var volE = Math.round(Estado.volumenEfectos * 100);
      var puedeProbar = Estado.audioDisponible && !Estado.silencioGeneral && Estado.efectosActivados && Estado.volumenEfectos > 0;

      contenido =
        '<div class="opcion-fila">' +
          '<div class="opcion-texto"><h4>Música de fondo</h4><p>Melodía instrumental original (valle.wav), reproducida en bucle.</p></div>' +
          botonHTML("audio:musica", Estado.musicaActivada ? "Activada" : "Desactivada", Estado.musicaActivada, Estado.audioDisponible) +
        '</div>' +
        '<div class="volumen-fila">' +
          '<span class="subtitulo" style="font-size:13px;min-width:64px;">Volumen</span>' +
          '<div class="barra-fondo volumen-barra"><div class="barra-relleno" style="width:' + volM + '%;"></div></div>' +
          botonHTML("audio:musica-", "−", false, Estado.audioDisponible && Estado.volumenMusica > 0) +
          botonHTML("audio:musica+", "+", false, Estado.audioDisponible && Estado.volumenMusica < 1) +
          '<strong style="min-width:44px;text-align:right;font-size:14px;">' + volM + '%</strong>' +
        '</div>' +
        '<div class="separador"></div>' +
        '<div class="opcion-fila">' +
          '<div class="opcion-texto"><h4>Efectos de sonido</h4><p>Pasos, botones, construcción y resultado de la prueba.</p></div>' +
          botonHTML("audio:efectos", Estado.efectosActivados ? "Activados" : "Desactivados", Estado.efectosActivados, Estado.audioDisponible) +
        '</div>' +
        '<div class="volumen-fila">' +
          '<span class="subtitulo" style="font-size:13px;min-width:64px;">Volumen</span>' +
          '<div class="barra-fondo volumen-barra"><div class="barra-relleno" style="width:' + volE + '%;"></div></div>' +
          botonHTML("audio:efectos-", "−", false, Estado.audioDisponible && Estado.volumenEfectos > 0) +
          botonHTML("audio:efectos+", "+", false, Estado.audioDisponible && Estado.volumenEfectos < 1) +
          '<strong style="min-width:44px;text-align:right;font-size:14px;">' + volE + '%</strong>' +
        '</div>' +
        '<div class="separador"></div>' +
        '<div class="opcion-fila">' +
          '<div class="opcion-texto"><h4>Silencio general · M</h4><p>' +
            (Estado.silencioGeneral
              ? "Todo el audio está silenciado. Pulsa M para volver a escucharlo."
              : "Al cambiar de pestaña, el sonido se pausa automáticamente.") +
          '</p></div>' +
          botonHTML("audio:silencio", Estado.silencioGeneral ? "Silenciado" : "Con sonido", !Estado.silencioGeneral, Estado.audioDisponible) +
        '</div>' +
        '<div class="modal-pie" style="margin-top:12px;">' +
          botonHTML("volver", "Volver · Esc", true, true) +
          botonHTML("audio:probar", "Escuchar prueba", false, puedeProbar) +
        '</div>';
    }

    var pieImagen = Estado.paginaOpciones === 0
      ? '<div class="modal-pie">' + botonHTML("volver", "Volver · Esc", true, true) + '</div>'
      : "";

    return (
      '<div class="velo-pantalla">' +
        '<div class="tarjeta modal-opciones">' +
          '<div class="etiqueta-acento">PERSONALIZA TU PARTIDA</div>' +
          '<h2 class="titulo-medio">Opciones del juego</h2>' +
          '<div class="tabs-fila">' +
            botonHTML("opciones:0", "Imagen", Estado.paginaOpciones === 0, true) +
            botonHTML("opciones:1", "Audio", Estado.paginaOpciones === 1, true) +
          '</div>' +
          contenido +
          pieImagen +
        '</div>' +
      '</div>'
    );
  }

  function calcularFirma() {
    var pct = Math.round(Estado.progresoRecorrido * 100);
    return [
      Estado.pantalla,
      Estado.hayPartida,
      Estado.nivelActual,
      Estado.nivelesSuperados.join(","),
      Estado.modoConstruccion,
      Estado.panelPruebas,
      Estado.estadoPrueba,
      Estado.tramoSeleccionado,
      Estado.materialSeleccionado,
      Estado.vehiculoSeleccionado,
      Estado.faseTrabajo,
      Estado.plataformas.join(","),
      Estado.refuerzos.join(","),
      Estado.segundosAviso > 0 ? Estado.avisoJuego : "",
      pct,
      Estado.paginaAyuda,
      Estado.paginaOpciones,
      Estado.mostrarSombras,
      Estado.mostrarDetalles,
      Estado.usarTexturas,
      Estado.brilloEspecular,
      Estado.musicaActivada,
      Estado.efectosActivados,
      Estado.silencioGeneral,
      Math.round(Estado.volumenMusica * 10),
      Math.round(Estado.volumenEfectos * 10)
    ].join("|");
  }

  function actualizar(forzar) {
    if (!capa) return;
    var firma = calcularFirma();
    if (!forzar && firma === ultimaFirma) return;
    ultimaFirma = firma;

    var html = "";
    if (Estado.pantalla === CFG.PANTALLA_MENU) html = renderMenu();
    else if (Estado.pantalla === CFG.PANTALLA_NIVELES) html = renderNiveles();
    else if (Estado.pantalla === CFG.PANTALLA_JUGANDO) html = renderHUD();
    else if (Estado.pantalla === CFG.PANTALLA_PAUSA) html = renderPausa();
    else if (Estado.pantalla === CFG.PANTALLA_AYUDA) html = renderAyuda();
    else if (Estado.pantalla === CFG.PANTALLA_OPCIONES) html = renderOpciones();
    else if (Estado.pantalla === CFG.PANTALLA_RESULTADO) html = renderResultado();

    capa.innerHTML = html;
  }

  return {
    inicializar: inicializar,
    actualizar: actualizar
  };
})();
