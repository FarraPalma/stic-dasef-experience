# DASEF Experience · Plan de presentación final

17 de diciembre de 2026 · Especificación para Sol 6.2 · Solo investigación y planificación

## Ejecución del 17 de diciembre

Las marcas registran entregables implementados. La tabla posterior delimita la verificación de cada bloque.

- [x] A01–A03 · Cabecera común de ocho destinos, menú superpuesto, navegación local y cabecera en pantalla completa.
- [x] A04 y B01 · Inicio operativo diferido, conservación del almacén, semana simulada y plazos de llegada desde recepción.
- [x] A10 · Siete secuencias aisladas, cierre sin asignación activa y foco en oficina o dirección.
- [x] A11 · Maquetas verticales y encaje en escenas 6 y 13 y recorrido.
- [x] A12 y B02 · Destinos contextualizados, retorno a la escena, notas y contenido comercial público.
- [x] A05–A08 · Bandejas, agenda, ajuste de guardia y reinicio, jornada del trabajador y conversación con acción contextual.
- [x] A09 · Filtros compartidos entre mapas generales y alcance del técnico. Montaje por sección y conservación de formularios de flota.
- [ ] A14 · Rutas de la cuadrícula, pausa espacial, reproducción suspendida en segundo plano, reducción de movimiento y respaldo SVG implementados. Quedan la prueba de rendimiento en sala, la verificación de desaceleración de giro y la revisión completa de etiquetas y objetivos táctiles.
- [x] B03 · Validación de claves, expediente ligado a la URL, foco y título al navegar.
- [x] A13 y B04 · Página reservada, lectura de las escenas y cifras tabulares.

|Bloque|Evidencia de esta ejecución|
|---|---|
|T01–T02|Navegación por rutas, tamaños y puntos de corte. Comprobados Escape, Tab, Shift+Tab, salto y escala 200 % mediante CDP. La escala de página del navegador en el equipo de sala queda pendiente.|
|T03|Pestañas de oficina, director y trabajador, enlaces directos, historial y recarga. Comprobación adicional de filtros de mapa en T20.|
|T04|Reloj adelantado 30 min, dos pestañas, migraciones v1/v2/v3 y vencimiento tras recuperar sesión.|
|T05|Circuito ordinario, bricolaje y propio. Límites de duración, llamada, rechazo, conformidad, aprobación y revalidación por cambio de día, hora y duración. Cobertura de combinaciones de diálogo parcial.|
|T06|Vías de oficina y trabajador, reserva concurrente y límites 3:59:59, 4:00:00 y 4:00:01. Cobertura del replanteo de agenda parcial.|
|T07|Titular en dos turnos, rechazo, silencio, sin relevo, límites de llegada, resumen diferido y envío único con reloj controlado. Pendiente completar todas las variantes de recuperación nocturna en la interfaz.|
|T08|3.696 montajes de 77 pasos en cuatro perspectivas, seis viewports y dos preferencias de movimiento. Comprobaciones de geometría, secuencia y cierre. La comparación textual exhaustiva contra cada instantánea queda pendiente.|
|T09|Siete secuencias con el número de pasos previsto, cierre, titular histórico, origen igual al destino y ruta sin cobertura.|
|T10|Reproducción, pausa, ocultación simulada, reanudación explícita y reinicio. Comprobación espacial con WebGL en T22.|
|T11–T12|15 escenas, notas, pantalla completa, tamaños D/M y movimiento normal y reducido. Medición de marcos y cajas, más 90 escenas adicionales en sesiones limpias. Lectura desde el proyector pendiente.|
|T13|Reserva directa, etiquetas de futuro y cierre con la pregunta pública.|
|T14|Diez CTA en ventana y pantalla completa, tres indicadores, recorrido Oficina → WhatsApp → Trabajador, recarga, retorno y permiso de fullscreen denegado.|
|T15–T16|Grupos de bandeja, agenda, ajustes, reinicio explícito y cancelación por botón y Escape. Pendiente ampliar las combinaciones de filtros.|
|T17|Repostaje, mantenimiento, alertas, sincronización, validaciones, persistencia, alta, edición, exportación CSV y privacidad de vehículo.|
|T18|Cinco circuitos hasta cierre, fotos, firma o justificación, impresión y descarga. Cobertura parcial de errores por campo y recuperación de borrador.|
|T19|Cinco avisos, tres interlocutores y Dirección en guardia. Acción de oficina sin duplicados.|
|T20|Filtros y selección entre mapas generales, ámbito de Elena y pausa independiente en Live.|
|T21|Teclado, árbol de accesibilidad de Chromium, menú táctil, cambio de preferencia y orientación. Pendientes contraste exhaustivo, tamaños de objetivos, lector de pantalla y teclado virtual físicos.|
|T22|WebGL, SVG, pérdida de contexto, resize y diez montajes comprobados en Chromium. Pendientes p95, latencia y memoria en el equipo de sala.|
|T23|Reserva entre pestañas, expedientes distintos, clave inválida y error perceptible de almacenamiento.|
|T24|Node v24.23.0, TypeScript, Vite y siete pruebas existentes de flota. La matriz conserva las comprobaciones parciales indicadas arriba.|


## Decisión y alcance

Conservar la portada fotográfica, la tipografía, los colores, la ciudad y la secuencia comercial. Corregir primero lo que puede romper la reunión. El hilo conductor es un único expediente que evita repetir datos, llega al técnico adecuado y vuelve documentado a oficina. No prometer cifras de ahorro, GPS real, automatización externa ni funciones previstas. Presentación manual. Solo el recorrido admite reproducción voluntaria.

