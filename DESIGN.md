# STIC DASEF · Criterios de interfaz

Amplificación visual con Impeccable sobre la identidad existente. La portada presenta la experiencia comercial; la presentación acompaña una reunión manual; las demos permiten operar con cinco avisos ficticios y estado local compartido.

## Modos y prioridades

- Inicio: Persuade. Fotografía del técnico a todo el ancho, con velo azul para la lectura, titular de hasta 6 rem y acento menta en «intervención». Conservar las entradas a presentación y oficina. El aviso blanco sobre la fotografía consulta el estado real del siniestro normal en la demo y abre ese expediente. Los tres accesos operativos se presentan como filas amplias junto al texto introductorio.
- Presentación: Experience. Escenas cinematográficas variadas sobre la identidad existente: fotografía, conexión entre roles, agenda, vista móvil, contraste entre urgencia y guardia, recorrido y conversación. Una idea principal por escena; el texto comercial completo y los puntos originales permanecen en notas del presentador. Avance manual, pantalla completa y controles siempre accesibles en móvil. Configurar la secuencia en `src/slides.ts`.
- Trabajador: Operate móvil. Cabecera compacta, navegación inferior Trabajo/Avisos/Agenda/Mapa y menú general desplegable. La aceptación de guardia y el siguiente paso de la intervención preceden a la información secundaria. Los avisos disponibles se sitúan antes de la agenda y muestran primero los urgentes compatibles, sin cambiar sus condiciones de acceso. Al finalizar el trabajo, el parte es la tarea principal; el detalle de tiempos se conserva en un desplegable.
- Oficina, dirección y mapa: Operate empresarial. Navegación lateral azul persistente a partir de 1100 px; cabecera y menú en pantallas menores. Oficina conserva bandeja y expediente en paralelo. Dirección presenta sus conteos reales antes del mapa y un histórico tabular con acceso al expediente y a los partes. El mapa conserva las posiciones simuladas, rutas y filtros, con marcadores compactos y leyenda separada de flota.
- WhatsApp: Operate conversacional. Conversación como superficie principal; iniciales del interlocutor, contexto de simulación, bocadillos legibles y respuestas rápidas. El estado vacío incluye el acceso al aviso en oficina. No añadir mensajes, fechas o confirmaciones que no existan en el circuito.

## Sistema visual

- Azul de marca y texto: `#102638`.
- Turquesa de marca: `#0d8078`; acciones primarias: `#0a7169` con texto blanco.
- Menta: `#a7ebd8` para acciones sobre azul.
- Fondo: `#f3f6f5`; paneles blancos; líneas: `#dce5e2`.
- Texto secundario: `#51646a`.
- Tipografía: Inter variable, alojada localmente, con licencia OFL en `public/`. Usar tamaño óptico automático y pesos para jerarquía. Espaciado de titulares: como máximo `-.04em`.
- Paneles: radio de 14 px y borde completo. La selección de un aviso usa el fondo y el borde de su tipo, además de `aria-pressed`.
- Estados y tipos se identifican con texto además de color. Los contadores utilizan cifras tabulares.

## Comportamiento y adaptación

- Controles principales de al menos 44 px. Los selectores móviles usan 16 px para evitar el zoom automático en iOS.
- Filtros de mapa alineados en columnas; en móvil, fecha y trabajador ocupan una fila completa. No recortar controles dentro de paneles.
- Navegación móvil de dos columnas con estado expandido, cierre con Escape y devolución del foco al botón.
- Enlace inicial «Saltar al contenido», foco visible, selección y cursor con colores de marca.
- Una entrada de contenido de 650 ms con revelado acotado y desaceleración por escena manual; llegada de mensajes de 200 ms. Sin esperas de interacción ni secuencias automáticas. Con movimiento reducido, eliminar el movimiento espacial; la representación del mapa se actualiza al cambiar la operativa y los relojes de negocio siguen contando.
- Tiempos: resumen visible y registro completo desplegable; impresión y descarga del parte conservan todos los tiempos.
- Parte: agrupar informe/resultado, evidencias y conformidad. Mantener las validaciones existentes y permitir recuperar el borrador por aviso y trabajador en `sessionStorage` de la misma pestaña, incluidas fotos y firma. No es un envío ni un cierre automático. Mostrar fallo de guardado si el navegador rechaza el almacenamiento.
- Mantener el texto en español, los datos ficticios, las condiciones comerciales y las reglas de negocio documentadas en `AGENTS.md`.

## Verificación

Compilar con `npm run build`. Inspeccionar escritorio y móvil; comprobar navegación, diapositivas, controles, estados, sincronización entre pestañas y circuitos de los cinco tipos de aviso cuando cambie la estructura operativa.
