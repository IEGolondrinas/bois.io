# BOIS Telemetry · v191
Generado: 13/12/2026, 12:12:25 · sesión de 01:15 · telemetría activa

## Equipo
- Navegador: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36
- GPU: ANGLE (AMD, AMD Radeon(TM) Graphics (0x0000164C) Direct3D11 vs_5_0 ps_5_0, D3D11)
- Pantalla: 1536×864 · ventana 990×554 · núcleos 12 · RAM ~4 GB · táctil: no
- Calidad: Alta · resolución efectiva 1.25 de máx. 1.25

## Rendimiento
- Frames medidos: 3557 (01:09 jugando) · FPS medio 50.9 · frame medio 19.6 ms
- Frame p50 ≤ 18 ms · p95 ≤ 50 ms · p99 ≤ 50 ms
- Frames ≥33 ms (menos de 30 FPS): 4.25 % · ≥50 ms: 0.25 % · tirones ≥120 ms: 3
- Peor frame: 534 ms en (0, -3) · poolrooms

| Estado | Frames | FPS medio | ≥33 ms |
|---|---:|---:|---:|
| vuelo | 2711 | 51 | 4.6 % |
| a pie | 660 | 50 | 3.6 % |
| poolrooms | 186 | 49 | 1.6 % |

Zonas más lentas (celdas de 40 m, centro x, z; ≥1 s de datos):

| Centro | FPS medio | ≥33 ms | Frames |
|---|---:|---:|---:|
| (20, -20) | 47 | 1.4 % | 140 |
| (20, 100) | 48 | 3.7 % | 433 |
| (340, -300) | 51 | 4.3 % | 70 |
| (340, -340) | 52 | 3.5 % | 289 |
| (260, -300) | 53 | 4.1 % | 367 |
| (20, 180) | 53 | 3.4 % | 298 |
| (300, 220) | 53 | 4.3 % | 350 |
| (60, 180) | 54 | 3.7 % | 191 |

## Grafo de escena y recursos Three.js
- Muestras: 12 · intervalo ~5 s · escenas: mundo, poolrooms
- Coste de cada recorrido del grafo: 6.7 ms (última muestra)
- Objetos: 1280 → 1361 · visibles 737 · ocultos 624
- Mallas: 1184 · instanciadas 612 · skinned 0 · luces 19
- Recursos únicos en escena: geometrías 557 · materiales 361 · texturas 86
- Diferencia renderer.info − grafo: -55 geometrías · 13 texturas (puede incluir cachés/recursos fuera de escena)
- renderer.info: geometrías 502 · texturas 99 · programas 66 · calls 344 · triángulos 993430
- Cambio última muestra: objetos 6 · geometrías 4 · materiales 4 · texturas 0 · renderer geo 58 · renderer tex 17
- Liberaciones observadas (acumuladas): geometrías 0 · materiales 0 · texturas 0 · render targets 2

### Raíces de escena con más objetos
| Raíz | Objetos | Visibles | Mallas | Geometrías | Materiales | Texturas |
|---|---:|---:|---:|---:|---:|---:|
| mundo:BOIS_LORE_ARCHITECTURE | 156 | 156 | 143 | 91 | 67 | 29 |
| mundo:Group#35203F7E | 95 | 95 | 70 | 58 | 30 | 4 |
| mundo:nightTrain | 58 | 0 | 51 | 40 | 19 | 1 |
| mundo:Group#68046C0D | 46 | 46 | 36 | 36 | 36 | 0 |
| mundo:BOIS_CITY_REMODEL | 34 | 34 | 30 | 25 | 25 | 13 |
| mundo:Group#2BC3E63D | 17 | 17 | 16 | 10 | 2 | 0 |
| mundo:Group#8A8C9FF4 | 15 | 0 | 10 | 8 | 4 | 1 |
| mundo:Group#3CA1BF24 | 15 | 0 | 13 | 12 | 12 | 1 |
| mundo:Group#1AB8E940 | 11 | 11 | 10 | 10 | 10 | 0 |
| mundo:Group#DD62F2B7 | 10 | 10 | 9 | 9 | 8 | 1 |
| mundo:Group#B6AABF56 | 9 | 9 | 8 | 8 | 8 | 0 |
| mundo:Group#23705696 | 9 | 9 | 8 | 8 | 8 | 0 |
| mundo:Group#030AE87C | 9 | 9 | 8 | 8 | 8 | 0 |
| mundo:Group#70F62562 | 9 | 9 | 8 | 8 | 7 | 0 |
| mundo:Group#2D138BEC | 9 | 9 | 8 | 8 | 7 | 0 |
| mundo:Group#E78C6A80 | 9 | 9 | 8 | 8 | 7 | 0 |
| poolrooms:Group#FB4B1686 | 6 | 6 | 4 | 4 | 4 | 0 |
| mundo:nightTrainTrack | 5 | 5 | 4 | 4 | 4 | 0 |

