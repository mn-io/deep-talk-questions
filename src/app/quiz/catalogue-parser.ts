import { sha224 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import { Catalogue } from './models';

/** `#` lines start a category, `-` lines are its questions, everything else is ignored. */
export function parseCatalogue(markdown: string): Catalogue {
  const sections: { name: string; questions: string[] }[] = [];

  for (const line of markdown.split('\n').map((raw) => raw.trim())) {
    if (line.startsWith('#')) {
      sections.push({ name: line.replace(/^#+/, '').trim(), questions: [] });
    } else if (line.startsWith('-')) {
      sections.at(-1)?.questions.push(line.slice(1).trim());
    }
  }

  return {
    hash: bytesToHex(sha224(utf8ToBytes(markdown))),
    categories: sections
      .filter((section) => section.questions.length > 0)
      .map((section, index) => ({
        name: section.name,
        index,
        questions: section.questions.map((value, questionIndex) => ({
          value,
          index: questionIndex,
        })),
      })),
  };
}