Trabajar sobre el árbol local auditado, incluidas las modificaciones previas sin confirmar. No restaurar la versión publicada ni aplicar en bloque AUDIT_MASTER.md o DESIGN_REFINEMENT.md. STATUS.md describe comprobaciones anteriores y DESIGN.md recoge una decisión antigua de cuatro enlaces que este encargo sustituye. Referencias de producto adicionales en AGENTS.md y PRODUCT.md. El registro A01–A14 corresponde a AUDITORIA_DASEF_2026-12-17.md. B identifica hallazgos adicionales. Las rutas de archivo de las fichas son relativas a **src/** salvo indicación expresa. Las medidas son píxeles CSS, borde incluido.

### Evidencia y límites de la revisión

La dirección LAN previa rechazó la conexión. Arranqué el árbol local en 127.0.0.1:4392 con Vite y usé Chromium headless, Playwright ya disponible, perfiles temporales, zoom predeterminado y movimiento reducido. Revisé capturas de las 15 escenas y vistas principales a 1366 y geometría DOM en cuatro tamaños. El lanzador de Impeccable dio permiso denegado. Apliqué su guía audit.md directamente, sin detector automático. Modos Persuade en portada, Experience en exposición y guía, Operate en herramientas.

|Viewport|Inicio / operaciones / guía, ancho interior × alto de cabecera|Presentación, muestras con exceso exterior / total|Guía, exceso exterior / total|Teléfono de guía|
|---|---|---|---|---|
|1366×768|1294×73 / 1280×68 / 1294×56|0/30|0/308|246×460|
|1920×1080|1660×73 / 1280×68 / 1660×68|0/30|0/308|356×680|
|2560×1440|1660×73 / 1280×68 / 1660×68|0/30|0/308|356×680|
|390×844|362×60 / 366×61 / 362×59|19/30|308/308|273×514|

- Cada serie comprende 15 escenas con y sin notas, y 77 etapas × Etapa, Cliente, Trabajador y Oficina. Criterio de exceso del documento por cualquiera de los dos ejes. En móvil se admite desplazamiento vertical. El encaje exterior por sí solo no demuestra legibilidad, ausencia de recorte interno o accesibilidad. También recorrí las 15 en fullscreen a 1366 sin notas. Los diez CTA principales devolvieron el índice correcto con Atrás en ventana. Solo la guía ofreció enlace explícito a la diapositiva.
- Visité /, /inicio, las cuatro /demo, /live, /recorrido, /presentacion, /stic y ruta desconocida en los cuatro tamaños. En escritorio inspeccioné secciones de oficina y dirección, filtros y desplegables, cuatro vistas de trabajador, ambos perfiles, ficha de vehículo, formularios de repostaje y taller, diálogo de reinicio con Escape, cinco expedientes y canales de WhatsApp, incluido Dirección en guardia. Probé reproducción, pausa, atrás y reinicio de guía. En perfiles desechables llevé normal hasta revisión, guardia hasta pendiente de cierre y adelanté el reloj más de cuatro horas.
- No se ejecutaron todas las combinaciones de entrada y error, envío de formularios, firma, exportación, concurrencia, migración, recuperación, fullscreen en todas las resoluciones, controles internos de cada etapa, lector de pantalla ni pruebas en GPU física. La matriz final es prescriptiva. No atribuir a esta auditoría las validaciones anteriores de STATUS.md. No se modificó la aplicación ni se compiló o publicó.

|Impeccable, estimación manual|/4|Evidencia principal|
|---|---:|---|
|Accesibilidad|2|Salto al contenido, Escape y movimiento reducido presentes. Falta activo en Live y no hay pausa espacial independiente.|
|Rendimiento|2|Sombras estáticas y límite de frecuencia. Paneles ocultos montados y bucle continuo. Sin perfilado físico.|
|Sistema visual|3|Inter y paleta sólidos. Reglas de cabecera competidoras.|
|Adaptación|2|Buen encaje exterior de escritorio. Maquetas cuadradas y salto de menú.|
|Integridad|2|Asignación residual, destinos genéricos, acciones duplicadas.|
|Total|11/20|Aceptable con correcciones relevantes. Sin certificación de contraste ni conformidad AA.|

### Arquitectura que se conserva

React 19.2 y TypeScript 5.9 sobre Vite 7.3, Tailwind 4 y Lucide React 0.577. Three 0.187 y SVG local. main.tsx resuelve viewFor por pathname, intercepta enlaces internos, usa pushState/popstate y remonta app-main por URL. tasks.tsx usa useSection y replaceState. presentation.tsx mantiene índice local y diapositiva en URL. styles.css, experience.css y distill.css se superponen con presentation.css, map-experience.css y fleet.css. Retirar declaraciones incompatibles en origen antes de añadir reglas. Evitar otra capa de excepciones.

scenarios.ts define datos, turnos y minutos. demo.ts reduce las acciones de Workspace. planning.ts calcula huecos y reasignaciones, field.ts elegibilidad, posición y ETA. store.ts conserva stic-dasef-demo-v3, migra v1/v2, sincroniza por storage, useSyncExternalStore y Web Locks, actualiza al segundo y al recuperar foco. fleet-model.ts y fleet-store.ts conservan stic-dasef-fleet-v1 independiente. reports.tsx y timing.tsx gestionan pruebas y tiempos. guided-demo.ts deriva instantáneas aisladas mediante el mismo reductor. No escribirlas en el almacén operativo. No crear un segundo motor de reglas.

## P0 · Imprescindible antes de proyectar

Ejecutar en orden de lectura. Cada ficha incluye archivos, causa, decisión, dependencias y prueba de salida. Los identificadores T remiten a la matriz final.

### A01 + A02 + A03 · Cabecera, navegación y medidas comunes · T01–03

**Todas las rutas, Header, Brand, App, SectionNav y Worker.** main.tsx, styles.css, experience.css, distill.css, map-experience.css, presentation.css, tasks.tsx y views.tsx. Sin dependencia previa.

A01 confirmado. Header filtra primary por operational y manda el resto a nav-more, que tampoco marca Live. distill.css oculta header-demo. A02 confirmado. experience.css impone menú visible y topnav oculta bajo app-worker sin media query. Al abrirlo la altura medida pasa de 68 a 186,4. A03 confirmado por la tabla. Cambian shell, mínimos, color y distribución. presentation.css oculta topbar y usa otra fila.

1. Un único array y un único nav con Inicio /, Presentación /presentacion, Oficina /demo/oficina, Trabajador /demo/trabajador, WhatsApp /demo/whatsapp, Dirección /demo/direccion, DASEF Live /live y Recorrido de un aviso /recorrido. Normalizar /inicio a / para activo. Ignorar query y barra final. Suprimir operational, primary/secondary, nav-more y overrides de trabajador. Una sola marca a la izquierda, Demostración a la derecha siempre. Activo con aria-current=page, peso 650, menta y línea inferior de 3 px. Mantener el tono azul de portada en todas.
2. >=1280 una fila de 64 de alto, 72 desde 1600 si altura >=900. Contenedor centrado min(1660px, 100% menos 64px), sin padding lateral adicional. Marca 156, estado 136, separaciones 16. Enlaces 14/20, altura 44, padding horizontal 10, iconos 17 y hueco 6. A 1280–1439 quitar iconos de enlaces y bajar padding a 8. Entre 980 y 1279 dos filas de 48, marca y estado arriba, ocho textos abajo, sin menú. Por debajo de 980 fila 60, margen 16 (12 hasta 399), marca compacta, estado y botón de 44. Menú superpuesto de dos columnas con fondo opaco, alto máximo restante y scroll propio. Cerrar al elegir, al pulsar fuera o Escape, devolver foco al disparador al cancelar. No desplazar contenido.
3. En ventana, incluir la barra también en Presentación. Integrar tema, volver, fullscreen y notas en controles inferiores. En fullscreen solicitar el contenedor que incluye Header y escena, ocultar solo pie corporativo y conservar ocho destinos. Al salir por enlace abandonar fullscreen primero. Evitar dos cabeceras. En Recorrido conservar debajo solo explicación, regreso contextual y selectores. Aplicar scrollbar-gutter estable en el documento de todas las rutas para que el scroll operativo no desplace la marca.
4. Alinear título y navegación local al borde común. Interior operativo máx. 1280 alineado a ese borde, mapas hasta 1660 y lectura de formulario hasta 720. Usar espacio lateral para detalle ya existente cuando quepa. Secundaria blanca, texto azul, seleccionado con subrayado turquesa 3 y aria-current o aria-pressed según semántica. En móvil permitir salto de fila. Barra inferior de trabajador solo en móvil con reserva de 72 más safe-area. En escritorio sustituirla por secundaria local. Nunca reemplaza a la principal.
5. Tokens en styles.css. Inter local, azul #102638, turquesa #0D8078, botón #0A7169 con texto blanco, menta #A7EBD8 sobre azul, fondo #F3F6F5, secundario #51646A, borde #DCE5E2. Escala de huecos 4/8/12/16/24/32. H1 operativo 32/38 o 26/32 móvil, H2 22/28, texto 16/24, etiqueta 14/20, números tabulares. Botón 44 mínimo, radio 10, icono 18, foco doble blanco/azul 3. Panel blanco radio 14, borde 1, padding 20 o 16. Una acción rellena por decisión. Estado con texto e icono, conservar colores por tipo.

**Aceptar** si al recorrer ida y vuelta las ocho rutas a cada ancho, posición x/y de marca, activo y alto de barra no varían más de 1 px salvo posición horizontal propia de cada enlace. Ocho accesos visibles sin Más en escritorio, un activo en las ocho rutas y alias, cero en reservado y 404. Teclado, zoom 200 % y menú sin solapar foco.

### A04 · Sesión, agenda y vencimientos · T04–07

**Inicio, Oficina, Trabajador, WhatsApp, Dirección, Live y escenas 5–7.** main.tsx, store.ts, demo.ts, scenarios.ts, views.tsx, tasks.tsx, live.tsx, presentation.tsx, guided-demo.ts y map-experience.tsx. Depende de la barra común.

El vencimiento no es universal. initialWorkspace recibe Date.now(), crea los cinco avisos y solicita al titular inmediatamente, incluso desde portada. Al recargar se conserva receivedAt. deadline suma 240/180 min. El perfil limpio mostró 03:00:00 y 10 minutos de respuesta. Tras adelantar el reloj apareció guardia vencida en gestión prioritaria. Abrir la portada con antelación puede provocar escalado antes de hablar del caso. days y appointmentDays fijan lunes 14 a miércoles 16, el analizador de texto, muestras y guion esperan lunes/martes, Live muestra hora civil y flota usa datos relativos.

- Separar presentación de trabajo guardado. Para la reunión arrancar en **perfil temporal limpio dedicado**, sin borrar el perfil habitual. En el arranque limpio diferir la creación persistente de Workspace hasta la primera entrada operativa /demo/* o /live. Antes, usar una instantánea de ejemplo en memoria para portada y escenas, marcada «Ejemplo» y sin tick de negocio ni contador decreciente. Crear bajo lock con relectura y una sola marca de recepción, también entrando por enlace directo. Si hay workspace previo o migrable respetarlo y mantener tick, incluso en portada. Al volver a exposición no congelar trabajos reales. Nunca renovar receivedAt al navegar, recargar, cambiar filtros o entrar a una diapositiva.
- En el ensayo usar primero el recorrido aislado desde la 9 para mostrar una guardia recién recibida si la sesión lleva más que la espera configurada. Ante sesión vencida conservar resultado y ofrecer «Ver ejemplo desde el inicio» hacia /recorrido?aviso=guard o urgent, inicializar selector con lista permitida. Reinicio operativo únicamente explícito y confirmado. No ocultar retrasos ni desactivar escalado.
- Conservar calendario ficticio fijo para no reinterpretar citas anteriores. Fuente única en scenarios.ts para «Semana simulada · 14–16 dic 2026», dos días de propuesta y tercero de continuidad nocturna. Usarla en agenda, filtros, cabeceras de cita, escena 5 y ayuda del chat. Derivar etiquetas de días, muestras, expresiones de día y texto del guion de los mismos datos. «Hoy» y «mañana» referidos al escenario del expediente. Live separa «Hora simulada» de «Última sincronización local». Fechas reales de registro, flota y envío diferido con su propia etiqueta. No mezclar un turno 22:20 con el reloj civil de la sala.
- Conservar turnos, orden, espera, margen de riesgo y hora de resumen configurables. Si se edita guardia, advertir que settings recrea la solicitud y limitarlo a preparación sin actividad previa. No alterar una guardia aceptada, escalada o con parte.

**Aceptar** con perfil nuevo tras 30 minutos de exposición, dos pestañas concurrentes y perfil restaurado a +4 h. Solo el primero comienza operativo con tiempos completos ±1 s. La misma recepción persiste en las dos pestañas. Ninguna cita parece corresponder a la fecha civil de la reunión.

### B01 · Lenguaje de plazos · T05–07

**Deadline, bloque de reloj de la guía, SceneVisual y notas.** views.tsx, map-experience.tsx, presentation.tsx, slides.ts, demo.ts y scenarios.ts. Depende de A04. Hoy la interfaz alterna «atención» y «llegada» aunque se registra arrivedAt. Unificar a «Urgencia · llegar en un máximo de 4 h desde recepción» y «Guardia · llegar en un máximo de 3 h desde recepción». Mantener «Criterio provisional» en ayuda. Distinguir espera de respuesta, ETA, duración prevista y tiempo real. Congelar cumplimiento en llegada, inclusiva en el límite. Mostrar demora real si se supera, nunca reiniciar a cero para simular éxito. Validar ±1 segundo, duración 15/120 y ausencia de reloj en normal, bricolaje y propio.

### A10 · Cierre y coherencia de las siete secuencias · T08–10

**/recorrido, GuidedMap, JourneyDevice, GuidedJourney, Coordination y LiveMap.** map-experience.tsx, guided-demo.ts, field.ts, coordination.tsx y live.tsx. Depende de B01.

