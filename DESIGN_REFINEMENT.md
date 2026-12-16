# DASEF Experience · Refinamiento visual para Sol 6.2 Medio

Prioridad de implementación: encaje de la exposición, lectura del mapa, composición simultánea y acabado móvil. Mantener Inter local, azul #102638, turquesa #0D8078, menta #A7EBD8, superficies claras y colores semánticos vigentes. Conservar textos, escaleta, avance manual, permisos, datos, transiciones y acciones. Limitar los cambios a presentación visual y composición de componentes existentes.

## 1. Exposición 16:9 · P0

**Medición en Chromium.** En las 15 escenas de `/presentacion`, el documento mide 854 px de alto a 1366×768 y 1134 px a 1920×1080. En pantalla completa, la escena 13 ocupa un contenedor desplazable de 848 y 1160 px respectivamente. A 768 px, los controles terminan en y=763 y las notas cerradas en y=823. En `/`, la guía comienza en y=673 y el mapa en y=327. Solo quedan 346 px visibles. El marco de WhatsApp termina en y=1013.

**Intervenir en** `src/presentation.tsx` (Presentation, SceneVisual), `src/presentation.css` y las reglas compartidas de `src/styles.css`. En la demo, ajustar MapExperience, LiveMap y `src/map-experience.css`.

- Tratar el conjunto proyectado como un único lienzo 16:9. Incluir cabecera, escena y controles en ese presupuesto. A 1366×768 absorber el redondeo de 1 px en el margen. En otras proporciones centrar el lienzo sin deformarlo.
- Usar una cuadrícula de 100dvh con fila central `minmax(0,1fr)`. Sustituir el mínimo de 600 px, el cálculo independiente de altura y los márgenes acumulados de la escena. Aplicar el mismo reparto a `:fullscreen`. Incluir el progreso y el acceso a notas en la banda de navegación. Al abrir las notas, redistribuir el espacio en una columna lateral y mantener el avance visible.
- En la demo proyectada, integrar título, selector y vía de aceptación en dos filas compactas. Reservar la última fila para la guía en el flujo. Alinear reloj e hitos en una franja inferior del mapa, fuera de la zona de marcadores. Mantener las herramientas operativas extensas en sus vistas de gestión.

| Presupuesto vertical en px, incluidos márgenes y separaciones | 1366×768 | 1920×1080 |
|---|---:|---:|
| Presentación · cabecera / escena / navegación | 64 / 632 / 72 | 80 / 912 / 88 |
| Demo · cabecera y selectores / escenario / guía | 120 / 560 / 88 | 152 / 824 / 104 |
| Titular / cuerpo / etiquetas mínimas proyectadas | 48–64 / 20 / 16 | 64–88 / 24 / 18 |

Reducir primero huecos y rellenos. Respetar palabras completas, interlineado de titular 1,05–1,12 y espaciado mínimo de −0,04 em. Evitar zoom global, escalado del DOM, elipsis, recorte y scroll interno como solución de encaje.

| Escenas de `src/slides.ts` | Distribución |
|---|---|
| 1 · Bienvenida | Reservar el 52 % izquierdo para titular y resumen. Mantener visible el técnico a la derecha y la firma dentro del margen inferior. |
| 2, 3 y 9 · Proceso, conexión y demo | Titular y resumen arriba, tres roles alineados debajo. En la 9 reservar espacio para la acción antes de la fila de roles. Reducir el hueco actual de 60 a 24 px a 768 de alto. |
| 4, 5, 8 y 10 · Expediente, agenda, dirección y flota | Texto 42 %, visual 58 %. Alinear horas y cifras. Comprobar la agenda con citas y la flota con avisos de mantenimiento. |
| 6, 7 y 11 · Trabajador, plazos y llamadas | Dos columnas equilibradas. Móvil completo en la 6, plazos y condiciones juntos en la 7, teléfono y cliente en un solo bloque en la 11. |
| 12, 14 y 15 · Reservadas y cierre | Eje central, titulares en dos o tres líneas. Reservar una fila propia para la etiqueta o acción existente. |
| 13 · Agente WhatsApp | Aplicar la composición simultánea del apartado 3. Conservar el texto sobre cuándo se comunica la salida. |

**Aceptación.** Recorrer las 15 escenas en ambas resoluciones, en ventana y pantalla completa, al 100 % y tras cargar Inter. En las 60 combinaciones comprobar que documento y contenedor activo caben en ambos ejes, con tolerancia de 1 px. Inspeccionar también los límites de cada texto, dispositivo y acción respecto a su contenedor y a la guía. Repetir con notas abiertas y movimiento reducido. Toda acción debe poder enfocarse sin desplazar el lienzo.

## 2. Ciudad 3D · P0

**Intervenir en** `src/cinematic-city.tsx` (city, marker, CinematicCity), `src/live.tsx` (construcción de CityFrame), `src/city-map.tsx` y `src/map-experience.css`. En la toma inicial, el suelo claro se confunde con las calles, los bloques se repiten y un arco sale del encuadre. Los técnicos tienen la misma silueta que el aviso.

