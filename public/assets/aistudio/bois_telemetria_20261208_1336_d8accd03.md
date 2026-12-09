# BOIS Telemetry · v191
Generado: 8/12/2026, 13:36:22 · sesión de 04:29 · telemetría activa

## Equipo
- Navegador: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
- GPU: ANGLE (AMD, AMD Radeon(TM) Graphics (0x0000164C) Direct3D11 vs_5_0 ps_5_0, D3D11)
- Pantalla: 1536×864 · ventana 990×554 · núcleos 12 · RAM ~4 GB · táctil: no
- Calidad: Alta · resolución efectiva 1.25 de máx. 1.25
- ⚠ La sesión anterior (8/12/2026, 13:31:44) terminó SIN cierre limpio: la pestaña estaba en segundo plano al final (lo habitual: el navegador la durmió o descartó para ahorrar memoria; no indica un fallo del juego). Su último informe está al final.

## Rendimiento
- Frames medidos: 13966 (04:03 jugando) · FPS medio 57.4 · frame medio 17.4 ms
- Frame p50 ≤ 18 ms · p95 ≤ 18 ms · p99 ≤ 50 ms
- Frames ≥33 ms (menos de 30 FPS): 0.52 % · ≥50 ms: 0.02 % · tirones ≥120 ms: 1
- Peor frame: 383 ms en (408, -399) · a pie

| Estado | Frames | FPS medio | ≥33 ms |
|---|---:|---:|---:|
| auto | 7321 | 57 | 0.5 % |
| a pie | 5923 | 58 | 0.5 % |
| nadando | 722 | 58 | 0.7 % |

Zonas más lentas (celdas de 40 m, centro x, z; ≥1 s de datos):

| Centro | FPS medio | ≥33 ms | Frames |
|---|---:|---:|---:|
| (100, -140) | 49 | 2.6 % | 78 |
| (100, -220) | 51 | 0 % | 64 |
| (100, -340) | 52 | 0.3 % | 324 |
| (140, -220) | 52 | 2.2 % | 317 |
| (60, -60) | 52 | 0.9 % | 337 |
| (100, -180) | 53 | 1.7 % | 597 |
| (420, -380) | 55 | 0.8 % | 252 |
| (260, -340) | 55 | 4.1 % | 344 |

## Grafo de escena y recursos Three.js
- Muestras: 42 · intervalo ~5 s · escenas: mundo, poolrooms
- Coste de cada recorrido del grafo: 8.8 ms (última muestra)
- Objetos: 1110 → 1185 · visibles 579 · ocultos 606
- Mallas: 954 · instanciadas 371 · skinned 0 · luces 17
- Recursos únicos en escena: geometrías 500 · materiales 348 · texturas 59
- Diferencia renderer.info − grafo: -123 geometrías · 14 texturas (puede incluir cachés/recursos fuera de escena)
- renderer.info: geometrías 377 · texturas 73 · programas 125 · calls 138 · triángulos 889858
- Cambio última muestra: objetos 0 · geometrías 0 · materiales 0 · texturas 0 · renderer geo 0 · renderer tex 0
- Liberaciones observadas (acumuladas): geometrías 322 · materiales 138 · texturas 17 · render targets 5

