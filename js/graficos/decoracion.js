/*
  DECORACIÓN DEL VALLE (equivalente a Decoracion.pde)
  Agrupa casas, lomas lejanas, pinos, vallas perimetrales, rocas en el río,
  carteles de obra, conos viales y matas con flores animadas por el viento.
  Se oculta o muestra en conjunto con la tecla J.
*/
window.VDR = window.VDR || {};

window.VDR.Decoracion = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var App = window.VDR.App;
  var Ambiente = window.VDR.Ambiente;
  var Texturas = window.VDR.Texturas;
  var Casas = window.VDR.Casas;
  var MathUtil = window.VDR.Math;

  var matas = [];

  function crearCono(radioBase, radioArriba, alto, colorHex, emisivoHex) {
    var geom = new THREE.CylinderGeometry(radioArriba, radioBase, alto, 10);
    var mat = Ambiente.crearMaterial({
      color: colorHex,
      brillo: 12,
      dureza: 8,
      emisivo: emisivoHex || 0x000000
    });
    var mesh = new THREE.Mesh(geom, mat);
    mesh.position.y = alto / 2;
    mesh.castShadow = !emisivoHex;
    mesh.receiveShadow = true;
    return mesh;
  }

  function crearPino(x, z, tamano) {
    var pino = new THREE.Group();
    pino.position.set(x, 2, z);
    pino.scale.setScalar(tamano);

    var tronco = Ambiente.crearBloque(11, 60, 11, {
      color: MathUtil.rgbHex(120, 86, 56),
      textura: Texturas.banco.madera,
      brillo: 12,
      dureza: 8
    });
    tronco.position.y = 30;
    pino.add(tronco);

    for (var nivel = 0; nivel < 3; nivel++) {
      var copa = crearCono(
        38 - nivel * 8,
        0,
        45,
        MathUtil.rgbHex(48 + nivel * 8, 104 + nivel * 13, 83 + nivel * 7)
      );
      copa.position.y = 35 + nivel * 25 + 22.5;
      pino.add(copa);
    }
    return pino;
  }

  function crearCartelObra(x, z, esVelocidad) {
    var grupo = new THREE.Group();
    grupo.position.set(x, 0, z);

    var poste = Ambiente.crearBloque(7, 56, 7, {
      color: MathUtil.rgbHex(120, 91, 63),
      textura: Texturas.banco.madera,
      brillo: 12,
      dureza: 8
    });
    poste.position.y = 28;
    grupo.add(poste);

    var respaldo = Ambiente.crearBloque(52, 34, 5, {
      color: MathUtil.rgbHex(64, 82, 76),
      brillo: 15,
      dureza: 8
    });
    respaldo.position.y = 53;
    grupo.add(respaldo);

    var frenteGeom = new THREE.PlaneGeometry(50, 32);
    var frenteMat = Ambiente.crearMaterial({
      color: 0xf2ebd2,
      textura: esVelocidad ? Texturas.banco.cartelVelocidad : Texturas.banco.cartelObra,
      brillo: 15,
      dureza: 8
    });
    var frente = new THREE.Mesh(frenteGeom, frenteMat);
    frente.position.set(0, 53, 2.7);
    grupo.add(frente);

    return grupo;
  }

  function crearConoVial(x, z) {
    var grupo = new THREE.Group();
    grupo.position.set(x, 2, z);

    var base = Ambiente.crearBloque(20, 2, 20, {
      color: MathUtil.rgbHex(57, 66, 64),
      brillo: 15,
      dureza: 8
    });
    base.position.y = 1;
    grupo.add(base);

    var cuerpo = crearCono(9, 2, 23, MathUtil.rgbHex(232, 117, 46));
    cuerpo.position.y = 11.5;
    grupo.add(cuerpo);

    var banda = crearCono(6.3, 4.3, 6, MathUtil.rgbHex(243, 236, 210));
    banda.position.y = 13;
    grupo.add(banda);

    return grupo;
  }

  function inicializar() {
    var grupo = new THREE.Group();
    grupo.name = "Decoracion";
    App.grupos.decoracion = grupo;
    App.scene.add(grupo);

    // 1. Casas decorativas
    Casas.construirTodas(grupo);

    // 2. Lomas lejanas
    [-1, 1].forEach(function (lado) {
      for (var i = 0; i < 4; i++) {
        var altura = 170 + (i % 3) * 55;
        var loma = crearCono(
          290,
          0,
          altura,
          MathUtil.rgbHex(116 + i * 4, 151 + i * 3, 132 + i * 3),
          MathUtil.rgbHex(18, 26, 24)
        );
        loma.position.set(
          -930 + i * 620,
          2 + altura / 2,
          lado * (CFG.LARGO_MAPA / 2 + 700 + (i % 2) * 120)
        );
        grupo.add(loma);
      }
    });

    // 3. Pinos, vallas perimetrales, carteles y conos
    var colorValla = MathUtil.rgbHex(139, 104, 68);
    [-1, 1].forEach(function (lado) {
      [-1, 1].forEach(function (frente) {
        // Pinos fijos
        grupo.add(crearPino(lado * (CFG.MITAD_RIO + CFG.ANCHO_ORILLA + 90), frente * CFG.LARGO_MAPA * 0.35, 1.05));
        grupo.add(crearPino(lado * (CFG.MITAD_RIO + CFG.ANCHO_ORILLA + 90), frente * (CFG.LARGO_MAPA / 2 + 120), 1.2));
        grupo.add(crearPino(lado * (CFG.MITAD_RIO + CFG.ANCHO_ORILLA * 0.25), frente * (CFG.LARGO_MAPA / 2 + 115), 0.85));
        grupo.add(crearPino(lado * (CFG.MITAD_RIO + CFG.ANCHO_ORILLA * 0.70), frente * (CFG.LARGO_MAPA / 2 + 180), 1.1));
        grupo.add(crearPino(lado * (CFG.MITAD_RIO + CFG.ANCHO_ORILLA + 280), frente * (CFG.LARGO_MAPA / 2 + 320), 1.45));

        // Vallas de madera
        var zValla = frente * (CFG.LARGO_MAPA / 2 + 8);
        var tramoValla = (CFG.ANCHO_ORILLA - 60) / 6;
        for (var i = 0; i <= 6; i++) {
          var xPoste = lado * (CFG.MITAD_RIO + 30 + i * tramoValla);
          var poste = Ambiente.crearBloque(6, 36, 6, {
            color: colorValla,
            textura: Texturas.banco.madera,
            brillo: 12,
            dureza: 8
          });
          poste.position.set(xPoste, 18, zValla);
          grupo.add(poste);

          if (i < 6) {
            var centro = lado * (CFG.MITAD_RIO + 30 + (i + 0.5) * tramoValla);
            [24, 10].forEach(function (ry) {
              var riel = Ambiente.crearBloque(tramoValla, 4, 4, {
                color: colorValla,
                textura: Texturas.banco.madera,
                brillo: 12,
                dureza: 8
              });
              riel.position.set(centro, ry, zValla);
              grupo.add(riel);
            });
          }
        }

        // Carteles de obra y conos
        grupo.add(crearCartelObra(lado * (CFG.MITAD_RIO + CFG.ANCHO_ORILLA + 16), frente * 78, lado > 0));
        grupo.add(crearConoVial(lado * (CFG.MITAD_RIO + CFG.ANCHO_ORILLA + 8), frente * 62));
      });
    });

    // 4. Rocas sumergidas junto a las orillas
    var geomRoca = new THREE.SphereGeometry(1, 7, 5);
    [-1, 1].forEach(function (lado) {
      for (var i = 0; i < 10; i++) {
        var z = -CFG.LARGO_MAPA / 2 + 25 + (i * (CFG.LARGO_MAPA - 50)) / 9;
        if (Math.abs(z) < 85) continue;
        var matRoca = Ambiente.crearMaterial({
          color: MathUtil.rgbHex(137 + (i % 3) * 10, 145 + (i % 3) * 8, 135),
          brillo: 14,
          dureza: 8
        });
        var roca = new THREE.Mesh(geomRoca, matRoca);
        roca.position.set(lado * (CFG.MITAD_RIO - 28), -18, z);
        roca.scale.set(15 + (i % 3) * 2, 18, 12 + (i % 2) * 3);
        roca.castShadow = true;
        roca.receiveShadow = true;
        grupo.add(roca);
      }
    });

    // 5. Matas y flores animadas por el viento
    var matHoja = Ambiente.crearMaterial({ color: MathUtil.rgbHex(72, 113, 66), brillo: 10, dureza: 6 });
    var matFlor = Ambiente.crearMaterial({ color: MathUtil.rgbHex(241, 214, 119), brillo: 15, dureza: 8 });
    var geomTallo = new THREE.BoxGeometry(1.8, 9, 1.8);
    var geomFlor = new THREE.SphereGeometry(2.4, 6, 5);

    matas = [];
    [-1, 1].forEach(function (lado) {
      [-1, 1].forEach(function (frente) {
        for (var i = 0; i < 5; i++) {
          for (var fila = 0; fila < 3; fila++) {
            var x = lado * (CFG.MITAD_RIO + 65 + i * 64) + (Texturas.ruido2D(i * 1.7, fila + lado * 5 + 10) - 0.5) * 35;
            var z = frente * (120 + fila * 58) + (Texturas.ruido2D(fila * 2.1, i + frente * 4 + 10) - 0.5) * 30;

            var pivote = new THREE.Group();
            pivote.position.set(x, 2, z);

            var tallo1 = new THREE.Mesh(geomTallo, matHoja);
            tallo1.position.set(0, 4.5, 0);
            pivote.add(tallo1);

            var tallo2 = new THREE.Mesh(geomTallo, matHoja);
            tallo2.position.set(-3, 3.2, 1);
            tallo2.scale.set(0.9, 0.72, 0.9);
            tallo2.rotation.z = 0.25;
            pivote.add(tallo2);

            if ((i + fila) % 3 === 0) {
              var flor = new THREE.Mesh(geomFlor, matFlor);
              flor.position.set(0, 10, 0);
              pivote.add(flor);
            }

            grupo.add(pivote);
            matas.push({ pivote: pivote, x: x, z: z });
          }
        }
      });
    });
  }

  function actualizar() {
    if (!Estado.mostrarDetalles) return;
    var t = Estado.tiempoAmbiente;
    for (var i = 0; i < matas.length; i++) {
      var m = matas[i];
      m.pivote.rotation.z = Math.sin(t * 1.4 + m.x * 0.02 + m.z * 0.03) * 0.22;
    }
  }

  return {
    inicializar: inicializar,
    actualizar: actualizar
  };
})();
