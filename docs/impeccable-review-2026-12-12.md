# Revisión visual de DASEF Experience · 12 de diciembre de 2026

## Método y contexto

Dos evaluaciones independientes autorizadas por el usuario: diseño y evidencia técnica. Ambas utilizaron Chromium con contextos aislados y datos de demostración. Contexto: `AGENTS.md`, `DESIGN.md`, `STATUS.md` y el encargo del usuario. `PRODUCT.md` no existía al iniciar la revisión; se ha documentado a partir de esas fuentes.

Objetivo estable: `src/` de `/home/rafa/proyectos/dasef-experience`. La revisión se entregó inicialmente en local, sin commit, push ni publicación. El usuario autorizó posteriormente su publicación en el repositorio y Netlify. Se conserva la portada anterior.

El lanzador de Impeccable devolvió `Permission denied` (salida 126) al intentar `critique-storage slug`, `detect --json src` y `motion-capture`. No se reparó ni se reintentó el cargador de contexto. El detector y su overlay no están disponibles; no hay resultados mecánicos ni historial formal de Impeccable que puedan presentarse como limpios. Esta es una revisión visual y funcional con archivo manual en este documento.

El servidor local ya estaba abierto antes de la revisión. No se inició un servidor exclusivo para critique ni un live-server de overlay.

## Diagnóstico inicial

La identidad azul, turquesa y menta y la tipografía Inter son coherentes. La portada comunica el producto y oficina permite seguir un expediente. Sin embargo, la presentación repetía grandes iconos decorativos, trabajador se comportaba como una página larga y WhatsApp parecía inactivo antes de aceptar un aviso.

La evaluación de diseño inicial obtuvo **26/40** en heurísticas de Nielsen. Es una valoración de diseño de las vistas observadas, no una certificación de accesibilidad ni de reglas de negocio. No se ha fabricado una puntuación numérica posterior.

| Heurística | Inicial | Hallazgos que mejoran el siguiente punto |
|---|---:|---|
| Visibilidad del estado | 3 | A6, A10 |
| Correspondencia con el mundo real | 3 | A7 |
| Control y libertad | 3 | A6, B4 |
| Consistencia y estándares | 3 | A7, A12 |
| Prevención de errores | 3 | A7, B1 |
| Reconocimiento frente a recuerdo | 3 | A5, B3 |
| Flexibilidad y eficiencia | 2 | A3, A4, A6, B5–B7 |
| Estética y minimalismo | 2 | A1, A2, A10 |
| Reconocimiento y recuperación de errores | 2 | A7, B1 |
| Ayuda y documentación | 2 | A8 |

Carga cognitiva inicial: moderada en presentación y oficina; alta en trabajador durante el cierre; WhatsApp tenía poca información pero desplazaba el siguiente paso fuera del estado vacío. Perfiles utilizados: trabajador móvil distraído, visitante nuevo y usuario de teclado/baja visión. El principal recorrido emocional pasaba de una portada convincente a diapositivas repetidas, recuperaba credibilidad en oficina y volvía a generar esfuerzo en móvil.

## Hallazgos y resolución