### Raíces de escena con más objetos
| Raíz | Objetos | Visibles | Mallas | Geometrías | Materiales | Texturas |
|---|---:|---:|---:|---:|---:|---:|
| mundo:Group#F73D7A3A | 86 | 86 | 62 | 50 | 29 | 3 |
| mundo:BOIS_CITY_REMODEL | 81 | 81 | 32 | 32 | 22 | 11 |
| mundo:Group#D20BA239 | 61 | 48 | 57 | 54 | 40 | 4 |
| mundo:nightTrain | 58 | 0 | 51 | 40 | 19 | 1 |
| mundo:Group#B4F2D6EC | 52 | 1 | 45 | 32 | 27 | 1 |
| poolrooms:Group#182AD5C9 | 50 | 0 | 44 | 30 | 26 | 1 |
| mundo:Group#F1E96F8E | 34 | 34 | 10 | 10 | 10 | 0 |
| poolrooms:Group#199BA391 | 24 | 0 | 23 | 23 | 9 | 1 |
| mundo:Group#05963CFF | 17 | 0 | 12 | 9 | 6 | 1 |
| mundo:Group#01B3B9D9 | 15 | 0 | 13 | 12 | 12 | 1 |
| mundo:Group#65A13666 | 10 | 10 | 9 | 9 | 8 | 1 |
| mundo:Group#65406EAA | 9 | 9 | 8 | 8 | 7 | 0 |
| mundo:Group#F1AA6A05 | 9 | 9 | 8 | 8 | 7 | 0 |
| mundo:Group#46B15627 | 9 | 9 | 8 | 8 | 7 | 0 |
| mundo:Group#F4A6D479 | 7 | 7 | 6 | 6 | 5 | 0 |
| mundo:Group#5DFF97C4 | 6 | 0 | 5 | 5 | 5 | 0 |
| mundo:nightTrainTrack | 5 | 5 | 4 | 4 | 4 | 0 |
| poolrooms:Group#D8BF5204 | 5 | 0 | 4 | 4 | 4 | 0 |

### Muestras de liberaciones (con origen)
- geometry · PlaneGeometry · bois-game.js:23075:66
- material · MeshStandardMaterial · bois-game.js:23075:66
- geometry · PlaneGeometry · bois-game.js:23075:66
- material · MeshBasicMaterial · bois-game.js:23075:66
- geometry · BoxGeometry · bois-game.js:23075:66
- material · MeshBasicMaterial · bois-game.js:23075:66
- geometry · BoxGeometry · bois-game.js:23075:66
- material · MeshStandardMaterial · bois-game.js:23075:66
- geometry · BoxGeometry · bois-game.js:23075:66
- material · MeshStandardMaterial · bois-game.js:23075:66


### Altas y bajas de raíces de escena (con origen)
| Acción | Objeto | t |
|---|---|---:|
| add | PointLight (PointLight) · three.min.js:6:60830 bois-game.js:24958:21 bois-game.js:20809:11 bois-game.js:22532:15 | 1.2 |
| add | DirectionalLight (DirectionalLight) · three.min.js:6:60830 bois-game.js:24958:21 bois-game.js:20809:11 bois-game.js:22532:15 | 1.2 |
| add | Object3D (Object3D) · three.min.js:6:60830 bois-game.js:24958:21 bois-game.js:20809:11 bois-game.js:22532:15 | 1.2 |
| add | filmLago (Group) · bois-game.js:21614:11 bois-game.js:22208:57 bois-game.js:22539:37 | 9 |
| add | filmHabitacion (Group) · bois-game.js:21441:11 bois-game.js:22207:69 bois-game.js:22541:43 | 9.4 |
| add | filmSalon (Group) · bois-game.js:22145:11 bois-game.js:22209:59 bois-game.js:22543:38 | 10.1 |
| remove | PointLight (PointLight) · bois-game.js:23113:13 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | PointLight (PointLight) · bois-game.js:23113:13 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | PointLight (PointLight) · bois-game.js:23113:13 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24958:21 bois-game.js:23113:13 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24958:21 bois-game.js:23113:13 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24958:21 bois-game.js:23113:13 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | DirectionalLight (DirectionalLight) · bois-game.js:23115:15 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | Object3D (Object3D) · bois-game.js:23115:15 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | DirectionalLight (DirectionalLight) · three.min.js:6:61237 bois-game.js:24958:21 bois-game.js:23115:15 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | Object3D (Object3D) · three.min.js:6:61237 bois-game.js:24958:21 bois-game.js:23115:15 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | filmHabitacion (Group) · bois-game.js:23031:70 bois-game.js:23122:34 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | filmSalon (Group) · bois-game.js:23031:70 bois-game.js:23122:34 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| remove | filmLago (Group) · bois-game.js:23031:70 bois-game.js:23122:34 bois-game.js:24411:57 menu-scene.js:99:21 | 10.7 |
| add | nightTrainTrack (Group) · bois-game.js:18168:28 bois-game.js:18332:127 bois-game.js:18354:6 bois-game.js:18379:49 bois-game.js:6358:77 | 32.6 |
| add | nightTrain (Group) · bois-game.js:18234:72 bois-game.js:18333:24 bois-game.js:18354:6 bois-game.js:18379:49 bois-game.js:6358:77 | 32.6 |
| add | Mesh (Mesh) · bois-game.js:18261:227 bois-game.js:18333:24 bois-game.js:18354:6 bois-game.js:18379:49 bois-game.js:6358:77 | 33.2 |
| add | Mesh (Mesh) · bois-game.js:18261:227 bois-game.js:18333:24 bois-game.js:18354:6 bois-game.js:18379:49 bois-game.js:6358:77 | 33.2 |
| add | Mesh (Mesh) · bois-game.js:18261:227 bois-game.js:18333:24 bois-game.js:18354:6 bois-game.js:18379:49 bois-game.js:6358:77 | 33.2 |
Nota: los contadores no equivalen a bytes de VRAM. Los recursos fuera de la escena pueden estar cacheados; no implican por sí solos una fuga.