### Muestras de liberaciones (con origen)
- target · WebGLRenderTarget · bois-game.js:9074:27 bois-game.js:9040:7 bois-game.js:9064:4 bois-game.js:9232:26
- target · WebGLRenderTarget · bois-game.js:15103:71 bois-game.js:15136:25 bois-game.js:15145:28 bois-game.js:15162:6 bois-game.js:15187:49


### Altas y bajas de raíces de escena (con origen)
| Acción | Objeto | t |
|---|---|---:|
| add | SpotLight (SpotLight) · three.min.js:6:60830 bois-game.js:16065:21 bois-game.js:9019:244 bois-game.js:9219:5 | 0.7 |
| add | Object3D (Object3D) · three.min.js:6:60830 bois-game.js:16065:21 bois-game.js:9019:244 bois-game.js:9219:5 | 0.7 |
| add | SpotLight (SpotLight) · bois-game.js:9019:244 bois-game.js:9219:5 | 0.7 |
| add | Object3D (Object3D) · bois-game.js:9019:244 bois-game.js:9219:5 | 0.7 |
| add | SpotLight (SpotLight) · three.min.js:6:60830 bois-game.js:16065:21 bois-game.js:9019:244 bois-game.js:9219:5 | 0.7 |
| add | Object3D (Object3D) · three.min.js:6:60830 bois-game.js:16065:21 bois-game.js:9019:244 bois-game.js:9219:5 | 0.7 |
| add | Points (Points) · bois-game.js:9022:211 bois-game.js:9219:5 | 0.7 |
| add | Group (Group) · bois-game.js:9298:51 bois-game.js:9323:65 bois-game.js:10236:69 | 1.3 |
| add | Mesh (Mesh) · bois-game.js:8000:20 bois-game.js:8143:10 bois-game.js:6850:16 bois-game.js:6864:35 bois-game.js:10287:3 | 1.4 |
| add | nightTrainTrack (Group) · bois-game.js:14979:70 bois-game.js:15143:127 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 18.3 |
| add | nightTrain (Group) · bois-game.js:15045:72 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 18.4 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Mesh (Mesh) · bois-game.js:15072:227 bois-game.js:15144:24 bois-game.js:15162:6 bois-game.js:15187:49 bois-game.js:9948:77 | 19 |
| add | Group (Group) · bois-game.js:15672:14 bois-game.js:15703:17 bois-game.js:10011:101 | 68.1 |
Nota: los contadores no equivalen a bytes de VRAM. Los recursos fuera de la escena pueden estar cacheados; no implican por sí solos una fuga.

## Frames lentos ≥50 ms (últimos 9)
| t | ms | estado | x,z | calidad |
|---:|---:|---|---|---|
| 7.59 | 166.4 | a pie | 265,-316 | Alta |
| 13.9 | 100.1 | vuelo | 337,-322 | Alta |
| 13.9 | 99.9 | vuelo | 337,-322 | Alta |
| 13.99 | 67.1 | vuelo | 337,-322 | Alta |
| 18.38 | 133.3 | vuelo | 332,-311 | Alta |
| 24.71 | 99.9 | vuelo | 258,169 | Alta |
| 67.43 | 83.4 | a pie | 11,103 | Alta |
| 69.8 | 533.5 | poolrooms | 0,-3 | Alta |
| 69.92 | 99.9 | poolrooms | 0,-4 | Alta |

