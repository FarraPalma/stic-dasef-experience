# STIC DASEF Experience

- Proyecto independiente para la reunión comercial de STIC con Grupo DASEF. Trabajar en este repositorio con React, Vite, TypeScript, Tailwind CSS y Lucide. No incorporar APIs de pago ni contratar servicios.
- Escribir la interfaz en español. Usar azul #102638, turquesa #0D8078 y fondos claros. Dar prioridad a oficina, trabajadores y WhatsApp. Mantener la presentación manual, con animaciones de entrada y soporte para movimiento reducido.
- Configurar la escaleta en `src/slides.ts`. Presentar el presupuesto después de la reunión. Mantener dirección, presentadores y multidispositivo como rutas reservadas hasta que se amplíe el alcance.
- Mantener cinco tipos de aviso en `src/scenarios.ts`: siniestro normal, urgente, de guardia, bricolaje y cliente propio DASEF. Conservar los datos ficticios y el estado compartido local entre oficina, WhatsApp, trabajador y agenda.
- Normal, bricolaje y cliente propio se programan sin cuenta atrás. La conformidad del cliente y la aprobación de oficina preceden a la confirmación. Un cambio de fecha, hora o duración exige validar de nuevo con el cliente. Bricolaje prioriza proximidad y cliente propio conserva su historial.
- Urgencias y guardias usan asignación prioritaria con aprobación humana. Separar la duración del trabajo del plazo desde recepción: 4 h de atención urgente como criterio provisional y 3 h de llegada en guardia. Registrar el desplazamiento antes de anunciarlo por WhatsApp y la llegada para cerrar el contador. Mantener el turno nocturno, el orden y la espera de respuesta de guardia configurables y provisionales. No hay guardias para clientes propios.
- Excluir chat interno, contratación de electricidad, almacén e inventario, Factusol, gestión técnica de videovigilancia y Ayac Security System.
- Verificar con `npm run build` y recorrer el circuito tras cambiar la máquina de estados. Publicar mediante GitHub y Netlify con el repositorio y el sitio dedicados.