## Frames lentos ≥50 ms (últimos 3)
| t | ms | estado | x,z | calidad | escena película |
|---:|---:|---|---|---|---:|
| 18.06 | 383.3 | a pie | 408,-399 | Alta | — |
| 18.15 | 50 | a pie | 408,-399 | Alta | — |
| 129.17 | 66.1 | auto | 61,107 | Alta | — |

## Tareas largas del navegador ≥50 ms
| t | duración ms | atribución |
|---:|---:|---|
| 0.67 | 109 | unknown · window |
| 0.79 | 262 | unknown · window |
| 1.07 | 110 | unknown · window |
| 1.25 | 7736 | unknown · window |
| 10.7 | 6764 | unknown · window |
| 17.47 | 88 | unknown · window |
| 17.67 | 390 | unknown · window |
| 129.1 | 63 | unknown · window |

## Poolrooms · carga inicial
- Estado: ready · total 525.3 ms

| Fase | ms | Detalle |
|---|---:|---|
| geometry_generation | 12.9 | rooms=49 |
| texture_material_setup | 3 |  |
| mesh_build | 4.6 | meshes=68 |
| decor_geometry | 0.3 |  |
| water_fx | 22.2 |  |
| lighting_fx | 1.4 |  |
| build_complete | 44.6 | geometries=1 · textures=1 · programs=1 |
| gpu_compile | 262.5 |  |
| gpu_warmup | 109.7 | target=24x24 |
| complete | 525.3 | geometries=56 · textures=29 · programs=29 |

## Recursos
- Máximos vistos: 389 draw calls · 1,082,657 triángulos · 484 geometrías · 84 texturas · 125 programas · heap JS 126 MB
- Heap JS: 126 → 68 MB
- Geometrías/texturas: 319/67 (a los 10 s) → 377/73 (ahora)

| t | FPS | heap MB | geo | tex | calls | tris | (x, z) | estado |
|---:|---:|---:|---:|---:|---:|---:|---|---|
| 00:18 | 0 | 86 | 484 | 82 | 328 | 882387 | (408, -399) | a pie |
| 00:34 | 59 | 61 | 334 | 69 | 102 | 520300 | (313, -407) | a pie |
| 00:54 | 57 | 64 | 365 | 68 | 251 | 977900 | (224, -298) | a pie |
| 01:12 | 50 | 68 | 368 | 68 | 304 | 694908 | (119, -206) | a pie |
| 01:32 | 57 | 61 | 368 | 68 | 244 | 822162 | (42, -118) | a pie |
| 01:50 | 60 | 66 | 369 | 68 | 247 | 687187 | (-3, 15) | a pie |
| 02:16 | 60 | 63 | 376 | 73 | 182 | 838260 | (156, 160) | auto |
| 02:36 | 58 | 62 | 376 | 73 | 325 | 778235 | (91, 164) | auto |
| 02:54 | 58 | 64 | 376 | 73 | 252 | 755103 | (23, 65) | auto |
| 03:12 | 55 | 70 | 376 | 73 | 295 | 777988 | (39, -56) | auto |
| 03:32 | 53 | 70 | 377 | 73 | 221 | 1043784 | (142, -245) | auto |
| 03:50 | 50 | 61 | 377 | 73 | 225 | 972794 | (97, -342) | auto |
| 04:10 | 60 | 60 | 377 | 73 | 191 | 853038 | (-124, -305) | auto |
| 04:28 | 60 | 65 | 377 | 73 | 138 | 889858 | (-108, -301) | a pie |

