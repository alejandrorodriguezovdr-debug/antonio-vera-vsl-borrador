/* URLs de n8n de la landing de Antonio Vera. Se editan aquí, sin recompilar.
   Mientras estén vacías, el formulario funciona en MODO DEMO: no envía nada y muestra horarios de ejemplo.
   - webhook:      POST  leads (paso 1 parcial · paso 2 completo · agenda omitida)
   - availability: GET   horas libres del calendario de GHL  (?tz=&days=&lead_id=)  → ["2026-12-08T15:00:00Z", …]
   - book:         POST  reservar la hora elegida (409 si se ocupó) */
window.ANTONIO_N8N = {
  webhook: '',
  availability: '',
  book: '',
  sendAs: 'json'
};
