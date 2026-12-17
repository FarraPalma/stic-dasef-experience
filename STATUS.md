# Estado

## Presentación final · 17 de diciembre de 2026

- Cabecera común con ocho destinos, notas y pantalla completa en la barra inferior de presentación, retorno a la escena desde las herramientas y móviles verticales en escenas 6 y 13. El recorrido conserva sus siete secuencias y los cinco tipos de aviso. Inicio y presentación difieren la creación de la sesión operativa cuando el perfil está limpio.
- Bandejas conectadas con los indicadores, ajustes y reinicio explícito, jornada por técnico y un acceso contextual a oficina en WhatsApp. Mapas con filtros compartidos, rutas de la cuadrícula local, pausa independiente del plazo y respaldo SVG. Presentadores queda en su URL reservada.
- Chromium 149.0.7827.55. Comprobadas las 15 escenas en ventana y pantalla completa, las siete variantes en 3.696 montajes, los cinco circuitos con cierre, las pestañas de operación y flota, las migraciones, los plazos exactos, la reserva concurrente y la pérdida de contexto WebGL con diez remontajes. Node 24.23.0, siete pruebas de flota y `npm run build` correctos. Vite mantiene el aviso por tamaño del módulo 3D diferido.
- La [matriz del plan](PLAN_PRESENTACION_FINAL.md) recoge el alcance y las pruebas parciales. Quedan el ensayo en sala y proyector, el rendimiento con su GPU y la revisión exhaustiva de accesibilidad física.
- Demo local en el puerto 4392 mediante el servicio temporal `stic-dasef-experience-demo.service`. El sitio de Netlify está conectado a `main`. Netlify registró el intento de publicación del commit principal y lo omitió por el límite de créditos de la cuenta. La URL pública conservaba la versión anterior.


## Implementación de AUDIT_MASTER · 17 de diciembre de 2026

- Referencia local conservada con capturas de 1366 × 768 y 1920 × 1080. Bloque de coherencia y foco comprobado en Chromium con siete guiones, guardia de un minuto, alerta inicial, relevo, enlace vencido, teclado y cliente propio sin trayecto. La escena 13 usa el siniestro normal y abre ese mismo expediente.
- Bloque de composición comprobado con 120 variantes de presentación y 616 combinaciones de etapa, vista y resolución. Teléfonos de 246 × 460 y 356 × 680 px, comentario por etapa, hora compartida y controles de 44 px.
- Bloque 3D comprobado en Chromium con WebGL y respaldo 2D. Furgonetas con geometría compartida, puentes alineados, variantes de fachada, faros nocturnos, trazado compartido con DASEF Live y encuadre del cierre. La medición por ráfagas WebGL a 1366 × 768 pasó de 78 a 62 llamadas máximas observadas. El módulo diferido de Three.js quedó en 593 kB antes de compresión y Vite conserva el aviso de tamaño.
- Mejoras opcionales aplicadas. La portada identifica el expediente de oficina, la configuración de guardia requiere una sola apertura, el horario inválido recibe un aviso junto al campo y cada llamada muestra una única confirmación.
- Verificación final con los cinco circuitos y cierre de parte, siete secuencias de WhatsApp, reserva normal y urgente entre pestañas, rechazo de imagen inválida, borrador, exportación, agenda y flota. Comprobados los límites de llegada de guardia, la reconformidad por fecha, hora y duración, 1024 × 768, móvil de 320 a 430 px, teclado, zoom, reproducción completa, saltos y conservación del estado operativo. Las siete pruebas de flota y `npm run build` pasaron.
- Pendientes del entorno de reunión: renderizado con su GPU y proyector, medición de p95 y memoria en ese equipo, ensayo con un asistente ajeno al producto y comprobación con lector de pantalla y teclado virtual físicos. Revisión disponible en local.

## Portada recuperada y recorrido independiente · 17 de diciembre de 2026