## Errores y avisos de consola (0 distintos)
Ninguno registrado.

## Notas y marcas (0)
Ninguna.

## Cronología (últimos 5 de 5)
- 00:00 · sesión anterior · terminó sin cierre limpio · (3, 66)
- 00:00 · telemetría · sesión iniciada · v191 · (3, 66)
- 00:18 · tirón · 383 ms · a pie · (408, -399)
- 00:18 · fps bajo · 16 FPS · a pie · Alta · (408, -399)
- 02:08 · clima · Lluvia · (58, 103)

## Historia (capítulo 0, 1 banderas)
car_intro=1

---
## Último informe de la sesión anterior (terminó sin cierre limpio)
# BOIS Telemetry · v191
Generado: 8/12/2026, 13:31:44 · sesión de 17:03 · telemetría activa

## Equipo
- Navegador: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
- GPU: ANGLE (AMD, AMD Radeon(TM) Graphics (0x0000164C) Direct3D11 vs_5_0 ps_5_0, D3D11)
- Pantalla: 1536×864 · ventana 990×554 · núcleos 12 · RAM ~4 GB · táctil: no
- Calidad: Alta · resolución efectiva 1.25 de máx. 1.25
- ⚠ La sesión anterior (8/12/2026, 13:14:33) terminó SIN cierre limpio: la pestaña estaba en segundo plano al final (lo habitual: el navegador la durmió o descartó para ahorrar memoria; no indica un fallo del juego). Su último informe está al final.

## Rendimiento
- Frames medidos: 9185 (02:49 jugando) · FPS medio 54.2 · frame medio 18.4 ms
- Frame p50 ≤ 18 ms · p95 ≤ 50 ms · p99 ≤ 50 ms
- Frames ≥33 ms (menos de 30 FPS): 0.77 % · ≥50 ms: 0.13 % · tirones ≥120 ms: 8
- Peor frame: 984 ms en (407, -399) · a pie

| Estado | Frames | FPS medio | ≥33 ms |
|---|---:|---:|---:|
| auto | 7437 | 54 | 0.8 % |
| a pie | 1496 | 54 | 0.6 % |
| película | 252 | 55 | 2.4 % |

Zonas más lentas (celdas de 40 m, centro x, z; ≥1 s de datos):

| Centro | FPS medio | ≥33 ms | Frames |
|---|---:|---:|---:|
| (420, -380) | 42 | 2.8 % | 324 |
| (-20, -100) | 45 | 1.2 % | 84 |
| (100, -180) | 49 | 1.6 % | 125 |
| (60, -140) | 49 | 3.1 % | 131 |
| (-20, -140) | 50 | 1.4 % | 360 |
| (340, -300) | 51 | 1.4 % | 71 |
| (420, -340) | 52 | 1.4 % | 71 |
| (-100, -180) | 52 | 1 % | 808 |

## Grafo de escena y recursos Three.js
- Muestras: 29 · intervalo ~5 s · escenas: mundo, poolrooms
- Coste de cada recorrido del grafo: 9.8 ms (última muestra)
- Objetos: 1708 → 1184 · visibles 596 · ocultos 588
- Mallas: 953 · instanciadas 370 · skinned 0 · luces 17
- Recursos únicos en escena: geometrías 499 · materiales 347 · texturas 58
- Diferencia renderer.info − grafo: -115 geometrías · 12 texturas (puede incluir cachés/recursos fuera de escena)
- renderer.info: geometrías 384 · texturas 70 · programas 123 · calls 129 · triángulos 686373
- Cambio última muestra: objetos 0 · geometrías 0 · materiales 0 · texturas 0 · renderer geo 0 · renderer tex 0
- Liberaciones observadas (acumuladas): geometrías 321 · materiales 137 · texturas 17 · render targets 5

