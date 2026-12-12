# Estado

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
