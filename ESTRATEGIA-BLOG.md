# Tramitia · Estrategia del blog (desde el 2026-11-28)

## Objetivo

Posicionar en Google lo que Tramitia ofrece en salud, respondiendo con claridad las preguntas que más se hacen las personas (y sus familias) cuando tienen un problema con la EPS, y llevarlas al trámite gratis de Tramitia.

Indicadores (Search Console y contadores anónimos):

- **A 30 días:** las 30 guías indexadas; primeras impresiones en «tutela de salud», «reclamo a la EPS», «EPS no entrega medicamentos».
- **A 90 días:** clics desde Google a las guías; guías que llevan a un trámite iniciado (evento `flujo_inicio` después de visitar /blog/).
- **A 180 días:** posiciones en la primera página para 5 palabras clave de salud.

## Cómo funciona la publicación automática (sin intervención)

Igual que Barda: las guías se escriben por adelantado con su fecha y el sitio las va mostrando solas.

1. Cada guía es un archivo `src/content/blog/<direccion>.md` con su fecha `publicado`.
2. Se despliegan todas de una vez, pero el **Worker** solo muestra las que ya llegaron a su fecha **en hora de Colombia**:
   - la página de una guía futura responde **404**;
   - las listas (blog, inicio, salud, relacionadas) quitan las guías futuras (`data-publica`, con HTMLRewriter);
   - `/sitemap-blog.xml` y `/blog/rss.xml` se arman en cada visita solo con las publicadas.
3. Cada día a las 00:00 (hora de Colombia) aparece la guía nueva: sin desplegar, sin tareas programadas y sin que nadie tenga que hacer nada.
4. Google la encuentra por el sitemap (`sitemap-index.xml` incluye `sitemap-blog.xml`), los enlaces del inicio y del blog, y el RSS.

**Probar otra fecha en local:** agregue `BLOG_HASTA=2026-12-05` en `.dev.vars` y corra `npm run local` (en producción no se usa).

## Reglas de contenido (para no cometer errores)

- **Solo datos verificados.** Cada norma, plazo o cifra debe estar en `FUENTES.md`. El build **falla** si una guía cita una ley, decreto, resolución o circular que no está en la lista de normas verificadas (`scripts/indice-blog.mjs`).
- **Sin cifras de prensa.** Las comparativas usan solo fuentes oficiales leídas (Defensoría del Pueblo, Supersalud). Los medios citan cortes distintos que no coinciden.
- **Enlaces a otros sitios solo en «fuentes»**, que la plantilla abre en otra pestaña con `rel="noopener noreferrer"`. El build falla si hay un enlace externo en el texto.
- **Una guía solo enlaza a guías publicadas el mismo día o antes** (el build lo revisa), para que nunca haya enlaces a páginas que todavía responden 404.
- Tono «usted», frases cortas, una idea por párrafo, tablas para comparar y una «respuesta corta» al inicio.
- Aviso al final: informativa, no reemplaza asesoría jurídica ni médica, Tramitia no es entidad del Estado ni EPS.
- Urgencias: siempre «vaya a urgencias, allí no le pueden exigir autorización».

## Formato de cada guía (SEO)

| Elemento | Regla |
|---|---|
| Dirección | Palabras clave en minúsculas con guiones (`como-hacer-un-reclamo-a-la-eps`) |
| `titulo` (H1) | Pregunta o promesa clara con la palabra clave |
| `tituloSeo` | Máximo 50 caracteres (+ « \| Tramitia») |
| `descripcion` | Máximo 160 caracteres, con la palabra clave y el beneficio |
| `respuesta` | 40 a 400 caracteres: la respuesta directa (fragmento destacado) |
| Cuerpo | H2 por cada pregunta o paso; H3 solo dentro de un H2 |
| `faqs` | 3 o más preguntas reales, con respuestas que citan la norma |
| `fuentes` | Las fuentes oficiales leídas |
| `tramite` | El trámite de Tramitia al que lleva (botón «Empezar») |
| `relacionados` | 2 o 3 guías anteriores o del mismo día |
| `claves` | 3 a 5 puntos clave («Lo que debe saber en 30 segundos») |
| `calculadora` | `cita`, `autorizacion`, `medicamento` o `reclamo`: calculadora de plazo dentro de la guía |
| Final del cuerpo | Sección «Errores comunes» (consejos prácticos, sin datos nuevos) |
| Capturas (opcional) | En `public/imagenes/guias/`, WebP de 720 px de ancho, recortadas sin barra de estado ni datos personales (nombres, números, documentos, salud); formularios siempre vacíos. Texto alternativo que describa lo que se ve |

