# Guiones de voz (reels 2–15). Cada dato sale de planning.json (puntos, resumen, fuentes). Formato [[lo que se dice||lo que se lee]].
G = {}
G[2] = dict(
 gancho="¿Te mandaron a hacer tú la autorización de la cita con el especialista? Quédate, porque ese trámite no te toca a ti.",
 situacion="Don Jairo va de oficina en oficina con papeles, para que le autoricen una cita con el especialista. Nadie le dice que ese trámite no le corresponde a él.",
 puntos=[
  "Primero: si la cita necesita autorización previa, la EPS tiene máximo cinco días hábiles para responder. Lo dice la Resolución 1552 de 2013.",
  "Segundo: esa autorización la tramita la clínica, que es la IPS, directamente con la EPS. Tú no tienes que ir de una oficina a otra con papeles.",
  "Tercero: ningún trámite se te puede trasladar a ti como usuario. Así lo establece el Decreto-ley 019 de 2012, en su artículo 120."],
 resumen="En resumen: la EPS responde en máximo cinco días hábiles, y la autorización la tramita la clínica con la EPS. No es un trámite tuyo.")
G[3] = dict(
 gancho="¿Cuántas tutelas de salud se pusieron en Colombia en 2025? Quédate, porque la cifra te va a sorprender.",
 situacion="Una familia revisa los datos de la Defensoría del Pueblo para entender cuántas personas tuvieron que ir al juez por su salud.",
 puntos=[
  "En 2023, según la Defensoría del Pueblo, hubo 197.765 tutelas en salud. Cada una es una persona que necesitó acudir a un juez.",
  "En 2024 pasaron de 265.000. Y en 2025 llegaron a cerca de 312.500, un aumento cercano al 18 %. Es una cifra aproximada.",
  "Las tutelas en salud ya son el 34 % de todas las tutelas del país, y los jueces conceden cerca del 74,3 % de ellas."],
 resumen="En resumen: de 197.765 tutelas en 2023 a cerca de 312.500 en 2025, y los jueces conceden cerca de tres de cada cuatro.")
G[4] = dict(
 gancho="¿Crees que no puedes poner una tutela porque no tienes abogado o no sabes escribir? Quédate, porque eso es un mito.",
 situacion="Doña Elvia, de 72 años, no sabe escribir y cree que no puede reclamar su medicamento por tutela.",
 puntos=[
  "Primero: la tutela se presenta por escrito, pero no necesitas abogado ni formalidades. Lo dice el Decreto 2591 de 1991, en su artículo 14.",
  "Segundo: si es urgente, o si la persona no sabe escribir, también se puede presentar de forma verbal.",
  "Tercero: cuenta qué pasó, qué derecho se vulneró, quién lo vulneró y tus datos. Con eso es suficiente para empezar."],
 resumen="En resumen: la tutela no necesita abogado ni formalidades, y si no sabes escribir o es urgente, puedes presentarla de forma verbal.")
G[5] = dict(
 gancho="¿Quieres reclamar por la demora de una cita y no sabes por dónde empezar? Quédate, porque son solo tres pasos.",
 situacion="Camila quiere reclamar por la demora de la cita de su papá y no sabe por dónde empezar.",
 puntos=[
  "Paso uno: presenta el reclamo en la oficina de atención al usuario, en la página web de la EPS, o por su línea de atención.",
  "Paso dos: pide siempre el número de radicado. Es la prueba de que presentaste tu reclamo.",
  "Paso tres: cuenta el plazo. La EPS debe responder en 24, 48 o 72 horas corridas, según el riesgo. Lo dice la circular de la Supersalud de 2023."],
 resumen="En resumen: preséntalo, pide el radicado y cuenta el plazo de 24, 48 o 72 horas corridas. Sin abogado.")
