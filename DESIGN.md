# STIC DASEF · Criterios de interfaz

Refinamiento con Impeccable sobre la identidad existente. La portada presenta la experiencia comercial; la presentación acompaña una reunión manual; las demos permiten operar con cinco avisos ficticios y estado local compartido.

## Modos y prioridades

- Inicio: Persuade. Mantener el titular, la fotografía del técnico y la entrada a presentación y oficina. Los tres accesos operativos comparten una franja con separadores, sin contenedores independientes.
- Presentación: Experience. Titular protagonista, avance manual, contexto de diapositiva junto a los controles y soporte de pantalla completa y movimiento reducido.
- Oficina, trabajador, dirección y mapa: Operate. Priorizar tareas y legibilidad. Oficina abre con bandeja y expediente; trabajador abre con intervenciones y alertas. El mapa continúa disponible en la página y mediante «Ver mapa». Dirección y DASEF Live conservan la flota como vista principal.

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