- Portada y navegación recuperadas de `4f79f19`. La compilación de ese commit coincidió con los archivos JS y CSS servidos por Netlify. Las 15 escenas y los módulos de oficina, trabajador, WhatsApp, dirección y DASEF Live conservan sus rutas. `/recorrido` se abre desde inicio, navegación y la escena 9, con retorno a la misma escena.
- El recorrido usa siete secuencias de ejemplo para cinco tipos de aviso. Cada salto recupera la instantánea del reductor correspondiente. La reproducción, la pausa y el reinicio operan sobre esas instantáneas y conservan expedientes, agenda y flota del navegador.
- WhatsApp reutiliza los mensajes de cliente y trabajador y añade el canal de notificaciones a oficina. Los avisos de reserva, asignación, salida, llegada, inicio, fin y parte nacen de las transiciones registradas. En guardia, los avisos se dirigen al titular o al relevo autorizado ante un escalado. Dirección puede abrir el parte al cierre y recibe el resumen simulado en el horario configurado. Los expedientes existentes conservan sus mensajes y tiempos. Las notificaciones nuevas de oficina se generan desde las transiciones posteriores a esta actualización.
- DASEF Live conserva los filtros, trayectos, selección de avisos y partes. La gestión desde el mapa prepara una cita o una asignación de oficina. Three.js sigue siendo el motor del mapa 3D, con modelos procedurales, fachadas encaladas y cubiertas de teja, sombras, iluminación nocturna, rutas con curvas y cámara por etapa. Se conserva el plano 2D de respaldo. Las transiciones de la interfaz usan CSS y respetan la preferencia de movimiento reducido.

Verificación local en Chromium de los cinco circuitos de trabajo, reservas concurrentes, aprobación desde oficina, guardia autónoma y escalado, los tres canales de WhatsApp, reanudación del envío de guardia tras recarga, cierre y exportación de partes. Comprobadas las 15 escenas en ventana y pantalla completa, con y sin notas, y 616 combinaciones de etapa y perspectiva, a 1366×768 y 1920×1080, sin scroll, recortes ni solapamientos. Verificados el avance manual, la reproducción y pausa, el retorno a la escena 9, el reinicio independiente y 21 vistas móviles sin desplazamiento horizontal. Pruebas existentes de flota (7) y `npm run build` correctos. Vite mantiene el aviso por tamaño del módulo 3D, que se carga al abrir el mapa. Netlify queda en la versión publicada para la revisión local.

## Demo guiada de avisos 3D · 16 de diciembre de 2026

La portada y DASEF Live adoptan la estructura de `Demo_guiada_app_de_avisos_3D.html`: panorámica de la flota, entrada del aviso, reloj y cierre en la ciudad, pantalla de cada rol y guía fija con pasos y reproducción. Las dos vías de aceptación se usan en normal y urgente. La guardia conserva la aceptación por turno, y bricolaje y cliente propio conservan la coordinación de cita desde oficina.

«Simular alerta» abre el aviso operativo. Los pasos de la reproducción se generan con el mismo reductor, con datos de ejemplo y sin escribir en el espacio de trabajo. Desde cualquier escena se puede volver al aviso y operar con los controles de oficina, WhatsApp, trabajador y parte. Agenda, flota, pendientes, histórico, guardias y la presentación siguen disponibles.

Verificación en Chromium de siete recorridos guiados, reproducción y retorno al aviso, cinco circuitos completos con parte y sincronización, mapas, móvil y compilación de producción. Netlify sigue sujeto al límite de créditos de la cuenta.

## Refinamiento visual de la demo · 16 de diciembre de 2026

- Ciudad 3D con asfalto, cruces, puentes, fachadas y furgonetas orientadas al trayecto. Cámara encuadrada con los puntos del aviso, etiquetas con separación y líneas guía, ruta activa con contorno y agenda discontinua. Guía, reloj e hitos integrados en el escenario.
- Presentación de 15 escenas en lienzo 16:9, con controles y notas dentro del presupuesto de pantalla. Plano conjunto de oficina, WhatsApp y trabajador a partir del mismo expediente. Ajustes de jerarquía, plazos y tactilidad en las vistas móviles.
- Verificación en Chromium a 1366×768 y 1920×1080 en ventana y pantalla completa, con las notas cerradas y abiertas. Vistas móviles a 360, 390 y 430 px. Cinco circuitos con cierre de parte, sincronización entre pestañas, filtros y movimiento reducido. Pruebas de flota, build y revisión de WebGL.
- Cambios publicados en `main` en GitHub. Netlify omitió el despliegue de producción porque la cuenta superó su límite de créditos.

