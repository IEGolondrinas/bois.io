# BOIS Telemetry · v191
Generado: 8/12/2026, 12:22:07 · sesión de 01:15 · telemetría activa

## Equipo
- Navegador: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
- GPU: ANGLE (AMD, AMD Radeon(TM) Graphics (0x0000164C) Direct3D11 vs_5_0 ps_5_0, D3D11)
- Pantalla: 1536×864 · ventana 990×554 · núcleos 12 · RAM ~4 GB · táctil: no
- Calidad: Alta · resolución efectiva 1.25 de máx. 1.25
- ⚠ La sesión anterior (8/12/2026, 12:20:48) terminó SIN cierre limpio: la pestaña estaba en segundo plano al final (lo habitual: el navegador la durmió o descartó para ahorrar memoria; no indica un fallo del juego). Su último informe está al final.

## Rendimiento
- Frames medidos: 2005 (00:37 jugando) · FPS medio 53.4 · frame medio 18.7 ms
- Frame p50 ≤ 18 ms · p95 ≤ 50 ms · p99 ≤ 50 ms
- Frames ≥33 ms (menos de 30 FPS): 1.8 % · ≥50 ms: 0.35 % · tirones ≥120 ms: 3
- Peor frame: 800 ms en (408, -399) · a pie

| Estado | Frames | FPS medio | ≥33 ms |
|---|---:|---:|---:|
| vuelo | 1370 | 54 | 1.7 % |
| película | 486 | 54 | 2.1 % |
| a pie | 149 | 44 | 2 % |

Zonas más lentas (celdas de 40 m, centro x, z; ≥1 s de datos):

| Centro | FPS medio | ≥33 ms | Frames |
|---|---:|---:|---:|
| (420, -380) | 45 | 1.8 % | 171 |
| (-260, -140) | 51 | 2.7 % | 110 |
| (340, -180) | 54 | 2.1 % | 486 |
| (-340, 180) | 56 | 2 % | 102 |

## Grafo de escena y recursos Three.js
- Muestras: 7 · intervalo ~5 s · escenas: mundo, poolrooms
- Coste de cada recorrido del grafo: 11 ms (última muestra)
- Objetos: 1714 → 1194 · visibles 693 · ocultos 501
- Mallas: 963 · instanciadas 370 · skinned 0 · luces 17
- Recursos únicos en escena: geometrías 505 · materiales 347 · texturas 58
- Diferencia renderer.info − grafo: -113 geometrías · 14 texturas (puede incluir cachés/recursos fuera de escena)
- renderer.info: geometrías 392 · texturas 72 · programas 128 · calls 158 · triángulos 1142254
- Cambio última muestra: objetos 0 · geometrías 0 · materiales 0 · texturas 0 · renderer geo 0 · renderer tex 0
- Liberaciones observadas (acumuladas): geometrías 321 · materiales 137 · texturas 17 · render targets 4

### Raíces de escena con más objetos
| Raíz | Objetos | Visibles | Mallas | Geometrías | Materiales | Texturas |
|---|---:|---:|---:|---:|---:|---:|
| mundo:Group#358C9FB0 | 86 | 86 | 62 | 50 | 29 | 3 |
| mundo:BOIS_CITY_REMODEL | 79 | 79 | 30 | 30 | 22 | 11 |
| mundo:Group#5004EE35 | 61 | 53 | 57 | 54 | 40 | 4 |
| mundo:nightTrain | 58 | 58 | 51 | 40 | 19 | 1 |
| mundo:Group#29ECE7FE | 52 | 1 | 45 | 32 | 27 | 1 |
| poolrooms:Group#909829D0 | 50 | 0 | 44 | 30 | 26 | 1 |
| mundo:Group#5D91CF73 | 34 | 34 | 10 | 10 | 10 | 0 |
| poolrooms:Group#DC5BDE79 | 24 | 0 | 23 | 23 | 9 | 1 |
| mundo:Group#2AA0AF4B | 17 | 17 | 12 | 9 | 6 | 1 |
| mundo:Group#F15BABC0 | 15 | 14 | 13 | 12 | 12 | 1 |
| mundo:Group#0C8666B3 | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#4B85ED48 | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#32F15E50 | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#B8881F6D | 10 | 10 | 9 | 9 | 8 | 1 |
| mundo:Group#2AA62632 | 7 | 7 | 6 | 6 | 5 | 0 |
| mundo:Group#B8834886 | 6 | 0 | 5 | 5 | 5 | 0 |
| mundo:nightTrainTrack | 5 | 5 | 4 | 4 | 4 | 0 |
| poolrooms:Group#AEB27C33 | 5 | 0 | 4 | 4 | 4 | 0 |

