# Tramitia · Seguridad y tratamiento de datos

> Versión 2 · 26 de noviembre de 2026 · **Documento de trabajo**
> Estado: las reglas de la sección 4 ya están implementadas en `tramitia-web/` y se verifican con `npm run verificar` (ver README.md).
> Este documento es la **prioridad número uno** del proyecto: si una función choca con estas reglas, la función no sale.
> Lo preparé con fuentes oficiales y análisis jurídicos públicos, pero **no reemplaza a un abogado**. Antes de publicar, lo debe validar alguien experto en protección de datos (ver sección 9).

---

## 0. La regla de oro del piloto

**En el piloto, Tramitia no recibe ni guarda datos de salud.**

Todo lo que la persona escribe sobre su caso (su EPS, el medicamento, la cirugía, su nombre y su cédula para el documento) se procesa **dentro de su propio navegador** y **nunca viaja a los servidores de Tramitia**. El PDF también se crea en su celular o computador.

Lo diseñamos así a propósito: **el dato más seguro es el que nunca se tiene**. Si no recibimos datos de salud, no pueden filtrarse desde nuestro lado, no pueden venderse ni usarse mal, y el cumplimiento legal se vuelve mucho más simple y verificable.

Lo que sí recibe Tramitia en el piloto es poco y no sensible: estadísticas anónimas de uso, correos que alguien nos escriba y la lista de espera (si la persona se inscribe). Todo está detallado en la sección 3.

---

## 1. Por qué esto es tan delicado