## Control de furgonetas · 12 de diciembre de 2026

Ampliación solicitada por el usuario sobre las interfaces simplificadas. Publicación mediante GitHub y Netlify con la configuración existente.

- Nueva sección «Flota» en oficina y dirección: vista de todas las furgonetas, matrícula, trabajador asignado, kilometraje, último repostaje y avisos. Alta y edición de vehículos sin borrar históricos. Matrícula y asignación únicas; vehículos sin asignar permitidos. Ficha con modelo, combustible, año, bastidor opcional, ITV, seguro, estado informativo y observaciones.
- «Vehículo» del trabajador muestra únicamente su furgoneta, prioriza «Registrar repostaje» y conserva el mapa autorizado en un desplegable. Repostajes con fecha/hora, cuentakilómetros, litros, €/l, importe automático y gasolinera/localidad. Identidad de vehículo y actor automática. Guardado y confirmación explícitos.
- Taller: revisiones, aceite, reparaciones, neumáticos e ITV con fecha, km, coste, taller y trabajo realizado. Revisión y aceite tienen intervalos independientes configurables, inicialmente 30.000 km como ejemplo solicitado. Un arreglo no reinicia la revisión. El aceite solo se reinicia si se registra su cambio. Sin último mantenimiento no se inventa el siguiente; el usuario registra la última intervención conocida.
- Avisos preventivos por km (margen editable), mantenimiento pendiente y vencimientos de ITV/seguro. No hay mensajes externos automáticos. Registrar una ITV no cambia por sí solo su fecha de validez: se actualiza en la ficha. El estado de taller es informativo y no altera asignaciones de trabajos.
- Historial completo de combustible/taller, gastos registrados, kilómetros desde lectura inicial y consumo estimado entre llenados completos, incluyendo parciales intermedios. Descarga CSV de toda la flota o del vehículo autorizado. Presentación comercial conectada a los registros de flota, con acceso directo a la demostración.
- Almacenamiento separado `stic-dasef-fleet-v1`, persistente en el navegador, sincronizado entre pestañas y serializado con Web Locks. No afecta al estado de avisos; reiniciar los avisos conserva la flota. Datos iniciales ficticios. Validación cronológica de kilometraje, fechas no futuras y valores de combustible. Un fallo de guardado conserva el formulario y permite reintentar.

Verificación: siete pruebas de cálculo/validación (`node --experimental-strip-types --test tests/fleet-model.test.ts`); Chromium a 360/390/768/1440 px, inspección visual de flota, ficha, repostaje, históricos, mapa y presentación. Repostaje → aviso → taller → nuevo vencimiento; sincronización entre oficina, trabajador y dirección; persistencia, alta/edición, CSV limitado al vehículo, lecturas inválidas y fallo de almacenamiento. Cinco circuitos de avisos completos, concurrencia de trabajadores, fotos, firma, impresión y descarga conservados. `npm run build` correcto. Sin dependencias nuevas ni cambios en máquinas de estado, permisos, plazos, precios o automatizaciones de avisos.

Límites: sigue siendo una demostración local, sin base de datos compartida entre dispositivos, roles reales ni telemetría. Intervalos y fechas deben ajustarse a cada vehículo; los avisos dependen del último cuentakilómetros registrado. No se estiman kilómetros a partir del mapa ni se generan tiempos reales para registros de demostración.

## Simplificación con Impeccable distill · 12 de diciembre de 2026

Entrega autorizada para GitHub y Netlify con la configuración existente. Se conservan la portada y la presentación comercial.

