# Valle del Río | Constructor de Puentes 3D (Versión Web)

Port web modular en **HTML5, CSS3, JavaScript y Three.js (WebGL)** del proyecto original de Processing P3D. Conserva las mecánicas, campaña de 3 niveles, modo libre, texturas procedurales, iluminación/sombras, constructor animado y los **8 archivos de audio WAV originales**.

## Estructura modular de carpetas

```text
ValleDelRio_Web/
├── index.html                      # Punto de entrada web
├── css/
│   └── estilos.css                 # Interfaz 2D, paleta oficial y HUD responsivo (PC y móvil)
├── js/
│   ├── main.js                     # Ciclo principal requestAnimationFrame y arranque
│   ├── config/
│   │   └── constantes.js           # Medidas del mapa, física, costos, niveles y utilidades
│   ├── core/
│   │   ├── estado.js               # Estado centralizado de la simulación
│   │   ├── ambiente.js             # Cielo degradado, luz solar, sombras y brillo especular
│   │   ├── camara.js               # Cámara orbital con seguimiento suave (lerp)
│   │   ├── controles.js            # Teclado, ratón y gestos táctiles
│   │   └── audio.js                # Reproducción de los 8 WAV originales y silencio (M)
│   ├── graficos/
│   │   ├── texturas.js             # Generación procedural de texturas y carteles en Canvas
│   │   ├── escenario.js            # Río animado, orillas, carretera, apoyos y ejes (G)
│   │   ├── casas.js                # 4 modelos detallados de casas reutilizables
│   │   └── decoracion.js           # Lomas, pinos, vallas, rocas, conos y flores con viento
│   ├── entidades/
│   │   ├── constructor.js          # Personaje articulado y desplazamiento con colisión
│   │   ├── accionConstructor.js    # Animación de acercarse, transportar y colocar pieza
│   │   └── vehiculos.js            # Bicicleta (con pedaleo), Moto y Carro 3D
│   ├── mecanicas/
│   │   ├── construccion.js         # Tramos, refuerzos en espejo y sesgado (shearX) en fallos
│   │   ├── pruebas.js              # Simulación de carga y detección de tramo débil
│   │   └── juego.js                # Máquina de estados, niveles, pausa y resultados
│   └── ui/
│       └── interfaz.js             # Menús, HUD, editor, ayuda (3 pestañas) y opciones
├── assets/
│   └── audio/                      # 8 pistas WAV originales (valle.wav y 7 efectos)
└── herramientas/
    └── generador_qr.html           # Generador de QR PNG (900x900) para la entrega
```

## Cómo publicarlo gratis en 2 minutos (para que el QR abra directo)

### Opción 1: Netlify Drop (la más rápida, sin instalar nada)
1. Descomprime `ValleDelRio_Web.zip` en tu computadora.
2. Entra a [https://app.netlify.com/drop](https://app.netlify.com/drop).
3. Arrastra la carpeta `ValleDelRio_Web` completa al recuadro de la página.
4. En segundos te dará un enlace público `https://...netlify.app` (puedes cambiarle el nombre en *Site configuration > Change site name*).

### Opción 2: GitHub Pages (enlace permanente y profesional)
1. Crea un repositorio público en GitHub llamado `valle-del-rio`.
2. Sube todo el contenido que está **dentro** de `ValleDelRio_Web` (`index.html`, `css/`, `js/`, `assets/`, etc.) a la raíz del repositorio.
3. Ve a **Settings > Pages > Build and deployment > Branch: `main` / `/ (root)` > Save**.
4. En 1 minuto quedará activo en `https://TU_USUARIO.github.io/valle-del-rio/`.

## Cómo generar el nuevo código QR
1. Abre `herramientas/generador_qr.html` en tu navegador (o pásame tu enlace final en el chat).
2. Pega la URL pública (`https://...`) y descarga `QR_Descarga_ValleDelRio.png` (900 × 900 px) y `Enlace_descarga.txt`.
3. Reemplaza ambos archivos dentro de tu carpeta `04_Acceso_QR/` y prueba escanear el QR con tu celular antes de entregar.