### Raíces de escena con más objetos
| Raíz | Objetos | Visibles | Mallas | Geometrías | Materiales | Texturas |
|---|---:|---:|---:|---:|---:|---:|
| mundo:Group#B5D3E71B | 86 | 86 | 62 | 50 | 29 | 3 |
| mundo:BOIS_CITY_REMODEL | 81 | 81 | 32 | 32 | 22 | 11 |
| mundo:Group#53F71012 | 61 | 48 | 57 | 54 | 40 | 4 |
| mundo:nightTrain | 58 | 39 | 51 | 40 | 19 | 1 |
| mundo:Group#BBBE3C27 | 52 | 1 | 45 | 32 | 27 | 1 |
| poolrooms:Group#D46797F2 | 50 | 0 | 44 | 30 | 26 | 1 |
| mundo:Group#1C745AC2 | 34 | 34 | 10 | 10 | 10 | 0 |
| poolrooms:Group#90C68D53 | 24 | 0 | 23 | 23 | 9 | 1 |
| mundo:Group#0725E557 | 17 | 0 | 12 | 9 | 6 | 1 |
| mundo:Group#1A7706F0 | 15 | 0 | 13 | 12 | 12 | 1 |
| mundo:Group#D2DAD5C7 | 10 | 10 | 9 | 9 | 8 | 1 |
| mundo:Group#3E73E1E7 | 9 | 9 | 8 | 8 | 7 | 0 |
| mundo:Group#7FF6FC55 | 9 | 9 | 8 | 8 | 7 | 0 |
| mundo:Group#5D52161C | 9 | 9 | 8 | 8 | 7 | 0 |
| mundo:Group#AF9A3C1D | 7 | 7 | 6 | 6 | 5 | 0 |
| mundo:Group#025934F7 | 6 | 0 | 5 | 5 | 5 | 0 |
| mundo:nightTrainTrack | 5 | 5 | 4 | 4 | 4 | 0 |
| poolrooms:Group#A3B98D60 | 5 | 0 | 4 | 4 | 4 | 0 |

### Muestras de liberaciones (con origen)
- geometry · PlaneGeometry · bois-game.js:22896:66
- material · MeshStandardMaterial · bois-game.js:22896:66
- geometry · PlaneGeometry · bois-game.js:22896:66
- material · MeshBasicMaterial · bois-game.js:22896:66
- geometry · BoxGeometry · bois-game.js:22896:66
- material · MeshBasicMaterial · bois-game.js:22896:66
- geometry · BoxGeometry · bois-game.js:22896:66
- material · MeshStandardMaterial · bois-game.js:22896:66
- geometry · BoxGeometry · bois-game.js:22896:66
- material · MeshStandardMaterial · bois-game.js:22896:66


