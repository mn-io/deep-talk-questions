import { httpResource } from '@angular/common/http';
import { parseCatalogue } from './catalogue-parser';
import { Catalogue } from './models';

export const CATALOGUE_URL = '/questions.md';

function toCatalogue(markdown: string): Catalogue {
  const catalogue = parseCatalogue(markdown);
  if (catalogue.categories.length === 0) {
    throw new Error(`No questions found in ${CATALOGUE_URL}`);
  }
  return catalogue;
}

/** The questions file as a resource. Call in an injection context. */
export function catalogueResource() {
  return httpResource.text(() => CATALOGUE_URL, { parse: toCatalogue });
}