Reproducido «Asignado» al final de las siete series en los cuatro tamaños. GuidedMap deduce owner de appointment, reservedBy o guardWorker incluso con report. Fuerza al titular a ocupado, lo destaca y puede conservar active-route. El reductor conserva appointment correctamente para el histórico. Coordination también usa la presencia de cita para dar foco al técnico.

- Separar autor histórico y responsable activo mediante selector puro en field.ts. En finished, rejected o closedAt definido, sin responsable activo, ruta activa, destacados de conducción ni reserva. Conservar datos para informes, posición final, trayecto histórico solicitado y destinatario del último mensaje. Recalcular workerStatus con el resto de cargas. Mostrar «Libre» solo si procede, «Ocupado» si hay otra labor y «Finalizado» en aviso. Foco en Oficina o Dirección al cerrar. No borrar appointment.
- Una etapa toma workspace, now, role, action, shot y mensajes de una única instantánea. Usar recipientMessages y MessageList de views.tsx. En salto reconstruir la conversación hasta el índice elegido. Animar solo novedades del paso contiguo hacia delante. No reproducir avisos al retroceder o cambiar perspectiva. El técnico nunca ve la solicitud de otro titular. No fabricar una conversación donde no existe. Mantener el último mensaje relevante visible y explicar «Aún no se ha enviado ningún mensaje» cuando corresponda.
- Mantener la aprobación del responsable en citas ordinarias. Si cambia fecha, hora o duración retirar conformidad, volver al cliente y volver a revisar. Reserva exclusiva normal no confirma cita. Urgente compatible cogido directamente pasa a seguimiento sin segunda aprobación. Guardia solo para titular vigente. Sin solución de agenda usar «Asignación pendiente», sin simular salida.

**Tabla de montaje.** Cada código equivale a una etapa existente. Mostrar en la banda superior el título actual y la idea de la última columna en una frase. Un dispositivo activo a la derecha y el mapa a la izquierda. Los demás canales siguen consultables mediante pestañas.

|Código y plano|Dispositivo y acción|Señal visible y argumento comercial|
|---|---|---|
|M general|Oficina, Simular alerta|Bases, técnicos y disponibilidad. Se sabe a quién consultar.|
|E alerta|Oficina acepta, técnico coge o titular acepta según vía|Entra el marcador con referencia. Los datos se recogen una vez.|
|R asignación|Oficina recibe reserva|Identificar al técnico. Nadie duplica la visita.|
|D asignación|Cliente responde disponibilidad|Petición del asistente. Evita llamadas de ida y vuelta.|
|P asignación|Cliente da conformidad|Día, franja y duración propuestas. Todavía no hay cita confirmada.|
|V asignación|Oficina aprueba cita o asignación urgente|Contrastar agenda, plazo o cercanía. La decisión queda registrada.|
|U asignación|Oficina recibe aceptación urgente|Técnico y previsión. Se puede seguir la urgencia sin llamar.|
|N asignación|WhatsApp del trabajador abre intervención|Tarjeta de dirección, horario y duración. Cliente recibe confirmación cuando corresponde.|
|A asignación|App de trabajador, Marcar en camino|Ficha ya autorizada. En guardia indicar aceptación del titular.|
|S ruta|App de trabajador, Confirmar llegada|Tras registrar salida se avisa al cliente. Ruta o texto «Ya está en la ubicación» si distancia cero.|
|L destino|App de trabajador, Iniciar intervención|Llegada registrada, cumplimiento cerrado. Viaje separado de trabajo.|
|I destino|App de trabajador, Finalizar trabajo|Tiempo de intervención. Oficina ve el avance.|
|F destino|Parte del trabajador, completar cierre|Resultado, material, foto y firma o motivo. El trabajo ya terminó.|
|C cierre|Oficina o Dirección, consultar parte|Parte disponible, técnico liberado según carga, resumen de guardia programado fuera de turno.|