- Los datos de salud son **datos sensibles**. Su tratamiento está **prohibido**, salvo excepciones como la **autorización explícita** del titular (art. 6, Ley 1581 de 2012).
- Las sanciones de la SIC llegan a **2.000 salarios mínimos** y, en casos de datos sensibles, al **cierre inmediato y definitivo de la operación** (art. 23, Ley 1581).
- La SIC sancionó a SOS EPS por divulgar la historia clínica de un paciente. En esa decisión dijo que la protección se activa **ante el riesgo, aunque no haya un daño probado** ([SIC](https://sedeelectronica.sic.gov.co/comunicado/la-sic-sanciona-sos-eps-por-divulgar-sin-autorizacion-ni-justificacion-legal-la-historia-clinica-de-un-paciente-incluido-su-diagnostico-de), [La República](https://www.larepublica.co/empresas/sancionan-a-eps-sos-por-divulgar-historia-clinica-de-un-paciente-sin-autorizacion-4208486)).
- El público son **personas mayores**, a menudo con dispositivos compartidos y menos experiencia digital. El cuidado tiene que ser mayor, no menor.

---

## 2. Normas que aplican (revisadas en noviembre de 2026)

| Norma | Qué exige | Cómo aplica a Tramitia |
|---|---|---|
| **Constitución, art. 15** | Derecho a la intimidad y al *habeas data* | Base de todo lo demás |
| **Ley 1581 de 2012** | Principios de finalidad, libertad, transparencia, acceso restringido, seguridad y confidencialidad. Datos de salud = sensibles (art. 5) y prohibidos salvo excepciones (art. 6). Deberes del responsable (art. 17). Consultas en 10 días hábiles y reclamos en 15 (arts. 14 y 15). Sanciones (art. 23). Transferencias internacionales (art. 26) | Ley principal. Aplica aunque Tramitia sea pequeña |
| **Decreto 1377 de 2013** (compilado en el Decreto 1074 de 2015) | Para datos sensibles hay que informar que **la persona no está obligada a darlos**, decir **cuáles son sensibles y para qué**, y obtener **consentimiento expreso**. **Ninguna actividad puede condicionarse a entregar datos sensibles**. El silencio no es consentimiento. Fija el contenido mínimo de la política de tratamiento | Define cómo se redactan la política y las autorizaciones. La fase 2 tiene que funcionar **sin exigir** datos de salud |
| **Decreto 090 de 2018** | El Registro Nacional de Bases de Datos (RNBD) solo es obligatorio para sociedades y entidades sin ánimo de lucro con activos de más de 100.000 UVT. Las personas naturales y las micro y pequeñas empresas no están obligadas | **Tramitia no tiene que inscribirse en el RNBD**, pero sí debe cumplir todo lo demás |
| **Circular Única SIC, Título V** (y Circular 003 de 2018) | Los **incidentes de seguridad** se reportan a la SIC dentro de **15 días hábiles** después de detectarlos. Quien no está en el RNBD los reporta por el aplicativo de la SIC | Debe existir un plan de incidentes (sección 7) |
| **Circular Externa 005 de 2017 SIC** | Lista de países con nivel adecuado de protección; **incluye a Estados Unidos** | Cloudflare (EE. UU.) puede recibir datos de navegación y de la lista de espera |
| **Circular Externa 003 de 2025 SIC** | Adopta **cláusulas contractuales modelo** (de la Red Iberoamericana de Protección de Datos) para transferencias y transmisiones internacionales. Su uso es voluntario | El abogado decide si se usan con Cloudflare además de su contrato de tratamiento de datos (DPA) |
| **Circular Externa 002 de 2024 SIC** | Reglas para tratar datos personales con **inteligencia artificial**: necesidad, proporcionalidad, privacidad desde el diseño y evaluación de riesgos | **No aplica al piloto (no hay IA)**. Aplicará si se agrega IA |
| **Ley 1273 de 2009** | Delitos informáticos, entre ellos la violación de datos personales (art. 269F) | Protege a Tramitia y también la obliga |
| **Ley 527 de 1999** | Validez de los mensajes de datos y de la aceptación electrónica | Las casillas de autorización en la web son válidas si se pueden probar |
| **Ley 1996 de 2019** | Todos los adultos tienen capacidad legal. Existen los **apoyos** formales para quien los necesita | **Fase 2**: cuando un hijo o hija gestione los datos de su papá o mamá |
| **Ley 1480 de 2011** (Estatuto del Consumidor) | Información clara, retracto y reversión en ventas en línea | **Fase 2**, cuando haya cobros |

**No aplican a Tramitia**, porque son para prestadores de salud: Ley 23 de 1981, Resolución 1995 de 1999 y Ley 2015 de 2020 (historia clínica). Aun así, **Tramitia nunca pide ni guarda la historia clínica**.

**En trámite, sin ser ley todavía:** el Proyecto de Ley Estatutaria 282 de 2026 Cámara, que reformaría la Ley 1581 (responsabilidad demostrada, perfilamiento y alcance territorial) ([vLex](https://vlex.com.co/vid/proyecto-ley-estatutaria-numero-1134555141)). También hay un proyecto de la SIC (mayo de 2026) para modificar el Título V de la Circular Única ([CERLATAM](https://www.cerlatam.com/normatividad/sic-proyecto-de-resolucion-27-may-2026/)). Hay que revisar los dos antes de lanzar y cada trimestre.

---

## 3. Inventario: qué datos toca Tramitia en el piloto

| Dato | ¿Llega a Tramitia? | Dónde vive | Cuánto tiempo | Base |
|---|---|---|---|---|
| Relato del caso, EPS, medicamento, cirugía, diagnóstico | **No** | Solo en el navegador de la persona | Se borra al cerrar la pestaña, salvo que la persona elija guardarlo (sección 4) | No hay tratamiento por parte de Tramitia\* |
| Nombre, cédula, dirección y teléfono para el documento | **No** | Solo en el navegador | Igual que el anterior | No hay tratamiento por parte de Tramitia\* |
| PDF del reclamo o la tutela | **No** | Se crea y se descarga en el dispositivo | Lo decide la persona | — |
| Estadísticas de visitas (páginas, país, tipo de dispositivo) | Agregadas, **sin cookies ni identificadores**, dentro de los mismos contadores anónimos (no se usa el script de Cloudflare Web Analytics) | Cloudflare Workers Analytics Engine | 3 meses | Se informa en la política |
| Eventos anónimos (flujo iniciado o terminado, PDF descargado, «¿Te sirvió? Sí/No») | Solo **contadores**, nunca texto | Cloudflare Workers Analytics Engine | 3 meses | Se informa en la política |
| Registros técnicos (dirección IP, página, navegador) | Los procesa Cloudflare para entregar la web | Cloudflare | Mínimo posible; sin registros persistentes de las peticiones | Se informa en la política |
| Correo a `info@tramitia.org` | Sí, si la persona escribe | Buzón de Tramitia | **6 meses**, luego se borra | Conducta inequívoca de quien escribe, más aviso |
| **Lista de espera** de Tramitia Familia (correo; celular, nombre y ciudad opcionales; desde el 2026-11-28 con autorización v2 que menciona el celular) | Sí, **con casilla de autorización** | Base de datos propia en Cloudflare (D1) | Hasta que se lance la fase 2 o la persona pida salir | Autorización expresa. **Nunca se piden datos de salud aquí** |
| Entrevistas y pruebas con usuarios (para el fellowship) | Sí, con **consentimiento informado firmado** | Notas **anonimizadas** | Lo que dure el piloto | Consentimiento escrito; grabación solo si se autoriza aparte |
| Testimonios | Sí, con **autorización específica de uso** | Web y postulaciones | Mientras la persona no la retire | Autorización expresa, **sin detalles de salud** |

\* Según nuestro análisis, si el dato nunca sale del dispositivo, Tramitia no lo recolecta, almacena, usa ni hace circular, y por eso no hay tratamiento de su parte. **Esta conclusión la debe confirmar el abogado.** Aun así, la política lo explica con claridad.

---

## 4. Privacidad desde el diseño: reglas técnicas obligatorias

Cada regla se comprueba con código o con una prueba automática, no solo con buena intención.

### El caso nunca sale del dispositivo
1. **Nada del caso va en la dirección de la página.** Ni `?q=` ni `#`. La web actual de Lovable sí lo hace (sección 10). Entre pantallas, el caso pasa en memoria.
2. **Ningún dato del caso se envía al servidor.** No hay formularios con `action` ni `fetch` con contenido del caso. Hay **una prueba automática** que llena cada flujo con un texto testigo (por ejemplo «PRUEBA-PRIVACIDAD-123») e intercepta todas las peticiones de red: si el texto aparece en alguna, **el despliegue falla**.
3. **Política de seguridad de contenido (CSP) estricta**: `connect-src 'self'` y solo el punto de analítica anónima. Aunque alguien agregara código por error, el navegador bloquearía el envío a otros sitios.

### Dispositivos compartidos
4. **Por defecto no se guarda nada**: el caso vive en `sessionStorage` y se borra al cerrar la pestaña.
5. Hay una casilla «**Guardar en este dispositivo**», desmarcada, con este aviso: «No la marques si este celular o computador lo usan otras personas». Si se marca, el caso se guarda en `localStorage` y **se borra solo a los 30 días**.
6. Un botón **«Borrar mis datos de este dispositivo»** está siempre visible.
7. Los campos sensibles llevan `autocomplete="off"` para que el navegador no los recuerde.

### Sin terceros
8. **Ningún servicio externo en la página**: nada de Google Fonts (las fuentes se alojan en tramitia.org), Google Analytics, Meta Pixel, Hotjar, chats, videos o mapas incrustados, ni librerías desde CDN. Todo se sirve desde tramitia.org.
9. **Analítica con una lista cerrada de eventos** (por ejemplo `flujo_iniciado:medicamentos`). Nunca se envía texto libre ni un identificador de la persona.
10. **No se usan herramientas que graben la sesión** o capturen formularios (como «session replay»).

### Cabeceras y enlaces
11. Cabeceras de seguridad: `Strict-Transport-Security` (con preload), `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (cámara, micrófono y ubicación apagados) y `frame-ancestors 'none'`.
12. Los enlaces a sitios oficiales llevan `rel="noopener noreferrer"`.
13. **Compartir por WhatsApp** comparte solo el enlace a la guía general, nunca datos del caso.
14. El PDF tiene un **nombre genérico** (`reclamo-eps-tramitia.pdf`), sin nombre de la persona ni diagnóstico.

### Mínimo necesario
15. **El diagnóstico es opcional** en todos los documentos. El texto dice: «No es obligatorio escribir tu diagnóstico; puedes describir el servicio que necesitas».
16. No se piden documentos adjuntos (historia clínica, fotos de órdenes). Se le dice a la persona qué llevar, pero no se le pide subirlo.

### Cuentas, código y proveedores
17. GitHub, Cloudflare y el correo tienen **verificación en dos pasos** (con app o llave de seguridad), y cada persona usa su propia cuenta.
18. **No hay secretos en el repositorio.** Se revisa automáticamente en cada cambio.
19. **Pocas dependencias, con versiones fijas**, y `npm audit` y Dependabot en cada build.
20. Cloudflare: se acepta su **contrato de tratamiento de datos (DPA)** y no se guardan registros persistentes de las peticiones de los Workers.
21. El correo `info@` responde automáticamente: «No nos envíes datos de salud ni documentos por correo. Si lo hiciste, borraremos el mensaje después de responderte». Los mensajes se borran a los 6 meses.

---

## 5. Qué se le dice a la persona (en palabras sencillas)

- **En cada flujo**, una caja visible: «🔒 **Lo que escribes aquí se queda en tu celular.** Tramitia no lo recibe ni lo guarda». Debajo va un enlace a «¿Cómo lo sabemos?», que explica la prueba automática y permite ver el código si el repositorio es público.
- Una página **«Tu privacidad»** en lenguaje sencillo para personas de 50+, aparte de la política completa.
- El aviso de **urgencias** en cada flujo de salud.
- En la lista de espera: una casilla **no marcada** que explica para qué se usa el correo, que no se comparte y cómo salir.

---

## 6. Documentos que se publican en el piloto

| Documento | Contenido mínimo |
|---|---|
| **Política de Tratamiento de Información** | Responsable (nombre, domicilio, dirección, correo, teléfono), tratamientos y finalidades, derechos del titular, área que atiende las solicitudes, procedimiento (consultas en 10 días hábiles y reclamos en 15), fecha de vigencia y tiempo que se conservan los datos (Decreto 1377) |
| **Aviso de privacidad** | La versión corta, visible en la lista de espera y en el pie de página |
| **Tu privacidad** (explicación sencilla) | Qué se queda en el dispositivo, qué llega a Tramitia y cómo borrar |
| **Términos de uso y descargo** | Tramitia no es entidad del Estado, no es prestador de salud y no da asesoría jurídica ni médica; la persona revisa y presenta sus documentos |
| **Autorización de la lista de espera** | Casilla expresa y prueba guardada (fecha y versión del texto) |
| **Consentimiento para entrevistas y pruebas** | Para qué sirve, que es voluntario, cómo se anonimiza y cómo retirarse |
| **Autorización de uso de testimonio** | Qué se publica y dónde, sin datos de salud, y que se puede revocar |
| **Procedimiento interno de consultas y reclamos** | Quién recibe, registro y plazos |
| **Plan de respuesta a incidentes** | Sección 7 |
| **Registro de responsabilidad demostrada** | Este documento, la lista de verificación firmada y los resultados de las pruebas: es la evidencia ante la SIC |

---

## 7. Plan de respuesta a incidentes

1. **Detectar**: alertas de Cloudflare y GitHub, y reportes de usuarios en `info@`.
2. **Contener en horas**: revocar credenciales, quitar el despliegue afectado y volver a la versión anterior (Cloudflare permite revertir en un clic).
3. **Evaluar**: qué datos, de cuántas personas y qué riesgo. En el piloto, lo único que podría verse afectado son los correos de la lista de espera y del buzón.
4. **Reportar a la SIC** dentro de los **15 días hábiles** siguientes a la detección, por su aplicativo ([SIC](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad), [Guía SIC de incidentes](https://www.sic.gov.co/sites/default/files/files/Publicaciones/Guia_gestion_incidentes_dic21_2020.pdf)).
5. **Avisar a las personas afectadas**, en lenguaje claro: qué pasó y qué hacer.
6. **Documentar** el incidente y lo que se corrigió.

---

## 8. Fase 2: requisitos antes de guardar **un solo** dato de salud

La fase 2 (cuentas, casos guardados y recordatorios) **no se lanza** hasta cumplir todo esto:

1. **Evaluación de impacto de privacidad** escrita y revisada por el abogado.
2. **Responsable formal**: Tramitia S.A.S. constituida y la política actualizada.
3. **Autorización explícita para datos sensibles**, separada de los términos, sin casilla premarcada. Debe decir qué datos son sensibles, para qué se usan y que **darlos es voluntario**. Se guarda prueba (fecha, hora y versión exacta del texto).
4. **El servicio funciona sin datos de salud.** El seguimiento usa solo datos neutros: entidad, tipo de trámite genérico, fecha y número de radicado. Los detalles de salud son **opcionales** (Decreto 1377: ninguna actividad puede condicionarse a entregar datos sensibles).
5. **Datos de otra persona (papá o mamá).** El perfil de una persona a cargo solo se crea si esa persona autoriza desde su propio celular o correo, o con una autorización firmada, salvo que exista representación legal o un apoyo formal (Ley 1996 de 2019). **El abogado debe validar este diseño.**
6. **Cifrado de los campos sensibles a nivel de la aplicación**, con claves guardadas en los secretos de Cloudflare, además del cifrado propio de Cloudflare.
7. **Nadie del equipo lee los casos.** El acceso administrativo es excepcional y queda registrado.
8. **Los recordatorios por correo no llevan detalles de salud** en el asunto ni en el texto: «Tienes un plazo pendiente en Tramitia».
9. **Retención y borrado**: al borrar la cuenta se elimina todo en un máximo de 30 días, y los casos cerrados se borran solos después de un tiempo definido.
10. **Contratos de transmisión** con cada proveedor (Cloudflare, correo, pasarela de pagos) y evaluación de las cláusulas modelo de la Circular 003 de 2025.
11. **Pagos**: la pasarela maneja la tarjeta. Tramitia nunca ve ni guarda números de tarjeta.
12. **Prueba de seguridad** (revisión externa o *pentest*) antes de abrir las cuentas al público.
13. **Si algún día se agrega IA**: aplicar la Circular 002 de 2024, usar un proveedor que no retenga ni entrene con los datos, pedir un consentimiento específico y hacer una evaluación de impacto.

---

## 9. Lista de verificación antes de publicar el piloto

> **Pendiente legal (2026-11-27):** la política se publicó sin el **teléfono del responsable**, que exige el Decreto 1377 de 2013 (art. 13), por decisión de la responsable. Completarlo apenas haya un número.
>
> **Estado (2026-11-27):** tramitia.org se abrió al público (`ACCESO = "publico"`) para empezar a posicionar en Google, con la política completa salvo el teléfono. Siguen pendientes de esta lista: revisión del abogado, verificación obligatoria en GitHub y teléfono del responsable.

- [ ] El abogado de protección de datos revisó la política, los avisos, las autorizaciones, los términos y las plantillas de reclamo, queja y tutela
- [ ] Está definido el responsable de los datos (persona natural o SAS) y sus datos de contacto están en la política
- [ ] La prueba automática de «ningún dato del caso sale del navegador» pasa en todos los flujos (`npm run verificar`)
- [ ] **La verificación de GitHub está activa** (`ci/verificar.yml` movido a `.github/workflows/`, ver README) y la rama `main` exige el chequeo `verificar / privacidad`. Sin esto, la promesa de la página «Su privacidad» («si la prueba falla, la web no se publica») no se cumple: **no publicar el piloto antes**
- [ ] Ningún flujo pone datos del caso en la dirección de la página
- [ ] La CSP y las cabeceras de seguridad están activas (verificadas con securityheaders.com: nota A o A+)
- [ ] No hay terceros en la página (revisado en la pestaña de red del navegador)
- [ ] Guardar en el dispositivo está desmarcado por defecto y el botón de borrar funciona
- [ ] La respuesta automática de `info@` está activa
- [ ] La verificación en dos pasos está activa en GitHub, Cloudflare y el correo
- [ ] El DPA de Cloudflare está aceptado
- [ ] El plan de incidentes está escrito y se sabe cómo reportar a la SIC
- [ ] Las páginas legales están publicadas y enlazadas en el pie de página
- [ ] Se revisó el estado del Proyecto de Ley 282 de 2026 y de los cambios a la Circular Única

**¿Quién puede revisarlo si no hay presupuesto para el piloto?** Puede ser un consultorio jurídico universitario, un abogado mentor del fellowship o de la incubadora, o una revisión puntual por horas solo de la política y las autorizaciones. Con datos de salud, **lanzar sin ninguna revisión no es una opción**.

---

## 10. Riesgo en la web publicada hoy en Lovable

La web `tu-tia-tech.lovable.app` **pone en la dirección de la página lo que la persona escribe**: el inicio la manda a, por ejemplo, `/eps?q=mi EPS no me autoriza la quimio`. Ese texto puede quedar:
- en los **registros del hosting** de Lovable,
- en el **historial del navegador** (grave en dispositivos compartidos),
- y en cualquier herramienta de analítica que mida direcciones.

Además, la web no tiene política de privacidad (los enlaces legales llevan a `#`) y carga Google Fonts, que envía la dirección IP del visitante a Google.

**Resuelto el 26 de noviembre de 2026:** se cerró el acceso público en Lovable (audiencia «custom» sin personas). La web publicada y las vistas previas responden `401 Unauthorized`. No se vuelve a abrir; la reemplaza tramitia.org.

---

## 11. Por qué esto juega a favor en el fellowship

- **«Privacidad desde el diseño» como diferencial**: un servicio para población vulnerable que, por arquitectura, no puede filtrar datos de salud porque no los tiene. Se puede demostrar con la prueba automática, el código y la política.
- **Medir tracción sin datos personales**: usuarios por semana, flujos terminados, PDF descargados, porcentaje de «me sirvió», inscritos en la lista de espera, entrevistas hechas y testimonios autorizados.
- **Hoja de ruta responsable**: la fase 2 tiene requisitos claros antes de guardar cualquier dato. Eso es justo lo que evalúan los jurados de convocatorias de impacto y salud.

---

## Fuentes

- Ley 1581 de 2012 ([Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981+)) · Decreto 1377 de 2013 ([Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=53646+)) · Decreto 090 de 2018 ([Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=85039), [SIC](https://www.sic.gov.co/gobierno-nacional-reduce-universo-de-obligados-a-cumplir-el-registro-de-bases-de-datos-ante-superintendencia-de-industria-y-comercio))
- Reporte de incidentes: [concepto SIC](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad) · [Guía SIC de gestión de incidentes (2020)](https://www.sic.gov.co/sites/default/files/files/Publicaciones/Guia_gestion_incidentes_dic21_2020.pdf)
- Transferencias: [Circular 005 de 2017 (Alcaldía de Bogotá)](https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=70498&dt=S) · [análisis Uniandes](https://habeasdatacolombia.uniandes.edu.co/antecedentes-de-la-circular-5-de-2017-de-la-sic-transferencias-internacionales-de-datos-personales/) · [Circular 003 de 2025 SIC](https://sedeelectronica.sic.gov.co/sites/default/files/normativa/Circular%20Externa%20003%20de%202025.pdf) · [IAPP](https://www.iapp.org/news/a/colombia-introduces-new-model-contractual-clauses) · [DPA de Cloudflare](https://www.cloudflare.com/dpa/)
- IA: [Circular 002 de 2024 SIC](https://cancilleria.gov.co/normograma/compilacion/docs/circular_superindustria_0002_2024.htm)
- Datos sensibles en salud: [sanción a SOS EPS (SIC)](https://sedeelectronica.sic.gov.co/comunicado/la-sic-sanciona-sos-eps-por-divulgar-sin-autorizacion-ni-justificacion-legal-la-historia-clinica-de-un-paciente-incluido-su-diagnostico-de) · [Asuntos Legales](https://www.asuntoslegales.com.co/analisis/andrea-garzon-cardenas-4116220/proteccion-de-datos-sensibles-un-reto-cada-vez-mayor-4387560)
- En trámite: [PL Estatutaria 282 de 2026 Cámara](https://vlex.com.co/vid/proyecto-ley-estatutaria-numero-1134555141) · [proyecto SIC de mayo de 2026](https://www.cerlatam.com/normatividad/sic-proyecto-de-resolucion-27-may-2026/)
- Capacidad legal: [Ley 1996 de 2019](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=99712)
