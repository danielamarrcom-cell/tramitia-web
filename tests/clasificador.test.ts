import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clasificar } from '../src/lib/clasificador.ts';

const casos: [string, string | null][] = [
  ['Mi EPS no me quiere dar la cita con el cardiólogo', 'cita-medica'],
  ['no hay agenda para medicina general', 'cita-medica'],
  ['necesito una cita con el especialista y no me contestan', 'cita-medica'],
  ['En la farmacia me entregaron solo la mitad de las pastillas', 'medicamentos'],
  ['no me han entregado la insulina de mi mamá', 'medicamentos'],
  ['me dejaron pendiente un medicamento', 'medicamentos'],
  ['Le negaron la cirugía de cadera a mi papá', 'autorizaciones-y-cirugias'],
  ['no me autorizan la resonancia', 'autorizaciones-y-cirugias'],
  ['el procedimiento para sacar el RUT', null], // error de la web vieja: ya no se va a salud
  ['fui a reclamar las pastillas y no me las dieron', 'medicamentos'],
  ['me mandaron un examen de laboratorio', 'autorizaciones-y-cirugias'],
  ['consulta del RUT', null],
  ['necesito un control con el médico general', 'cita-medica'],
  ['quiero poner una tutela contra la EPS', 'tutela'],
  ['la EPS no me entrega la insulina, quiero tutelar', 'tutela'],
  ['quiero quejarme en la Supersalud', 'queja-supersalud'],
  ['hacer un reclamo porque no me dan medicamentos', 'reclamo-eps'],
  ['quiero hacer un derecho de petición a la EPS', 'reclamo-eps'],
  ['mi EPS no me responde', 'reclamo-eps'],
  ['necesito una licencia de maternidad', null],
  ['voy por la ruta equivocada', null],
  ['', null],
];

for (const [texto, esperado] of casos) {
  test(`«${texto}» → ${esperado}`, () => {
    assert.equal(clasificar(texto).flujo, esperado);
  });
}

test('temas que aún no son de salud van a su categoría', () => {
  assert.equal(clasificar('necesito sacar el RUT').categoria, 'impuestos');
  assert.equal(clasificar('quiero saber de mi pensión en Colpensiones').categoria, 'pension');
  assert.equal(clasificar('licencia de conducción vencida').categoria, 'transito');
  assert.equal(clasificar('el procedimiento para sacar el RUT').categoria, 'impuestos');
  assert.equal(clasificar('me llegó muy cara la factura de la luz').categoria, 'servicios-publicos');
  assert.equal(clasificar('perdí la cédula y necesito el duplicado').categoria, 'documentos');
  assert.equal(clasificar('el banco me cobró algo que no reconozco').categoria, 'bancos');
  assert.equal(clasificar('cómo me inscribo a Colombia Mayor').categoria, 'subsidios');
  assert.equal(clasificar('tengo que hacer la declaración de renta').categoria, 'impuestos');
});

test('la salud gana cuando el texto es de salud', () => {
  assert.equal(clasificar('la EPS no me entrega la insulina y soy pensionado').flujo, 'medicamentos');
});

test('«ruta» no se confunde con «rut»', () => {
  assert.equal(clasificar('la ruta del bus').categoria, null);
});