### Muestras de liberaciones (con origen)
- material · MeshStandardMaterial · bois-game.js:22687:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- geometry · PlaneGeometry · bois-game.js:22685:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- material · MeshBasicMaterial · bois-game.js:22687:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- geometry · BoxGeometry · bois-game.js:22685:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- material · MeshBasicMaterial · bois-game.js:22687:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- geometry · BoxGeometry · bois-game.js:22685:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- material · MeshStandardMaterial · bois-game.js:22687:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- geometry · BoxGeometry · bois-game.js:22685:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- material · MeshStandardMaterial · bois-game.js:22687:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5
- geometry · BoxGeometry · bois-game.js:22685:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22684:9 bois-game.js:22697:5


### Altas y bajas de raíces de escena (con origen)
| Acción | Objeto | t |
|---|---|---:|
| add | DirectionalLight (DirectionalLight) · three.min.js:6:60830 bois-game.js:24520:21 bois-game.js:20494:11 bois-game.js:22030:5 bois-game.js:22204:38 | 1.5 |
| add | Object3D (Object3D) · three.min.js:6:60830 bois-game.js:24520:21 bois-game.js:20494:11 bois-game.js:22030:5 bois-game.js:22204:38 | 1.5 |
| add | filmHabitacion (Group) · bois-game.js:21126:11 bois-game.js:21892:69 bois-game.js:22205:43 | 6.3 |
| add | filmSalon (Group) · bois-game.js:21830:11 bois-game.js:21894:59 bois-game.js:22207:38 | 10.1 |
| remove | filmHabitacion (Group) · bois-game.js:22682:70 bois-game.js:22697:5 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | filmSalon (Group) · bois-game.js:22682:70 bois-game.js:22698:5 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | filmLago (Group) · bois-game.js:22682:70 bois-game.js:22699:5 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | PointLight (PointLight) · bois-game.js:22726:13 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | PointLight (PointLight) · bois-game.js:22726:13 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | PointLight (PointLight) · bois-game.js:22726:13 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24520:21 bois-game.js:22726:13 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24520:21 bois-game.js:22726:13 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24520:21 bois-game.js:22726:13 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | DirectionalLight (DirectionalLight) · bois-game.js:22728:15 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | Object3D (Object3D) · bois-game.js:22728:15 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | DirectionalLight (DirectionalLight) · three.min.js:6:61237 bois-game.js:24520:21 bois-game.js:22728:15 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| remove | Object3D (Object3D) · three.min.js:6:61237 bois-game.js:24520:21 bois-game.js:22728:15 bois-game.js:23982:57 bois-game.js:23310:68 | 39.9 |
| add | Group (Group) · bois-game.js:5952:51 bois-game.js:5977:196 bois-game.js:6503:69 | 39.9 |
| add | Mesh (Mesh) · bois-game.js:4818:20 bois-game.js:4924:10 bois-game.js:3808:16 bois-game.js:3822:35 bois-game.js:6573:3 | 40.7 |
| add | nightTrainTrack (Group) · bois-game.js:17880:9 bois-game.js:18036:35 bois-game.js:18058:6 bois-game.js:18083:49 bois-game.js:6204:77 | 56.5 |
| add | nightTrain (Group) · bois-game.js:17943:72 bois-game.js:18037:24 bois-game.js:18058:6 bois-game.js:18083:49 bois-game.js:6204:77 | 56.6 |
| add | Mesh (Mesh) · bois-game.js:17965:227 bois-game.js:18037:24 bois-game.js:18058:6 bois-game.js:18083:49 bois-game.js:6204:77 | 56.9 |
| add | Mesh (Mesh) · bois-game.js:17965:227 bois-game.js:18037:24 bois-game.js:18058:6 bois-game.js:18083:49 bois-game.js:6204:77 | 56.9 |
| add | Mesh (Mesh) · bois-game.js:17965:227 bois-game.js:18037:24 bois-game.js:18058:6 bois-game.js:18083:49 bois-game.js:6204:77 | 56.9 |
Nota: los contadores no equivalen a bytes de VRAM. Los recursos fuera de la escena pueden estar cacheados; no implican por sí solos una fuga.