| ID | Prioridad inicial | Zona y problema | Cambio / disposición |
|---|---|---|---|
| A1 | P1 | Presentación: misma composición e icono en escenas diferentes | Composiciones por escena con información real o narrativa existente. Revisado visualmente. |
| A2 | P1 | Escenas 7 y 13 demasiado verbosas para proyección | Idea principal visible, módulos de apoyo y texto original íntegro en notas. Plazos y provisionalidad siguen visibles. |
| A3 | P1 | Aceptar guardia quedaba debajo de la pantalla móvil | Cabecera compacta, datos esenciales y acciones antes de descripción y tiempos secundarios. Verificado dentro del área útil de 390×844. |
| A4 | P1 | Avisos disponibles tras toda la agenda | Avisos antes de agenda, urgentes compatibles primero y acceso inferior directo. Solo cambia el orden visual. |
| A5 | P1 | Etiquetas superpuestas en mapa móvil | Marcadores compactos, selección destacada y leyenda de flota fuera del mapa. Posible proximidad residual de marcadores coincidentes: P3 cosmético. |
| A6 | P2 | Parte precedido de todo el registro de tiempos | Parte principal en pendiente de cierre; contexto y registro conservados en desplegables. |
| A7 | P2 | Carga de fotos nativa y requisitos poco visibles | Acción española, formatos y límites visibles, observaciones opcionales, grupos de formulario y área de firma ampliada. Validación original conservada. |
| A8 | P2 | WhatsApp vacío sin siguiente paso cercano | Acceso a oficina dentro del estado vacío y conversación protagonista cuando hay mensajes. |
| A9 | P2 | Conteos de dirección subordinados al mapa | Resumen operativo con datos existentes antes de la flota; histórico tabular adaptable. |
| A10 | P2 | Ocho fechas casi vacías compiten con la decisión | Resumen de tiempos y registro completo desplegable; documentos exportados conservan el registro completo. |
| A11 | P3 | Selector móvil de escenas truncado | Tipografía y disposición adaptadas; contexto completo en cabecera. |
| A12 | P3 | Poca diferencia entre experiencias de aplicación | Navegación y composición específicas para trabajador, conversación y dirección. |
| B1 | P1 | Borrador perdido al cambiar trabajador | Borrador por intervención/trabajador en la misma pestaña, con texto, foto y firma recuperables tras cambio y recarga. Verificado independientemente. |
| B2 | P2 | Telecomunicaciones cortada en escena móvil | Hijos de grid con ancho mínimo cero, escala y ajuste de palabra; escenas medidas a 320–1920 px. |
| B3 | P2 | Etiquetas de flota ocultan pines | Etiquetas largas trasladadas a leyenda; selección conserva datos y nombres accesibles. Véase A5. |
| B4 | P2 | Vehículos seguían moviéndose con movimiento reducido | Reloj visual separado del operativo; posición estable durante 2,2 s y cuenta atrás en funcionamiento. |
| B5 | P2 | Menú móvil de 41×39 px | Caja interactiva mínima de 44×44 px. |
| B6 | P3 | Filtro de pendientes de 40 px | Restaurado mínimo de 44 px. |
| B7 | P3 | Enlaces de pie de 19 px | Área interactiva de 44 px. |
| V1 | P2 posterior | Algunas escenas móviles requerían bajar para avanzar | Controles de presentación fijos en móvil, con espacio inferior y safe area. |

No se detectó un P0 en los circuitos inspeccionados. Las prioridades describen impacto de diseño, no nuevas condiciones de negocio.

## Criterios aplicados

- `layout` y `typeset`: jerarquía, medida, densidad y estructura de cada zona; registros secundarios desplegables.
- `bolder`: ampliar la expresividad de la presentación dentro de la identidad existente, sin decoraciones de dashboard.
- `animate`: una entrada de escena manual y llegada breve de mensajes; sin dependencias nuevas.
- `adapt`: pantallas pequeñas, controles táctiles, firma, mapa y navegación inferior; teclado y pantalla completa.
- `polish`: foco, nombres accesibles estables al restaurar campos, estados vacíos, leyendas y consistencia.

## Evidencia y validación

- Chromium: ocho rutas entre 320 y 1920 px; las 15 escenas también a 320, 390, 768, 1440 y 1920 px, comprobando recortes internos.
- Cinco circuitos completos, dos trabajadores concurrentes, reserva exclusiva, cambios y confirmación de cita, fotos, firma, impresión, descarga, estado compartido y persistencia.
- Comprobación específica de borrador, evidencia y firma tras cambio de trabajador y recarga; fase de negocio permanece en pendiente de cierre.
- Movimiento reducido del mapa con plazo activo; teclado, menú, progreso y pantalla completa de presentación.
- `npm run build`: TypeScript y compilación de producción.
- Capturas antes/después: `/tmp/dasef-zones-before`, `/tmp/dasef-zones-final`. Capturas secuenciales de movimiento: `/tmp/dasef-zones-motion`.

El revisor independiente de movimiento emitió **ship para el alcance capturado**: continuidad de la escena y de la conversación, y ausencia de movimiento espacial en sus variantes reducidas. Las capturas secuenciales registran el tiempo observado y tienen sobrecoste de muestreo; no prueban 60 fps, latencia exacta, GPU móvil o rendimiento físico en un televisor/proyector.

## Límites restantes

- Detector automático y archivo formal de Impeccable no disponibles por permisos del lanzador.
- La representación del mapa sigue siendo ficticia. Dos posiciones cercanas pueden aproximar sus iconos, aunque las etiquetas legibles permanecen fuera del mapa y la selección sigue accesible.
- Borradores locales a la misma pestaña: no son sincronización de borradores entre dispositivos ni una copia en servidor. Si el navegador impide guardarlos, aparece un aviso.
- No se ha probado hardware físico de proyección ni dispositivos móviles reales. La comprobación de presentación se realizó en Chromium, incluida pantalla completa.
- No se alteraron máquinas de estado, permisos, plazos, precios, alcance o dependencias. La publicación se autorizó expresamente después de la revisión local.

Questions skipped: el usuario ya definió prioridades, alcance y restricciones y autorizó aplicar las mejoras; la revisión posterior no observó problemas P0/P1 pendientes.
