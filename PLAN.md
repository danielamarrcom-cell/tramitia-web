# Tramitia · Plan del proyecto

> Versión 3 · 26 de noviembre de 2026 · **Fase 1 construida en local** (ver README.md)
> Web nueva en **tramitia.org**, desplegada desde GitHub a Cloudflare. Primero salud, pensada para más trámites.
> **La fase 1 es un piloto** para medir tracción y postularse a fellowships y convocatorias.
> **Prioridad número uno: seguridad y tratamiento de datos.** Las reglas están en [SEGURIDAD-Y-DATOS.md](SEGURIDAD-Y-DATOS.md) y mandan sobre cualquier otra decisión de este plan.

---

## 1. El problema

Las personas de 50 años en adelante se pierden en los trámites de salud: pedir citas, reclamar medicamentos, conseguir autorizaciones de exámenes y cirugías, y saber qué hacer cuando la EPS no responde. Casi siempre termina resolviéndolo un hijo o una hija, que tiene que dejar lo que está haciendo, entender el sistema y llevar el control de radicados y plazos.

**Para quién es Tramitia Salud**

| Perfil | Quién es | Qué necesita |
|---|---|---|
| **La persona mayor** (ej. Gloria, 67) | Pensionada o cercana a pensionarse, usa WhatsApp en el celular, poco más | Que le digan en palabras sencillas qué hacer, una cosa a la vez, y poder imprimirlo |
| **El familiar que gestiona** (ej. Daniela, 30–45) | Hijo/a que trabaja y ayuda a sus papás | Resolver rápido, tener los documentos listos, saber qué sigue y cuándo vence cada plazo. **Es quien paga.** |

La web se diseña para que la persona mayor pueda usarla sola, pero tiene un **modo «Lo hago por otra persona»** pensado para el familiar.

---

## 2. Estudio de mercado