|Serie verificada|Orden esperado con datos iniciales|Pasos|
|---|---|---:|
|Normal oficina|M E D P V N A S L I F C|12|
|Normal trabajador|M E R D P V N A S L I F C|13|
|Urgente oficina|M E V N A S L I F C|10|
|Urgente trabajador|M E U N A S L I F C|10|
|Guardia titular|M E A S L I F C|8|
|Bricolaje oficina|M E D P V N A S L I F C, en V destacar proximidad|12|
|Propio oficina|M E D P V N A S L I F C, en V destacar historial|12|

En urgente de campo U y N son dos perspectivas del seguimiento de una misma aceptación. Si falta cobertura terminar tras V o aceptación fallida con la explicación y Reiniciar. **Aceptar** si cada canal reproduce su historial sin mensajes futuros, C no conserva asignación y volver a S restaura exactamente la ruta sin cambiar el workspace persistente.

### A11 · Dispositivos completos y espacio de proyección · T08, T11–12

**/presentacion 6 y 13, /recorrido.** presentation.tsx, presentation.css, coordination.tsx, map-experience.tsx, map-experience.css, styles.css. Depende de A01–03 y A10.

La guía ya es vertical. La escena 6 mide 340×492 en los tres escritorios por ancho fijo de scene-phone y altura del contenido. En la 13 las columnas fr de coordination se estiran y coordination-phone aporta radio sin proporción. Resultado por teléfono 347×344, 449×595 y 615×955. A 390 se reducen a tarjetas 322×185 y 322×177. Intervenir en esas maquetas y preservar lo que ya encaja.

|Presupuesto vertical cerrado|1366×768|1920×1080|2560×1440|
|---|---:|---:|---:|
|Barra / escena / controles presentación|64 / 640 / 64|72 / 928 / 80|72 / 1288 / 80|
|Barra / explicación y selectores / composición / controles guía|64 / 88 / 540 / 76|72 / 104 / 816 / 88|72 / 112 / 1160 / 96|
|Teléfono guía|246×460|356×680|356×680|
|Teléfono 6|276×524|340×646|360×684|
|Cada teléfono 13|240×456|320×608|360×684|

- Contenedor grid 100dvh con fila flexible minmax(0,1fr), min-height:0 en descendientes y pie corporativo fuera de proyección. Los presupuestos incluyen gaps, progreso y bordes. Interpolar por altura disponible, limitar por anchura, centrar el contenido a 2560. No escalar todo el DOM, recortar, aplicar zoom o depender de overflow:hidden. Si se reduce el alto por interfaz del navegador, compactar primero huecos y después pasar al patrón compacto con controles fijos en flujo.
- Guía con márgenes laterales 32/48/64 y separación 20/24/32. Columna derecha clamp(400px,32vw,560px), mapa ocupa el resto. Dispositivo de escritorio horizontal de oficina centrado, ancho de columna y alto según contenido. Pestañas Etapa, Cliente, Trabajador y Oficina de 44 arriba, 8 de hueco y móvil centrado. Marco azul 5, radio 28, estado 20, cabecera 44, cuerpo flexible, acción 44 y base 12. Burbujas 15/20 mínimo a 768, 17/23 desde 1080. Scroll interno solo en historial, último intercambio y CTA visibles. Explicación a izquierda, paso x de n y título 24/28, frase 16/21 hasta dos líneas, selectores 210 y 220 a derecha. Abajo seis grupos de progreso y Anterior, Reproducir/Pausar, Siguiente, Reiniciar. Eliminar cadena de botones de gestión en el mapa.
- Escena 13 a 768 reservar 128 arriba, 456 para dispositivos, 32 de aclaración y 24 para separaciones. Titular 44/48 y frase 18/24, CTA a derecha. Centrar bloque Oficina 440 + 24 + WhatsApp 240 + 24 + Trabajador 240. A 1080 usar 540 + 32 + 320 + 32 + 320. Oficina conserva ficha de escritorio. Teléfonos con la misma silueta que guía, sin controles falsos. Priorizar remitente, última respuesta pertinente, franja, estado y próximo paso. Resumen fiel para mensajes extensos y conversación íntegra en la demo. Reservar notas en panel lateral de 288/360 dentro de escena, compactar oficina a 320 y huecos a 12 a 1366, sin estrechar móviles. Notas con scroll propio.
- <980 apilar título, mapa de 32dvh mínimo 240 y dispositivo. En 13 apilar los tres roles, teléfonos de ancho min(286px, 100% disponible) y alto 1,9 veces el ancho. Permitir desplazamiento vertical natural, fijar barra de avance al borde inferior con espacio reservado y safe-area. Nada de scroll horizontal ni doble desplazamiento de página.

**Aceptar** si marcos y extremos superior e inferior están dentro de la escena, relación alto/ancho 1,85–1,95 y no se cortan firma, acción, hora, texto principal o controles. Revisar notas, mensajes largos, escala 100 %, carga de fuentes, ventana y fullscreen.

### A12 + B02 · Regreso, privacidad y destinos de la presentación · T11–14

**/presentacion y todos los destinos.** presentation.tsx, slides.ts, main.tsx, tasks.tsx, live.tsx, views.tsx, map-experience.tsx y presentation.css. Depende de A01 y A11.

go actualiza diapositiva con replaceState. Solo /recorrido recibe origen. En fullscreen se abre otra pestaña. OperationsOverview compact añade tres enlaces en la 8 fuera del CTA. La 7 abre bandeja genérica y la 11 no abre el expediente mostrado. La 15 menciona explícitamente presupuesto en body y por tanto en pantalla y notas.

- Añadir origen entero 1–15 mediante parámetro desde a todo enlace interno activado desde escena, incluidos indicadores, menú y demos encadenadas. Conservar aviso, seccion, lista, trabajador y solicitud. Centralizar en main.tsx con generador de href para que abrir en pestaña también funcione. Admitir diapositiva anterior en guía por compatibilidad. Leer índice real de URL al navegar, no el estado url antiguo de App. No aceptar URLs arbitrarias como origen.
- En destinos, sustituir el href de la pestaña Presentación por /presentacion?diapositiva=N y ofrecer «Volver a diapositiva N» en la fila local, una sola vez. En guía reutilizar journey-return. Sin origen abrir presentación en 1, salvo enlace contextual de guía directa a 9. En misma pestaña conservar Atrás nativo y evitar bucles de retorno con replaceState y actualización explícita de App. Restaurar foco al CTA o título. Salir de fullscreen antes de navegar, eliminar target condicional y permitir volver a activar fullscreen mediante gesto. Error de fullscreen como estado en barra, sin fila nueva.
- Notas cerradas por defecto en cada entrada y al pasar a fullscreen. Solo contenido comercial público. Sustituir en la 15 body por «¿Qué parte de la coordinación diaria os gustaría simplificar primero?». No incluir importes comerciales, información de socios ni acceso de presentadores en escenas, notas, DOM oculto, pie de demo proyectada o selector. Los gastos ficticios de flota siguen en su ficha.
- En slides.ts conservar exactamente 15 entradas. Vincular kind al objeto de escena para evitar desajuste de sceneKinds por índice. Definir resumen visible explícito en lugar de recortar por primera frase. El texto extenso queda en notas. Mantener contraste, fotografía y alternancia de fondos. Títulos 48–64 / 64–80, cuerpo 20/26 y 24/32, etiquetas 16/18 según 768/1080, salvo 13. En 2560 limitar tamaños al máximo y agrandar espacios. Entrada 450 ms, opacidad y desplazamiento 8 px, sin retrasar botones. Movimiento reducido inmediato.