## Frames lentos ≥50 ms (últimos 7)
| t | ms | estado | x,z | calidad | escena película |
|---:|---:|---|---|---|---:|
| 31.06 | 66.7 | película | 329,-182 | Alta | 1 |
| 31.13 | 50 | película | 329,-182 | Alta | 1 |
| 40.88 | 799.8 | a pie | 408,-399 | Alta | — |
| 40.89 | 150.1 | a pie | 408,-399 | Alta | — |
| 53.93 | 366.6 | vuelo | -20,153 | Alta | — |
| 54.01 | 66.7 | vuelo | -22,156 | Alta | — |
| 56.59 | 83.3 | vuelo | -204,188 | Alta | — |

## Tareas largas del navegador ≥50 ms
| t | duración ms | atribución |
|---:|---:|---|
| 5.92 | 50 | unknown · window |
| 6.26 | 523 | unknown · window |
| 6.8 | 138 | unknown · window |
| 7.12 | 60 | unknown · window |
| 30.62 | 321 | unknown · window |
| 30.99 | 66 | unknown · window |
| 39.93 | 796 | unknown · window |
| 40.73 | 153 | unknown · window |
| 56.49 | 92 | unknown · window |

## Poolrooms · carga inicial
- Estado: ready · total 669.9 ms

| Fase | ms | Detalle |
|---|---:|---|
| geometry_generation | 27.9 | rooms=49 |
| texture_material_setup | 4.6 |  |
| mesh_build | 10.2 | meshes=68 |
| decor_geometry | 1.2 |  |
| water_fx | 82.8 |  |
| lighting_fx | 1.4 |  |
| build_complete | 128.3 | geometries=1 · textures=1 · programs=1 |
| gpu_compile | 186.3 |  |
| gpu_warmup | 236.9 | target=24x24 |
| complete | 669.9 | geometries=56 · textures=29 · programs=29 |

## Recursos
- Máximos vistos: 266 draw calls · 1,142,254 triángulos · 506 geometrías · 75 texturas · 128 programas · heap JS 71 MB
- Heap JS: 55 → 64 MB
- Geometrías/texturas: 293/66 (a los 10 s) → 392/72 (ahora)

| t | FPS | heap MB | geo | tex | calls | tris | (x, z) | estado |
|---:|---:|---:|---:|---:|---:|---:|---|---|
| 00:32 | 50 | 61 | 491 | 75 | 266 | 810497 | (329, -182) | película |
| 00:34 | 53 | 65 | 491 | 75 | 248 | 809550 | (329, -182) | película |
| 00:38 | 54 | 60 | 506 | 75 | 140 | 317018 | (329, -182) | película |
| 00:41 | 43 | 64 | 293 | 66 | 1 | 2 | (408, -399) | a pie |
| 00:44 | 60 | 59 | 344 | 70 | 1 | 2 | (379, -391) | vuelo |
| 00:46 | 56 | 66 | 347 | 71 | 1 | 2 | (233, -334) | vuelo |
| 00:48 | 58 | 65 | 347 | 71 | 1 | 2 | (165, -168) | vuelo |
| 00:52 | 59 | 71 | 347 | 71 | 1 | 2 | (-48, 43) | vuelo |
| 00:54 | 45 | 65 | 347 | 71 | 1 | 2 | (-22, 156) | vuelo |
| 00:56 | 58 | 62 | 347 | 71 | 1 | 2 | (-159, 202) | vuelo |
| 01:00 | 58 | 66 | 392 | 72 | 1 | 2 | (-365, 177) | vuelo |
| 01:02 | 54 | 62 | 392 | 72 | 1 | 2 | (-332, 162) | vuelo |
| 01:06 | 46 | 67 | 392 | 72 | 1 | 2 | (-250, -90) | vuelo |
| 01:08 | 51 | 66 | 392 | 72 | 158 | 1142254 | (-241, -130) | vuelo |

