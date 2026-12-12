# STIC DASEF · Criterios de interfaz

Amplificación visual con Impeccable sobre la identidad existente. La portada presenta la experiencia comercial; la presentación acompaña una reunión manual; las demos permiten operar con cinco avisos ficticios y estado local compartido.

## Modos y prioridades

- Inicio: Persuade. Fotografía del técnico a todo el ancho, con velo azul para la lectura, titular de hasta 6 rem y acento menta en «intervención». Conservar las entradas a presentación y oficina. El aviso blanco sobre la fotografía consulta el estado real del siniestro normal en la demo y abre ese expediente. Los tres accesos operativos se presentan como filas amplias junto al texto introductorio.
- Presentación: Experience. Titular protagonista, avance manual, contexto de diapositiva junto a los controles y soporte de pantalla completa y movimiento reducido.
- Oficina, trabajador, dirección y mapa: Operate. Navegación lateral azul persistente a partir de 1100 px, con iconos y selección turquesa; en pantallas menores, cabecera azul y menú desplegable. Oficina presenta la bandeja junto al expediente en escritorio, con desplazamiento propio para la lista. Trabajador abre con intervenciones y alertas. Los expedientes usan una cabecera azul para identificar el aviso y el estado. El mapa continúa disponible en la página y mediante «Ver mapa». Dirección y DASEF Live conservan la flota como vista principal.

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
- Una entrada animada para el contenido de cada diapositiva; respetar `prefers-reduced-motion`.
- Mantener el texto en español, los datos ficticios, las condiciones comerciales y las reglas de negocio documentadas en `AGENTS.md`.

## Verificación

Compilar con `npm run build`. Inspeccionar escritorio y móvil; comprobar navegación, diapositivas, controles, estados, sincronización entre pestañas y circuitos de los cinco tipos de aviso cuando cambie la estructura operativa.
