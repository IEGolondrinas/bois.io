# BOIS Telemetry · v191
Generado: 8/12/2026, 12:31:37 · sesión de 03:10 · telemetría activa

## Equipo
- Navegador: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
- GPU: ANGLE (AMD, AMD Radeon(TM) Graphics (0x0000164C) Direct3D11 vs_5_0 ps_5_0, D3D11)
- Pantalla: 1536×864 · ventana 990×554 · núcleos 12 · RAM ~4 GB · táctil: no
- Calidad: Alta · resolución efectiva 1.25 de máx. 1.25
- ⚠ La sesión anterior (8/12/2026, 12:28:23) terminó SIN cierre limpio: la pestaña estaba en segundo plano al final (lo habitual: el navegador la durmió o descartó para ahorrar memoria; no indica un fallo del juego). Su último informe está al final.

## Rendimiento
- Frames medidos: 6377 (01:55 jugando) · FPS medio 55.4 · frame medio 18.1 ms
- Frame p50 ≤ 18 ms · p95 ≤ 50 ms · p99 ≤ 50 ms
- Frames ≥33 ms (menos de 30 FPS): 1.14 % · ≥50 ms: 0.16 % · tirones ≥120 ms: 3
- Peor frame: 400 ms en (-241, -130) · película

| Estado | Frames | FPS medio | ≥33 ms |
|---|---:|---:|---:|
| película | 5036 | 56 | 1.1 % |
| vuelo | 1125 | 54 | 1.6 % |
| a pie | 216 | 59 | 0.9 % |

Zonas más lentas (celdas de 40 m, centro x, z; ≥1 s de datos):

| Centro | FPS medio | ≥33 ms | Frames |
|---|---:|---:|---:|
| (-380, 260) | 45 | 2.3 % | 87 |
| (-260, -140) | 56 | 1.1 % | 5036 |
| (420, -380) | 60 | 0.8 % | 248 |

## Grafo de escena y recursos Three.js
- Muestras: 20 · intervalo ~5 s · escenas: mundo, poolrooms
- Coste de cada recorrido del grafo: 9.6 ms (última muestra)
- Objetos: 1718 → 1194 · visibles 677 · ocultos 517
- Mallas: 963 · instanciadas 370 · skinned 0 · luces 17
- Recursos únicos en escena: geometrías 505 · materiales 347 · texturas 58
- Diferencia renderer.info − grafo: -114 geometrías · 14 texturas (puede incluir cachés/recursos fuera de escena)
- renderer.info: geometrías 391 · texturas 72 · programas 146 · calls 374 · triángulos 953663
- Cambio última muestra: objetos 0 · geometrías 0 · materiales 0 · texturas 0 · renderer geo 12 · renderer tex -1
- Liberaciones observadas (acumuladas): geometrías 321 · materiales 137 · texturas 17 · render targets 4

### Raíces de escena con más objetos
| Raíz | Objetos | Visibles | Mallas | Geometrías | Materiales | Texturas |
|---|---:|---:|---:|---:|---:|---:|
| mundo:Group#4796ACD7 | 86 | 86 | 62 | 50 | 29 | 3 |
| mundo:BOIS_CITY_REMODEL | 79 | 79 | 30 | 30 | 22 | 11 |
| mundo:Group#AB87F47E | 61 | 53 | 57 | 54 | 40 | 4 |
| mundo:nightTrain | 58 | 58 | 51 | 40 | 19 | 1 |
| mundo:Group#0E4A4613 | 52 | 1 | 45 | 32 | 27 | 1 |
| poolrooms:Group#6F594640 | 50 | 0 | 44 | 30 | 26 | 1 |
| mundo:Group#80BCEF85 | 34 | 34 | 10 | 10 | 10 | 0 |
| poolrooms:Group#CCF002C5 | 24 | 0 | 23 | 23 | 9 | 1 |
| mundo:Group#9B85842E | 17 | 17 | 12 | 9 | 6 | 1 |
| mundo:Group#A5442084 | 15 | 14 | 13 | 12 | 12 | 1 |
| mundo:Group#58720B6A | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#5321DF27 | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#E9963337 | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#FA84BF68 | 10 | 10 | 9 | 9 | 8 | 1 |
| mundo:Group#AA00270F | 7 | 7 | 6 | 6 | 5 | 0 |
| mundo:Group#C2554679 | 6 | 0 | 5 | 5 | 5 | 0 |
| mundo:nightTrainTrack | 5 | 5 | 4 | 4 | 4 | 0 |
| poolrooms:Group#C237F027 | 5 | 0 | 4 | 4 | 4 | 0 |