|N y lectura actual|Decisión de escena y prueba individual|Destino exacto antes de añadir desde|
|---|---|---|
|1 Bienvenida, fotografía|Mantener «Cada aviso, un siguiente paso». Texto en 52 % izquierdo, técnico despejado y firma íntegra.|Sin CTA|
|2 Procesos, igual dibujo que 3|En las tres columnas mostrar recibir, cuadrar horarios y avisar. Frase «Cada cambio de hora obliga a volver a coordinar a tres personas».|Sin CTA|
|3 Plataforma conectada|Conservar tres roles sobre menta con una referencia común. «Cada persona ve el mismo aviso en su canal».|Sin CTA|
|4 Gestión, depende de activo|Fijar ejemplo normal tanto en ficha como enlace. «Oficina decide con los datos del aviso a la vista». Texto 42 %, ficha 58 %.|/demo/oficina?aviso=normal|
|5 Planificación, fecha fija|Etiqueta de semana simulada. Mostrar duración y hueco sin repetir dirección. Ambos técnicos legibles, sin citas superpuestas.|/demo/oficina?seccion=agenda|
|6 Trabajador, guardia dinámica|Móvil A11. «El técnico recibe la dirección y registra cada paso desde el móvil». Si terminó, cambiar “Siguiente trabajo” a “Última intervención”. Si escaló sin titular, ofrecer bandeja y explicar el estado, nunca inventar Marcos.|/demo/trabajador?aviso=guard&trabajador=ID vigente, sin titular /demo/trabajador?seccion=disponibles|
|7 Prioridades, unidades distintas|Dos cifras 4 h y 3 h de llegada desde recepción. «Solo el titular recibe la guardia. Dirección consulta el parte al cierre». Mostrar escalado excepcional en nota.|/demo/oficina?aviso=urgent, CTA «Ver urgencia»|
|8 Dirección, tres enlaces|Conservar números tabulares, incluir guardias en espera como línea separada. «Dirección detecta pendientes sin pedir actualizaciones». Verificar cada indicador.|/demo/direccion y /demo/oficina?lista=new, review o active|
|9 Directo, repite roles|Reemplazar rótulos inferiores por «Entrada · Coordinación · Parte». «Seguimos un aviso hasta que oficina recibe el parte». El ejemplo se identifica como independiente.|/recorrido?diapositiva=9|
|10 Vehículos, párrafo largo|Dos fichas compactas con matrícula, lectura y próxima revisión. «Los kilómetros registrados anticipan el mantenimiento». Sin inferir km del mapa.|/demo/oficina?seccion=flota|
|11 Llamadas, enlace genérico|Mostrar teléfono ficticio del mismo normal. «Si hace falta hablar, la llamada queda en el expediente». Si ya no es incoming, mostrar historial, sin simular llamada nueva.|/demo/oficina?aviso=normal|
|12 Catálogo, reservado|Mantener título y elevar «Espacio reservado» junto a él. «El catálogo queda para una fase posterior». Sin promesa de módulo operativo.|Sin CTA|
|13 WhatsApp, tres tarjetas|A11 con aprobación, intercambio y tarea. «El cliente propone una franja y oficina la aprueba». Aclarar debajo que se avisa al salir. Si aún no hay mensajes mostrar ejemplo identificado con instantánea de revisión normal y CTA «Abrir simulador» sin escribir en el caso.|/demo/whatsapp?aviso=normal|
|14 Evolución, dos alcances|«Hoy se controla el mantenimiento. El análisis de rentabilidad queda previsto». Etiqueta junto a la segunda frase, sin indicadores inventados.|Sin CTA|
|15 Cierre, referencia comercial|Pregunta acordada arriba. Fondo menta, titular centrado y botón «Ver mapa operativo». Sin datos privados.|/live|

**Aceptar** si los diez CTA y los tres enlaces de indicadores retornan a su escena en ventana, fullscreen y después de visitar otra herramienta o recargar. Selector, Home, End, flechas, espacio y PageUp/PageDown no interfieren en inputs, enlaces ni botones. Las 15 escenas pasan comprobación visual y textual con notas abiertas y cerradas.

## P1 · Mejoras relevantes tras validar P0

### A05 · Contadores comprensibles · T15

**Oficina, Dirección y escena 8, TaskDashboard y OperationsOverview.** tasks.tsx, live.tsx y distill.css. Depende de A04 y A12. Los cuatro nuevos son incoming, la quinta fila es awaitGuard. needsAttention excluye únicamente finished y rejected. La aparente discrepancia es de alcance. Además review puede ser asignación urgente. Crear un único selector de grupos para tarjetas, enlaces y filas. Rotular «Nuevos», «Por aprobar», «En curso» y «Técnicos disponibles». Encima de la lista «Pendientes (5) · 4 nuevos y 1 guardia en espera» con desglose calculado por fase, nunca fijo. Al filtrar usar «Mostrando X de Y», chips eliminables y «Quitar filtros». Mantener lista=attention/new/review/active/workers/all. Cuatro columnas iguales, dos en móvil. Aceptar si cada contador abre exactamente su conjunto sin filtros residuales, también con cero, urgencia en revisión, guardia escalada y trabajos cerrados.

### A06 · Agenda, ajustes y navegación local · T03, T04, T16

**/demo/oficina, Office, Agenda, GuardConfig, SectionNav.** views.tsx, tasks.tsx, distill.css, styles.css. Depende de A01, A04 y A05. La sección ajustes se titula «Más opciones», agrupa histórico, turno y reset. El detalle se abre por estado local o aviso, pero al volver solo se oculta sin quitar el parámetro. useSection reemplaza la URL conservando parámetros anteriores.

- Usar Pendientes, Mapa, Agenda, Flota, Ajustes. En Agenda encabezado de semana y días, filas agrupadas por técnico y hora ascendente, hora tabular de 112, detalle flexible y duración de 88. En móvil dos líneas, hora y técnico arriba. Distinguir compromiso fijo, movible, propuesta y confirmada con textos. Abrir la ficha conservando filtros y posición. «Histórico y partes» como acceso a Dirección desde la bandeja.
- En ajustes separar «Turno de guardia» de «Preparar demostración» plegado al final. Conservar dialog nativo, aria-labelledby, foco predeterminado Cancelar, Escape y devolución de foco. Indicar que reinicia los cinco avisos, relojes y partes locales, conserva flota y configuración y afecta a las pestañas. Al confirmar limpiar detalle, filtros y enlaces obsoletos. No confirmar con Enter por defecto.
- Actualizar aviso al abrir y quitarlo al volver. No propagar solicitud de guardia al cambiar expediente. Conservar desde y lista. Aceptar si recarga, Atrás y enlace directo muestran exactamente la sección anunciada y cancelar no altera datos.

### A07 · Jornada del trabajador · T06, T16–18