**Lo que cada guía suma para posicionar a Tramitia (plantilla, automático):** respuesta corta, puntos clave, calculadora de plazos (en el navegador), bloque «Resuélvalo con Tramitia» con el trámite, «Cómo hacemos esta guía» (confianza para Google), fuentes oficiales, «¿Le sirvió esta guía?» y compartir por WhatsApp (contadores anónimos `guia_util_si`, `guia_util_no`, `compartir`, `calculadora` con la página), barra de lectura e índice que marca la sección actual.

**Portada del blog:** guía para empezar, buscador y filtros por tema (en el navegador: lo buscado no se envía), cuenta por tema, «Nuevo» en las guías de los últimos 3 días y mensaje cuando no hay resultados.

**Datos estructurados de cada guía:** `BlogPosting` (titular, descripción, fechas, autor «Equipo Tramitia», editor con logo, palabra clave, sección, número de palabras, citas de las fuentes), `WebPage`, `BreadcrumbList` y `FAQPage`. El blog tiene `Blog`. Todas las páginas indexables tienen `WebPage`.

> 2026-12-13: la guía «Cómo poner una queja ante la Supersalud» se unió a /salud/queja-supersalud/ (redirección 301 en el Worker), porque las dos páginas competían por la misma búsqueda en Search Console.

## Grupos de temas (clusters)

| Grupo | Guía principal | Trámite al que lleva |
|---|---|---|
| Derechos | Derechos del paciente frente a la EPS | Inicio de salud |
| Citas | Cuánto tiempo tiene la EPS para dar una cita | Cita médica |
| Medicamentos | La EPS no entrega los medicamentos | Medicamentos |
| Reclamos y Supersalud | Cómo hacer un reclamo a la EPS | Reclamo a la EPS / Queja |
| Tutela | Cómo hacer una tutela de salud sin abogado | Tutela |
| Comparativas y datos | EPS con más tutelas en Colombia | — |
| Familias | Cómo ayudar a sus papás con la EPS | Para familias |

## Calendario publicado (43 guías)

| Fecha | Guía | Palabra clave |
|---|---|---|
| 2026-11-28 | Derechos del paciente frente a la EPS | derechos del paciente EPS |
| 2026-11-28 | ¿Cuánto tiempo tiene la EPS para darme una cita médica? | cuánto tiempo tiene la EPS para dar una cita |
| 2026-11-28 | La EPS no entrega los medicamentos: qué hacer | EPS no entrega medicamentos |
| 2026-11-28 | Cómo hacer un reclamo a la EPS paso a paso | cómo hacer un reclamo a la EPS |
| 2026-11-28 | Cómo hacer una tutela de salud sin abogado | tutela de salud sin abogado |
| 2026-11-28 | EPS con más tutelas en Colombia (comparativa) | EPS con más tutelas |
| 2026-11-28 | Reclamo, queja o tutela: diferencias (comparativa) | diferencia entre reclamo, queja y tutela |
| 2026-11-29 | Tutela por un familiar: agente oficioso | tutela por un familiar agente oficioso |
| 2026-11-30 | La EPS no autoriza una cirugía o un examen | la EPS no autoriza una cirugía |
| 2026-12-01 | Urgencias sin autorización | urgencias sin autorización EPS |
| 2026-12-02 | Cuántos reclamos tiene su EPS (reporte Supersalud) | reclamos por EPS Supersalud |
| 2026-12-03 | Cita con especialista: «no hay agenda» | cita con especialista EPS no hay agenda |
| 2026-12-04 | Cuánto se demora la EPS en responder un reclamo | cuánto se demora la EPS en responder un reclamo |
| 2026-12-05 | Derechos en salud del adulto mayor | derechos en salud del adulto mayor |
| 2026-12-06 | Qué pasa después de poner una tutela | qué pasa después de poner una tutela |
| 2026-12-07 | Desacato de tutela | desacato de tutela EPS |
| 2026-12-08 | Medicamentos pendientes a domicilio | medicamentos a domicilio EPS |
| 2026-12-09 | Cómo ayudar a sus papás con la EPS | ayudar a mis papás con la EPS |
| 2026-12-10 | Tutela en línea | tutela en línea |
| 2026-12-11 | Pedir cita por teléfono o internet | pedir cita EPS por teléfono o internet |
| 2026-12-12 | Tutelas en salud: cifras 2023-2025 (comparativa) | tutelas en salud en Colombia cifras |
| 2026-12-13 | La salud es un derecho fundamental (Ley 1751) | salud derecho fundamental Ley 1751 |
| 2026-12-13 | Derecho de petición a la EPS | derecho de petición EPS |
| 2026-12-14 | Medidas provisionales en la tutela | medidas provisionales tutela salud |
| 2026-12-15 | Autorización de cita con especialista: 5 días | autorización cita especialista EPS plazo |
| 2026-12-15 | Cita con especialista en Comfamiliar Risaralda por WhatsApp (con capturas del chat) | cita Comfamiliar Risaralda WhatsApp |
| 2026-12-15 | Autorizaciones en Salud Total: el direccionamiento | autorización Salud Total direccionamiento |
| 2026-12-16 | Qué escribir en un reclamo a la EPS | modelo de reclamo a la EPS |
| 2026-12-17 | Tutela verbal | tutela verbal |
| 2026-12-18 | Defensoría y Personería: ayuda con la tutela | Defensoría del Pueblo tutela salud |
| 2026-12-19 | La farmacia no entregó completo el medicamento | farmacia no entrega completo el medicamento |
| 2026-12-20 | Documentos para los trámites de salud | documentos para trámites de salud EPS |
| 2026-12-21 | Plazos de la EPS en diciembre y festivos | plazos EPS festivos diciembre |
| 2026-12-22 | Tutela para que la EPS entregue un medicamento | tutela para medicamentos EPS |
| 2026-12-23 | Tutelas en salud por departamento (comparativa) | tutelas en salud por departamento |
| 2026-12-24 | Familiar hospitalizado: trámites que puede hacer | familiar hospitalizado trámites EPS |
| 2026-12-25 | La EPS no responde el reclamo: qué hacer | la EPS no responde el reclamo |
| 2026-12-26 | Resolución 1552 de 2013: citas médicas | Resolución 1552 de 2013 |
| 2026-12-27 | Tutela para una cirugía que la EPS no autoriza | tutela para cirugía EPS |
| 2026-12-28 | Por qué se ponen tutelas en salud (comparativa) | motivos de tutelas en salud |
| 2026-12-29 | Decreto-ley 019 de 2012 en salud | Decreto 019 de 2012 salud |
| 2026-12-30 | Impugnar un fallo de tutela | impugnar fallo de tutela |
| 2026-12-31 | Qué es la Supersalud | qué es la Supersalud |

