-- Lista de espera de Tramitia Familia.
-- Solo datos de contacto: NUNCA datos de salud.
-- Se guarda la prueba de la autorización (versión del texto aceptado y fecha), como exige la Ley 1581 de 2012.
CREATE TABLE IF NOT EXISTS lista_espera (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  correo TEXT NOT NULL UNIQUE,
  nombre TEXT,
  ciudad TEXT,
  autorizacion_version TEXT NOT NULL,
  autorizacion_fecha TEXT NOT NULL,
  creado TEXT NOT NULL
);