### Muestras de liberaciones (con origen)
- material · MeshStandardMaterial · bois-game.js:22779:66
- geometry · PlaneGeometry · bois-game.js:22779:66
- material · MeshBasicMaterial · bois-game.js:22779:66
- geometry · BoxGeometry · bois-game.js:22779:66
- material · MeshBasicMaterial · bois-game.js:22779:66
- geometry · BoxGeometry · bois-game.js:22779:66
- material · MeshStandardMaterial · bois-game.js:22779:66
- geometry · BoxGeometry · bois-game.js:22779:66
- material · MeshStandardMaterial · bois-game.js:22779:66
- geometry · BoxGeometry · bois-game.js:22779:66


### Altas y bajas de raíces de escena (con origen)
| Acción | Objeto | t |
|---|---|---:|
| add | PointLight (PointLight) · three.min.js:6:60830 bois-game.js:24647:21 bois-game.js:20513:11 bois-game.js:22049:5 bois-game.js:22244:38 | 1.9 |
| add | PointLight (PointLight) · three.min.js:6:60830 bois-game.js:24647:21 bois-game.js:20513:11 bois-game.js:22049:5 bois-game.js:22244:38 | 1.9 |
| add | DirectionalLight (DirectionalLight) · three.min.js:6:60830 bois-game.js:24647:21 bois-game.js:20513:11 bois-game.js:22049:5 bois-game.js:22244:38 | 1.9 |
| add | Object3D (Object3D) · three.min.js:6:60830 bois-game.js:24647:21 bois-game.js:20513:11 bois-game.js:22049:5 bois-game.js:22244:38 | 1.9 |
| add | filmHabitacion (Group) · bois-game.js:21145:11 bois-game.js:21911:69 bois-game.js:22245:43 | 14.2 |
| add | filmSalon (Group) · bois-game.js:21849:11 bois-game.js:21913:59 bois-game.js:22247:38 | 67.2 |
| remove | PointLight (PointLight) · bois-game.js:22817:13 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | PointLight (PointLight) · bois-game.js:22817:13 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | PointLight (PointLight) · bois-game.js:22817:13 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24647:21 bois-game.js:22817:13 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24647:21 bois-game.js:22817:13 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24647:21 bois-game.js:22817:13 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | DirectionalLight (DirectionalLight) · bois-game.js:22819:15 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | Object3D (Object3D) · bois-game.js:22819:15 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | DirectionalLight (DirectionalLight) · three.min.js:6:61237 bois-game.js:24647:21 bois-game.js:22819:15 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | Object3D (Object3D) · three.min.js:6:61237 bois-game.js:24647:21 bois-game.js:22819:15 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | filmHabitacion (Group) · bois-game.js:22735:70 bois-game.js:22826:34 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | filmSalon (Group) · bois-game.js:22735:70 bois-game.js:22826:34 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| remove | filmLago (Group) · bois-game.js:22735:70 bois-game.js:22826:34 bois-game.js:24109:57 bois-game.js:23437:68 | 164.1 |
| add | nightTrainTrack (Group) · bois-game.js:17895:9 bois-game.js:18051:35 bois-game.js:18073:6 bois-game.js:18098:49 bois-game.js:6219:77 | 179.6 |
| add | nightTrain (Group) · bois-game.js:17958:72 bois-game.js:18052:24 bois-game.js:18073:6 bois-game.js:18098:49 bois-game.js:6219:77 | 179.9 |
| add | Mesh (Mesh) · bois-game.js:17980:227 bois-game.js:18052:24 bois-game.js:18073:6 bois-game.js:18098:49 bois-game.js:6219:77 | 180.2 |
| add | Mesh (Mesh) · bois-game.js:17980:227 bois-game.js:18052:24 bois-game.js:18073:6 bois-game.js:18098:49 bois-game.js:6219:77 | 180.2 |
| add | Mesh (Mesh) · bois-game.js:17980:227 bois-game.js:18052:24 bois-game.js:18073:6 bois-game.js:18098:49 bois-game.js:6219:77 | 180.2 |
Nota: los contadores no equivalen a bytes de VRAM. Los recursos fuera de la escena pueden estar cacheados; no implican por sí solos una fuga.

