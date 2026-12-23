import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { parseCatalogue } from './catalogue-parser';
import { Catalogue } from './models';

export const CATALOGUE_URL = '/questions.md';

@Injectable({ providedIn: 'root' })
export class CatalogueLoader {
  private readonly http = inject(HttpClient);

  load(): Observable<Catalogue> {
    return this.http.get(CATALOGUE_URL, { responseType: 'text' }).pipe(
      map((markdown) => {
        const catalogue = parseCatalogue(markdown);
        if (catalogue.categories.length === 0) {
          throw new Error(`No questions found in ${CATALOGUE_URL}`);
        }
        return catalogue;
      }),
    );
  }
}
