/*
  ESCENARIO 3D (equivalente a Escenario.pde)
  Construye el río con flujo animado, ambas orillas (tierra, pasto,
  guarniciones, carretera, marcas viales), apoyos del puente, postes
  de advertencia y los ejes de referencia del constructor (tecla G).
*/
window.VDR = window.VDR || {};

window.VDR.Escenario = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var App = window.VDR.App;
  var Ambiente = window.VDR.Ambiente;
  var Texturas = window.VDR.Texturas;
  var MathUtil = window.VDR.Math;

  var texturaAguaInstancia = null;
  var lineasEspuma = [];
  var grupoEjes = null;

  function inicializar() {
    var grupo = new THREE.Group();
    grupo.name = "Escenario";
    App.grupos.escenario = grupo;
    App.scene.add(grupo);

    construirRio(grupo);
    construirOrilla(grupo, -1);
    construirOrilla(grupo, 1);
    construirApoyosYPostes(grupo);
    construirEjes();
  }

  function construirRio(grupo) {
    var largoVisual = CFG.LARGO_MAPA + CFG.EXTENSION_PAISAJE * 2;

    // Volumen profundo del río
    var fondoRio = Ambiente.crearBloque(CFG.MITAD_RIO * 2, 56, largoVisual, {
      color: MathUtil.rgbHex(48, 154, 183),
      brillo: 30,
      dureza: 12,
      castShadow: false,
      receiveShadow: true
    });
    fondoRio.position.set(0, -52, 0);
    grupo.add(fondoRio);

    // Superficie del agua con textura periódica animada
    texturaAguaInstancia = Texturas.clonarConRepeticion(
      Texturas.banco.agua,
      (CFG.MITAD_RIO * 2) / 128,
      largoVisual / 128
    );
    var geomAgua = new THREE.PlaneGeometry(CFG.MITAD_RIO * 2, largoVisual);
    var matAgua = Ambiente.crearMaterial({
      color: MathUtil.rgbHex(42, 139, 163),
      textura: texturaAguaInstancia,
      brillo: 150,
      dureza: 42
    });
    var meshAgua = new THREE.Mesh(geomAgua, matAgua);
    meshAgua.rotation.x = -Math.PI / 2;
    meshAgua.position.set(0, -23.8, 0);
    meshAgua.receiveShadow = true;
    grupo.add(meshAgua);

    // Líneas sutiles de espuma junto a ambas orillas
    var matEspuma = new THREE.LineBasicMaterial({
      color: MathUtil.rgbHex(176, 222, 212),
      transparent: true,
      opacity: 0.6
    });
    lineasEspuma = [];
    for (var z = -300; z <= 300; z += 60) {
      var gIzq = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-CFG.MITAD_RIO + 2, -23.4, 0),
        new THREE.Vector3(-CFG.MITAD_RIO + 6, -23.4, 22)
      ]);
      var lIzq = new THREE.Line(gIzq, matEspuma);
      lIzq.position.z = z;
      grupo.add(lIzq);
      lineasEspuma.push({ linea: lIzq, baseZ: z, dir: 1 });

      var gDer = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(CFG.MITAD_RIO - 6, -23.4, 0),
        new THREE.Vector3(CFG.MITAD_RIO - 2, -23.4, 18)
      ]);
      var lDer = new THREE.Line(gDer, matEspuma);
      lDer.position.z = z;
      grupo.add(lDer);
      lineasEspuma.push({ linea: lDer, baseZ: z, dir: -1 });
    }
  }

  function construirOrilla(grupo, lado) {
    var anchoVisual = CFG.ANCHO_ORILLA + CFG.EXTENSION_PAISAJE;
    var centroVisual = lado * (CFG.MITAD_RIO + anchoVisual / 2);
    var largoVisual = CFG.LARGO_MAPA + CFG.EXTENSION_PAISAJE * 2;

    // Bloque de tierra (cara superior en Y = 0)
    var texTierra = Texturas.clonarConRepeticion(
      Texturas.banco.tierra,
      anchoVisual / 96,
      largoVisual / 96
    );
    var tierra = Ambiente.crearBloque(anchoVisual, 80, largoVisual, {
      color: MathUtil.rgbHex(155, 119, 83),
      textura: texTierra,
      brillo: 12,
      dureza: 8,
      castShadow: false,
      receiveShadow: true
    });
    tierra.position.set(centroVisual, -40, 0);
    grupo.add(tierra);

    // Capa de pasto (cara superior en Y = +2)
    var texPasto = Texturas.clonarConRepeticion(
      Texturas.banco.pasto,
      anchoVisual / 96,
      largoVisual / 96
    );
    var pasto = Ambiente.crearBloque(anchoVisual, 4, largoVisual, {
      color: MathUtil.rgbHex(112, 162, 115),
      textura: texPasto,
      brillo: 16,
      dureza: 10,
      castShadow: false,
      receiveShadow: true
    });
    pasto.position.set(centroVisual, 0, 0);
    grupo.add(pasto);

    // Borde claro de concreto (cara superior en Y = +3)
    var texConcreto = Texturas.clonarConRepeticion(
      Texturas.banco.concreto,
      anchoVisual / 80,
      (CFG.ANCHO_CAMINO + 16) / 80
    );
    var borde = Ambiente.crearBloque(anchoVisual, 2, CFG.ANCHO_CAMINO + 16, {
      color: MathUtil.rgbHex(201, 204, 190),
      textura: texConcreto,
      brillo: 22,
      dureza: 10,
      castShadow: false,
      receiveShadow: true
    });
    borde.position.set(centroVisual, 2, 0);
    grupo.add(borde);

    // Carretera de asfalto (cara superior en Y = +5)
    var texAsfalto = Texturas.clonarConRepeticion(
      Texturas.banco.asfalto,
      anchoVisual / 80,
      CFG.ANCHO_CAMINO / 80
    );
    var asfalto = Ambiente.crearBloque(anchoVisual, 3, CFG.ANCHO_CAMINO, {
      color: MathUtil.rgbHex(64, 77, 85),
      textura: texAsfalto,
      brillo: 28,
      dureza: 14,
      castShadow: false,
      receiveShadow: true
    });
    asfalto.position.set(centroVisual, 3.5, 0);
    grupo.add(asfalto);

    // Marcas viales amarillas centrales y líneas blancas laterales
    var matAmarillo = Ambiente.crearMaterial({
      color: MathUtil.rgbHex(249, 210, 103),
      brillo: 15,
      dureza: 10
    });
    var geomMarca = new THREE.BoxGeometry(30, 0.6, 3);
    for (var paso = 25; paso < anchoVisual; paso += 64) {
      var marca = new THREE.Mesh(geomMarca, matAmarillo);
      marca.position.set(lado * (CFG.MITAD_RIO + paso), 5.3, 0);
      marca.receiveShadow = true;
      grupo.add(marca);
    }

    var matBlanco = Ambiente.crearMaterial({
      color: MathUtil.rgbHex(227, 235, 226),
      brillo: 15,
      dureza: 10
    });
    var geomLateral = new THREE.BoxGeometry(anchoVisual, 0.6, 2);
    [-42, 42].forEach(function (zPos) {
      var linea = new THREE.Mesh(geomLateral, matBlanco);
      linea.position.set(centroVisual, 5.3, zPos);
      linea.receiveShadow = true;
      grupo.add(linea);
    });
  }

  function construirApoyosYPostes(grupo) {
    var texApoyo = Texturas.clonarConRepeticion(Texturas.banco.concreto, 1, 2);
    [-1, 1].forEach(function (lado) {
      var apoyo = Ambiente.crearBloque(30, 30, 140, {
        color: MathUtil.rgbHex(187, 190, 180),
        textura: texApoyo,
        brillo: 24,
        dureza: 10
      });
      apoyo.position.set(lado * (CFG.MITAD_RIO + 15), -10, 0);
      grupo.add(apoyo);

      [-1, 1].forEach(function (borde) {
        var px = lado * (CFG.MITAD_RIO + 12);
        var pz = borde * 70;

        var poste = Ambiente.crearBloque(7, 36, 7, {
          color: MathUtil.rgbHex(245, 191, 66),
          brillo: 30,
          dureza: 14
        });
        poste.position.set(px, 18, pz);
        grupo.add(poste);

        [25, 12].forEach(function (fy) {
          var franja = Ambiente.crearBloque(7.3, 5, 7.3, {
            color: MathUtil.rgbHex(54, 64, 59),
            brillo: 20,
            dureza: 10
          });
          franja.position.set(px, fy, pz);
          grupo.add(franja);
        });
      });
    });
  }

  function construirEjes() {
    grupoEjes = new THREE.Group();
    grupoEjes.visible = false;

    function eje(dx, dy, dz, colorHex) {
      var geom = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(dx, dy, dz)
      ]);
      var mat = new THREE.LineBasicMaterial({ color: colorHex });
      return new THREE.Line(geom, mat);
    }

    grupoEjes.add(eje(100, 0, 0, 0xe14141));  // +X Rojo
    grupoEjes.add(eje(0, 100, 0, 0x23874b));  // +Y Verde (arriba)
    grupoEjes.add(eje(0, 0, 100, 0x2d64e6));  // +Z Azul
    App.scene.add(grupoEjes);
  }

  function actualizar() {
    // Flujo continuo del agua mediante coordenadas UV
    if (texturaAguaInstancia) {
      texturaAguaInstancia.offset.y = -(Estado.tiempoAmbiente * 0.1);
    }

    var flujo = (Estado.tiempoAmbiente * 8) % 30;
    for (var i = 0; i < lineasEspuma.length; i++) {
      var item = lineasEspuma[i];
      item.linea.position.z = item.baseZ + item.dir * flujo;
    }

    if (grupoEjes) {
      grupoEjes.visible = Estado.mostrarEjes;
      grupoEjes.position.set(Estado.constructorX, 8, Estado.constructorZ);
    }
  }

  return {
    inicializar: inicializar,
    actualizar: actualizar
  };
})();