## Frames lentos ≥50 ms (últimos 10)
| t | ms | estado | x,z | calidad | escena película |
|---:|---:|---|---|---|---:|
| 73.99 | 400 | película | -241,-130 | Alta | 1 |
| 74.06 | 50 | película | -241,-130 | Alta | 1 |
| 74.27 | 67 | película | -241,-130 | Alta | 1 |
| 118.38 | 50.3 | película | -241,-130 | Alta | 1 |
| 139.05 | 333.6 | película | -241,-130 | Alta | 1 |
| 146.69 | 50.1 | película | -241,-130 | Alta | 1 |
| 159.24 | 99.9 | película | -241,-130 | Alta | 1 |
| 161.97 | 66.8 | película | -241,-130 | Alta | 1 |
| 177.44 | 50 | vuelo | 73,117 | Alta | — |
| 179.89 | 233.3 | vuelo | -78,236 | Alta | — |

## Tareas largas del navegador ≥50 ms
| t | duración ms | atribución |
|---:|---:|---|
| 70.48 | 3043 | unknown · window |
| 73.58 | 403 | unknown · window |
| 179.64 | 239 | unknown · window |

## Poolrooms · carga inicial
- Estado: ready · total 536.5 ms

| Fase | ms | Detalle |
|---|---:|---|
| geometry_generation | 28.5 | rooms=49 |
| texture_material_setup | 4.6 |  |
| mesh_build | 9.7 | meshes=68 |
| decor_geometry | 1.5 |  |
| water_fx | 70.5 |  |
| lighting_fx | 1.3 |  |
| build_complete | 116.3 | geometries=1 · textures=1 · programs=1 |
| gpu_compile | 162.7 |  |
| gpu_warmup | 139.2 | target=24x24 |
| complete | 536.5 | geometries=56 · textures=29 · programs=29 |

## Recursos
- Máximos vistos: 374 draw calls · 1,147,887 triángulos · 506 geometrías · 75 texturas · 146 programas · heap JS 81 MB
- Heap JS: 62 → 77 MB
- Geometrías/texturas: 494/75 (a los 10 s) → 391/72 (ahora)

| t | FPS | heap MB | geo | tex | calls | tris | (x, z) | estado |
|---:|---:|---:|---:|---:|---:|---:|---|---|
| 01:14 | 0 | 68 | 487 | 75 | 257 | 809617 | (-241, -130) | película |
| 01:20 | 53 | 72 | 494 | 75 | 212 | 811355 | (-241, -130) | película |
| 01:30 | 51 | 70 | 506 | 75 | 146 | 777543 | (-241, -130) | película |
| 01:38 | 50 | 72 | 506 | 75 | 191 | 740820 | (-241, -130) | película |
| 01:48 | 60 | 74 | 506 | 75 | 144 | 391208 | (-241, -130) | película |
| 01:56 | 60 | 71 | 506 | 75 | 98 | 293118 | (-241, -130) | película |
| 02:06 | 60 | 72 | 506 | 75 | 158 | 146896 | (-241, -130) | película |
| 02:14 | 60 | 76 | 506 | 75 | 114 | 428506 | (-241, -130) | película |
| 02:24 | 58 | 75 | 506 | 75 | 89 | 299962 | (-241, -130) | película |
| 02:32 | 60 | 76 | 506 | 75 | 140 | 306636 | (-241, -130) | película |
| 02:42 | 59 | 76 | 506 | 73 | 52 | 124854 | (-241, -130) | película |
| 02:50 | 54 | 72 | 345 | 71 | 371 | 1147887 | (324, -264) | vuelo |
| 03:00 | 49 | 75 | 350 | 71 | 154 | 929605 | (-82, 246) | vuelo |
| 03:08 | 49 | 81 | 391 | 72 | 374 | 953663 | (-393, 268) | vuelo |