## Errores y avisos de consola (0 distintos)
Ninguno registrado.

## Notas y marcas (0)
Ninguna.

## Cronología (últimos 10 de 10)
- 00:00 · sesión anterior · terminó sin cierre limpio · (329, -182)
- 00:00 · telemetría · sesión iniciada · v191 · (329, -182)
- 00:32 · película · escena 1/12 · (329, -182)
- 00:32 · clima · Despejado · (329, -182)
- 00:32 · hora · Atardecer · (329, -182)
- 00:38 · clima · Automático · (329, -182)
- 00:38 · hora · Automático · (329, -182)
- 00:40 · tirón · 800 ms · a pie · (408, -399)
- 00:40 · película · salió de la película · (408, -399)
- 00:53 · tirón · 367 ms · vuelo · (-20, 153)

## Historia (capítulo 0, 2 banderas)
car_intro=1 · scene1_complete=1

---
## Último informe de la sesión anterior (terminó sin cierre limpio)
# BOIS Telemetry · v191
Generado: 8/12/2026, 12:20:48 · sesión de 13:00 · telemetría activa

## Equipo
- Navegador: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
- GPU: ANGLE (AMD, AMD Radeon(TM) Graphics (0x0000164C) Direct3D11 vs_5_0 ps_5_0, D3D11)
- Pantalla: 1536×864 · ventana 990×554 · núcleos 12 · RAM ~4 GB · táctil: no
- Calidad: Alta · resolución efectiva 1.25 de máx. 1.25
- ⚠ La sesión anterior (8/12/2026, 12:07:43) terminó SIN cierre limpio: fallo, cierre forzado o el sistema mató la pestaña. Su último informe está al final.

## Rendimiento
- Frames medidos: 8206 (02:25 jugando) · FPS medio 56.4 · frame medio 17.7 ms
- Frame p50 ≤ 18 ms · p95 ≤ 33 ms · p99 ≤ 50 ms
- Frames ≥33 ms (menos de 30 FPS): 1.36 % · ≥50 ms: 0.33 % · tirones ≥120 ms: 4
- Peor frame: 500 ms en (408, -399) · a pie

| Estado | Frames | FPS medio | ≥33 ms |
|---|---:|---:|---:|
| a pie | 8206 | 56 | 1.4 % |

Zonas más lentas (celdas de 40 m, centro x, z; ≥1 s de datos):

| Centro | FPS medio | ≥33 ms | Frames |
|---|---:|---:|---:|
| (420, -380) | 46 | 4 % | 149 |
| (340, -260) | 52 | 2.2 % | 279 |
| (260, -220) | 52 | 4.6 % | 218 |
| (340, -300) | 54 | 1.6 % | 244 |
| (340, -180) | 54 | 3.5 % | 287 |
| (300, -180) | 56 | 1.9 % | 997 |
| (340, -220) | 57 | 1.2 % | 817 |
| (340, -340) | 57 | 0.9 % | 111 |

## Grafo de escena y recursos Three.js
- Muestras: 27 · intervalo ~5 s · escenas: mundo, poolrooms
- Coste de cada recorrido del grafo: 13.7 ms (última muestra)
- Objetos: 1119 → 1194 · visibles 627 · ocultos 567
- Mallas: 963 · instanciadas 370 · skinned 0 · luces 17
- Recursos únicos en escena: geometrías 505 · materiales 347 · texturas 58
- Diferencia renderer.info − grafo: -113 geometrías · 14 texturas (puede incluir cachés/recursos fuera de escena)
- renderer.info: geometrías 392 · texturas 72 · programas 111 · calls 1 · triángulos 2
- Cambio última muestra: objetos 0 · geometrías 0 · materiales 0 · texturas 0 · renderer geo 0 · renderer tex 0
- Liberaciones observadas (acumuladas): geometrías 321 · materiales 137 · texturas 17 · render targets 4