- Oficina y dirección abren en pendientes: nuevos avisos, citas por aprobar, trabajos activos y trabajadores disponibles. Cada indicador abre su lista; urgencias y guardias requieren atención primero. El expediente se abre al elegir un aviso; en móvil ocupa la pantalla sin la lista encima.
- Navegación general reducida a las cuatro experiencias y «Más». Mapa, agenda, histórico, estadísticas y configuración siguen accesibles en secciones secundarias; filtros y datos completos se muestran cuando se piden.
- Se conservan Aceptar, Llamar, Rechazar, duración +/−, selección de trabajador y aprobación/modificación/devolución de propuestas. Rechazo y cierre de parte requieren confirmación explícita, sin una ventana emergente adicional.
- Trabajador utiliza cuatro pantallas: Inicio, Trabajos, Disponibles y Vehículo. Inicio muestra el siguiente trabajo y avisos importantes; cada intervención presenta la siguiente acción permitida, llamada al cliente y navegación externa. La agenda sigue en Trabajos y el mapa muestra solo su operativa autorizada.
- Parte guiado en tres pasos: trabajo realizado, fotos y firma. Los datos del aviso, cliente, trabajador y tiempos se incorporan desde el sistema; observaciones quedan opcionales y secundarias. «No he utilizado material» es una elección explícita. Se mantienen los requisitos, límites y borradores recuperables, incluido el paso actual.
- Demostraciones y enlaces entre oficina, trabajador y WhatsApp abren el aviso o sección correspondiente. No se envían llamadas ni mensajes automáticamente desde esos accesos.

Verificación: Chromium en móvil y escritorio, 14 vistas/secciones a 360/390/768/1440 px, indicadores accionables, controles de aviso, rechazo cancelable, parte guiado y borrador tras recarga. Cinco circuitos completos, concurrencia de trabajadores, mapas/WhatsApp, fotos, firma o justificación, impresión y descarga de partes. `npm run build` correcto. Sin cambios en máquinas de estado, permisos, plazos, precios, alcance, automatizaciones ni dependencias (`demo.ts`, `store.ts`, `scenarios.ts`, `field.ts` y `planning.ts` intactos).

## Revisión con Impeccable · 12 de diciembre de 2026

**Revisión validada y publicación autorizada por el usuario.** Entrega mediante la rama `main` del repositorio dedicado y su despliegue conectado en Netlify. Se conserva la portada anterior.

- Presentación comercial: composiciones cinematográficas distintas para fotografía, conexión entre roles, agenda, trabajador, urgencias, recorrido y conversación. Titulares grandes, una idea principal por escena y texto comercial original íntegro en notas del presentador. Avance manual, pantalla completa y controles persistentes en móvil.
- Trabajador: cabecera compacta y navegación inferior Trabajo/Avisos/Agenda/Mapa. Aceptación y siguiente acción antes de datos secundarios; avisos compatibles antes de agenda, con urgentes primero. El parte se prioriza al finalizar el trabajo, con campos agrupados, fotos en español y firma ampliada.
- Borrador del parte: conserva texto, resultado, materiales, observaciones, fotos y firma por intervención/trabajador en la misma pestaña, incluido al recargar. No cierra ni envía el parte automáticamente. Avisa si el navegador impide guardarlo.
- Oficina y dirección: se conservan bandeja/expediente, mapa, planificación y seguimiento. Resumen operativo con conteos existentes, histórico tabular adaptable con acceso al aviso y todos los partes, y registro detallado de tiempos desplegable. Exportación e impresión conservan todos los tiempos.
- WhatsApp: interlocutor y simulación más claros, mensajes y respuestas legibles, acceso directo a oficina en la conversación vacía y transición breve al recibir mensajes. Se mantienen los mensajes y pasos existentes.
- Mapas: marcadores compactos, selección destacada y leyenda separada de flota. Movimiento reducido respeta la preferencia visual sin detener los relojes ni alterar plazos.

