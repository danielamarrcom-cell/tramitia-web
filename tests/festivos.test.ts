import { test } from 'node:test';
import assert from 'node:assert/strict';
import { festivos, sumarDiasHabiles, esDiaHabil, aFecha, fechaLarga, pascua, aIso } from '../src/lib/festivos.ts';

// Calendarios oficiales de festivos de Colombia.
const OFICIALES: Record<number, string[]> = {
  2025: ['2025-01-01', '2025-01-06', '2025-03-24', '2025-04-17', '2025-04-18', '2025-05-01', '2025-06-02', '2025-06-23',
    '2025-06-30', '2025-07-20', '2025-08-07', '2025-08-18', '2025-10-13', '2025-11-03', '2025-11-17', '2025-12-08', '2025-12-25'],
  2026: ['2026-01-01', '2026-01-12', '2026-03-23', '2026-04-02', '2026-04-03', '2026-05-01', '2026-05-18', '2026-06-08',
    '2026-06-15', '2026-06-29', '2026-07-20', '2026-08-07', '2026-08-17', '2026-10-12', '2026-11-02', '2026-11-16',
    '2026-12-08', '2026-12-25'],
};

test('Pascua 2025 y 2026', () => {
  assert.equal(aIso(pascua(2025)), '2025-04-20');
  assert.equal(aIso(pascua(2026)), '2026-04-05');
});

for (const [anio, lista] of Object.entries(OFICIALES)) {
  test(`festivos ${anio} coinciden con el calendario oficial`, () => {
    assert.deepEqual([...festivos(Number(anio))].sort(), [...lista].sort());
  });
}

test('fines de semana y festivos no son hábiles', () => {
  assert.equal(esDiaHabil(aFecha('2026-11-28')), false); // sábado
  assert.equal(esDiaHabil(aFecha('2026-11-16')), false); // festivo
  assert.equal(esDiaHabil(aFecha('2026-11-26')), true); // jueves
});

test('3 días hábiles saltan fin de semana', () => {
  assert.equal(sumarDiasHabiles('2026-11-26', 3), '2026-12-01'); // jue → vie, lun, mar
});

test('5 días hábiles saltan festivo del 8 de diciembre', () => {
  assert.equal(sumarDiasHabiles('2026-12-03', 5), '2026-12-11'); // jue → 4, 7, 9, 10, 11 (8 festivo)
});

test('fecha larga en español', () => {
  assert.equal(fechaLarga('2026-12-01'), 'martes 1 de diciembre de 2026');
});