## Próximas guías (para escribir y programar desde el 2027-01-01)

Antes de escribirlas hay que **verificar y registrar** en `FUENTES.md` cada dato nuevo:

- Comparativa: satisfacción de usuarios por EPS (informe oficial del Ministerio de Salud; leer el documento, no la prensa).
- Comparativa: reclamos por EPS en el último corte (leer el reporte interactivo de la Supersalud y anotar fecha de corte).
- Reembolso de medicamentos que la EPS no entregó (verificar la norma vigente).
- Portabilidad y traslado de EPS (verificar la norma vigente).
- Régimen contributivo y subsidiado: diferencias (verificar).
- Plazos de autorizaciones de servicios: la Resolución 2335 de 2023 ya está verificada (reemplazó a la 4331 de 2012). Ojo: para citas con especialista la web usa los 5 días hábiles de la Res. 1552 de 2013; revisar si conviene unificar.
- Una guía por EPS grande («Nueva EPS: cómo reclamar…») solo con canales oficiales verificados de cada EPS.

**Ritmo:** una guía diaria. Para no quedarse sin guías, programe un lote de 2 a 3 semanas antes de que se acabe el calendario (la última hoy es del 2026-12-31).

## Calendario de enero de 2027 (versión del 2026-12-29, pendiente del sí de Daniela)

Prioridad de Daniela: autorizaciones por EPS e IPS, información por región (EPS más ciudad), medicamentos y citas, en el orden del volumen de búsqueda en Colombia (OpenSEO, 28 dic) y de Search Console. Datos en `/mnt/project-files/tramitia/volumenes-openseo-2026-12-28.md`. En las búsquedas por EPS manda el portal de cada EPS: cada guía responde las preguntas que muestra Google (WhatsApp, cuánto tarda, qué hacer si no hay agenda), con canales tomados de la página oficial de la EPS y datos registrados en `FUENTES.md`.