### Tamaño del público
- En 2025, **el 25,2 % de los colombianos tenía 50 años o más: unos 14 millones de personas**. Cerca de 8 millones tienen más de 60 ([Banca de las Oportunidades / DANE](https://www.bancadelasoportunidades.gov.co/sites/default/files/2026-02/Ana%CC%81lisis%20contextual%20de%20la%20nueva%20longevidad%20y%20la%20inclusio%CC%81n%20financiera%20de%20las%20personas%20mayores%20(1).pdf), [La República](https://www.larepublica.co/especiales/una-colombia-mas-vieja/el-poder-de-los-mayores-de-50-que-esta-redefiniendo-la-economia-4378343)).
- Hacia 2045 serán unos 22 millones. En 2036 habrá más adultos mayores que niños ([Presidencia / DANE](https://www.presidencia.gov.co/prensa/Paginas/En-2036-Colombia-tendra-mas-adultos-mayores-que-ninos-proyeccion-del-Dane-250723.aspx)).

### El dolor es enorme y está creciendo
- **1.187.759 reclamos contra EPS solo en el primer semestre de 2025**. Las principales causas son la **entrega de medicamentos** y la **asignación de citas** ([Consultorsalud](https://consultorsalud.com/supersalud-8-33-reclamos-primer-semestre/)).
- La tasa de quejas subió **30,7 % en doce meses** (de 322 a 421 por cada 10.000 afiliados) ([El Colombiano](https://www.elcolombiano.com/colombia/salud/aumento-quejas-eps-intervenidas-y-no-intervenidas-pqrds-supersalud-JN32484872)).
- Entre noviembre de 2025 y abril de 2026, de 87.000 reclamos de pacientes con hipertensión, **el 74 % fue de mayores de 65 años** ([La FM](https://www.lafm.com.co/sociedad/supersalud-llama-atencion-eps-ips-garantizar-tratamientos-pacientes-hipertension-399575)). **Nuestro público es el que más reclama.**
- **Tutelas en salud: unas 312.500 en 2025 (+18 %)**. El 36,8 % fue por medicamentos no entregados, y **los jueces conceden cerca del 74 %** ([El País](https://www.elpais.com.co/colombia/defensoria-alerta-por-aumento-de-tutelas-en-salud-en-18-312500-se-presentaron-en-2025-2304.html), [Defensoría](https://www.defensoria.gov.co/documents/20123/3731561/Medicamentos+inaccesibles+derechos+vulnerados.pdf)). La tutela funciona, pero hay que saber cuándo y cómo presentarla.

### La brecha digital
- Entre el 13 % y el 55 % de los adultos mayores usa internet con regularidad, según la fuente. Las cifras no coinciden, pero todas muestran una brecha grande ([AGLALA](https://revistas.uninunez.edu.co/aglala/es/article/view/2505), [Yahoo/guía brecha digital](https://es-us.noticias.yahoo.com/adultos-mayores-brecha-digital-gu%C3%ADa-224825871.html)).
- Delegar en «tramitadores» o cafés internet aumenta el riesgo de errores, cobros indebidos y suplantación. **Tramitia es la alternativa segura: el trámite lo hace la persona o su familia, y siempre en el canal oficial.**

### Competencia

| Quién | Qué hace | Diferencia con Tramitia |
|---|---|---|
| **Apps de cada EPS** (Nueva EPS, Sura, Sanitas…) | Citas, autorizaciones y seguimiento dentro de su propia EPS | No ayudan a reclamar contra ellas mismas ni a escalar a Supersalud o tutela |
| **AIMEDIC** (app gratis) | Citas, PQR, tutelas y autorizaciones guiadas | Es el competidor más directo, pero no está pensado para mayores ni para el familiar |
| **SaludFamilia** | Gestión familiar de autorizaciones, citas y órdenes | Idea parecida al «modo familia». Hay que revisarla a fondo antes de lanzar |
| **Ruah 60+** | Acompañamiento presencial a citas, transporte y enfermería. Membresía y alianza con Colmédica (32.000 mayores) ([Portafolio](https://www.portafolio.co/negocios/empresas/ruah-60-empresa-que-ayuda-a-adultos-mayores-a-acceder-a-salud-mediante-tecnologia-553148)) | Es presencial y caro de escalar. Prueba que **sí se paga por acompañar a los mayores** y que las aseguradoras compran el servicio |
| **Cari AI (Sanitas)** | Chatbot que vende a las EPS | Trabaja para la EPS, no para el paciente |
| **Tramitadores informales** | Cobran por hacer el trámite | Hay riesgo de fraude. Tramitia es más barato y seguro |

**El hueco que vemos:** nadie ofrece **la escalera completa** (EPS → reclamo → Supersalud → tutela) **con plazos claros, en lenguaje sencillo, para mayores y con modo familiar**.

> Pendiente antes de lanzar: probar AIMEDIC y SaludFamilia como usuaria para conocer sus precios y su experiencia real. No encontré cifras públicas de ninguna de las dos.

---

## 3. Propuesta de valor

**«Tramitia: te acompañamos paso a paso con los trámites de salud, tuyos o de tus papás.»**

1. **Una pregunta a la vez, en palabras de la casa.** «¿Te entregaron todos los medicamentos?», no «PQRD por dispensación incompleta».
2. **La escalera completa.** Primero la EPS; si no responde, Supersalud; si sigue sin respuesta, tutela. En cada paso sabes qué sigue y cuándo.
3. **Documentos listos para imprimir.** Reclamo, queja y tutela en PDF, con los datos completos.
4. **Para ti o para alguien más.** Los documentos se ajustan cuando gestionas por otra persona (por ejemplo, la tutela como *agente oficioso*).
5. **Lo que escribes se queda en tu celular.** En el piloto, Tramitia no recibe ni guarda datos de salud: todo se procesa en el navegador de la persona. Es gratis, sin registro, y nunca cobramos por un trámite que es gratuito.

---

## 4. Modelo de negocio

### Fase 1: piloto gratis (para el fellowship)
Todo el flujo de salud, guías y documentos en PDF, **gratis, sin cuenta y sin que Tramitia reciba datos de salud**. Los objetivos son demostrar tracción, validar qué trámites se usan más y si las familias pagarían, y ganar confianza.

Para medir la disposición a pagar sin cobrar todavía, hay una **lista de espera de «Tramitia Familia»**: correo y, opcionales, celular, nombre y ciudad, con autorización expresa y **sin datos de salud**.

El modelo de pago de abajo es una **hipótesis que el piloto debe validar**.

### Fase 2: **Tramitia Familia, unos $15.000 al mes**
Para el familiar que gestiona por sus papás:
- Cuenta con **varias personas a cargo** (papá, mamá, abuela).
- **Casos guardados**: qué se radicó, cuándo, el número de radicado y la respuesta.
- **Calendario de plazos con recordatorios por correo**: «Hoy vence el plazo de la EPS para responder el reclamo de mamá; si no respondió, este es el siguiente paso».
- Escalamiento automático del caso: se pasa de reclamo a queja y a tutela con los datos ya cargados.
- Historial de medicamentos pendientes y de citas por pedir.

Referencia de precio: un modelo de consultas a $15.000 al mes ya tiene más de 30.000 usuarios ([Publimetro](https://www.publimetro.co/noticias/2026/07/28/pagar-15000-al-mes-para-acceder-a-consultas-medicas-este-modelo-ya-suma-mas-de-30000-usuarios/)).

**Cuentas rápidas:** 1.000 familias suscritas son unos **$15 millones de COP al mes**. Los costos de infraestructura en Cloudflare y del correo son bajos (menos de USD 20 al mes en esa escala). La pasarela de pago cobra cerca del 3 %.

### Fase 3 (más adelante): instituciones
Ofrecer Tramitia Familia como beneficio a través de **cajas de compensación, fondos de pensiones, asociaciones de pensionados, alcaldías o aseguradoras**, como hizo Ruah 60+ con Colmédica. El usuario no paga y la institución paga por afiliado.

### Lo que **no** hacemos
- No cobramos por trámites gratuitos ni hacemos el trámite en nombre de la persona.
- No damos asesoría jurídica ni médica (por ahora no hay acompañamiento humano).
- No vendemos datos.

---

## 5. Alcance de la fase 1: salud

Inicio: **«¿Qué te está pasando con la salud?»**, con botones grandes. Si la persona escribe, se clasifica con palabras clave (sin IA en la fase 1).

| Flujo | Qué resuelve | Qué entrega |
|---|---|---|
| **Necesito una cita** | Cita general o con especialista, «no hay agenda» | Canales de la EPS, qué decir y qué llevar. Si no hay respuesta, ir a reclamo |
| **No me entregan un medicamento** | Entrega incompleta o pendiente | Cómo exigir la entrega del pendiente y el plazo\*. Si no cumplen, ir a reclamo |
| **No me autorizan un examen, procedimiento o cirugía** | Autorización negada o demorada | Pedir la negación por escrito y los documentos a reunir. Ir a reclamo |
| **Reclamo a la EPS** | PQR formal | PDF del reclamo, dónde radicarlo y fecha límite de respuesta\* |
| **Queja ante Supersalud** | La EPS no respondió o respondió mal | Paso a paso en el canal oficial de Supersalud y resumen del caso para copiar |
| **Tutela de salud** | Se agotaron las vías o hay riesgo para la salud | PDF de la tutela (no necesita abogado), versión **agente oficioso** y dónde presentarla |

**En todos los flujos:**
- Aviso visible: **si es urgente para la vida o la salud, vaya a urgencias**.
- «**Mi ruta**»: barra de la escalera (EPS → Reclamo → Supersalud → Tutela) que muestra dónde va la persona.
- **Lista para imprimir**: qué documentos llevar.
- **Compartir con un familiar**: enlace para enviar por WhatsApp. No es un canal de atención, solo comparte la página.
- **Calcular fechas**: «si radicaste el 3 de diciembre, la EPS debe responder antes del…», contando días hábiles y festivos de Colombia.
- Caja visible: «🔒 **Lo que escribes aquí se queda en tu celular**». El diagnóstico siempre es opcional.
- Al final: «**¿Te sirvió?** Sí / No» (contador anónimo) e invitación a la lista de espera.

\* Antes de publicar se verifica **cada plazo y cada norma con la fuente oficial** (por ejemplo, la entrega de pendientes de medicamentos según la Resolución 1604 de 2013, los plazos de PQRD de Supersalud y el Decreto 2591 de 1991 para la tutela). No se publica ningún dato sin fuente.

---

## 6. Diseño para personas de 50+

- Letra base de **19–20 px**, títulos grandes y un **botón «A+ / A−»** para el tamaño.
- **Alto contraste** (WCAG AAA en el texto) y nada de texto gris claro ni títulos con degradado; la web de Lovable tenía ese problema.
- **Botones de al menos 56 px de alto**, con texto (no solo íconos) y separados entre sí.
- **Una pregunta por pantalla**, con botón «Atrás» siempre visible y progreso «Paso 2 de 5».
- Lenguaje sencillo sin siglas sin explicar: «EPS (tu entidad de salud)».
- Modo **imprimir** limpio en todas las guías y documentos.
- Funciona bien en celulares básicos (Android de gama baja) y en conexiones lentas, porque es una web estática y liviana.
- **Pruebas reales con tus papás** antes de lanzar: si ellos se pierden, se corrige.
- Se mantiene el nombre y el logo de Tramitia. Se ajustan los colores (el azul y verde actual con más contraste) y el tono, que pasa a ser cálido y respetuoso, **de usted**.

---

## 7. Correcciones que se heredan de la web de Lovable

| Problema en la web actual | Solución en la nueva |
|---|---|
| Dice «con IA», pero son palabras clave | No prometer IA. El texto queda «te guiamos paso a paso» |
| Promete WhatsApp en la descripción para redes | Se quita (solo web) |
| El clasificador se equivoca («procedimiento para el RUT» → EPS, «licencia de maternidad» → conducción, «ruta» → RUT) | Palabras completas, sinónimos, prioridades y **pruebas automáticas** con frases reales |
| Del flujo de EPS a PQR se pierde lo que la persona escribió | El caso pasa entre pasos de la escalera |
| Documentos en .txt | **PDF** generado en el navegador, listo para imprimir |
| Enlaces legales vacíos (`#`) | Páginas reales: privacidad, tratamiento de datos, términos y descargo |
| Sitemap en lovable.app y correo en tramitia.co | Todo en **tramitia.org** |
| Sin imagen para compartir | Imagen OG por página |
| El contenido se ve solo con JavaScript, lo que perjudica el SEO | **Astro estático**: HTML real en cada página |
| El botón «Hablar con Tramitia» solo sube al inicio | Se reemplaza por «Empezar» y la ruta clara |
| Se pierde todo al recargar | El caso sobrevive a una recarga mientras la pestaña siga abierta. Solo se guarda más tiempo si la persona marca «Guardar en este dispositivo» (con aviso para celulares compartidos), y se borra solo a los 30 días. Botón «Borrar mis datos» siempre visible |
| **Lo que se escribe va en la dirección de la página (`?q=`)**: datos de salud en los registros y el historial | Nada del caso en la dirección de la página, más una prueba automática de que ningún dato del caso sale del navegador |
| Carga Google Fonts (envía la IP del visitante a Google) | Fuentes alojadas en tramitia.org; ningún tercero en la página |

---

## 8. Tecnología

| Pieza | Decisión | Por qué |
|---|---|---|
| Framework | **Astro** (como Once Cinco y orionsoy) con islas interactivas para los flujos | HTML estático, rápido, buen SEO y lo conocemos |
| Hosting | **Cloudflare Workers** (static assets) | Gratis en esta escala; tu dominio ya está en Cloudflare |
| Despliegue | **GitHub → Cloudflare Workers Builds**: cada push a `main` despliega a tramitia.org y cada rama tiene su vista previa | Lo que pediste: desplegar desde git |
| Dominio | `tramitia.org`, con `www` redirigido al dominio sin www | — |
| Correo | `info@tramitia.org` con Cloudflare Email Routing (reenvía a tu correo) | Gratis |
| Flujos y contenido | Archivos de datos (colecciones de Astro): cada trámite es un archivo con preguntas, rutas, plazos y fuentes | **Agregar trámites nuevos sin tocar código**: así crece después de salud |
| PDF | Se genera en el navegador (pdf-lib) | Los datos de salud **nunca salen del dispositivo** en la fase 1 |
| Analítica | Solo contadores anónimos propios con una lista cerrada de eventos en Workers Analytics Engine (nunca texto ni identificadores); sin script de terceros | Mide tracción para el fellowship sin datos personales y sin banner de cookies |
| Lista de espera | Formulario propio que guarda en Cloudflare D1 (correo; celular, nombre y ciudad opcionales) con casilla de autorización | El único dato personal que se guarda en el piloto, y no es sensible |
| Seguridad | CSP estricta, HSTS, `Referrer-Policy: no-referrer`, sin terceros, verificación en dos pasos en todas las cuentas, `npm audit` y Dependabot, y una **prueba automática de privacidad** que detiene el despliegue si detecta una fuga | Detalle en [SEGURIDAD-Y-DATOS.md](SEGURIDAD-Y-DATOS.md) |
| Fase 2 | Cloudflare D1 (base de datos), inicio de sesión con enlace al correo, Cron Triggers para recordatorios, correo transaccional y pasarela de pagos colombiana (Wompi o Mercado Pago, a decidir) | Todo dentro de Cloudflare |

**Arquitectura de URLs para SEO (implementada el 27 de noviembre de 2026):**
```
/                                   Tramitia: «Sus trámites en Colombia, a un clic» (posiciona la marca)
/salud/                             Landing del nicho salud (activo)
/salud/cita-medica/                 Un trámite: asistente paso a paso + guía indexable
/salud/medicamentos/
/salud/autorizaciones-y-cirugias/
/salud/reclamo-eps/
/salud/queja-supersalud/
/salud/tutela/
/pension/                           Landings «Próximamente», cada una con su nicho:
/subsidios/                         qué incluirá, mientras tanto salud, y enlaces a las demás
/documentos/
/servicios-publicos/
/bancos/
/impuestos/
/transito/
/tu-privacidad/  /familia/  /legal/…
```
- Las categorías viven en `src/tramites/categorias.ts`. Lanzar una = cambiar su `estado` a `activo` y crear sus trámites en `src/tramites/<categoria>/` (y registrar sus normas en FUENTES.md).
- Cada página tiene título y descripción propios, un solo H1, miga de pan visible y en datos estructurados (BreadcrumbList); el inicio declara Organization y WebSite.
- El buscador del inicio lleva lo que se escribe a su categoría (salud → trámite; otras → su landing) sin enviar el texto a ningún servidor.
- Las visitas a cada landing «Próximamente» se cuentan de forma anónima: sirven para medir qué categoría lanzar después.

---

## 9. Seguridad, datos y legal (prioridad número uno)

El detalle completo está en **[SEGURIDAD-Y-DATOS.md](SEGURIDAD-Y-DATOS.md)**. En resumen:

- **Regla de oro del piloto: Tramitia no recibe ni guarda datos de salud.** El caso y el PDF se procesan en el navegador de la persona y una prueba automática lo verifica en cada despliegue.
- **Lo único que llega a Tramitia** son estadísticas anónimas, los correos que alguien escriba (con aviso de no enviar datos de salud) y la lista de espera (con autorización expresa).
- **Normas**: Ley 1581 de 2012, Decreto 1377 de 2013, Circular Única de la SIC (reporte de incidentes en 15 días hábiles), Circulares 005 de 2017 y 003 de 2025 (transferencias) y 002 de 2024 (IA, para el futuro). Tramitia no está obligada al RNBD, pero sí a todo lo demás.
- **Documentos desde el día uno**: política de tratamiento, aviso de privacidad, página «Tu privacidad» en lenguaje sencillo, términos y descargo, consentimiento para entrevistas, autorización de testimonios y plan de incidentes.
- **Fase 2**: 13 requisitos que deben cumplirse **antes** de guardar cualquier dato de salud (evaluación de impacto, SAS, autorización explícita, servicio que funcione sin datos de salud, autorización del papá o la mamá, cifrado, *pentest*, entre otros).
- **Revisión de un abogado en protección de datos** antes de publicar el piloto: política, autorizaciones y plantillas de reclamo, queja y tutela.
- Cada guía muestra su **fuente oficial y la fecha de su última revisión**.

---

## 10. Hoja de ruta

| Fase | Qué incluye | Resultado |
|---|---|---|
| **0 · Preparación** | Repo en GitHub, proyecto en Cloudflare conectado al repo, correo `info@`, verificación en dos pasos, verificación de normas y plazos, responsable de los datos definido | Infraestructura lista |
| **1 · Piloto de salud** | 6 flujos de salud, escalera, PDF, calculadora de plazos, modo familiar, 6 guías SEO, páginas legales y de privacidad, analítica anónima, lista de espera, prueba automática de privacidad, revisión del abogado | **tramitia.org en vivo** |
| **1.5 · Medir tracción** | 4–8 semanas midiendo; pruebas con tus papás y 5–10 personas de 50+ con consentimiento firmado; testimonios autorizados | **Evidencia para el fellowship** y datos para decidir la fase 2 |
| **2 · Tramitia Familia** | Cuentas, personas a cargo, casos guardados, recordatorios, pagos ($15.000 al mes) | Primeros ingresos |
| **3 · Más trámites** | Pensión (Colpensiones), Colombia Mayor, certificados, cédula y pasaporte, servicios públicos, bancos; y migrar RUT, licencia y antecedentes desde la web vieja | Tramitia completa |
| **4 · Instituciones** | Propuesta para cajas de compensación, fondos y alcaldías | Ingresos B2B |

**Cómo medimos el piloto (sin datos personales):** visitantes por semana, flujos iniciados frente a terminados, PDF descargados, qué flujo se usa más, porcentaje de «¿Te sirvió? Sí», inscritos en la lista de espera, desde dónde llega la gente (Google o enlaces compartidos), entrevistas hechas y testimonios autorizados. Son los números que piden los fellowships y las convocatorias.

---

## 11. Decisiones tomadas

| Tema | Decisión |
|---|---|
| Usuario | La persona mayor y su familiar; el familiar decide y paga |
| Modelo | Gratis más plan de pago; **el plan de pago llega en la fase 2** |
| Precio fase 2 | Suscripción de unos $15.000 al mes |
| Canal | **Solo web** (sin WhatsApp como canal) |
| Alcance salud | Citas y medicamentos, autorizaciones y cirugías, reclamo a EPS y Supersalud, tutela |
| IA | **Sin IA al inicio**: flujos guiados y plantillas |
| Cuentas | Sin cuenta en lo gratis; cuenta en el plan de pago |
| Acompañamiento humano | No por ahora |
| Marca | Mismo nombre y logo, rediseño para 50+ |
| Infra | `tramitia.org` comprado y en Cloudflare |
| Objetivo de la fase 1 | **Piloto** para medir tracción y postular a fellowships y convocatorias |
| Datos de salud en el piloto | **Tramitia no los recibe ni los guarda**: todo en el navegador de la persona, verificado con una prueba automática |
| Guardado en el dispositivo | Desactivado por defecto; la persona lo activa con una casilla, y se borra solo a los 30 días |
| Datos que sí se guardan | Lista de espera (correo; celular, nombre y ciudad opcionales) con autorización expresa; estadísticas anónimas |

## 12. Pendientes tuyos

1. **Crear el repositorio en GitHub** (por ejemplo `tramitia-web`). En este computador no está instalado `gh`; puedes crearlo en github.com o instalar `gh`.
2. **Conectar Cloudflare con GitHub** (Workers → Create → Import repository). Te acompaño cuando el repo exista.
3. ~~Tuteo o usted~~: **decidido «usted»** (26 de noviembre de 2026).
4. **Logo en buena calidad** (SVG o PNG grande). El de Lovable es un PNG pequeño.
5. **Abogado en protección de datos** que revise la política, las autorizaciones y las plantillas antes del lanzamiento. Si no hay presupuesto: consultorio jurídico universitario, mentor del fellowship o revisión puntual por horas.
6. **Responsable de los datos**: en el piloto puedes figurar como persona natural (tu nombre, dirección, correo y teléfono quedan en la política) o constituir Tramitia S.A.S. La SAS es obligatoria antes de la fase 2 y puede que alguna convocatoria la exija.
7. ~~Web actual en Lovable~~: **despublicada el 26 de noviembre de 2026** (responde 401). No se vuelve a abrir.
8. **Repositorio público o privado**: si es público, cualquiera puede verificar que no guardamos datos, lo que suma confianza y puntos en el fellowship. Si es privado, el control es más simple.
9. Probar **AIMEDIC y SaludFamilia** para conocer bien a la competencia.
