// Crea el PDF DENTRO del navegador con pdf-lib. El documento nunca viaja a un servidor.
// La librería se carga solo cuando la persona pide el PDF (no pesa en la carga inicial).

import type { Bloque, Documento } from '../tramites/tipos.ts';

const ANCHO = 612; // carta
const ALTO = 792;
const MARGEN = 72;
const TAM = 11.5;
const INTER = TAM * 1.45;

/** Las fuentes estándar del PDF usan WinAnsi: se cambian los caracteres que no soporta. */
const limpiar = (s: string) =>
  s
    .replace(/[“”«»]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/ /g, ' ')
    .replace(/[^\n\x20-\x7e\xa1-\xff]/g, '');

export async function descargarPdf(doc: Documento): Promise<void> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  // Metadatos genéricos: sin nombre de la persona ni datos del caso.
  pdf.setTitle(limpiar(doc.titulo));
  pdf.setCreator('Tramitia');
  pdf.setProducer('Tramitia');
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const negrita = await pdf.embedFont(StandardFonts.HelveticaBold);
  const anchoUtil = ANCHO - MARGEN * 2;
  const negro = rgb(0.1, 0.1, 0.1);

  let pagina = pdf.addPage([ANCHO, ALTO]);
  let y = ALTO - MARGEN;

  const espacio = (alto: number) => {
    if (y - alto < MARGEN + 24) {
      pagina = pdf.addPage([ANCHO, ALTO]);
      y = ALTO - MARGEN;
    }
  };

  const partir = (texto: string, fuente = normal, tam = TAM, ancho = anchoUtil): string[] => {
    const lineas: string[] = [];
    for (const parrafo of limpiar(texto).split('\n')) {
      let actual = '';
      for (const palabra of parrafo.split(/ +/)) {
        const prueba = actual ? `${actual} ${palabra}` : palabra;
        if (fuente.widthOfTextAtSize(prueba, tam) <= ancho) {
          actual = prueba;
          continue;
        }
        if (actual) lineas.push(actual);
        // Palabras más largas que la línea (por ejemplo, espacios en blanco «_____»): se cortan.
        let resto = palabra;
        while (fuente.widthOfTextAtSize(resto, tam) > ancho) {
          let corte = resto.length;
          while (corte > 1 && fuente.widthOfTextAtSize(resto.slice(0, corte), tam) > ancho) corte--;
          lineas.push(resto.slice(0, corte));
          resto = resto.slice(corte);
        }
        actual = resto;
      }
      lineas.push(actual);
    }
    return lineas;
  };

  const escribir = (texto: string, opciones: { fuente?: typeof normal; sangria?: number; prefijo?: string } = {}) => {
    const fuente = opciones.fuente ?? normal;
    const sangria = opciones.sangria ?? 0;
    const lineas = partir(texto, fuente, TAM, anchoUtil - sangria);
    lineas.forEach((linea, i) => {
      espacio(INTER);
      if (i === 0 && opciones.prefijo) pagina.drawText(opciones.prefijo, { x: MARGEN, y, size: TAM, font: normal, color: negro });
      pagina.drawText(linea, { x: MARGEN + sangria, y, size: TAM, font: fuente, color: negro });
      y -= INTER;
    });
  };

  const dibujar = (b: Bloque) => {
    switch (b.t) {
      case 'linea':
        escribir(b.texto);
        break;
      case 'p':
        escribir(b.texto);
        y -= INTER * 0.5;
        break;
      case 'titulo':
        y -= INTER * 0.3;
        espacio(INTER * 2);
        escribir(b.texto.toUpperCase(), { fuente: negrita });
        y -= INTER * 0.2;
        break;
      case 'lista':
        b.items.forEach((item, i) => {
          escribir(item, { sangria: 22, prefijo: `${i + 1}.` });
          y -= INTER * 0.25;
        });
        y -= INTER * 0.3;
        break;
      case 'espacio':
        y -= INTER;
        break;
      case 'firma':
        espacio(INTER * b.lineas.length);
        for (const l of b.lineas) escribir(l || ' ');
        break;
    }
  };

  for (const b of doc.bloques) dibujar(b);

  const paginas = pdf.getPages();
  paginas.forEach((p, i) => {
    const pie = limpiar(`Documento preparado con Tramitia (tramitia.org). Revíselo antes de presentarlo.   Página ${i + 1} de ${paginas.length}`);
    p.drawText(pie, { x: MARGEN, y: MARGEN / 2, size: 8.5, font: normal, color: rgb(0.3, 0.3, 0.3) });
  });

  const bytes = await pdf.save();
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = doc.archivo;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