Verificados en Chromium los cinco circuitos completos, concurrencia de trabajadores, fotos, firma, impresión, descarga, persistencia y sincronización entre pestañas; borrador recuperado tras cambio de trabajador y recarga; ocho rutas de 320 a 1920 px, las 15 escenas a cinco anchuras, teclado y pantalla completa. `npm run build` correcto. No hay cambios en `demo.ts`, `store.ts`, `scenarios.ts`, `planning.ts` ni `field.ts`; no se añaden dependencias.

Contexto de producto documentado en `PRODUCT.md` (no existía). Criterios actualizados en `DESIGN.md`; crítica, evidencias y límites en [docs/impeccable-review-2026-12-12.md](docs/impeccable-review-2026-12-12.md).

Limitaciones: el lanzador de Impeccable devuelve `Permission denied`, por lo que su detector/overlay y archivo formal no estuvieron disponibles; se usaron las referencias de la habilidad, dos revisiones independientes y Chromium. No se midió rendimiento en hardware físico de TV/proyector o móvil. Los mapas continúan siendo simulados y puede quedar proximidad visual entre iconos coincidentes. Borradores limitados a la misma pestaña.

## Entrega anterior publicada

Segundo pase de Impeccable con cambios visuales de mayor alcance: portada fotográfica a todo el ancho, titular con acento menta, aviso conectado al estado local y accesos operativos en filas. Las demos incorporan navegación lateral azul en escritorio y oficina presenta bandeja y expediente en paralelo. Se conservan las reglas de negocio y el almacenamiento existente.

Refinamiento de interfaz con Impeccable: portada y tipografía Inter local, accesos a DASEF Live, navegación por teclado y filtros adaptados a móvil. Oficina prioriza la bandeja y las acciones del expediente; trabajador prioriza las intervenciones y alertas. Los mapas siguen accesibles en cada página con «Ver mapa». Sistema visual documentado en `DESIGN.md`.

Verificados nuevamente los cinco circuitos completos, concurrencia entre trabajadores, fotos, firma, descarga de partes y persistencia. Compilación correcta e inspección visual en escritorio y móvil.

Entrega integrada sobre los cinco avisos existentes.

- Trabajadores pueden coger normales y urgentes compatibles con reserva exclusiva. Las guardias mantienen titular por turno y aceptación directa. Citas normales, bricolajes y clientes propios mantienen negociación y aprobación de oficina.
- Tiempos automáticos de recepción, aceptación, asignación, salida, llegada, inicio, fin y cierre. Cronómetros separados y cumplimiento de 4 h urgentes / 3 h de guardia.
- Parte obligatorio con informe, resultado, material, fotografías y firma o justificación. Observaciones opcionales. Consulta, impresión/PDF y descarga HTML desde oficina y dirección.
- DASEF Live muestra flota animada, recorridos por día, filtros y recomendaciones con asignación. La app del trabajador muestra su recorrido y avisos compatibles.
- WhatsApp incluye tarjetas con mapas y datos de intervención. Se comunica la salida al cliente al registrarla. Dirección dispone de histórico de partes y resumen de guardia con envío simulado en horario configurable fuera del turno nocturno.
- Presentación actualizada para los siete bloques. Se conservan las exclusiones y el presupuesto posterior a la reunión.

Verificados la máquina de estados y los cinco circuitos completos en Chromium, firmas, fotografías, descarga de partes, concurrencia entre trabajadores, persistencia, móvil y escritorio. Build correcto. Los datos de versiones anteriores se conservan.

Todo se simula localmente en un navegador con estado compartido entre pestañas. Los roles son de demostración. La animación de vehículos está acelerada. Los envíos programados se procesan con la sesión abierta o al recuperarla. Fotografías comprimidas para el almacenamiento local.

Desarrollo con `npm run dev`, compilación con `npm run build`. Rama `main` del [repositorio](https://github.com/FarraPalma/stic-dasef-experience) conectada al [sitio de Netlify](https://stic-dasef-experience.netlify.app).

Verificación final completada: impresión, asignación desde el mapa, movimiento de vehículos y privacidad de la vista del trabajador. La reanudación nocturna aplaza el resumen a la siguiente hora permitida. Publicación continua mediante GitHub y Netlify.