G[6] = dict(
 gancho="¿Te entregaron solo la mitad del medicamento y te dijeron que lo demás no ha llegado? Quédate, porque hay un plazo.",
 situacion="Sofía va a la farmacia por la fórmula de su mamá y le entregan la mitad. Le dicen: lo demás, no ha llegado.",
 puntos=[
  "Primero: la farmacia debe registrar la cantidad que te formularon y la cantidad que te entregaron. Lo dice la Resolución 1604 de 2013.",
  "Segundo: la EPS tiene máximo 48 horas, contadas desde que fuiste a reclamarlo, para entregar lo que falta.",
  "Tercero: si tú lo autorizas, te lo pueden entregar en tu casa o en tu trabajo. Así lo establece el Decreto-ley 019 de 2012, artículo 131."],
 resumen="En resumen: la farmacia registra lo entregado, y lo pendiente debe llegar en máximo 48 horas, incluso a tu casa si lo autorizas.")
G[7] = dict(
 gancho="¿Te ha pasado que llegas a un trámite y te falta un papel? Quédate, porque esta carpeta te lo evita.",
 situacion="Julián llega a un trámite y le falta la fórmula y el radicado del reclamo anterior. Tiene que volver otro día.",
 puntos=[
  "Primero: el documento de identidad del paciente. Casi todo trámite lo necesita.",
  "Segundo: el nombre de su EPS y la orden médica o la fórmula, según lo que vayas a pedir.",
  "Tercero: los radicados y las fechas de lo que ya pediste. Ese historial te sirve si toca reclamar.",
  "Y lo mejor: guárdalo todo en una carpeta en tu celular, para tenerlo a la mano cuando lo necesites."],
 resumen="En resumen: identidad, EPS, orden o fórmula, y radicados con fechas. Todo en una carpeta en el celular.")
G[8] = dict(
 gancho="¿Cuentan los festivos para el plazo de tu cita o tu reclamo? Quédate, porque depende de cómo esté medido.",
 situacion="Es diciembre, y Pedro no sabe si el 24 y el 25 cuentan para el plazo de su cita.",
 puntos=[
  "Primero: los plazos en días hábiles no cuentan sábados, domingos ni festivos. Así funciona, por ejemplo, la cita de medicina general.",
  "Segundo: en diciembre de 2026, los festivos son el martes 8 y el viernes 25, además del 1 de enero. El 24 y el 31 cuentan como hábiles si caen entre semana.",
  "Tercero: los plazos en horas, como la respuesta a un reclamo de 24, 48 o 72 horas, son horas corridas. Siguen contando en festivos y fines de semana."],
 resumen="En resumen: los días hábiles no cuentan fines de semana ni festivos; las horas del reclamo sí corren todos los días.")
G[9] = dict(
 gancho="¿Pasaron las 48 horas y la EPS todavía no te entrega el medicamento? Quédate, porque tienes una salida.",
 situacion="Pasaron las 48 horas y Rosa sigue sin el medicamento de su papá. No puede esperar más.",
 puntos=[
  "Primero: revisa que haya pasado el plazo de 48 horas. Si no es urgente, haz antes el reclamo a la EPS.",
  "Segundo: puedes presentar una tutela sin abogado, pidiendo el medicamento que te formularon.",
  "Tercero: si no se puede esperar, pide medidas provisionales en la misma tutela. Lo dice el Decreto 2591 de 1991.",
  "Cuarto: el juez decide en máximo 10 días, y la EPS debe cumplir en máximo 48 horas."],
 resumen="En resumen: pasadas las 48 horas, tutela sin abogado; si es urgente, medidas provisionales; el juez decide en máximo 10 días.")
G[10] = dict(
 gancho="¿En qué departamento se ponen más tutelas de salud? Quédate, porque uno de cada cinco está en Antioquia.",
 situacion="Un mapa de Colombia muestra los departamentos que más acuden al juez por su salud.",
 puntos=[
  "En 2023, según la Defensoría del Pueblo, Antioquia concentró el 18,79 % de las tutelas en salud, y el Valle del Cauca, el 10,83 %.",
  "Le siguieron Bogotá con el 9,61 %, Norte de Santander con el 7,35 % y Santander con el 5,75 %.",
  "Ojo: Vichada, La Guajira y Chocó tienen tasas más bajas, pero con más barreras para llegar al juez."],
 resumen="En resumen: pocas tutelas no significa mejor salud. Puede significar más barreras para reclamar.")
