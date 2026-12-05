// Small dependency-free PDF generator for printable clinical reports.
// Text is deliberately ASCII-normalized for the built-in Helvetica font.
const clean = value => String(value ?? '—')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^\x20-\x7E]/g, '?').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

export function makeTextPdf(title, lines) {
  const all = [title, `Generated: ${new Date().toISOString()}`, '', ...lines.map(clean)];
  const pages = [];
  let page = [];
  for (const line of all) {
    const words = clean(line).split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length > 92 && current) { page.push(current); current = word; }
      else current = candidate;
    }
    page.push(current);
    if (page.length >= 48) { pages.push(page); page = []; }
  }
  if (page.length) pages.push(page);

  const objects = [];
  const add = value => { objects.push(value); return objects.length; };
  const catalogId = add('');
  const pagesId = add('');
  const fontId = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const pageIds = [];
  for (const pageLines of pages) {
    const commands = ['BT', '/F1 10 Tf', '50 790 Td', '14 TL'];
    pageLines.forEach((line, index) => {
      if (index === 0 && pages.length === 1) commands.push('/F1 16 Tf');
      commands.push(`(${clean(line)}) Tj`, 'T*');
      if (index === 0 && pages.length === 1) commands.push('/F1 10 Tf');
    });
    commands.push('ET');
    const stream = commands.join('\n');
    const contentId = add(`<< /Length ${Buffer.byteLength(stream, 'ascii')} >>\nstream\n${stream}\nendstream`);
    const pageId = add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    pageIds.push(pageId);
  }
  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n%NurseCarePro\n';
  const offsets = [0];
  objects.forEach((obj, index) => {
    offsets.push(Buffer.byteLength(pdf, 'binary'));
    pdf += `${index + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, 'binary');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, 'binary');
}