**/demo/trabajador, Worker, WorkerJob, FleetPanel y ReportForm.** views.tsx, field.ts, fleet.tsx, reports.tsx, experience.css, distill.css y fleet.css. Depende de A02, A04 y A10. En limpio Marcos recibe la guardia, Elena muestra «No tienes trabajos pendientes» y ya dispone de «Ver disponibles». canClaim y canSeeJob explican que el número varíe. A 1366 la página inicial de Marcos mide 1204 de alto. El problema es la jerarquía, no una ausencia universal de avisos.

- En escritorio banda de identidad y cambio de técnico, dos columnas 58/42 con hueco 24. A izquierda trabajo actual o siguiente con estado, cliente, dirección, plazo si procede, acción primaria y Llamar/Cómo llegar. A derecha resumen de agenda y primera oportunidad compatible, derivada de available. Si no hay trabajo, subir esa oportunidad a la izquierda sin duplicarla. Mostrar «Ver 2 avisos compatibles» con pluralización o «Sin avisos compatibles ahora» y «Consultar mi agenda». No comunicar alertas de otro turno ni permitir coger guardias desde Disponibles. En Trabajos separar en curso y finalizados.
- Vehículo con matrícula, lectura, próximo mantenimiento y repostaje primero. Dejar historial, consumos y mapa bajo desplegables. En móvil una columna, acción antes del historial, barra local inferior sin tapar campos. Parte en tres pasos con progreso, errores junto al campo y borrador por intervención. Mantener foto, firma o motivo y material obligatorio. Aceptar con ambos perfiles, 0/1/2 avisos, enlace de solicitud caducada y teclado móvil. A 768 la acción principal debe quedar por encima del borde inferior.

### A08 · Conversación y siguiente acción · T05–09, T19

**/demo/whatsapp, WhatsApp, Conversation, MessageList, NoticePicker.** views.tsx, demo.ts, distill.css, experience.css y styles.css. Depende de A04, A10 y A11. Reproduje dos «Abrir aviso en oficina» en los cinco tipos al consultar canales vacíos. Los emiten MessageList y chat-summary. Hay tres perspectivas habituales y una cuarta de Dirección en guardia. No eliminar esta última.

- Eliminar enlace de MessageList. Un único CTA contextual en el componente contenedor, colocado dentro del vacío o junto a la propuesta según fase, nunca en ambos. Cabecera y selector en una fila con estado y referencia. Chat 62 %, resumen 38 % descontando hueco 24, ancho máximo 1140. Cabecera de contacto antes de y=220. Vacío de altura natural con dos líneas «Oficina acepta el aviso. Después, el asistente pide disponibilidad» y botón «Abrir aviso en oficina». Adaptar a urgente, guardia, reserva y cierre. Evitar pedir disponibilidad en prioridades. En móvil selector, interlocutor, canales, mensajes, acción y resumen plegable. Sin comprimir cuatro canales por debajo de 44 de alto.
- Cliente escribe durante negociación, con ejemplos y texto libre. Si hay oferta, aceptar o proponer alternativa. En review «Revisar propuesta en oficina». Trabajador recibe tarjeta y acceso a la intervención autorizada. Oficina ve reservas y cambios. Dirección consulta parte inmediato y distingue WhatsApp programado de enviado. Mostrar identidad del remitente, hora y estado por texto. Usar región log con novedades discretas y sin anunciar el reloj. Mantener posición si se está leyendo historial. Aceptar si existe como máximo un enlace por destino/acción, cero mensajes fingidos, foco en respuesta y sincronización sin recargar entre pestañas.

### A09 · Mapa y flota comunes · T17, T20

**/demo/oficina, /demo/direccion, /live y Vehículo.** live.tsx, views.tsx, fleet.tsx, tasks.tsx, fleet-store.ts, map-experience.css y fleet.css. Depende de A05–07. Ya se reutilizan LiveMap y FleetPanel. La duplicación percibida procede de contenedores similares, filtros locales de cada montaje y paneles ocultos con hidden. Conservar componentes y unificar parámetros de contexto y selección.

|Contexto|Primera información|Acción principal|
|---|---|---|
|Oficina|Aviso, disponibilidad, distancia, ETA, agenda|Asignar o revisar conforme al estado|
|Dirección|Cumplimiento, actividad, partes, turno y mantenimiento|Inspeccionar, consultar histórico y abrir gestión conservando expediente|
|Live|Mapa amplio, filtros, trayecto y recomendación|Comparar y gestionar aviso seleccionado|
|Trabajador|Su vehículo, ruta, trabajos propios y compatibles|Abrir su trabajo o registrar repostaje|

Conservar todas las acciones autorizadas actuales, incluidas edición de flota y gestión desde mapa. Diferenciar prioridad visual sin inventar permisos. Mapa 68 % y detalle 32 % mínimo 320, alto mínimo 420 escritorio. A <980 filtros plegables, mapa de 340 y detalle debajo. Mismos símbolos y leyenda, selección textual además de halo. Una barra de filtros para tipo, estado, prioridad, persona y día. Compartir mediante parámetros validados al cambiar entre mapas generales. Mantener selección por aviso y matrícula solo donde sea visible. Nunca propagar filtros de equipo al trabajador. Si filtro excluye selección, elegir primer resultado visible o vacío sin acción residual. Cargar lienzo solo al activar Mapa, mantener filtros en padre. En flota conservar formulario no enviado al alternar pestañas. Aceptar si los tres mapas generales concuerdan para igual filtro, el trabajador no obtiene detalle ajeno y cada registro de combustible se refleja una sola vez.

### A14 · Coreografía, accesibilidad y rendimiento · T08–10, T20–22

**/recorrido y mapas de operación.** cinematic-city.tsx, city-map.tsx, map-experience.tsx, map-experience.css, live.tsx, field.ts, useVisualTime.ts y guided-demo.ts. Depende de A10, A11 y A09. La ciudad ya redondea curvas con roadCurve, usa getPointAt y tangente, sombra 1024 estática, interpolación y colocación de etiquetas. GuidedMap construye un codo horizontal-vertical. field.ts simula 35 s hasta 95 %, mientras la guía completa en 3 s. El timer de 4200 ms cambia de etapa sin consultar visibilidad. setAnimationLoop omite render oculto, pero la pausa de pasos no detiene la animación espacial.