## Tareas largas del navegador ≥50 ms
| t | duración ms | atribución |
|---:|---:|---|
| -1.43 | 1450 | unknown · window |
| 0.68 | 109 | unknown · window |
| 1.31 | 1764 | unknown · window |
| 3.07 | 243 | unknown · window |
| 7.41 | 174 | unknown · window |
| 13.7 | 91 | unknown · window |
| 13.79 | 104 | unknown · window |
| 18.25 | 121 | unknown · window |
| 69.25 | 547 | unknown · window |
| 74.08 | 57 | unknown · window |

## Poolrooms · carga inicial
- Estado: ready · total 193.3 ms

| Fase | ms | Detalle |
|---|---:|---|
| geometry_generation | 7.7 | rooms=49 |
| texture_material_setup | 2.3 |  |
| mesh_build | 6.9 | meshes=69 |
| decor_geometry | 0.4 |  |
| water_fx | 19.6 |  |
| lighting_fx | 1.5 |  |
| build_complete | 38.4 | geometries=1 · textures=1 · programs=1 |
| gpu_compile | 109.7 |  |
| gpu_warmup | 45.2 | target=24x24 |
| complete | 193.3 | geometries=4 · textures=13 · programs=15 |

## Recursos
- Máximos vistos: 603 draw calls · 1,411,665 triángulos · 502 geometrías · 99 texturas · 66 programas · heap JS 100 MB
- Heap JS: 97 → 78 MB
- Geometrías/texturas: 232/59 (a los 10 s) → 502/99 (ahora)

| t | FPS | heap MB | geo | tex | calls | tris | (x, z) | estado |
|---:|---:|---:|---:|---:|---:|---:|---|---|
| 00:03 | 0 | 97 | 173 | 53 | 272 | 1199598 | (264, -309) | a pie |
| 00:08 | 52 | 82 | 232 | 59 | 327 | 1025508 | (269, -316) | a pie |
| 00:14 | 47 | 83 | 370 | 73 | 461 | 1402565 | (336, -322) | vuelo |
| 00:18 | 56 | 67 | 394 | 81 | 481 | 1338041 | (339, -321) | vuelo |
| 00:24 | 44 | 87 | 432 | 83 | 254 | 1059794 | (241, 114) | vuelo |
| 00:30 | 51 | 71 | 442 | 82 | 240 | 1049372 | (300, 226) | vuelo |
| 00:36 | 49 | 95 | 442 | 82 | 442 | 1078231 | (33, 180) | vuelo |
| 00:40 | 55 | 92 | 443 | 82 | 480 | 1031433 | (42, 178) | vuelo |
| 00:46 | 53 | 93 | 443 | 82 | 257 | 1233058 | (8, 291) | vuelo |
| 00:52 | 54 | 80 | 443 | 82 | 270 | 1268927 | (-120, 319) | vuelo |
| 00:58 | 49 | 100 | 444 | 82 | 486 | 1145931 | (-205, 149) | vuelo |
| 01:02 | 49 | 94 | 444 | 82 | 286 | 969840 | (21, 103) | vuelo |
| 01:08 | 42 | 80 | 496 | 98 | 50 | 18222 | (0, 0) | poolrooms |
| 01:14 | 53 | 78 | 502 | 99 | 260 | 974596 | (16, 102) | a pie |

## Errores y avisos de consola (0 distintos)
Ninguno registrado.

## Notas y marcas (0)
Ninguna.

## Cronología (últimos 6 de 6)
- 00:00 · telemetría · sesión iniciada · v191 · (264, -309)
- 00:07 · tirón · 166 ms · a pie · (265, -316)
- 00:14 · crecimiento de recursos · geometrías 232→370 · texturas 59→73 · (336, -322)
- 00:18 · tirón · 133 ms · vuelo · (332, -311)
- 00:24 · crecimiento de recursos · geometrías 232→432 · texturas 59→83 · (241, 114)
- 01:09 · tirón · 534 ms · poolrooms · (0, -3)