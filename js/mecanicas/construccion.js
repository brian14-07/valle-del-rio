/*
  CONSTRUCCIÓN DEL PUENTE (equivalente a Construccion.pde)
  Gestiona los 6 tramos, sus materiales, refuerzos en espejo (scale 1, 1, lado),
  costo, validación de suelo seguro, animación de colocación y fallo con sesgado (shearX).
*/
window.VDR = window.VDR || {};

window.VDR.Construccion = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var App = window.VDR.App;
  var Ambiente = window.VDR.Ambiente;
  var Texturas = window.VDR.Texturas;
  var MathUtil = window.VDR.Math;

  var nodosTramos = [];
  var bordesTramos = [];
  var materialesPuente = {};
  var materialesViga = {};

  function nombreMaterial(material) {
    if (material === CFG.MADERA) return "Madera";
    if (material === CFG.ACERO) return "Acero";
    if (material === CFG.CONCRETO) return "Concreto";
    return "Vacío";
  }

  function costoMaterial(material) {
    if (material === CFG.MADERA) return CFG.COSTO_MADERA;
    if (material === CFG.ACERO) return CFG.COSTO_ACERO;
    if (material === CFG.CONCRETO) return CFG.COSTO_CONCRETO;
    return 0;
  }

  function colorMaterial(material) {
    if (material === CFG.MADERA) return MathUtil.rgbHex(166, 111, 65);
    if (material === CFG.ACERO) return MathUtil.rgbHex(112, 153, 178);
    if (material === CFG.CONCRETO) return MathUtil.rgbHex(174, 180, 175);
    return MathUtil.rgbHex(75, 93, 104);
  }

  function colorMaterialCSS(material) {
    if (material === CFG.MADERA) return "#a66f41";
    if (material === CFG.ACERO) return "#7099b2";
    if (material === CFG.CONCRETO) return "#aeb4af";
    return "#4f626a";
  }

  function inicioTramo(numero) {
    return -CFG.MITAD_RIO + (numero * (CFG.MITAD_RIO * 2)) / CFG.NUMERO_TRAMOS;
  }

  function largoTramo() {
    return (CFG.MITAD_RIO * 2) / CFG.NUMERO_TRAMOS;
  }

  function tramoListo(numero) {
    return Estado.plataformas[numero] !== CFG.VACIO && Estado.progresoTramos[numero] >= 1;
  }

  function puenteCompleto() {
    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      if (!tramoListo(i)) return false;
    }
    return true;
  }

  function costoPuente() {
    var total = 0;
    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      total += costoMaterial(Estado.plataformas[i]);
      if (Estado.plataformas[i] !== CFG.VACIO && Estado.refuerzos[i]) {
        total += CFG.COSTO_REFUERZO;
      }
    }
    return total;
  }

  function crearBarraLocal(x1, y1, x2, y2, z, grosor, material) {
    var largo = MathUtil.dist2D(x1, y1, x2, y2);
    var geom = new THREE.BoxGeometry(largo, grosor, grosor);
    var mesh = new THREE.Mesh(geom, material);
    mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, z);
    mesh.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function crearGrupoRefuerzo(largo, material) {
    var contenedor = new THREE.Group();
    [-1, 1].forEach(function (lado) {
      // Transformación de espejo en eje Z (equivalente a scale(1, 1, lado))
      var ladoGrupo = new THREE.Group();
      ladoGrupo.scale.set(1, 1, lado);
      var z = CFG.ANCHO_CAMINO / 2 + 4;
      ladoGrupo.add(crearBarraLocal(-largo / 2, CFG.GROSOR_PUENTE / 2, 0, 30, z, 4, material));
      ladoGrupo.add(crearBarraLocal(0, 30, largo / 2, CFG.GROSOR_PUENTE / 2, z, 4, material));
      ladoGrupo.add(crearBarraLocal(-largo / 2, CFG.GROSOR_PUENTE / 2, largo / 2, CFG.GROSOR_PUENTE / 2, z, 4, material));
      contenedor.add(ladoGrupo);
    });
    return contenedor;
  }

  function inicializarEscena() {
    var grupo = new THREE.Group();
    grupo.name = "Puente";
    App.grupos.puente = grupo;
    App.scene.add(grupo);

    var acabados = {};
    acabados[CFG.MADERA] = { brillo: 50, dureza: 18 };
    acabados[CFG.ACERO] = { brillo: 210, dureza: 72 };
    acabados[CFG.CONCRETO] = { brillo: 24, dureza: 10 };

    [CFG.MADERA, CFG.ACERO, CFG.CONCRETO].forEach(function (m) {
      var colorBase = colorMaterial(m);
      materialesPuente[m] = Ambiente.crearMaterial({
        color: colorBase,
        textura: Texturas.clonarConRepeticion(Texturas.obtenerMaterial(m), 1, 2),
        brillo: acabados[m].brillo,
        dureza: acabados[m].dureza
      });
      materialesViga[m] = Ambiente.crearMaterial({
        color: MathUtil.mezclarHex(colorBase, MathUtil.rgbHex(30, 40, 45), 0.35),
        brillo: acabados[m].brillo * 0.6,
        dureza: acabados[m].dureza
      });
    });

    var largo = largoTramo();
    nodosTramos = [];
    bordesTramos = [];

    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      var raiz = new THREE.Group();
      raiz.visible = false;

      // Nodo interno dedicado a la matriz de sesgado (shearX) en fallos
      var sesgado = new THREE.Group();
      sesgado.matrixAutoUpdate = false;
      raiz.add(sesgado);

      var cubierta = new THREE.Mesh(
        new THREE.BoxGeometry(largo, CFG.GROSOR_PUENTE, CFG.ANCHO_CAMINO),
        materialesPuente[CFG.MADERA]
      );
      cubierta.castShadow = true;
      cubierta.receiveShadow = true;
      sesgado.add(cubierta);

      var vigaNorte = new THREE.Mesh(
        new THREE.BoxGeometry(largo, 8, 6),
        materialesViga[CFG.MADERA]
      );
      vigaNorte.position.set(0, -CFG.GROSOR_PUENTE / 2 - 4, -CFG.ANCHO_CAMINO / 3);
      vigaNorte.castShadow = true;
      sesgado.add(vigaNorte);

      var vigaSur = new THREE.Mesh(
        new THREE.BoxGeometry(largo, 8, 6),
        materialesViga[CFG.MADERA]
      );
      vigaSur.position.set(0, -CFG.GROSOR_PUENTE / 2 - 4, CFG.ANCHO_CAMINO / 3);
      vigaSur.castShadow = true;
      sesgado.add(vigaSur);

      var refuerzoGrupo = crearGrupoRefuerzo(largo, materialesViga[CFG.MADERA]);
      refuerzoGrupo.visible = false;
      sesgado.add(refuerzoGrupo);

      grupo.add(raiz);
      nodosTramos.push({
        raiz: raiz,
        sesgado: sesgado,
        cubierta: cubierta,
        vigaNorte: vigaNorte,
        vigaSur: vigaSur,
        refuerzo: refuerzoGrupo
      });

      // Contorno luminoso del tramo (selección, vacío, carga o fallo)
      var x0 = inicioTramo(i) + 1;
      var x1 = inicioTramo(i + 1) - 1;
      var yBorde = CFG.ALTURA_PUENTE + 1.2;
      var hz = CFG.ANCHO_CAMINO / 2;
      var pts = [
        new THREE.Vector3(x0, yBorde, -hz),
        new THREE.Vector3(x1, yBorde, -hz),
        new THREE.Vector3(x1, yBorde, hz),
        new THREE.Vector3(x0, yBorde, hz),
        new THREE.Vector3(x0, yBorde, -hz)
      ];
      var geomBorde = new THREE.BufferGeometry().setFromPoints(pts);
      var matBorde = new THREE.LineBasicMaterial({ color: 0xffda78 });
      var lineaBorde = new THREE.Line(geomBorde, matBorde);
      grupo.add(lineaBorde);
      bordesTramos.push({ linea: lineaBorde, mat: matBorde });
    }
  }

  function inicializarDatos() {
    Estado.plataformas = [];
    Estado.refuerzos = [];
    Estado.progresoTramos = [];
    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      Estado.plataformas.push(CFG.VACIO);
      Estado.refuerzos.push(false);
      Estado.progresoTramos.push(0);
    }
    Estado.tramoSeleccionado = 0;
    Estado.materialSeleccionado = CFG.MADERA;
    Estado.modoConstruccion = false;
    Estado.avisoConstruccion = "Elige material y tramo; después pulsa Colocar.";
  }

  function alternarConstruccion() {
    var Pruebas = window.VDR.Pruebas;
    var Camara = window.VDR.Camara;
    if (Pruebas.pruebaEnCurso()) {
      Estado.resultadoPrueba = "Pulsa Detener / O antes de editar el puente.";
      return;
    }
    if (Estado.panelPruebas) Pruebas.cerrarPruebasParaEditar();
    Estado.modoConstruccion = !Estado.modoConstruccion;
    window.VDR.Controles.limpiarTeclas();
    if (Estado.modoConstruccion) Camara.activarVistaMapa();
    else Camara.volverAVistaInicial();
  }

  function seleccionarMaterial(material) {
    if (material < CFG.MADERA || material > CFG.CONCRETO) return;
    Estado.materialSeleccionado = material;
    Estado.avisoConstruccion = "Material elegido: " + nombreMaterial(material) + ".";
  }

  function seleccionarTramo(numero) {
    Estado.tramoSeleccionado = MathUtil.constrain(numero, 0, CFG.NUMERO_TRAMOS - 1);
    Estado.avisoConstruccion = "Tramo " + (Estado.tramoSeleccionado + 1) + " seleccionado.";
  }

  function colocarTramo() {
    if (!Estado.modoConstruccion || window.VDR.Pruebas.pruebaEnCurso()) return;
    var anterior = Estado.plataformas[Estado.tramoSeleccionado];
    if (anterior === Estado.materialSeleccionado) {
      Estado.avisoConstruccion = "Ese tramo ya tiene el material elegido.";
      return;
    }
    Estado.plataformas[Estado.tramoSeleccionado] = Estado.materialSeleccionado;
    if (anterior === CFG.VACIO) Estado.progresoTramos[Estado.tramoSeleccionado] = 0;
    Estado.avisoConstruccion =
      "Tramo " + (Estado.tramoSeleccionado + 1) + ": " +
      nombreMaterial(Estado.materialSeleccionado) + " colocado.";
  }

  function quitarTramo() {
    if (!Estado.modoConstruccion || window.VDR.Pruebas.pruebaEnCurso()) return;
    if (Estado.plataformas[Estado.tramoSeleccionado] === CFG.VACIO) {
      Estado.avisoConstruccion = "El tramo seleccionado ya está vacío.";
      return;
    }
    if (tramoSostieneConstructor(Estado.tramoSeleccionado)) {
      Estado.avisoConstruccion = "Ese tramo te sostiene. Pulsa T para volver al inicio antes de quitarlo.";
      return;
    }
    Estado.plataformas[Estado.tramoSeleccionado] = CFG.VACIO;
    Estado.refuerzos[Estado.tramoSeleccionado] = false;
    Estado.progresoTramos[Estado.tramoSeleccionado] = 0;
    Estado.avisoConstruccion = "Tramo " + (Estado.tramoSeleccionado + 1) + " retirado.";
  }

  function alternarRefuerzo() {
    if (!Estado.modoConstruccion || window.VDR.Pruebas.pruebaEnCurso()) return;
    if (Estado.plataformas[Estado.tramoSeleccionado] === CFG.VACIO) {
      Estado.avisoConstruccion = "Coloca una plataforma antes de agregar su refuerzo.";
      return;
    }
    Estado.refuerzos[Estado.tramoSeleccionado] = !Estado.refuerzos[Estado.tramoSeleccionado];
    var cap = window.VDR.Pruebas.capacidadTramo(Estado.tramoSeleccionado);
    Estado.avisoConstruccion =
      "Tramo " + (Estado.tramoSeleccionado + 1) + ": capacidad " + cap +
      " u. Costo total: " + costoPuente() + " cr.";
  }

  function haySuelo(x, z) {
    var margen = CFG.RADIO_CONSTRUCTOR * CFG.ESCALA_CONSTRUCTOR;
    if (Math.abs(x) + margen > CFG.MITAD_RIO + CFG.ANCHO_ORILLA + 0.001) return false;
    if (Math.abs(z) + margen > CFG.LARGO_MAPA / 2 + 0.001) return false;

    var desde = Math.max(x - margen, -CFG.MITAD_RIO);
    var hasta = Math.min(x + margen, CFG.MITAD_RIO);
    if (desde >= hasta - 0.001) return true;
    if (Math.abs(z) + margen > CFG.ANCHO_CAMINO / 2 + 0.001) return false;

    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      var toca = inicioTramo(i) < hasta - 0.001 && inicioTramo(i + 1) > desde + 0.001;
      if (toca && !tramoListo(i)) return false;
    }
    return true;
  }

  function tramoSostieneConstructor(numero) {
    var margen = CFG.RADIO_CONSTRUCTOR * CFG.ESCALA_CONSTRUCTOR;
    return (
      Estado.constructorX + margen > inicioTramo(numero) + 0.001 &&
      Estado.constructorX - margen < inicioTramo(numero + 1) - 0.001 &&
      Math.abs(Estado.constructorZ) < CFG.ANCHO_CAMINO / 2 + margen
    );
  }

  function actualizar(segundos) {
    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      if (Estado.plataformas[i] !== CFG.VACIO) {
        Estado.progresoTramos[i] = Math.min(
          1,
          Estado.progresoTramos[i] + segundos / CFG.DURACION_COLOCACION
        );
      }
    }
  }

  function actualizarVisuales() {
    var Pruebas = window.VDR.Pruebas;
    var largo = largoTramo();
    var enPrueba = Pruebas.pruebaEnCurso();
    var efFallo = Pruebas.efectoFallo();

    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      var nodo = nodosTramos[i];
      var matId = Estado.plataformas[i];

      if (matId !== CFG.VACIO) {
        nodo.raiz.visible = true;
        var aparicion = MathUtil.lerp(0.15, 1.0, Estado.progresoTramos[i]);
        var centroX = inicioTramo(i) + largo / 2;
        var hundimiento = Pruebas.hundimientoTramo(i);

        nodo.raiz.position.set(
          centroX,
          CFG.ALTURA_PUENTE - (CFG.GROSOR_PUENTE * aparicion) / 2 - hundimiento,
          0
        );
        nodo.raiz.scale.setScalar(aparicion);

        if (i === Estado.tramoFallido && efFallo > 0) {
          nodo.raiz.rotation.z = -MathUtil.degToRad(8) * efFallo;
          nodo.sesgado.matrix.identity();
          // Matriz de sesgado (shearX) equivalente a shearX(radians(10) * efectoFallo)
          nodo.sesgado.matrix.elements[4] = -Math.tan(MathUtil.degToRad(10) * efFallo);
        } else {
          nodo.raiz.rotation.z = 0;
          nodo.sesgado.matrix.identity();
        }
        nodo.sesgado.matrixWorldNeedsUpdate = true;

        nodo.cubierta.material = materialesPuente[matId];
        nodo.vigaNorte.material = materialesViga[matId];
        nodo.vigaSur.material = materialesViga[matId];
        nodo.refuerzo.visible = !!Estado.refuerzos[i];
        if (nodo.refuerzo.visible) {
          nodo.refuerzo.traverse(function (hijo) {
            if (hijo.isMesh) hijo.material = materialesViga[matId];
          });
        }
      } else {
        nodo.raiz.visible = false;
      }

      // Contornos guía
      var borde = bordesTramos[i];
      var recibeCarga = enPrueba && Pruebas.tramoRecibeCarga(i, Estado.vehiculoX);
      var visible =
        matId === CFG.VACIO ||
        (Estado.modoConstruccion && i === Estado.tramoSeleccionado) ||
        i === Estado.tramoFallido ||
        recibeCarga;

      borde.linea.visible = visible;
      if (visible) {
        var hexBorde = MathUtil.rgbHex(255, 218, 120);
        if (Estado.modoConstruccion && i === Estado.tramoSeleccionado) hexBorde = MathUtil.rgbHex(108, 245, 166);
        if (recibeCarga) hexBorde = MathUtil.rgbHex(120, 213, 255);
        if (i === Estado.tramoFallido) hexBorde = MathUtil.rgbHex(255, 108, 90);
        borde.mat.color.setHex(hexBorde);
      }
    }
  }

  return {
    inicializarEscena: inicializarEscena,
    inicializarDatos: inicializarDatos,
    alternarConstruccion: alternarConstruccion,
    seleccionarMaterial: seleccionarMaterial,
    seleccionarTramo: seleccionarTramo,
    colocarTramo: colocarTramo,
    quitarTramo: quitarTramo,
    alternarRefuerzo: alternarRefuerzo,
    inicioTramo: inicioTramo,
    largoTramo: largoTramo,
    tramoListo: tramoListo,
    puenteCompleto: puenteCompleto,
    costoPuente: costoPuente,
    nombreMaterial: nombreMaterial,
    costoMaterial: costoMaterial,
    colorMaterial: colorMaterial,
    colorMaterialCSS: colorMaterialCSS,
    haySuelo: haySuelo,
    tramoSostieneConstructor: tramoSostieneConstructor,
    actualizar: actualizar,
    actualizarVisuales: actualizarVisuales,
    obtenerMaterialPuente: function (m) {
      return materialesPuente[m];
    }
  };
})();