1. Mantener Three y respaldo SVG. No añadir GSAP, motores de mapas, rutas remotas ni modelos descargados. No hay beneficio medido que justifique migración. Compartir un generador local de polilíneas en city-map.tsx para ruta de Live, guía, tarjeta y SVG. Derivar nodos de cruces y segmentos de las calles dibujadas, cruzar río solo por puentes, enlazar extremos a la calle próxima, escoger camino de longitud mínima con desempate por menos giros. No alimentar con geometría visual los km, ETA, lecturas o planificación. Si no hay conexión mostrar marcadores y «Trayecto no disponible». Distancia cero sin ruta, giro ni salto. Nunca trazar un arco de mensaje como carril.
2. Guiar furgoneta por longitud recorrida, radio de curva máximo 20 % del segmento menor, desaceleración de 30 % junto a giro, aceleración y frenada en primeros y últimos 15 %. Orientar por tangente anticipada y ángulo más corto. Tiempo de guía 3 s para una manzana, 4,5 para dos o más. En Live mantener el reloj operativo y su tope previo a llegada. El fin visual no despacha arrivedAt. Aparcar sin atravesar el marcador. Salida de WhatsApp solo después de departedAt.
3. Plano general con oficina y flota, margen seguro 12 %. Alerta centra aviso en 600 ms, asignación encuadra origen/destino en 700, ruta acompaña 25 % de la posición del vehículo en 850, destino acerca hasta 1,25× en 650, cierre abre hacia oficina en 800. Misma orientación, sin órbita automática. Usar interpolación dependiente de delta y detener al alcanzar objetivo. Recalcular tras resize. Guardia nocturna con luz ambiental actual, elevar contraste de calles y faros discretos, transición 600 ms, sin destellos. Mantener sombra estática y sombra de contacto bajo vehículo, sin regenerar mapa de sombras por fotograma.
4. Priorizar aviso seleccionado, vehículo activo, oficina y secundarios. Reservar 12 del borde y 8 entre cajas, excluir reloj y leyenda del área de etiquetas. Probar arriba, abajo y lados con línea guía. Si falta espacio combinar destino y vehículo coincidentes o pasar secundarios a lista accesible. Nunca ocultar el seleccionado. Texto 14/18 mínimo, fondo opaco, contraste 4,5:1. Comunicación punteada 650 ms con origen y destinatario reales. Ruta continua menta con contorno azul. Mismos datos en SVG y lista textual.
5. Arranque manual. Reproducir solo por gesto, 6 s por paso, 8 s en revisión, trayecto y parte. Esperar fin de transición antes de iniciar lectura. Pausar ante navegación manual, perspectiva, cambio de tipo, pérdida de visibilidad o fin. Reanudar explícitamente con tiempo restante. Reiniciar mantiene tipo y vía, vuelve a M sin borrar avisos reales. Anterior y Siguiente acotados, grupos saltan a primera etapa existente, desactivar grupos ausentes. Al avanzar manualmente enfocar título si desaparece el control, no robar foco al reproducir.
6. Control «Pausar movimiento» en mapas independiente del reloj operativo. En guía Pausar detiene también cámara, mensajes y vehículo. Descontar pausa de tiempos de animación. Con prefers-reduced-motion render final inmediato, sin vuelo, barrido, pulsación o reproducción espontánea. Informar por texto equivalente. Liberar loop, observers, geometrías, materiales y texturas al desmontar. Render bajo demanda en reposo, DPR máximo 1,5, límite 30 fps en movimiento. Medir tres pasadas de 60 s en equipo de sala, p95 de intervalo <=40 ms en movimiento, respuesta a clic <150 ms, cero renders de panel oculto y sin crecimiento continuado de contextos o geometrías tras diez ciclos. Si falla bajar DPR a 1 y sombras a 512, después ofrecer plano SVG. Estas cifras son objetivos, no mediciones actuales.

### B03 · Robustez de enlaces y cambios de vista · T02, T14, T23

**App, Office, WhatsApp y store.** main.tsx, views.tsx, tasks.tsx, store.ts y demo.ts. Depende de A12 y A06. Office y WhatsApp validan con in, LiveMap con Object.hasOwn. reduceDemo acepta select sin comprobar pertenencia. El detalle depende de workspace.active global, puede cambiar bajo un enlace específico al seleccionar otro aviso en otra pestaña. Centralizar validación propia de claves. Hacer que aviso explícito válido determine el expediente de esa vista y sus acciones, usar active como valor por defecto sin query. Mantener sincronización de los datos del caso y validar el actor en cada transición. Tras navegación llevar foco al título principal y actualizar document.title. No anunciar cambios de reloj. Aceptar si parámetros desconocidos conducen a una bandeja válida, dos pestañas con expedientes diferentes conservan su contexto y un enlace antiguo de guardia no concede aceptación.

## P2 · Refinamientos opcionales

### A13 · Reserva de presentadores · T13

**/stic, Placeholder y footer.** main.tsx y slides.ts. Depende de A01 y A12. pendingViews solo muestra «Próxima entrega» y un enlace a Live. Mantener URL directa, título «Presentadores · espacio reservado» y «Este panel aún no está disponible». Retirar del pie comercial el enlace genérico «Presentadores». Sin formularios, claves, autenticación, datos privados ni promesa de panel activo. Aceptar si la URL directa informa del estado futuro y permite volver a Inicio, sin aparecer entre los ocho destinos.

### B04 · Acabado de lectura · T11, T21

**Portada, guía y escenas.** styles.css, presentation.css y map-experience.css. Depende de A11 y A14. La captura a 1366 muestra saltos de titular y leyendas secundarias pequeñas, especialmente agenda, roles repetidos y estados de reserva. Ajustar saltos por grupos de sentido con text-wrap:balance y límites de anchura, evitar palabras sueltas en escena 5 y respetar zona del técnico en portada. Alinear cifras y unidades con números tabulares, evitar transiciones de ancho. Aceptar con capturas comparadas y lectura a distancia de referencia, franja y próxima acción. Si se pierde encaje conservar P0.

## Matriz de pruebas para la implementación

Ejecutar en Chromium local en 4392 con perfil efímero, zoom 100 %, fuentes listas y datos ficticios. D = 1366×768, 1920×1080 y 2560×1440. M = 360×800, 390×844 y 430×932. R = repetir con movimiento reducido y normal. F = ventana y fullscreen. Usar hora Europe/Madrid y reloj de prueba controlado para límites. No borrar almacenes del usuario. Mantener capturas de referencia fuera del repositorio. Repetir T01–14 tras cualquier ajuste de CSS común.

