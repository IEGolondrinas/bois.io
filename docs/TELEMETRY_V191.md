# BOIS Telemetry v191 · Guía de diagnóstico

## Para qué sirve

La telemetría ayuda a separar carga normal del mundo, crecimiento acumulativo de recursos y bloqueos del hilo principal. No decide automáticamente que existe una fuga: registra evidencia para comparar recorridos repetidos.

## Activación

1. Abre el juego con `?dev` en la URL, o activa `localStorage.setItem('bois_dev','1')` y recarga.
2. Inicia la partida y pulsa **F9** para abrir el panel de telemetría.
3. Pulsa **F10** durante el recorrido para dejar marcas con hora, posición y estado.
4. Al terminar, pulsa **F9 → Copiar informe**.

La telemetría funciona localmente. No transmite el informe ni envía datos por red. Los fragmentos de pila guardados para atribución reducen las rutas a nombres de archivo y línea.

## Qué registra

- **Rendimiento:** FPS, tiempo medio de frame, percentiles aproximados, porcentaje de frames lentos y tirones.
- **Frames lentos:** cada frame medido de 50 ms o más, con tiempo de sesión, posición, estado, calidad y escena de película.
- **Tareas largas:** entradas del navegador de 50 ms o más cuando existe `PerformanceObserver` con soporte `longtask`; puede incluir atribución del navegador.
- **Grafo Three.js:** escena principal y escena separada de Poolrooms; objetos, mallas, instancias, objetos visibles/ocultos, luces y recursos únicos.
- **Propiedad aproximada:** conteos por raíz de escena. Las raíces sin nombre reciben un identificador corto para no mezclarse bajo un único nombre genérico.
- **Contadores del renderer:** geometrías, texturas, programas, draw calls y triángulos de `renderer.info`.
- **Ciclo de vida:** llamadas a `dispose()` de geometrías, materiales, texturas y render targets, más muestras de origen; altas y bajas de objetos raíz en escenas, también con muestras de origen.
- **Coste del diagnóstico:** duración del recorrido del grafo, para poder detectar si la propia medición resulta demasiado costosa.

El grafo se recorre aproximadamente cada cinco segundos mientras el mundo está activo. Los contadores de `renderer.info` se muestrean junto a ese inventario.

## Protocolo recomendado para investigar crecimiento

Para comparar sesiones, usa la misma calidad gráfica y evita cambiar el tamaño de la ventana durante la prueba.

1. Inicia una sesión nueva y espera unos 15 segundos.
2. Recorre una ruta fija del mundo principal durante 30–45 segundos.
3. Entra en Poolrooms, espera a que termine la carga y permanece allí unos 15 segundos.
4. Sal de Poolrooms y vuelve al mismo punto del mundo principal.
5. Repite la ruta y el ciclo de Poolrooms dos o tres veces.
6. Reproduce la película/escenografía que quieras evaluar y marca el inicio y final con F10.
7. Copia el informe sin vaciar la sesión.

No compares únicamente el máximo de recursos de una sesión con el de otra: compara las muestras y los deltas después de repetir el mismo recorrido.

## Cómo interpretar los resultados

| Patrón observado | Interpretación prudente |
|---|---|
| Los recursos suben al entrar por primera vez a una zona y luego se estabilizan | Compatible con carga inicial o caché |
| Los recursos vuelven a subir en cada entrada repetida y no se estabilizan | Candidato a acumulación; investigar el ciclo de entrada/salida |
| Aumentan las llamadas a `dispose()` al salir y los contadores del renderer se estabilizan | Evidencia compatible con limpieza |
| El grafo de escena se mantiene estable, pero `renderer.info` sigue aumentando | Puede haber cachés, render targets u otros recursos fuera del grafo; no prueba una fuga |
| Aumentan objetos, pero no geometrías/materiales/texturas únicos | Puede haber más nodos reutilizando recursos compartidos |
| Hay frames lentos sin tareas largas coincidentes | Puede tratarse de trabajo de GPU, espera de presentación o trabajo no expuesto por Long Tasks |
| El coste del recorrido de recursos es alto | Reduce la frecuencia de muestreo antes de sacar conclusiones de rendimiento |

## Límites técnicos

- `renderer.info.memory` informa **cantidades de recursos**, no bytes físicos de VRAM.
- El navegador no expone de forma portable la memoria exacta usada por la GPU.
- El inventario cubre la escena principal y Poolrooms; los recursos en cachés o fuera del grafo no siempre tienen propietario identificable.
- La atribución por raíz y pila de llamadas cubre altas/bajas de raíces y llamadas `dispose()`; no intercepta cada constructor de Three.js.
- Un objeto oculto o fuera de escena puede ser una caché deliberada. No debe eliminarse sin comprobar quién lo reutiliza.
- La medición de frames es una observación del hilo principal; no sustituye un perfilador de GPU del navegador.

La decisión de corregir una posible fuga debe basarse en crecimiento repetido bajo el mismo recorrido, ausencia de estabilización y revisión del código que crea/libera esos recursos.