### Raíces de escena con más objetos
| Raíz | Objetos | Visibles | Mallas | Geometrías | Materiales | Texturas |
|---|---:|---:|---:|---:|---:|---:|
| mundo:Group#1CA59427 | 86 | 86 | 62 | 50 | 29 | 3 |
| mundo:BOIS_CITY_REMODEL | 79 | 79 | 30 | 30 | 22 | 11 |
| mundo:Group#A691A43D | 61 | 53 | 57 | 54 | 40 | 4 |
| mundo:nightTrain | 58 | 0 | 51 | 40 | 19 | 1 |
| mundo:Group#18B2ED03 | 52 | 1 | 45 | 32 | 27 | 1 |
| poolrooms:Group#9A8150BE | 50 | 0 | 44 | 30 | 26 | 1 |
| mundo:Group#98EE610B | 34 | 34 | 10 | 10 | 10 | 0 |
| poolrooms:Group#45EDCB04 | 24 | 0 | 23 | 23 | 9 | 1 |
| mundo:Group#47493FCC | 17 | 17 | 12 | 9 | 6 | 1 |
| mundo:Group#6894E358 | 15 | 14 | 13 | 12 | 12 | 1 |
| mundo:Group#B8060CA3 | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#7F3579F3 | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#4641AC31 | 13 | 13 | 12 | 12 | 7 | 0 |
| mundo:Group#AC91894E | 10 | 10 | 9 | 9 | 8 | 1 |
| mundo:Group#268C4710 | 7 | 7 | 6 | 6 | 5 | 0 |
| mundo:Group#479B4A60 | 6 | 0 | 5 | 5 | 5 | 0 |
| mundo:nightTrainTrack | 5 | 5 | 4 | 4 | 4 | 0 |
| poolrooms:Group#E000B6F1 | 5 | 0 | 4 | 4 | 4 | 0 |

### Muestras de liberaciones (con origen)
- material · MeshBasicMaterial · bois-game.js:22521:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- geometry · BoxGeometry · bois-game.js:22519:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- material · MeshBasicMaterial · bois-game.js:22521:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- geometry · BoxGeometry · bois-game.js:22519:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- material · MeshStandardMaterial · bois-game.js:22521:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- geometry · BoxGeometry · bois-game.js:22519:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- material · MeshStandardMaterial · bois-game.js:22521:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- geometry · BoxGeometry · bois-game.js:22519:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- material · MeshStandardMaterial · bois-game.js:22521:51 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5
- geometry · ConeGeometry · bois-game.js:22519:58 three.min.js:6:62876 three.min.js:6:62942 bois-game.js:22518:9 bois-game.js:22531:5