### Altas y bajas de raíces de escena (con origen)
| Acción | Objeto | t |
|---|---|---:|
| add | PointLight (PointLight) · three.min.js:6:60830 bois-game.js:24779:21 bois-game.js:20630:11 bois-game.js:22353:15 | 8.9 |
| add | DirectionalLight (DirectionalLight) · three.min.js:6:60830 bois-game.js:24779:21 bois-game.js:20630:11 bois-game.js:22353:15 | 8.9 |
| add | Object3D (Object3D) · three.min.js:6:60830 bois-game.js:24779:21 bois-game.js:20630:11 bois-game.js:22353:15 | 8.9 |
| add | filmLago (Group) · bois-game.js:21435:11 bois-game.js:22029:57 bois-game.js:22360:37 | 26.3 |
| add | filmHabitacion (Group) · bois-game.js:21262:11 bois-game.js:22028:69 bois-game.js:22362:43 | 42.4 |
| add | filmSalon (Group) · bois-game.js:21966:11 bois-game.js:22030:59 bois-game.js:22364:38 | 52.1 |
| remove | PointLight (PointLight) · bois-game.js:22934:13 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | PointLight (PointLight) · bois-game.js:22934:13 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | PointLight (PointLight) · bois-game.js:22934:13 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24779:21 bois-game.js:22934:13 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24779:21 bois-game.js:22934:13 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24779:21 bois-game.js:22934:13 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | DirectionalLight (DirectionalLight) · bois-game.js:22936:15 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | Object3D (Object3D) · bois-game.js:22936:15 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | DirectionalLight (DirectionalLight) · three.min.js:6:61237 bois-game.js:24779:21 bois-game.js:22936:15 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | Object3D (Object3D) · three.min.js:6:61237 bois-game.js:24779:21 bois-game.js:22936:15 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | filmHabitacion (Group) · bois-game.js:22852:70 bois-game.js:22943:34 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | filmSalon (Group) · bois-game.js:22852:70 bois-game.js:22943:34 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| remove | filmLago (Group) · bois-game.js:22852:70 bois-game.js:22943:34 bois-game.js:24232:57 bois-game.js:23557:65 | 76.9 |
| add | nightTrainTrack (Group) · bois-game.js:17989:28 bois-game.js:18153:127 bois-game.js:18175:6 bois-game.js:18200:49 bois-game.js:6253:77 | 103.1 |
| add | nightTrain (Group) · bois-game.js:18055:72 bois-game.js:18154:24 bois-game.js:18175:6 bois-game.js:18200:49 bois-game.js:6253:77 | 103.2 |
| add | Mesh (Mesh) · bois-game.js:18082:227 bois-game.js:18154:24 bois-game.js:18175:6 bois-game.js:18200:49 bois-game.js:6253:77 | 103.9 |
| add | Mesh (Mesh) · bois-game.js:18082:227 bois-game.js:18154:24 bois-game.js:18175:6 bois-game.js:18200:49 bois-game.js:6253:77 | 103.9 |
| add | Mesh (Mesh) · bois-game.js:18082:227 bois-game.js:18154:24 bois-game.js:18175:6 bois-game.js:18200:49 bois-game.js:6253:77 | 103.9 |
Nota: los contadores no equivalen a bytes de VRAM. Los recursos fuera de la escena pueden estar cacheados; no implican por sí solos una fuga.

## Frames lentos ≥50 ms (últimos 12)
| t | ms | estado | x,z | calidad | escena película |
|---:|---:|---|---|---|---:|
| 85.06 | 116.7 | a pie | 408,-399 | Alta | — |
| 86.28 | 300 | a pie | 407,-399 | Alta | — |
| 87.27 | 333.3 | a pie | 407,-399 | Alta | — |
| 87.28 | 983.6 | a pie | 407,-399 | Alta | — |
| 89.45 | 316.6 | a pie | 403,-398 | Alta | — |
| 92.53 | 583.6 | a pie | 382,-397 | Alta | — |
| 100.63 | 50.1 | auto | 403,-352 | Alta | — |
| 103.25 | 166.4 | auto | 397,-343 | Alta | — |
| 103.39 | 66.7 | auto | 397,-343 | Alta | — |
| 170.28 | 150 | auto | 2,-98 | Alta | — |
| 171.17 | 400 | auto | -6,-104 | Alta | — |
| 203.51 | 82.8 | auto | -96,-167 | Alta | — |

## Tareas largas del navegador ≥50 ms
| t | duración ms | atribución |
|---:|---:|---|
| 51.6 | 86 | unknown · window |
| 76.95 | 7958 | unknown · window |
| 85.65 | 313 | unknown · window |
| 85.96 | 321 | unknown · window |
| 86.29 | 989 | unknown · window |
| 87.88 | 330 | unknown · window |
| 88.21 | 1235 | unknown · window |
| 91.93 | 589 | unknown · window |
| 100.55 | 62 | unknown · window |
| 103.06 | 169 | unknown · window |
| 170.11 | 160 | unknown · window |
| 170.78 | 392 | unknown · window |
| 203.42 | 76 | unknown · window |

## Poolrooms · carga inicial
- Estado: ready · total 7894.9 ms

| Fase | ms | Detalle |
|---|---:|---|
| geometry_generation | 42.8 | rooms=49 |
| texture_material_setup | 4.5 |  |
| mesh_build | 8.3 | meshes=68 |
| decor_geometry | 1.3 |  |
| water_fx | 171.9 |  |
| lighting_fx | 1.4 |  |
| build_complete | 230.5 | geometries=1 · textures=1 · programs=1 |
| gpu_compile | 4160.3 |  |
| gpu_warmup | 3388.2 