| Fecha | Guía | Búsquedas al mes y motivo | Estado |
|---|---|---|---|
| 2027-01-01 | Cómo cambiarse de EPS (traslado) | cambio de eps 6.600 y traslado de eps 5.400; entran sitios de terceros | Escrita, revisión de Daniela |
| 2027-01-02 | Portabilidad (también Nueva EPS) | portabilidad nueva eps 6.600; entran sitios de terceros | Escrita, revisión de Daniela |
| 2027-01-03 | Régimen contributivo y subsidiado | 2.900 y 2.400 | Escrita, revisión de Daniela |
| Semana del 4 | Actualizar la guía de direccionamiento de Salud Total | salud total autorizaciones 12.100; ya en posición 11 | Actualizar, no guía nueva |
| 2027-01-04 | Autorizaciones en Nueva EPS | 9.900; preguntas: por WhatsApp, teléfono, cómo autorizar una orden | Verificar canales (su sitio bloquea la lectura automática) |
| 2027-01-05 | Citas en Sura | 550.000 y 60.500 | Verificar canales |
| 2027-01-06 | Citas en Salud Total | 74.000 | Canales parcialmente verificados |
| 2027-01-07 | Autorizaciones en Savia Salud (Antioquia) | 22.200 | Verificar canales |
| 2027-01-08 | Medicamentos en Sura: domicilio, pendientes y renovación | 27.100 y 6.600; enlaza la guía general de domicilios | Página oficial leída el 29 dic |
| 2027-01-09 | Citas en Sanitas | 49.500 | Verificar canales |
| 2027-01-10 | Citas en Nueva EPS (WhatsApp, teléfono, si no hay agenda) | 40.500 | Verificar canales |
| 2027-01-11 | PQR en Sanitas y cuánto tarda la respuesta | 9.900 | Página oficial leída el 29 dic |
| 2027-01-12 | Autorizaciones en Sanitas | 8.100 | Verificar canales |
| 2027-01-13 | Citas en Colsubsidio | 165.000 | Verificar canales |
| 2027-01-14 | Citas en Famisanar | 22.200 | Verificar canales |
| 2027-01-15 | Autorizaciones en Sura | 5.400 | Verificar canales |
| 2027-01-16 | Citas en Viva 1A | 14.800 | Verificar canales |
| 2027-01-17 | Audifarma: cómo reclamar medicamentos | 49.500 | Verificar canales |
| 2027-01-18 | Citas en Compensar | 12.100 | Verificar canales |
| 2027-01-19 | Autorizaciones en Emssanar | 3.600 | Verificar canales |
| 2027-01-20 | Autorizaciones en Famisanar | 3.600 | Verificar canales |
| 2027-01-21 | PQR en Nueva EPS | 3.600 | Verificar canales |
| 2027-01-22 | Salud Total en Pereira | 1.600 | Canales ya verificados en parte |
| 2027-01-23 | Nueva EPS en Bucaramanga | 1.600 | Verificar canales |
| 2027-01-24 | Coosalud en Medellín | 1.600 | Verificar canales |

Salen del plan: medicamento agotado y las guías por departamento.

### Mejoras a guías existentes (después de las prioridades de Daniela, sin publicar)

| Guía | Búsqueda | Qué cambiar |
|---|---|---|
| Direccionamiento de Salud Total | salud total autorizaciones 12.100 | Responder autorizaciones en Salud Total (semana del 4 de enero) |
| Derecho de petición a la EPS | modelo derecho de peticion 3.600 | El título promete un modelo y la guía no lo trae: agregar un modelo para copiar, con las partes del artículo 16 de la Ley 1755 de 2015 |
| Desacato de tutela | incidente de desacato 1.600 | La guía no usa la frase «incidente de desacato» ni trae un modelo: usar la frase en el texto, una pregunta y la descripción, y agregar un modelo para copiar |
| Medidas provisionales en la tutela | medida provisional tutela 720 | Solo usa el plural: agregar «medida provisional» en singular en el texto y una pregunta |
| Tutela por un familiar (agente oficioso) | agencia oficiosa 390 | Ya usa «agente oficioso»; agregar «agencia oficiosa» |
| Impugnar un fallo de tutela | impugnacion de tutela 1.000 | El título lo decide Daniela en su canal principal; no cambiarlo desde aquí |

Bajan de prioridad: unir las guías de reclamo y la página de plazos con tabla.

### Guías nuevas sugeridas (no las pidió Daniela; van si ella dice que sí)

| Guía | Búsqueda | Nota |
|---|---|---|
| Carta de autorización para reclamar medicamentos | 590 | Encaja en medicamentos, que Daniela pidió priorizar; propuesta para el 25 de enero |
| Modelo de derecho de petición | 3.600, más «ejemplo» y «cómo hacer» con 2.400 cada una | Primero mejorar la guía existente; guía aparte solo si competirían poco |
| Cuotas moderadoras y copagos 2027 | 8.100 (dato de 2026) | Solo cuando haya valores oficiales |

Fuera por poco retorno: estado de la PQRD en la Supersalud, autorizaciones en Coosalud y «suspendido en la EPS».

Enfoque de las guías por EPS (autorizaciones, citas y PQR): cuánto se demora la EPS y qué hacer si no contesta, con los plazos de la norma y los canales oficiales de cada EPS.

## Cómo agregar una guía

1. Cree `src/content/blog/<direccion>.md` copiando el encabezado de una guía existente.
2. Use solo datos de `FUENTES.md` (o verifíquelos y regístrelos primero).
3. Ponga la fecha `publicado` del día en que debe salir.
4. `npm run verificar` (revisa normas, enlaces, largos y privacidad) y `npm run deploy`.
