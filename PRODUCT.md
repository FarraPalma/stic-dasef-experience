# DASEF Experience

## Producto y contexto

Demostración comercial de STIC para Grupo DASEF. Conecta oficina, trabajadores y conversaciones simuladas de WhatsApp, con agenda, flota, tiempos y partes digitales. La flota incorpora fichas por matrícula, repostajes, kilometraje y mantenimiento. Los datos, roles, coordenadas y envíos se simulan en el navegador; el estado se comparte localmente entre pestañas.

Contexto documentado a partir de `AGENTS.md`, `STATUS.md` y el encargo de revisión del 12 de diciembre de 2026. No constituye una ampliación comercial.

## Users

- Presentadores de STIC y asistentes a la reunión de DASEF: seguir una narrativa comercial manual y abrir las demostraciones conectadas en un televisor o proyector.
- Trabajadores: consultar avisos compatibles y su agenda, aceptar las intervenciones autorizadas, registrar desplazamiento y trabajo, y cerrar el parte con evidencias y firma o justificación.
- Oficina: revisar avisos, preparar y aprobar citas o asignaciones conforme a las reglas existentes, y consultar agenda, mapa y seguimiento.
- Dirección: consultar la operativa completa, los tiempos, los partes y los resúmenes de guardia.

## Experiencias

- Presentación comercial: cinematográfica, con escenas variadas, titulares grandes, poco texto y narrativa visual. Conserva la escaleta, avance manual, enlaces a las demos y presupuesto posterior a la reunión.
- Trabajador: producto móvil para personas sin conocimientos informáticos. Cuatro pantallas: Inicio, Trabajos, Disponibles y Vehículo. Priorizar el siguiente trabajo y los avisos importantes; una acción principal por estado, llamada y navegación directas, parte guiado sin volver a pedir datos conocidos.
- Oficina y dirección: inicio centrado en pendientes, con indicadores que abren listas concretas. Priorizar urgencias y avisos que requieren intervención. Mantener mapa, planificación, estadísticas, configuración e históricos en secciones secundarias. No requiere formación técnica para las operaciones habituales.
- WhatsApp: conversaciones simuladas legibles y ligadas al expediente y al siguiente paso autorizado.

## Control de furgonetas

Ampliación solicitada expresamente por el usuario: oficina y dirección consultan toda la flota; cada trabajador consulta su furgoneta asignada y registra sus repostajes. Alta y edición de vehículos, asignación, matrícula, modelo, combustible, año, bastidor opcional, lectura inicial, ITV, seguro y observaciones.

Cada repostaje registra fecha/hora, kilómetros, litros, precio por litro, importe calculado y gasolinera/localidad. Los registros de taller incluyen tipo, fecha, kilómetros, coste, taller y descripción. Revisión y aceite se calculan de forma independiente desde su último registro; una reparación solo reinicia el aceite cuando se indica expresamente que se cambió. Intervalos iniciales de ejemplo de 30.000 km, editables por vehículo y sujetos al plan del fabricante/taller. Sin historial previo se solicita el registro, sin inventar el próximo vencimiento.

El kilometraje procede de lecturas introducidas, nunca de la animación del mapa. Se comprueba su coherencia cronológica, incluyendo entradas históricas. Consumo estimado entre depósitos llenos, con parciales intermedios. Avisos visibles por kilometraje y fechas de ITV/seguro; no se envían notificaciones externas. Historial y descarga CSV. El estado de taller es informativo y no modifica las reglas de asignación de intervenciones.

Se mantiene la arquitectura de demostración: datos ficticios iniciales, roles simulados, almacenamiento local y sincronización entre pestañas del mismo navegador. No hay servidor compartido entre dispositivos, telemetría ni conexión con gasolineras o talleres. Los nuevos datos de flota tienen su propio almacenamiento y no se borran al reiniciar los cinco avisos.

## Brand Commitments

- Español. Azul `#102638`, turquesa `#0d8078`, menta y superficies claras. Reutilizar Inter local, componentes y recursos existentes.
- Conservar la portada y los avances anteriores. Diferenciar las experiencias mediante composición, escala, densidad y navegación, sin reconstruir el proyecto.
- Evitar degradados ornamentales, exceso de tarjetas, sombras innecesarias e iconografía repetitiva.

## Límites

Conservar las funcionalidades y reglas de negocio de los avisos, permisos, plazos, estados y precios. La ampliación de flota está autorizada por el encargo actual; no presupone cambios de precio ni compromisos comerciales adicionales. Los cinco tipos de aviso, las condiciones de aprobación, las evidencias del parte y las exclusiones se rigen por `AGENTS.md`.

No añadir APIs de pago ni dependencias innecesarias. La revisión se valida primero en local. La publicación posterior requiere autorización explícita del usuario, recibida para esta entrega.
