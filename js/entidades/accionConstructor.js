/*
  ACCIÓN ANIMADA DEL CONSTRUCTOR (equivalente a AccionConstructor.pde)
  Fases: ACERCANDO -> ENTREGANDO -> TERMINANDO.
  El constructor camina hasta el último apoyo disponible, transporta la pieza
  en sus manos y la coloca en arco parabólico con interpolación suave.
*/
window.VDR = window.VDR || {};

window.VDR.AccionConstructor = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var App = window.VDR.App;
  var MathUtil = window.VDR.Math;

  var piezaMesh = null;

  function inicializar() {
    var geom = new THREE.BoxGeometry(1, 1, 1);
    piezaMesh = new THREE.Mesh(geom, window.VDR.Construccion.obtenerMaterialPuente(CFG.MADERA));
    piezaMesh.castShadow = true;
    piezaMesh.receiveShadow = true;
    piezaMesh.visible = false;
    App.scene.add(piezaMesh);
  }

  function trabajoEnCurso() {
    return Estado.faseTrabajo !== CFG.SIN_TRABAJO;
  }

  function cancelarTrabajo() {
    Estado.faseTrabajo = CFG.SIN_TRABAJO;
    Estado.tiempoTrabajo = 0;
    Estado.caminando = false;
    Estado.amplitudPaso = 0;
    if (piezaMesh) piezaMesh.visible = false;
  }

  function buscarApoyoTrabajo(preferido) {
    var Construccion = window.VDR.Construccion;
    var x = Estado.constructorX;
    var sentido = preferido >= x ? 1 : -1;
    for (var i = 0; i < 1500 && Math.abs(preferido - x) > 0.01; i++) {
      var siguiente = x + sentido * Math.min(2, Math.abs(preferido - x));
      if (!Construccion.haySuelo(siguiente, 0)) break;
      x = siguiente;
    }
    return x;
  }

  function solicitarColocacion() {
    var Construccion = window.VDR.Construccion;
    var Pruebas = window.VDR.Pruebas;
    var Juego = window.VDR.Juego;

    if (
      Estado.pantalla !== CFG.PANTALLA_JUGANDO ||
      !Estado.modoConstruccion ||
      Pruebas.pruebaEnCurso() ||
      trabajoEnCurso()
    ) {
      return;
    }

    if (Estado.plataformas[Estado.tramoSeleccionado] === Estado.materialSeleccionado) {
      Construccion.colocarTramo();
      Juego.notificar(Estado.avisoConstruccion);
      return;
    }

    Estado.tramoTrabajo = Estado.tramoSeleccionado;
    Estado.materialTrabajo = Estado.materialSeleccionado;
    Estado.inicioTrabajoX = Estado.constructorX;
    Estado.inicioTrabajoZ = Estado.constructorZ;

    var centro = Construccion.inicioTramo(Estado.tramoTrabajo) + CFG.MITAD_RIO / CFG.NUMERO_TRAMOS;
    var lado = Estado.constructorX <= centro ? 1 : -1;
    var preferido =
      centro - lado * (CFG.MITAD_RIO / CFG.NUMERO_TRAMOS + CFG.RADIO_CONSTRUCTOR * CFG.ESCALA_CONSTRUCTOR + 3);

    Estado.destinoTrabajoX = buscarApoyoTrabajo(preferido);
    Estado.longitudTrabajoZ = Math.abs(Estado.inicioTrabajoZ);
    Estado.longitudTrabajoX = Math.abs(Estado.destinoTrabajoX - Estado.inicioTrabajoX);
    Estado.tiempoTrabajo = 0;
    Estado.faseTrabajo = CFG.ACERCANDO;
    window.VDR.Controles.limpiarTeclas();
    Estado.arrastreDesdeMapa = false;
    Juego.notificar("El constructor está colocando el tramo " + (Estado.tramoTrabajo + 1) + ".");
  }

  function moverTrabajador(x, z, segundos) {
    var Construccion = window.VDR.Construccion;
    var antesX = Estado.constructorX;
    var antesZ = Estado.constructorZ;
    var dx = x - antesX;
    var dz = z - antesZ;
    var pasos = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 4));

    for (var i = 0; i < pasos; i++) {
      var nx = Estado.constructorX + dx / pasos;
      var nz = Estado.constructorZ + dz / pasos;
      if (!Construccion.haySuelo(nx, nz)) return false;
      Estado.constructorX = nx;
      Estado.constructorZ = nz;
    }

    var distancia = MathUtil.dist2D(antesX, antesZ, Estado.constructorX, Estado.constructorZ);
    Estado.caminando = distancia > 0.001;
    if (Estado.caminando) {
      Estado.anguloConstructor = MathUtil.interpolarAngulo(
        Estado.anguloConstructor,
        Math.atan2(dx, dz),
        MathUtil.factorLerp(0.3, segundos)
      );
      Estado.fasePaso = (Estado.fasePaso + distancia * CFG.FRECUENCIA_PASO) % (Math.PI * 2);
      window.VDR.Audio.sonidoDePasos(distancia);
    }
    Estado.amplitudPaso = Estado.caminando ? 0.5 : 0;
    return true;
  }

  function avanceEntrega() {
    return MathUtil.constrain(Estado.tiempoTrabajo / CFG.DURACION_ENTREGA, 0, 1);
  }

  function piezaEnManos() {
    var s = CFG.ESCALA_CONSTRUCTOR;
    return {
      x: Estado.constructorX + Math.sin(Estado.anguloConstructor) * 33 * s,
      y: window.VDR.Constructor.alturaDelSuelo() + 47 * s,
      z: Estado.constructorZ + Math.cos(Estado.anguloConstructor) * 33 * s
    };
  }

  function posicionPiezaTrabajo() {
    if (Estado.faseTrabajo === CFG.ACERCANDO) return piezaEnManos();
    var p = MathUtil.suavizarEntrega(avanceEntrega());
    var centroX = window.VDR.Construccion.inicioTramo(Estado.tramoTrabajo) + CFG.MITAD_RIO / CFG.NUMERO_TRAMOS;
    return {
      x: MathUtil.lerp(Estado.salidaPieza.x, centroX, p),
      y: MathUtil.lerp(Estado.salidaPieza.y, CFG.ALTURA_PUENTE - CFG.GROSOR_PUENTE / 2, p) +
         Math.sin(Math.PI * p) * CFG.ALTURA_ARCO_PIEZA,
      z: MathUtil.lerp(Estado.salidaPieza.z, 0, p)
    };
  }

  function posturaBrazosTrabajo() {
    if (Estado.faseTrabajo === CFG.ACERCANDO) return 1.0;
    if (Estado.faseTrabajo === CFG.ENTREGANDO) {
      return MathUtil.lerp(1.0, 1.55, MathUtil.suavizarEntrega(avanceEntrega()));
    }
    return MathUtil.lerp(
      1.55,
      0,
      MathUtil.constrain(Estado.tiempoTrabajo / CFG.DURACION_COLOCACION, 0, 1)
    );
  }

  function nombreFaseTrabajo() {
    if (Estado.faseTrabajo === CFG.ACERCANDO) return "Llevando la pieza al borde disponible";
    if (Estado.faseTrabajo === CFG.ENTREGANDO) return "Colocando el tramo " + (Estado.tramoTrabajo + 1);
    return "Terminando la instalación";
  }

  function actualizar(segundos) {
    if (!trabajoEnCurso()) return;
    var Construccion = window.VDR.Construccion;
    var Camara = window.VDR.Camara;
    var Juego = window.VDR.Juego;

    Estado.tiempoTrabajo += segundos;

    if (Estado.faseTrabajo === CFG.ACERCANDO) {
      var total = Estado.longitudTrabajoZ + Estado.longitudTrabajoX;
      var recorrido = Math.min(total, Estado.tiempoTrabajo * CFG.VELOCIDAD_TRABAJO);
      var x = Estado.inicioTrabajoX;
      var z = 0;

      if (recorrido < Estado.longitudTrabajoZ && Estado.longitudTrabajoZ > 0) {
        z = MathUtil.lerp(Estado.inicioTrabajoZ, 0, recorrido / Estado.longitudTrabajoZ);
      } else if (Estado.longitudTrabajoX > 0) {
        x = MathUtil.lerp(
          Estado.inicioTrabajoX,
          Estado.destinoTrabajoX,
          MathUtil.constrain((recorrido - Estado.longitudTrabajoZ) / Estado.longitudTrabajoX, 0, 1)
        );
      }

      if (!moverTrabajador(x, z, segundos)) {
        cancelarTrabajo();
        Camara.activarVistaMapa();
        Juego.notificar("El camino dejó de tener apoyo. Revisa los tramos y vuelve a colocar.");
        return;
      }

      if (recorrido >= total) {
        var centro = Construccion.inicioTramo(Estado.tramoTrabajo) + CFG.MITAD_RIO / CFG.NUMERO_TRAMOS;
        Estado.anguloConstructor = Math.atan2(centro - Estado.constructorX, -Estado.constructorZ);
        Estado.salidaPieza = piezaEnManos();
        Estado.faseTrabajo = CFG.ENTREGANDO;
        Estado.tiempoTrabajo = 0;
        Estado.caminando = false;
        Estado.amplitudPaso = 0;
      }
    } else if (Estado.faseTrabajo === CFG.ENTREGANDO) {
      if (Estado.tiempoTrabajo >= CFG.DURACION_ENTREGA) {
        Estado.tramoSeleccionado = Estado.tramoTrabajo;
        Estado.materialSeleccionado = Estado.materialTrabajo;
        Construccion.colocarTramo();
        window.VDR.Audio.reproducirEfecto(CFG.SONIDO_COLOCAR);
        Estado.faseTrabajo = CFG.TERMINANDO;
        Estado.tiempoTrabajo = 0;
      }
    } else if (Estado.faseTrabajo === CFG.TERMINANDO && Construccion.tramoListo(Estado.tramoTrabajo)) {
      cancelarTrabajo();
      Camara.activarVistaMapa();
      Juego.notificar(Estado.avisoConstruccion);
    }
  }

  function actualizarVisuales() {
    if (!piezaMesh) return;
    if (Estado.faseTrabajo !== CFG.ACERCANDO && Estado.faseTrabajo !== CFG.ENTREGANDO) {
      piezaMesh.visible = false;
      return;
    }

    var p = posicionPiezaTrabajo();
    var t = Estado.faseTrabajo === CFG.ENTREGANDO ? MathUtil.suavizarEntrega(avanceEntrega()) : 0;
    var ancho = MathUtil.lerp(38 * CFG.ESCALA_CONSTRUCTOR, (CFG.MITAD_RIO * 2) / CFG.NUMERO_TRAMOS, t);
    var alto = MathUtil.lerp(12 * CFG.ESCALA_CONSTRUCTOR, CFG.GROSOR_PUENTE, t);
    var fondo = MathUtil.lerp(28 * CFG.ESCALA_CONSTRUCTOR, CFG.ANCHO_CAMINO, t);

    piezaMesh.visible = true;
    piezaMesh.material = window.VDR.Construccion.obtenerMaterialPuente(Estado.materialTrabajo);
    piezaMesh.position.set(p.x, p.y, p.z);
    piezaMesh.scale.set(ancho, alto, fondo);
  }

  return {
    inicializar: inicializar,
    trabajoEnCurso: trabajoEnCurso,
    cancelarTrabajo: cancelarTrabajo,
    solicitarColocacion: solicitarColocacion,
    posturaBrazosTrabajo: posturaBrazosTrabajo,
    nombreFaseTrabajo: nombreFaseTrabajo,
    actualizar: actualizar,
    actualizarVisuales: actualizarVisuales
  };
})();
