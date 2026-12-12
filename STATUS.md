# Estado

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