## Errores y avisos de consola (0 distintos)
Ninguno registrado.

## Notas y marcas (0)
Ninguna.

## Cronología (últimos 12 de 12)
- 00:00 · sesión anterior · terminó sin cierre limpio · (-241, -130)
- 00:00 · telemetría · sesión iniciada · v191 · (-241, -130)
- 01:13 · película · escena 1/12 · (-241, -130)
- 01:13 · clima · Despejado · (-241, -130)
- 01:13 · hora · Atardecer · (-241, -130)
- 01:13 · tirón · 400 ms · película · (-241, -130)
- 01:14 · fps bajo · 7 FPS · película · Alta · (-241, -130)
- 01:46 · clima · Automático · (-241, -130)
- 01:46 · hora · Automático · (-241, -130)
- 02:19 · tirón · 334 ms · película · (-241, -130)
- 02:46 · película · salió de la película · (408, -399)
- 02:59 · tirón · 233 ms · vuelo · (-78, 236)

## Historia (capítulo 0, 2 banderas)
car_intro=1 · scene1_complete=1

---
## Último informe de la sesión anterior (terminó sin cierre limpio)
# BOIS Telemetry · v191
Generado: 8/12/2026, 12:28:23 · sesión de 05:00 · telemetría activa

## Equipo
- Navegador: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
- GPU: ANGLE (AMD, AMD Radeon(TM) Graphics (0x0000164C) Direct3D11 vs_5_0 ps_5_0, D3D11)
- Pantalla: 1536×864 · ventana 990×554 · núcleos 12 · RAM ~4 GB · táctil: no
- Calidad: Alta · resolución efectiva 1.25 de máx. 1.25
- ⚠ La sesión anterior (8/12/2026, 12:23:13) terminó SIN cierre limpio: la pestaña estaba en segundo plano al final (lo habitual: el navegador la durmió o descartó para ahorrar memoria; no indica un fallo del juego). Su último informe está al final.

## Rendimiento
Sin frames medidos todavía (juega unos segundos con la partida iniciada).

## Tareas largas del navegador ≥50 ms
| t | duración ms | atribución |
|---:|---:|---|
| 24.55 | 8596 | unknown · window |
| 33.35 | 385 | unknown · window |
| 34.48 | 371 | unknown · window |
| 34.85 | 72 | unknown · window |
| 37.55 | 383 | unknown · window |

## Poolrooms · carga inicial
- Estado: ready · total 7993.5 ms

| Fase | ms | Detalle |
|---|---:|---|
| geometry_generation | 36.7 | rooms=49 |
| texture_material_setup | 3.5 |  |
| mesh_build | 13.9 | meshes=68 |
| decor_geometry | 1.2 |  |
| water_fx | 76.3 |  |
| lighting_fx | 1.4 |  |
| build_complete | 133.1 | geometries=1 · textures=1 · programs=1 |
| gpu_compile | 4195.2 |  |
| gpu_warmup | 3545.5 | target=24x24 |
| complete | 7993.5 | geometries=56 · textures=29 · programs=29 |

## Recursos
- Máximos vistos: 152 draw calls · 733,824 triángulos · 419 geometrías · 68 texturas · 80 programas · heap JS 97 MB
- Heap JS: 95 → 59 MB

## Errores y avisos de consola (0 distintos)
Ninguno registrado.

## Notas y marcas (0)
Ninguna.

## Cronología (últimos 2 de 2)
- 00:00 · sesión anterior · terminó sin cierre limpio · (-241, -130)
- 00:00 · telemetría · sesión iniciada · v191 · (-241, -130)

## Historia (capítulo 0, 2 banderas)
car_intro=1 · scene1_complete=1