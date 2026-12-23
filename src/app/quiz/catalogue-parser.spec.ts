import { parseCatalogue } from './catalogue-parser';

describe('parseCatalogue', () => {
  const markdown = 'ignored\n- orphan\n## Erste\n- eins?\n\n- zwei?\r\n## Leer\n## Zweite\n-drei?';

  it('reads categories and questions, dropping empty categories', () => {
    const { categories } = parseCatalogue(markdown);

    expect(categories.map((c) => [c.index, c.name])).toEqual([
      [0, 'Erste'],
      [1, 'Zweite'],
    ]);
    expect(categories[0].questions).toEqual([
      { index: 0, value: 'eins?' },
      { index: 1, value: 'zwei?' },
    ]);
  });

  // Saved progress is bound to this hash: it must stay SHA-224 over the UTF-8 text.
  it('keeps the hash stable', () => {
    expect(parseCatalogue('abc').hash).toBe(
      '23097d22 3405d822 8642a477 bda255b3 2aadbce4 bda0b3f7 e36c9da7'.replaceAll(' ', ''),
    );
  });
});