|ID|Entorno y operación|Condición de paso|
|---|---|---|
|T01|D/M, /, /inicio y ocho destinos en ambos sentidos, 404 y /stic|Barra y márgenes A01, un activo válido, insignia, sin duplicados. 404 permite volver.|
|T02|979/980, 1279/1280, 1439/1440, 1599/1600, 200 % zoom, Tab, Shift+Tab, Escape, salto al contenido|Sin huecos de breakpoint, todo alcanzable, foco visible y restaurado, orden lógico, sin scroll lateral.|
|T03|D/M, todas las secundarias, Atrás, Adelante, recarga y enlace directo|Sección, expediente, trabajador y filtros coinciden con URL. Navegación local diferenciada.|
|T04|Perfil limpio, espera de 30 min en portada, dos pestañas, v1/v2/v3 previo, sesión de ayer|Inicialización única, semana ficticia identificada, plazos conservados, tiempos históricos ausentes siguen ausentes.|
|T05|Normal desde oficina y trabajador, bricolaje y propio. Duración +/−, técnico automático/manual, llamada, rechazo, aceptar, texto libre y ejemplos, negativa, sin hueco, devolver, cambiar día/hora/duración, aprobar|Sin reloj. Reserva exclusiva si corresponde. No confirmar sin conformidad vigente y revisión. Cambio invalida permiso anterior. Cercanía en bricolaje e historial en propio.|
|T06|Urgente oficina y trabajador, compatible/incompatible, plan imposible, reorganizar, reintentar, salida, llegada a 3:59:59, 4:00:00 y 4:00:01|Contacto inmediato y seguimiento. Solo oficina aprueba su vía. Primeras dos llegadas dentro, última fuera, sin variar con duración.|
|T07|Guardia con dos órdenes de turno, titular, suplente, sin suplente, rechazo, silencio, riesgo, aceptación y solicitud anterior. Llegada a 2:59:59, 3:00:00 y 3:00:01|Una solicitud activa. Escalado solo excepcional, sin avisar preventivamente al resto. Plazo desde recepción original. Responsable ve parte al cierre, WhatsApp pendiente fuera de turno. Hora inválida rechazada. Simular pestaña abierta, cerrada y recuperación dentro/fuera de turno, un envío.|
|T08|D/M × 77 pasos repartidos en siete series × cuatro perspectivas, con R. Avanzar por acción y controles|308 vistas por tamaño y modo. Comparar tipo, referencia, actor, mensajes, hora, estado, etiqueta, ruta y siguiente acción con instantánea. Sin cambios en datos operativos derivados de la guía.|
|T09|D/M, saltos de grupo, retroceso, cambio de tipo y vía, reinicio, final, falta de cobertura, origen igual a destino|Sin pasos fantasma, duplicaciones o mensajes futuros. Cierre libera asignación y conserva trazabilidad. Solo vías válidas.|
|T10|D/M R, play, pausa durante ruta, pestaña oculta, volver, reanudar, fin|Sin avance oculto, saltos ni robo de foco. Sin animación espacial reducida. Plazos reales continúan.|
|T11|D F R, 15 escenas × notas abiertas/cerradas × sesión limpia y avanzada. Repetir M en ventana|En D scrollHeight <= clientHeight y scrollWidth <= clientWidth en raíz. Medir también cajas de titular, CTA, notas, progreso, dispositivos y controles dentro del viewport y sus ancestros. Sin colisiones ni pérdida de texto. En M solo scroll vertical.|
|T12|D/M, 6, 13 y guía, mensajes extensos, acentos, nota larga, parte y firma|Proporción A11 ±2 px en objetivos de escritorio, ambos extremos del marco visibles al proyectar. Última información clave sin desplazar.|
|T13|D/M, inspección de títulos, notas, DOM, selector, impresión, pie, /stic y enlaces|Sin presupuesto, datos de socios ni acceso privado simulado. 12 y 14 identifican futuro. Sin funciones ajenas al alcance.|
|T14|D F, diez CTA y tres indicadores de 8, barra global, encadenar Oficina → WhatsApp → Trabajador, recargar, volver y probar fullscreen denegado|Origen exacto, controles y foco disponibles, sin pestañas o bucles inesperados. Selector y teclas no disparan dos acciones.|
|T15|D/M, bandejas de ambos roles y escena 8, todos los grupos, filtros tipo/fase, limpiar y cero resultados|Contadores y listas iguales bajo el mismo predicado. En limpio cuatro nuevos más guardia.|
|T16|D/M, Agenda, histórico, Ajustes, cambiar turno, resumen, abrir y cancelar reinicio por botón/Escape. Confirmar solo en perfil de prueba|Horario válido y sin solapes, avisos sincronizados. Reinicio explícito conserva flota y configuración.|
|T17|D/M, ambas matrículas, alta, edición, asignación, estado, combustible, taller, gastos, intervalos, ITV, seguro, historial y CSV|Validar km decrecientes, duplicados, fechas futuras e importes inválidos. Recalcular alertas y consumo, persistir tras recarga. Trabajador solo su vehículo.|
|T18|D/M, ambos técnicos, Inicio/Trabajos/Disponibles/Vehículo. Completar cinco tipos, pausar y recuperar borrador|Salida, llegada, inicio, fin y cierre registrados una vez. Bloquear informe, resultado, material, foto o firma/motivo ausentes. Probar Sin material, retirar foto, borrar firma, justificar, imprimir y descargar. Separar viaje, trabajo y cierre.|
|T19|D/M, cinco avisos, tres interlocutores y Dirección en guardia. Escribir, enviar, cambiar de canal y abrir tarjeta|Una acción por destino. Oficina ve seguimiento, trabajador solo su aviso, cliente recibe salida únicamente al registrarla. Sin entradas ocultas activas.|
|T20|D/M R, mapa general, oficina, dirección y trabajador, día, persona, prioridad, tipo, estado, marcadores, leyenda, candidatos y asignación|Coinciden posiciones, distancia y ETA para misma hora. Ningún filtro evita guardia exclusiva o aprobación. Sin solapes con leyenda o cajas.|
|T21|D/M, teclado, lector de pantalla, contraste, orientación, teclado virtual y reducción de movimiento en caliente|Texto normal >=4,5:1, grande e interfaz >=3:1. Elementos interactivos 44×44, nombre, rol, estado y foco. Sin anuncios repetidos por segundo.|
|T22|D, WebGL activo, desactivado y pérdida de contexto. Diez montajes, resize, segundo plano, tres recorridos cronometrados|Respaldo SVG funcional, sin errores de consola, geometrías liberadas, umbrales A14 en equipo de reunión.|
|T23|Dos pestañas y trabajadores reclaman a la vez. Selección diferente, enlace mal formado, almacenamiento lleno, recuperación de foco y doble clic|Un solo ganador bajo Web Locks, ninguna transición doble ni mezcla de caso. Error de guardado perceptible sin expulsar controles de escena.|
|T24|Tras implementar, Node >=22.12, npm run build y node --experimental-strip-types --test tests/fleet-model.test.ts. Ejecutar T01–23 sobre versión resultante|TypeScript y Vite correctos, pruebas de flota verdes y circuitos completos. Registrar versión, viewport, estado inicial, esperado, observado y evidencia de cada fallo.|

### Orden de salida y contingencias

1. Congelar referencia visual local antes de tocar CSS. Implementar A01–03, A04 y B01. Validar T01–07. Riesgo principal de A04 es crear una segunda sesión o retrasar un envío existente. Si no supera pruebas de persistencia, mantener el almacén original y usar un perfil temporal iniciado justo antes de exposición con ejemplos guiados aislados.
2. Cerrar A10, A11 y A12/B02 conjuntamente. Validar T08–14 y T24. Si hay desbordamiento reducir primero espaciado, después resumen visible, nunca ocultar controles. Si falla 3D conservar SVG. No lanzar una migración para la reunión.
3. Ejecutar P1 en orden, primero bandeja y vacíos, después mapas. Medir antes y después en iguales condiciones. P2 únicamente tras validar toda la matriz. No sustituir componentes, instalar dependencias, contratar servicios, introducir chat interno, venta eléctrica, almacén, inventario, Factusol o gestión de videovigilancia. Mantener simulación local. Ningún despliegue forma parte de este documento.

### Lista de comprobación final de sala

- [ ] Equipo conectado al proyector, Chromium al 100 %, resolución efectiva y viewport medidos. Confirmar contraste, lectura desde última fila y modo de movimiento elegido.
- [ ] Perfil de demostración aislado, datos ficticios, fuentes e imagen locales, sin pestañas privadas ni notificaciones del sistema. Sesión habitual intacta.
- [ ] Inicio con marca e indicador estables. Ocho destinos disponibles. Presentadores fuera del relato.
- [ ] Quince escenas completas con notas cerradas. Sin cifras comerciales ni datos privados. Atrás y retorno explícito ensayados desde 4, 5, 6, 7, 8, 9, 10, 11, 13 y 15.
- [ ] Ensayar normal desde oficina como hilo principal. En 9 mostrar recepción, propuesta, aprobación, salida, llegada, parte y cierre. Volver a 9. Reservar urgencia y guardia para explicar límites y excepciones.
- [ ] Confirmar que la sesión operativa elegida no arranca vencida. Si contiene actividad antigua, conservarla y usar recorrido aislado. No reiniciar con el cliente delante.
- [ ] Validar WhatsApp sin acciones repetidas, técnico correcto y libre al cierre si no hay otra carga. Resumen visible al jefe, envío diferido.
- [ ] Mapa fluido, etiquetas legibles, alternativa SVG ensayada. Comprobar pausa, teclado, fotos, firma y regreso desde parte.
- [ ] Sin errores bloqueantes ni desplazamiento exterior en escenas o guía a 1366 y 1920. Validaciones pendientes identificadas con responsable antes de dar por buena la presentación.
- [ ] Terminar en la pregunta de la 15. Tratar el presupuesto después de la reunión.