- **Cámara.** Partir de 38–45° de elevación, giro lateral de 20–30° y campo vertical de 32–38°. Calcular distancia y objetivo con los límites de los puntos relevantes para cada toma. En asignación incluir aviso y candidatos. En ruta, salida, codo y destino. Reservar 24 px laterales y descontar reloj, leyenda e hitos antes de proyectar etiquetas. Suavizar cambios durante 600–900 ms y fijar la toma con movimiento reducido.
- **Luz y ciudad.** Rebajar la dominante amarilla y la luz ambiental hasta distinguir cubierta, fachada iluminada y cara en sombra. Usar sombras suaves de contacto y una sola dirección solar. Variar altura, retranqueo y planta en tres familias de edificios. Añadir ventanas agrupadas, cornisas, accesos y vegetación a escala mediante geometrías compartidas. Mantener la oficina azul reconocible desde lejos.
- **Carreteras.** Diferenciar asfalto gris medio, aceras claras y parcelas. Añadir bordillos, pasos de peatones y puentes donde la vía cruce el río. Generar la calle y la trayectoria desde la misma proyección de coordenadas. Comprobar que los giros pasan por cruces y que ninguna ruta atraviesa edificios o agua.
- **Flota.** Sustituir los pines de técnico por furgonetas con cabina, parabrisas, caja, ruedas y franja turquesa. Orientarlas según la tangente del trayecto, conservando la orientación al parar. Mantener una silueta de al menos 28 px en vista general. Usar la posición simulada existente y una sombra de contacto móvil independiente de las sombras estáticas.
- **Avisos y rutas.** Reservar el pin y el halo para el aviso. Mostrar identificador y estado en la etiqueta activa. Separar etiquetas coincidentes con líneas guía, especialmente al llegar. Usar arcos finos para candidatos, trazos secundarios discontinuos para agenda y recorrido activo continuo de 4–6 px con contorno contrastado de 2 px. Distinguir el mensaje en vuelo por su sobre. Mantener la misma jerarquía en el respaldo sin WebGL.

**Aceptación.** En las siete tomas, con ambos recorridos de aceptación aplicables, identificar de un vistazo aviso, técnico y destino. Probar llegada con coordenadas coincidentes, cambio de aviso, ruta bajo edificios altos y cierre. Cero etiquetas superpuestas, tramos ocultos o saltos de cámara al actualizar el reloj.

## 3. Oficina, WhatsApp y trabajador juntos · P1

**Intervenir en** SceneVisual, CaseExperience, `.scene-conversation-art`, `.journey-roles` y `.device-frame`. Hoy la escena 13 usa tres bocadillos explicativos y la demo alterna un dispositivo por pestaña. Para el plano conjunto usar representaciones compactas del mismo expediente en las escenas de coordinación. Conservar las vistas operativas individuales para interactuar.

- Orden estable de izquierda a derecha: oficina, WhatsApp, trabajador. A 1366 px usar márgenes de 40, dos huecos de 20 y columnas de 550 / 348 / 348 px. A 1920 px usar márgenes de 72, huecos de 32 y columnas de 816 / 448 / 448 px. Medidas referidas al lienzo total, sin sumar el relleno de la escena.
- Reservar una banda superior común para titular, contexto y acción existente. A 768 px distribuir los 632 px centrales en 112 de encabezado, 464 de vistas y 56 de aclaración. A 1080 px usar 152 / 688 / 72. Alinear las tres cabeceras y los pies de los móviles.
- Oficina muestra expediente, franja y decisión. WhatsApp muestra interlocutor, último intercambio relevante y respuesta disponible. Trabajador muestra dirección, plazo y siguiente acción. Usar el mismo identificador y datos autorizados en los tres. Destacar el rol que actúa con borde turquesa y etiqueta textual. Mantener las otras dos vistas legibles.
- Reutilizar fragmentos visuales de los componentes, sin montar tres formularios activos ni duplicar identificadores, temporizadores o envíos. Conservar el mapa como protagonista en las tomas de desplazamiento.

**Aceptación.** En una sola captura se reconoce quién propone, quién aprueba y qué recibe el técnico. Verificar aviso entrante, propuesta, confirmación y salida registrada. Los estados vacíos y mensajes coinciden con la operación simulada.

## 4. Aplicaciones móviles · P1

**Intervenir en** `src/views.tsx` (Worker, WorkerJob, WhatsApp, Conversation, MessageList), `src/reports.tsx`, `src/fleet.tsx`, CaseExperience y los estilos de trabajador, chat, flota y dispositivos. A 390×844, WhatsApp dedica los primeros 335 px a navegación y contexto. En guardia, dos relojes compiten con la decisión y el mensaje de estado queda junto a la barra inferior.

- Compartir entre móvil real y maqueta la jerarquía de cabecera, contenido y acción. En la maqueta usar marco fino de tamaño estable, radio exterior de 24–28 px y una sola superficie interior. Reservar los tres puntos de ventana para oficina. En móvil real aprovechar el ancho disponible sin marco decorativo.
- Trabajador: ordenar tipo y estado, título, cliente, dirección y accesos de llamada y ruta. Agrupar ambos plazos con etiquetas inequívocas de respuesta y llegada. Dar mayor peso al vencimiento que exige actuar ahora. Mantener la acción primaria turquesa y la secundaria en contorno. Reservar espacio para confirmación y navegación inferior, incluida el área segura.
- WhatsApp: compactar título, estado y selector para que la cabecera del contacto empiece antes de y=220 a 390 px. Diferenciar emisor por alineación y color, limitar burbujas al 84 % y mantener visibles simulación, destinatario y compositor cuando proceda. Permitir desplazamiento del historial en uso operativo.
- Parte y vehículo: alinear etiquetas y unidades, conservar visibles progreso, fotografía, firma o justificación y validación en su paso. Separar acción principal de descargas e historial. Usar cuerpo de 16 px, etiquetas de 14 px, márgenes de 16 px y objetivos táctiles mínimos de 44×44 px.

**Aceptación.** Probar 360×800, 390×844 y 430×932, además de los dos marcos proyectados. Revisar Inicio, Trabajos, Disponibles, Vehículo, chat vacío y activo, aviso de guardia y cada paso del parte. Sin desplazamiento horizontal ni acciones tapadas por teclado, pestañas o guía. En uso operativo admitir desplazamiento vertical de formularios largos. En exposición debe caber el paso relevante completo.
