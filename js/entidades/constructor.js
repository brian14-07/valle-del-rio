/*
  PERSONAJE DEL CONSTRUCTOR (equivalente a Constructor.pde)
  Modelo articulado (piernas, brazos, chaleco reflectante y casco)
  con movimiento relativo a la cámara, pasos y colisión sobre suelo seguro.
*/
window.VDR = window.VDR || {};

window.VDR.Constructor = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var App = window.VDR.App;
  var Ambiente = window.VDR.Ambiente;
  var MathUtil = window.VDR.Math;

  var raiz = null;
  var piernaIzq = null;
  var piernaDer = null;
  var brazoIzq = null;
  var brazoDer = null;

  function bloqueLocal(x, y, z, w, h, d, rgb) {
    var b = Ambiente.crearBloque(w, h, d, {
      color: MathUtil.rgbHex(rgb[0], rgb[1], rgb[2]),
      brillo: 24,
      dureza: 12
    });
    b.position.set(x, y, z);
    return b;
  }

  function crearPierna(lado) {
    var pivote = new THREE.Group();
    pivote.position.set(lado * 7, 29, 0);
    pivote.add(bloqueLocal(0, -11, 0, 10, 22, 11, [52, 87, 123]));
    pivote.add(bloqueLocal(0, -25, 3, 12, 8, 18, [67, 58, 51]));
    return pivote;
  }

  function crearBrazo(lado) {
    var pivote = new THREE.Group();
    pivote.position.set(lado * 18, 61, 0);
    pivote.add(bloqueLocal(0, -12, 0, 8, 24, 9, [77, 118, 151]));
    pivote.add(bloqueLocal(0, -26, 0, 9, 7, 10, [222, 178, 146]));
    return pivote;
  }

  function inicializar() {
    raiz = new THREE.Group();
    raiz.name = "Constructor";
    raiz.scale.setScalar(CFG.ESCALA_CONSTRUCTOR);

    piernaIzq = crearPierna(-1);
    piernaDer = crearPierna(1);
    brazoIzq = crearBrazo(-1);
    brazoDer = crearBrazo(1);
    raiz.add(piernaIzq, piernaDer, brazoIzq, brazoDer);

    // Pantalón y chaleco de alta visibilidad
    raiz.add(bloqueLocal(0, 32, 0, 25, 8, 17, [45, 70, 100]));
    raiz.add(bloqueLocal(0, 49, 0, 27, 30, 18, [242, 164, 54]));

    // Franjas reflectantes frente y espalda
    [-1, 1].forEach(function (lado) {
      raiz.add(bloqueLocal(-7, 49, lado * 9.5, 3, 26, 1, [242, 237, 150]));
      raiz.add(bloqueLocal(7, 49, lado * 9.5, 3, 26, 1, [242, 237, 150]));
      raiz.add(bloqueLocal(0, 43, lado * 9.5, 26, 3, 1, [242, 237, 150]));
    });

    // Cabeza, rostro y casco amarillo (frente hacia +Z local)
    raiz.add(bloqueLocal(0, 72, 0, 18, 18, 18, [222, 178, 146]));
    raiz.add(bloqueLocal(-4, 73, 9.5, 2.5, 3, 1, [35, 47, 55]));
    raiz.add(bloqueLocal(4, 73, 9.5, 2.5, 3, 1, [35, 47, 55]));
    raiz.add(bloqueLocal(0, 70, 11, 3, 3, 4, [199, 145, 113]));
    raiz.add(bloqueLocal(0, 83, 0, 24, 7, 23, [255, 204, 64]));
    raiz.add(bloqueLocal(0, 79, 3, 28, 3, 29, [245, 184, 48]));

    App.scene.add(raiz);
    reiniciar();
  }

  function reiniciar() {
    if (window.VDR.AccionConstructor) window.VDR.AccionConstructor.cancelarTrabajo();
    window.VDR.Audio.reiniciarPasos();
    Estado.constructorX = CFG.INICIO_CONSTRUCTOR_X;
    Estado.constructorZ = CFG.INICIO_CONSTRUCTOR_Z;
    Estado.anguloConstructor = Math.PI / 2;
    Estado.fasePaso = 0;
    Estado.amplitudPaso = 0;
    Estado.caminando = false;
    Estado.movimientoBloqueado = false;
    if (window.VDR.Controles) window.VDR.Controles.limpiarTeclas();
  }

  function alturaDelSuelo() {
    if (
      Math.abs(Estado.constructorX) < CFG.MITAD_RIO ||
      Math.abs(Estado.constructorZ) <= CFG.ANCHO_CAMINO / 2
    ) {
      return CFG.ALTURA_PUENTE;
    }
    return 2.8;
  }

  function actualizar(segundos) {
    var Construccion = window.VDR.Construccion;
    var adelante = 0;
    var derecha = 0;

    if (!Estado.modoConstruccion && !Estado.panelPruebas) {
      if (Estado.teclas.w) adelante++;
      if (Estado.teclas.s) adelante--;
      if (Estado.teclas.d) derecha++;
      if (Estado.teclas.a) derecha--;
    }

    var moverX = derecha * Math.cos(Estado.giroActual) - adelante * Math.sin(Estado.giroActual);
    var moverZ = -derecha * Math.sin(Estado.giroActual) - adelante * Math.cos(Estado.giroActual);
    var longitud = Math.hypot(moverX, moverZ);
    var hayEntrada = longitud > 0;
    if (hayEntrada) {
      moverX /= longitud;
      moverZ /= longitud;
    }

    var anteriorX = Estado.constructorX;
    var anteriorZ = Estado.constructorZ;
    var paso = CFG.VELOCIDAD_CONSTRUCTOR * segundos;
    var avancePedidoX = moverX * paso;
    var avancePedidoZ = moverZ * paso;

    var pasos = Math.max(1, Math.ceil(Math.max(Math.abs(avancePedidoX), Math.abs(avancePedidoZ)) / 4));
    for (var i = 0; i < pasos; i++) {
      var siguienteX = Estado.constructorX + avancePedidoX / pasos;
      if (Construccion.haySuelo(siguienteX, Estado.constructorZ)) {
        Estado.constructorX = siguienteX;
      }
      var siguienteZ = Estado.constructorZ + avancePedidoZ / pasos;
      if (Construccion.haySuelo(Estado.constructorX, siguienteZ)) {
        Estado.constructorZ = siguienteZ;
      }
    }

    var avanceX = Estado.constructorX - anteriorX;
    var avanceZ = Estado.constructorZ - anteriorZ;
    var recorrido = Math.hypot(avanceX, avanceZ);
    Estado.caminando = recorrido > 0.001;
    Estado.movimientoBloqueado = hayEntrada && !Estado.caminando;

    if (Estado.caminando) {
      window.VDR.Audio.sonidoDePasos(recorrido);
      var destinoGiro = Math.atan2(avanceX, avanceZ);
      Estado.anguloConstructor = MathUtil.interpolarAngulo(
        Estado.anguloConstructor,
        destinoGiro,
        MathUtil.factorLerp(0.2, segundos)
      );
      Estado.fasePaso = (Estado.fasePaso + recorrido * CFG.FRECUENCIA_PASO) % (Math.PI * 2);
    }

    var amplitudDeseada = Estado.caminando ? 0.55 : 0;
    Estado.amplitudPaso = MathUtil.lerp(
      Estado.amplitudPaso,
      amplitudDeseada,
      MathUtil.factorLerp(0.18, segundos)
    );
  }

  function actualizarVisuales() {
    if (!raiz) return;
    var Accion = window.VDR.AccionConstructor;
    var balanceo = Math.sin(Estado.fasePaso) * Estado.amplitudPaso;
    var rebote = Math.abs(Math.sin(Estado.fasePaso)) * Estado.amplitudPaso * 2;

    raiz.position.set(Estado.constructorX, alturaDelSuelo() + rebote, Estado.constructorZ);
    raiz.rotation.y = Estado.anguloConstructor;

    // En Three.js, rotación negativa en X balancea la extremidad hacia +Z (frente)
    piernaIzq.rotation.x = -balanceo;
    piernaDer.rotation.x = balanceo;

    if (Accion.trabajoEnCurso()) {
      var postura = Accion.posturaBrazosTrabajo();
      brazoIzq.rotation.x = -postura;
      brazoDer.rotation.x = -postura;
    } else {
      brazoIzq.rotation.x = balanceo;
      brazoDer.rotation.x = -balanceo;
    }
  }

  return {
    inicializar: inicializar,
    reiniciar: reiniciar,
    alturaDelSuelo: alturaDelSuelo,
    actualizar: actualizar,
    actualizarVisuales: actualizarVisuales
  };
})();
