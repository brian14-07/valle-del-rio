/*
  PRUEBAS DE CARGA (equivalente a Pruebas.pde)
  Comprueba presupuesto, puente completo y capacidad de cada tramo tocado
  por el vehículo entre sus ejes, avanzando el recorrido basado en tiempo.
*/
window.VDR = window.VDR || {};

window.VDR.Pruebas = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var MathUtil = window.VDR.Math;

  function nombreVehiculo(tipo) {
    if (tipo === CFG.BICICLETA) return "Bicicleta";
    if (tipo === CFG.MOTO) return "Moto";
    return "Carro";
  }

  function cargaVehiculo(tipo) {
    if (tipo === CFG.BICICLETA) return CFG.CARGA_BICICLETA;
    if (tipo === CFG.MOTO) return CFG.CARGA_MOTO;
    return CFG.CARGA_CARRO;
  }

  function velocidadVehiculo(tipo) {
    if (tipo === CFG.BICICLETA) return CFG.VELOCIDAD_BICICLETA;
    if (tipo === CFG.MOTO) return CFG.VELOCIDAD_MOTO;
    return CFG.VELOCIDAD_CARRO;
  }

  function radioRueda(tipo) {
    if (tipo === CFG.BICICLETA) return 11;
    if (tipo === CFG.MOTO) return 13;
    return 12;
  }

  function semiejeVehiculo(tipo) {
    if (tipo === CFG.BICICLETA) return 24;
    if (tipo === CFG.MOTO) return 28;
    return 30;
  }

  function anchoVehiculo(tipo) {
    if (tipo === CFG.BICICLETA) return 22;
    if (tipo === CFG.MOTO) return 26;
    return 50;
  }

  function inicioRecorrido() {
    return -CFG.MITAD_RIO - Math.min(180, CFG.ANCHO_ORILLA * 0.55);
  }

  function finRecorrido() {
    return -inicioRecorrido();
  }

  function pruebaEnCurso() {
    return Estado.estadoPrueba === CFG.PRUEBA_EN_MARCHA;
  }

  function capacidadMaterial(material) {
    if (material === CFG.MADERA) return CFG.CAPACIDAD_MADERA;
    if (material === CFG.ACERO) return CFG.CAPACIDAD_ACERO;
    if (material === CFG.CONCRETO) return CFG.CAPACIDAD_CONCRETO;
    return 0;
  }

  function capacidadTramo(numero) {
    if (Estado.plataformas[numero] === CFG.VACIO) return 0;
    var cap = capacidadMaterial(Estado.plataformas[numero]);
    if (Estado.refuerzos[numero]) cap += CFG.BONO_REFUERZO;
    return cap;
  }

  function capacidadMinimaPuente() {
    if (!window.VDR.Construccion.puenteCompleto()) return 0;
    var minima = capacidadTramo(0);
    for (var i = 1; i < CFG.NUMERO_TRAMOS; i++) {
      minima = Math.min(minima, capacidadTramo(i));
    }
    return minima;
  }

  function tramoRecibeCarga(numero, x) {
    var Construccion = window.VDR.Construccion;
    var mitadEjes = semiejeVehiculo(Estado.vehiculoSeleccionado) * CFG.ESCALA_VEHICULO;
    return (
      x + mitadEjes > Construccion.inicioTramo(numero) + 0.001 &&
      x - mitadEjes < Construccion.inicioTramo(numero + 1) - 0.001
    );
  }

  function buscarTramoDebil(x) {
    var Construccion = window.VDR.Construccion;
    var carga = cargaVehiculo(Estado.vehiculoSeleccionado);
    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      if (tramoRecibeCarga(i, x) && (!Construccion.tramoListo(i) || carga > capacidadTramo(i))) {
        return i;
      }
    }
    return -1;
  }

  function efectoFallo() {
    if (Estado.estadoPrueba !== CFG.PRUEBA_FALLIDA) return 0;
    return Math.min(1, Estado.tiempoFallo / 0.8);
  }

  function hundimientoTramo(numero) {
    if (numero !== Estado.tramoFallido) return 0;
    return MathUtil.lerp(0, 28, efectoFallo());
  }

  function inicializar() {
    Estado.panelPruebas = false;
    Estado.vehiculoSeleccionado = CFG.BICICLETA;
    reiniciarPrueba();
  }

  function reiniciarPrueba() {
    Estado.resultadoProcesado = false;
    Estado.esperaResultado = 0;
    Estado.estadoPrueba = CFG.PRUEBA_LISTA;
    Estado.tramoFallido = -1;
    Estado.tiempoFallo = 0;
    Estado.progresoRecorrido = 0;
    Estado.vehiculoX = inicioRecorrido();
    Estado.giroRuedas = 0;
    Estado.resultadoPrueba = "Elige un vehículo y pulsa Probar.";
  }

  function alternarPanelPruebas() {
    if (pruebaEnCurso()) {
      Estado.resultadoPrueba = "Pulsa Detener / O antes de cambiar de modo.";
      return;
    }
    Estado.panelPruebas = !Estado.panelPruebas;
    Estado.modoConstruccion = false;
    window.VDR.Controles.limpiarTeclas();
    reiniciarPrueba();

    if (Estado.panelPruebas) {
      window.VDR.Constructor.reiniciar();
      Estado.constructorZ = Math.min(100, CFG.LARGO_MAPA / 2 - CFG.RADIO_CONSTRUCTOR * CFG.ESCALA_CONSTRUCTOR);
      Estado.anguloConstructor = Math.PI;
      window.VDR.Camara.configurarCamaraPrueba();
    } else {
      window.VDR.Camara.volverAVistaInicial();
    }
  }

  function cerrarPruebasParaEditar() {
    if (Estado.tramoFallido >= 0) Estado.tramoSeleccionado = Estado.tramoFallido;
    Estado.avisoConstruccion = Estado.resultadoPrueba;
    Estado.panelPruebas = false;
    reiniciarPrueba();
  }

  function seleccionarVehiculo(numero) {
    if (numero < CFG.BICICLETA || numero > CFG.CARRO) return;
    if (Estado.nivelActual >= 0 && numero !== Estado.nivelActual) return;
    if (pruebaEnCurso()) {
      Estado.resultadoPrueba = "Detén la prueba antes de cambiar de vehículo.";
      return;
    }
    Estado.vehiculoSeleccionado = numero;
    reiniciarPrueba();
  }

  function iniciarPrueba() {
    var Construccion = window.VDR.Construccion;
    var Juego = window.VDR.Juego;
    if (!Estado.panelPruebas || pruebaEnCurso()) return;

    reiniciarPrueba();
    if (!Juego.dentroDelPresupuesto()) {
      Estado.resultadoPrueba =
        "Superas el presupuesto por " +
        (Construccion.costoPuente() - CFG.PRESUPUESTOS[Estado.nivelActual]) +
        " cr. Ajusta los materiales.";
      return;
    }
    if (!Construccion.puenteCompleto()) {
      Estado.resultadoPrueba = "Completa todos los tramos y espera su animación antes de probar.";
      return;
    }
    if (anchoVehiculo(Estado.vehiculoSeleccionado) * CFG.ESCALA_VEHICULO > CFG.ANCHO_CAMINO) {
      Estado.resultadoPrueba = "El vehículo es demasiado ancho para este puente.";
      return;
    }
    Estado.estadoPrueba = CFG.PRUEBA_EN_MARCHA;
    window.VDR.Controles.limpiarTeclas();
    Estado.resultadoPrueba = "Prueba en curso. Se revisa la capacidad de los tramos que toca el vehículo.";
  }

  function detenerPrueba() {
    reiniciarPrueba();
    Estado.resultadoPrueba = "Prueba detenida. El puente conserva sus materiales y refuerzos.";
  }

  function actualizar(segundos) {
    if (Estado.estadoPrueba === CFG.PRUEBA_FALLIDA) {
      Estado.tiempoFallo = Math.min(0.8, Estado.tiempoFallo + segundos);
      return;
    }
    if (!pruebaEnCurso()) return;

    var avance = velocidadVehiculo(Estado.vehiculoSeleccionado) * segundos;
    var pasos = Math.max(1, Math.ceil(avance / 4));
    var largoRecorrido = finRecorrido() - inicioRecorrido();

    for (var i = 0; i < pasos; i++) {
      var anteriorX = Estado.vehiculoX;
      Estado.progresoRecorrido = Math.min(1, Estado.progresoRecorrido + avance / pasos / largoRecorrido);
      Estado.vehiculoX = MathUtil.lerp(inicioRecorrido(), finRecorrido(), Estado.progresoRecorrido);
      Estado.giroRuedas += (Estado.vehiculoX - anteriorX) / (radioRueda(Estado.vehiculoSeleccionado) * CFG.ESCALA_VEHICULO);

      var debil = buscarTramoDebil(Estado.vehiculoX);
      if (debil >= 0) {
        Estado.estadoPrueba = CFG.PRUEBA_FALLIDA;
        Estado.tramoFallido = debil;
        var carga = cargaVehiculo(Estado.vehiculoSeleccionado);
        Estado.resultadoPrueba =
          "Fallo en tramo " + (debil + 1) + ": carga " + carga +
          " > capacidad " + capacidadTramo(debil) +
          ". Mejora el tramo hasta " + carga + " u.";
        return;
      }

      if (Estado.progresoRecorrido >= 1) {
        Estado.estadoPrueba = CFG.PRUEBA_EXITOSA;
        Estado.resultadoPrueba =
          "Prueba superada: " + nombreVehiculo(Estado.vehiculoSeleccionado) +
          " cruzó el puente. Costo: " + window.VDR.Construccion.costoPuente() + " cr.";
        return;
      }
    }
  }

  return {
    inicializar: inicializar,
    reiniciarPrueba: reiniciarPrueba,
    pruebaEnCurso: pruebaEnCurso,
    alternarPanelPruebas: alternarPanelPruebas,
    cerrarPruebasParaEditar: cerrarPruebasParaEditar,
    seleccionarVehiculo: seleccionarVehiculo,
    iniciarPrueba: iniciarPrueba,
    detenerPrueba: detenerPrueba,
    actualizar: actualizar,
    capacidadTramo: capacidadTramo,
    capacidadMinimaPuente: capacidadMinimaPuente,
    tramoRecibeCarga: tramoRecibeCarga,
    efectoFallo: efectoFallo,
    hundimientoTramo: hundimientoTramo,
    nombreVehiculo: nombreVehiculo,
    cargaVehiculo: cargaVehiculo
  };
})();