G[11] = dict(
 gancho="¿Tienes un familiar hospitalizado y te piden ir a tramitar la autorización a otra oficina? Quédate, porque no te toca.",
 situacion="Laura pasa la noche en la clínica con su familiar, y le piden ir a tramitar la autorización a otra oficina.",
 puntos=[
  "Primero: la autorización la tramita la clínica con la EPS. Lo dice el Decreto-ley 019 de 2012, artículo 120.",
  "Segundo: sí puedes hacer reclamos a la EPS por tu familiar.",
  "Tercero: si él no puede defenderse por sí mismo, puedes presentar una tutela como agente oficioso. Lo dice el Decreto 2591 de 1991, artículo 10.",
  "Cuarto: guarda todo por escrito. Cada papel y cada radicado cuenta."],
 resumen="En resumen: la clínica tramita la autorización; tú puedes reclamar por tu familiar y, si hace falta, poner una tutela por él.")
G[12] = dict(
 gancho="¿Pasaron las horas y tu reclamo sigue sin respuesta? Quédate, porque esto es lo que sigue.",
 situacion="Pasaron las horas y el reclamo de Andrés sigue sin respuesta, incluso en un día festivo.",
 puntos=[
  "Primero: verifica el plazo. La EPS tiene 24, 48 o 72 horas corridas para responder, según el riesgo.",
  "Segundo: con el número de radicado, informa a la Supersalud que la EPS no respondió.",
  "Tercero: si el caso es urgente, o si nada ha funcionado, puedes presentar una tutela, sin abogado."],
 resumen="En resumen: revisa el plazo, informa a la Supersalud con el radicado, y si es urgente, tutela sin abogado.")
G[13] = dict(
 gancho="¿Tu mamá está enferma y no puede hacer el trámite sola? Quédate, porque sí puedes poner la tutela por ella.",
 situacion="Santiago ve que su mamá, mayor y enferma, no puede hacer el trámite por sí misma.",
 puntos=[
  "Primero: sí se puede. Si tu familiar no puede defender sus derechos por sí mismo, puedes presentar la tutela como agente oficioso.",
  "Segundo: debes decirlo en la tutela, de forma clara.",
  "Tercero: explica por qué tu familiar no puede presentarla él mismo. Lo dice el Decreto 2591 de 1991, artículo 10."],
 resumen="En resumen: puedes presentar la tutela como agente oficioso, dilo en el escrito y explica por qué tu familiar no puede hacerlo.")
G[14] = dict(
 gancho="¿Sabes qué debe cumplirte tu EPS al darte una cita? Quédate y guárdate estas cuatro reglas.",
 situacion="Este es un resumen visual para guardar: lo que la EPS debe cumplir cuando te da una cita.",
 puntos=[
  "Regla uno: para medicina general y odontología, la cita debe darse en máximo 3 días hábiles.",
  "Regla dos: para los especialistas, las agendas deben estar abiertas todos los días hábiles.",
  "Regla tres: si la cita requiere autorización previa, la EPS tiene máximo 5 días hábiles para responder.",
  "Regla cuatro: debe haber canales no presenciales para pedir la cita. Todo esto lo fija la Resolución 1552 de 2013."],
 resumen="En resumen: tres días hábiles, agendas abiertas, cinco días para autorizar y canales sin ir en persona.")
G[15] = dict(
 gancho="¿Por qué se tutela la salud en Colombia? Quédate, porque la respuesta no es la que muchos creen.",
 situacion="Un barrio entero comparte la misma queja: servicios que no llegan a tiempo.",
 puntos=[
  "En 2023, según la Defensoría del Pueblo, la mayoría de las tutelas en salud fueron por prestación de servicios: el 45,58 %.",
  "Siguieron los tratamientos integrales, con el 14,01 %, y los medicamentos, con el 12,23 %.",
  "Y en el informe de 2026, el diagnóstico más frecuente en las tutelas es la hipertensión."],
 resumen="En resumen: servicios 45,58 %, tratamientos integrales 14,01 % y medicamentos 12,23 %. Datos de la Defensoría del Pueblo.")
