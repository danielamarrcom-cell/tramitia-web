// Prueba de páginas por EPS: solo Salud Total. Cada canal sale de una página oficial de Salud Total,
// registrada en FUENTES.md («Canales oficiales») con la fecha en que se leyó. Tramitia no es Salud Total.
export const VERIFICADO = '2026-12-29';
export const VERIFICADO_TEXTO = '29 de diciembre de 2026';

export const FUENTES_ST = {
  canales: { texto: 'Salud Total: canales virtuales y de autogestión', url: 'https://saludtotal.com.co/canalesdeatencion/' },
  oficina: { texto: 'Salud Total: servicios de la Oficina Virtual', url: 'https://saludtotal.com.co/servicios-y-tramites-que-puedes-realizar-en-la-oficina-virtual/' },
  direccionamientos: { texto: 'Salud Total: direccionamientos', url: 'https://saludtotal.com.co/direccionamientos/' },
  pqrd: { texto: 'Salud Total: cómo radicar una PQRD', url: 'https://saludtotal.com.co/plan-de-beneficios-en-salud/como-radicar-pqrd-salud-total-eps-s/' },
  pereira: { texto: 'Salud Total: preguntas frecuentes del 11 de septiembre de 2026 (Eje Cafetero)', url: 'https://saludtotal.com.co/wp-content/uploads/2026/09/Preguntas-Frecuentes-Situacion-11-septiembre-2026.pdf' },
};

export const CANALES = [
  { nombre: 'Pablo, por WhatsApp', dato: '310 773 7993', detalle: 'Citas médicas, estado de afiliación, autorizaciones (direccionamientos) y chat con un asesor. Pablo responde las 24 horas; los asesores, de lunes a viernes de 8:00 a. m. a 5:00 p. m. y los sábados de 8:00 a. m. a 1:00 p. m.' },
  { nombre: 'App Salud Total EPS-S', dato: 'Play Store, App Store y App Gallery', detalle: 'Citas médicas y odontológicas, estado de afiliación y autorizaciones, las 24 horas.' },
  { nombre: 'Oficina Virtual', dato: 'saludtotal.com.co', detalle: 'Citas, direccionamientos, certificados de afiliación y PQRD. Necesita usuario y contraseña.' },
  { nombre: 'Línea nacional', dato: '01 8000 114524', detalle: 'Opción 7 para quejas y reclamos (PQRD).' },
];
