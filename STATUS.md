# Estado

Cinco escenarios ficticios en la bandeja de oficina, con filtros, prioridades, contadores, historial y aprobación humana. El estado se comparte entre oficina, WhatsApp, trabajador y agenda dentro de un mismo navegador. Se conserva el siniestro normal de la versión anterior.

- Normal, bricolaje y cliente propio conciertan cita por WhatsApp. Bricolaje compara recorridos y cliente propio muestra su historial.
- Urgencias proponen técnico, desplazamiento y posible reprogramación con un máximo provisional de 4 h. Guardia registra aceptación, rechazo, escalado y llegada con un máximo de 3 h. El horario, el titular y la espera de guardia se configuran antes de aceptar el aviso. Los valores son de demostración y quedan pendientes de validación.
- Los relojes arrancan al recibir los ejemplos y se reinician desde oficina. Las ubicaciones, agendas y notificaciones se simulan localmente.

Inicio local con `npm ci` y `npm run dev`. Verificación con `npm run build` y los cinco circuitos en Chromium, incluidos aprobación, cambio de franja, reprogramación, escalados, vencimientos, persistencia y vista móvil.

La rama `main` del [repositorio privado](https://github.com/FarraPalma/stic-dasef-experience) se publica en [Netlify](https://stic-dasef-experience.netlify.app/demo/oficina).

Dirección, panel de presentadores y demostración multidispositivo tienen rutas reservadas. Vehículos, catálogo comercial y rentabilidad siguen en la escaleta. El presupuesto se compartirá después de la reunión.
