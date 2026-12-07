/*
  MODELOS 3D DE VEHÍCULOS (equivalente a Vehiculos.pde)
  Construye Bicicleta (con ciclista pedaleando), Moto y Carro,
  con ruedas giratorias en torno a su eje local Z.
*/
window.VDR = window.VDR || {};

window.VDR.Vehiculos = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var App = window.VDR.App;
  var Ambiente = window.VDR.Ambiente;
  var MathUtil = window.VDR.Math;

  var raiz = null;
  var modelos = {};
  var ruedasPorTipo = {};
  var piernasPedal = [];

  function bloque(x, y, z, w, h, d, rgb, brillo, dureza) {
    var m = Ambiente.crearBloque(w, h, d, {
      color: MathUtil.rgbHex(rgb[0], rgb[1], rgb[2]),
      brillo: brillo !== undefined ? brillo : 150,
      dureza: dureza !== undefined ? dureza : 56
    });
    m.position.set(x, y, z);
    return m;
  }

  function barra(x1, y1, x2, y2, z, grosor, rgb, brillo, dureza) {
    var largo = MathUtil.dist2D(x1, y1, x2, y2);
    var m = Ambiente.crearBloque(largo, grosor, grosor, {
      color: MathUtil.rgbHex(rgb[0], rgb[1], rgb[2]),
      brillo: brillo !== undefined ? brillo : 120,
      dureza: dureza !== undefined ? dureza : 40
    });
    m.position.set((x1 + x2) / 2, (y1 + y2) / 2, z);
    m.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    return m;
  }

  function crearRueda(x, y, z, radio, ancho) {
    var grupo = new THREE.Group();
    grupo.position.set(x, y, z);

    var llantaGeom = new THREE.CylinderGeometry(radio, radio, ancho, 20);
    llantaGeom.rotateX(Math.PI / 2);
    var llantaMat = Ambiente.crearMaterial({
      color: MathUtil.rgbHex(30, 39, 46),
      brillo: 20,
      dureza: 8
    });
    var llanta = new THREE.Mesh(llantaGeom, llantaMat);
    llanta.castShadow = true;
    grupo.add(llanta);

    var rinGeom = new THREE.CylinderGeometry(radio * 0.5, radio * 0.5, ancho + 0.4, 16);
    rinGeom.rotateX(Math.PI / 2);
    var rinMat = Ambiente.crearMaterial({
      color: MathUtil.rgbHex(163, 184, 192),
      brillo: 90,
      dureza: 28
    });
    grupo.add(new THREE.Mesh(rinGeom, rinMat));

    // Cruces visibles para distinguir el giro de la rueda
    var matRayo = Ambiente.crearMaterial({
      color: MathUtil.rgbHex(211, 224, 227),
      brillo: 80,
      dureza: 20
    });
    var rayoH = new THREE.Mesh(new THREE.BoxGeometry(radio * 1.5, 1.8, ancho + 0.7), matRayo);
    var rayoV = new THREE.Mesh(new THREE.BoxGeometry(1.8, radio * 1.5, ancho + 0.7), matRayo);
    grupo.add(rayoH, rayoV);

    return grupo;
  }

  function crearPiloto(pedalea) {
    var piloto = new THREE.Group();
    piloto.add(bloque(-5, 48, 0, 11, 20, 13, [62, 127, 133], 18, 8));

    var cabeza = new THREE.Mesh(
      new THREE.SphereGeometry(6, 12, 10),
      Ambiente.crearMaterial({ color: MathUtil.rgbHex(222, 180, 148), brillo: 18, dureza: 8 })
    );
    cabeza.position.set(0, 63, 0);
    cabeza.castShadow = true;
    piloto.add(cabeza);

    var casco = new THREE.Mesh(
      new THREE.SphereGeometry(7, 12, 10),
      Ambiente.crearMaterial({ color: MathUtil.rgbHex(252, 197, 65), brillo: 60, dureza: 24 })
    );
    casco.position.set(0, 67, 0);
    casco.castShadow = true;
    piloto.add(casco);

    [-1, 1].forEach(function (lado) {
      piloto.add(barra(-4, 54, 18, 43, lado * 6, 4, [222, 180, 148], 18, 8));
      piloto.add(barra(-9, 38, 2, 25, lado * 5, 5, [51, 74, 105], 18, 8));

      if (pedalea) {
        var pantorrilla = Ambiente.crearBloque(1, 5, 5, {
          color: MathUtil.rgbHex(51, 74, 105),
          brillo: 18,
          dureza: 8
        });
        piloto.add(pantorrilla);
        piernasPedal.push({ mesh: pantorrilla, lado: lado });
      } else {
        piloto.add(barra(2, 25, -3, 17, lado * 5, 5, [51, 74, 105], 18, 8));
      }
    });

    return piloto;
  }

  function crearBicicleta() {
    var g = new THREE.Group();
    var r1 = crearRueda(-24, 11, 0, 11, 5);
    var r2 = crearRueda(24, 11, 0, 11, 5);
    ruedasPorTipo[CFG.BICICLETA] = [r1, r2];
    g.add(r1, r2);

    var tono = [232, 156, 54];
    g.add(barra(-24, 11, -9, 32, 0, 3, tono));
    g.add(barra(-9, 32, -3, 13, 0, 3, tono));
    g.add(barra(-3, 13, -24, 11, 0, 3, tono));
    g.add(barra(-9, 32, 15, 32, 0, 3, tono));
    g.add(barra(15, 32, -3, 13, 0, 3, tono));
    g.add(barra(15, 32, 24, 11, 0, 3, tono));
    g.add(barra(15, 32, 18, 43, 0, 3, [90, 110, 120]));
    g.add(bloque(-9, 35, 0, 15, 4, 10, [35, 45, 52]));
    g.add(bloque(18, 43, 0, 4, 3, 22, [40, 52, 60]));
    g.add(crearPiloto(true));
    return g;
  }

  function crearMoto() {
    var g = new THREE.Group();
    var r1 = crearRueda(-28, 13, 0, 13, 9);
    var r2 = crearRueda(28, 13, 0, 13, 9);
    ruedasPorTipo[CFG.MOTO] = [r1, r2];
    g.add(r1, r2);

    g.add(barra(-28, 13, 9, 23, 0, 5, [62, 76, 85]));
    g.add(barra(28, 13, 13, 37, 0, 5, [145, 168, 182]));
    g.add(bloque(0, 24, 0, 37, 14, 19, [66, 116, 202]));
    g.add(bloque(-11, 34, 0, 27, 5, 17, [33, 43, 53]));
    g.add(bloque(17, 41, 0, 4, 3, 26, [65, 82, 95]));
    g.add(bloque(24, 31, 0, 6, 8, 12, [252, 224, 140]));
    g.add(crearPiloto(false));
    return g;
  }

  function crearCarro() {
    var g = new THREE.Group();
    var listaRuedas = [];
    [-1, 1].forEach(function (lado) {
      var rTras = crearRueda(-30, 12, lado * 21, 12, 8);
      var rDel = crearRueda(30, 12, lado * 21, 12, 8);
      listaRuedas.push(rTras, rDel);
      g.add(rTras, rDel);
    });
    ruedasPorTipo[CFG.CARRO] = listaRuedas;

    g.add(bloque(0, 23, 0, 84, 20, 42, [224, 94, 77]));
    g.add(bloque(-5, 41, 0, 43, 18, 35, [204, 76, 66]));

    [-1, 1].forEach(function (lado) {
      g.add(bloque(-5, 43, lado * 18, 33, 11, 1, [145, 200, 218]));
      g.add(bloque(42.5, 23, lado * 12, 1, 7, 9, [255, 231, 163]));
      g.add(bloque(-42.5, 23, lado * 12, 1, 6, 9, [145, 42, 42]));
    });
    g.add(bloque(17, 43, 0, 1, 11, 31, [145, 200, 218]));
    g.add(bloque(-27, 43, 0, 1, 11, 31, [145, 200, 218]));
    return g;
  }

  function inicializar() {
    raiz = new THREE.Group();
    raiz.name = "Vehiculos";
    raiz.scale.setScalar(CFG.ESCALA_VEHICULO);
    raiz.visible = false;

    piernasPedal = [];
    modelos[CFG.BICICLETA] = crearBicicleta();
    modelos[CFG.MOTO] = crearMoto();
    modelos[CFG.CARRO] = crearCarro();

    raiz.add(modelos[CFG.BICICLETA], modelos[CFG.MOTO], modelos[CFG.CARRO]);
    App.scene.add(raiz);
  }

  function actualizarVisuales() {
    if (!raiz) return;
    raiz.visible = Estado.panelPruebas;
    if (!Estado.panelPruebas) return;

    var ef = window.VDR.Pruebas.efectoFallo();
    raiz.position.set(Estado.vehiculoX, CFG.ALTURA_PUENTE - 17 * ef, 0);
    raiz.rotation.z = -MathUtil.degToRad(12) * ef;

    [CFG.BICICLETA, CFG.MOTO, CFG.CARRO].forEach(function (tipo) {
      modelos[tipo].visible = tipo === Estado.vehiculoSeleccionado;
    });

    var ruedas = ruedasPorTipo[Estado.vehiculoSeleccionado] || [];
    for (var i = 0; i < ruedas.length; i++) {
      ruedas[i].rotation.z = -Estado.giroRuedas;
    }

    if (Estado.vehiculoSeleccionado === CFG.BICICLETA) {
      for (var j = 0; j < piernasPedal.length; j++) {
        var p = piernasPedal[j];
        var fase = Estado.giroRuedas * 0.5 + (p.lado < 0 ? Math.PI : 0);
        var pedalX = -3 + 6 * Math.cos(fase);
        var pedalY = 13 - 6 * Math.sin(fase);
        var x1 = 2;
        var y1 = 25;
        var largo = MathUtil.dist2D(x1, y1, pedalX, pedalY);
        p.mesh.position.set((x1 + pedalX) / 2, (y1 + pedalY) / 2, p.lado * 5);
        p.mesh.scale.set(largo, 1, 1);
        p.mesh.rotation.z = Math.atan2(pedalY - y1, pedalX - x1);
      }
    }
  }

  return {
    inicializar: inicializar,
    actualizarVisuales: actualizarVisuales
  };
})();