### Altas y bajas de raíces de escena (con origen)
| Acción | Objeto | t |
|---|---|---:|
| add | DirectionalLight (DirectionalLight) · three.min.js:6:60830 bois-game.js:24271:21 bois-game.js:20308:11 bois-game.js:21863:5 bois-game.js:22037:38 | 6.4 |
| add | Object3D (Object3D) · three.min.js:6:60830 bois-game.js:24271:21 bois-game.js:20308:11 bois-game.js:21863:5 bois-game.js:22037:38 | 6.4 |
| add | filmHabitacion (Group) · bois-game.js:20884:11 bois-game.js:22038:43 | 8.7 |
| add | filmSalon (Group) · bois-game.js:21716:11 bois-game.js:22040:38 | 12 |
| remove | filmHabitacion (Group) · bois-game.js:22516:70 bois-game.js:22531:5 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | filmSalon (Group) · bois-game.js:22516:70 bois-game.js:22532:5 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | filmLago (Group) · bois-game.js:22516:70 bois-game.js:22533:5 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | PointLight (PointLight) · bois-game.js:22560:13 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | PointLight (PointLight) · bois-game.js:22560:13 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | PointLight (PointLight) · bois-game.js:22560:13 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24271:21 bois-game.js:22560:13 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24271:21 bois-game.js:22560:13 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | PointLight (PointLight) · three.min.js:6:61237 bois-game.js:24271:21 bois-game.js:22560:13 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | DirectionalLight (DirectionalLight) · bois-game.js:22562:15 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | Object3D (Object3D) · bois-game.js:22562:15 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | DirectionalLight (DirectionalLight) · three.min.js:6:61237 bois-game.js:24271:21 bois-game.js:22562:15 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| remove | Object3D (Object3D) · three.min.js:6:61237 bois-game.js:24271:21 bois-game.js:22562:15 bois-game.js:23733:57 menu-scene.js:99:21 | 181.9 |
| add | Group (Group) · bois-game.js:5952:51 bois-game.js:5977:196 bois-game.js:6503:69 | 181.9 |
| add | Mesh (Mesh) · bois-game.js:4818:20 bois-game.js:4924:10 bois-game.js:3808:16 bois-game.js:3822:35 bois-game.js:6573:3 | 182.9 |
| add | nightTrainTrack (Group) · bois-game.js:17869:9 bois-game.js:18025:35 bois-game.js:18047:6 bois-game.js:18072:49 bois-game.js:6204:77 | 198.9 |
| add | nightTrain (Group) · bois-game.js:17932:72 bois-game.js:18026:24 bois-game.js:18047:6 bois-game.js:18072:49 bois-game.js:6204:77 | 199.2 |
| add | Mesh (Mesh) · bois-game.js:17954:227 bois-game.js:18026:24 bois-game.js:18047:6 bois-game.js:18072:49 bois-game.js:6204:77 | 199.4 |
| add | Mesh (Mesh) · bois-game.js:17954:227 bois-game.js:18026:24 bois-game.js:18047:6 bois-game.js:18072:49 bois-game.js:6204:77 | 199.4 |
| add | Mesh (Mesh) · bois-game.js:17954:227 bois-game.js:18026:24 bois-game.js:18047:6 bois-game.js:18072:49 bois-game.js:6204:77 | 199.4 |
Nota: los contadores no equivalen a bytes de VRAM. Los recursos fuera de la escena pueden estar cacheados; no implican por sí solos una fuga.

## Frames lentos ≥50 ms (últimos 27)
| t | ms | estado | x,z | calidad | escena película |
|---:|---:|---|---|---|---:|
| 183.41 | 50 | a pie | 408,-399 | Alta | — |
| 184.17 | 133.5 | a pie | 408,-399 | Alta | — |
| 184.18 | 499.9 | a pie | 408,-399 | Alta | — |
| 184.25 | 50 | a pie | 408,-399 | Alta | — |
| 186.31 | 50.1 | a pie | 402,-400 | Alta | — |
| 199.17 | 233.3 | a pie | 362,-386 | Alta | — |
| 200.86 | 183.3 | a pie | 355,-383 | Alta | — |
| 477.08 | 116.6 | a pie | 339,-218 | Alta | — |
| 487.02 | 83.5 | a pie | 315,-174 | Alta | — |
| 487.71 | 50 | a pie | 315,-174 | Alta | — |
| 487.85 | 50.1 | a pie | 315,-174 | Alta | — |
| 487.92 | 50.1 | a pie | 315,-174 | Alta | — |
| 680.85 | 83.3 | a pie | 315,-174 | Alta | — |
| 683.51 | 50 | a pie | 302,-180 | Alta | — |
| 687.51 | 50.1 | a pie | 276,-201 | Alta | — |
| 694.68 | 50.1 | a pie | 268,-201 | Alta | — |
| 697.6 | 50 | a pie | 246,-197 | Alta | — |
| 697.75 | 50.1 | a pie | 244,-197 |