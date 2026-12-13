# DASEF Experience

Demo de Soluciones TIC para Grupo DASEF. Permite mostrar cómo un aviso pasa de la atención al cliente a la oficina y al móvil del técnico, desde la planificación hasta el cierre del parte.

## Qué puedes enseñar

| Vista | Recorrido |
| --- | --- |
| Presentación | Explica la propuesta y abre las distintas vistas de la demo. |
| Oficina y dirección | Revisa avisos, organiza citas y asignaciones, consulta la agenda y el mapa, y revisa partes y guardias. |
| Técnico | Consulta los trabajos, acepta un aviso cuando corresponda, registra desplazamiento y trabajo, y cierra el parte con evidencias. |
| WhatsApp | Sigue conversaciones simuladas vinculadas a los avisos. |
| Flota | Consulta las furgonetas y su historial de repostajes, kilometraje y mantenimiento. |

Para la presentación, abre la vista de oficina y la del técnico en dos pestañas del mismo navegador. Así puedes seguir el mismo aviso desde ambos lados. Los datos y las integraciones se simulan en el navegador. El estado se guarda localmente y se sincroniza entre pestañas del mismo origen.

## Ejecutar en local

Necesitas Node.js 22.12 o posterior y npm. Desde la raíz del repositorio:

```bash
npm ci
npm run dev
```

Abre la dirección que indique Vite en la terminal. Para compilar y comprobar la versión de producción:

```bash
npm run build
npm run preview
```

La demo usa React, TypeScript, Vite y Tailwind CSS. Consulta [PRODUCT.md](PRODUCT.md) para el alcance, [STATUS.md](STATUS.md) para el estado y [DESIGN.md](DESIGN.md) para las decisiones de diseño.
