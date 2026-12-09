# BOIS.IO · Mundo libre (v191)

Mundo abierto explorable en 3D que corre en el navegador (`three.js r128`, sin dependencias externas).

## Jugar

- **Un solo archivo:** abre `dist/BOIS_IO.html` en el navegador. No necesita servidor ni internet. Mantén la carpeta `public/` junto a `dist/` (la música se carga desde `../public/assets/music/`); sin ella el juego funciona, pero en silencio.
- **Desde las fuentes:** ejecuta `npm start` (servidor Express en el puerto 3000) o `python3 -m http.server 8000` en esta carpeta y abre `http://localhost:8000/index.html`.

### Controles principales

- **Exploración y conducción:** `WASD`/Flechas moverte o conducir · `Shift` correr · `Espacio` saltar / subir al nadar / freno de mano · ratón mirar · `E` interactuar o subir/bajar del auto · `C` agacharse, vista interior/exterior o sumergirte · `R` radio · `F` sentarse frente al lago · `Z` acercar vista.
- **Cámara, guía y ambiente:** `P` abrir visor de cámara (`Mayús+P` captura y descarga PNG) · `V` álbum personal · `J` guía de exploración (lugares, hora y clima) · `M` mapa de la isla · `N` sonido · `U` sonidos de naturaleza · `O` estación verano/otoño · `H` hora del día · `[` / `]` sensibilidad del ratón · `Retroceso (Backspace)` salir de los Poolrooms. La **calidad gráfica**, el **grano cinematográfico** y el **desenfoque de movimiento** se ajustan desde `Configuración` en el menú principal.

## Guardado y copias de seguridad

Tu álbum personal, mapa explorado, posición y ajustes se guardan solo en el navegador (`localStorage`). Desde `Configuración` en el menú puedes exportar e importar una copia de seguridad (`.json`); la importación valida el archivo antes de aplicarlo.

## Estructura y orden de carga

Los módulos JavaScript comparten el ámbito global y `index.html` (así como `tools/build.py`) los carga en capas ordenadas:

1. **UI ligera (`js/ui/controls-panel.js`, `menu-modals.js`, `backup.js`):** controles del menú antes de iniciar Three.js.
2. **Motor y datos (`vendor/three.min.js`, `data/*.js`):** librería 3D local, geometría de isla, texturas y máscara de senderos.
3. **Mundo base (`js/01`–`js/21b`):** renderizador, materiales, relieve, construcciones, colisiones, vegetación, fauna, música adaptativa, cielo, iluminación, entrada del jugador, clima, parque de los cisnes, hierba, agua, calidad, Poolrooms, puente/torres y bucle principal.
4. **Sistemas del mundo y arranque (`js/24`–`js/37d`, `js/ui/menu-scene.js`):** visor y álbum, mapa/guía, auto/radio, vida de orilla, postal del lago, bandadas/botes/peces, atmósfera y sol, tren nocturno, sincronización del menú, arranque, depuración (`F8`) y telemetría local (`F9`).

> Al añadir o modificar módulos en `js/`, evita declarar identificadores globales duplicados con `const`/`let`/`class` en el nivel superior; encapsula siempre en IIFE o namespaces dedicados.

| Carpeta / archivo | Contenido |
|---|---|
| `index.html` | Página de desarrollo; carga los scripts en orden |
| `js/` | Código del juego, un archivo por sistema |
| `js/ui/` | Menú, pestañas y copia de seguridad |
| `data/` | Mallas y texturas incrustadas como datos |
| `vendor/` | three.js local |
| `dist/BOIS_IO.html` | Compilación autocontenida (generada) |
| `tools/` | Build, verificación y pruebas |
| `tests/` | Pruebas unitarias y de contrato (`node:test`) |

## Desarrollo y verificación

Requiere Python 3 y Node.js.

```
python3 tools/build.py        # regenera dist/BOIS_IO.html
python3 tools/verify.py       # sintaxis, IDs, builds reproducibles y tests en tools/
node --test tests/*.test.mjs  # suite completa de pruebas unitarias y de contrato
```

Herramientas de desarrollo (vuelo, puntos de mapa, monitor `F8`, telemetría `F9`): ocultas para los jugadores; se activan con `?dev` en la URL, `localStorage.setItem('bois_dev','1')` o haciendo 5 clics en la versión del menú, y se quitan con `localStorage.removeItem('bois_dev')`. La [guía de telemetría v191](docs/TELEMETRY_V191.md) explica las mediciones de recursos y el protocolo de pruebas.

El historial de versiones está en `CHANGELOG.md`.

## Privacidad y publicación

Consulta [la lista de revisión de privacidad](docs/PRIVACY_AND_DEPLOYMENT.md) antes de compartir una compilación o el repositorio.
