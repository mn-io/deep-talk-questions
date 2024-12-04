import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {Category, Catalogue} from './Catalogue.interface'
import {lastValueFrom, map, Observable, take} from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class CatalogueLoader {

  private httpClient: HttpClient = inject(HttpClient);

  private readonly _url = '/questions.md';

  async load(): Promise<Catalogue> {
    const request$: Observable<Catalogue> = this.httpClient
      .get(this._url, {responseType: 'text'})
      .pipe(map(CatalogueLoader.parseMarkdown))
      .pipe(take(1));

    return lastValueFrom<Catalogue>(request$);
  }

  private static parseMarkdown(markdown: String): Catalogue {
    const lines = markdown.split('\n');
    const categories: Category[] = [];

    let currentCategory: Category | null = null;
    let categoryIndex = 0;
    let questionIndex = 0;

    for (let line of lines) {
      line = line.trim();
      if (line.startsWith('#')) {
        if (currentCategory) {
          categories.push(currentCategory);
        }
        currentCategory = {
          name: line.replace(/^#+/, '').trim(),
          questions: [],
          index: categoryIndex,
        };
        categoryIndex++;
        questionIndex = 0;
        continue;
      }

      if (line.startsWith('-') && currentCategory) {
        const question = {
          value: line.slice(1).trim(),
          index: questionIndex,
          category: currentCategory,
        }
        questionIndex++;
        currentCategory.questions.push(question);
      }
    }

    if (currentCategory) {
      categories.push(currentCategory);
    }

    return categories;
  }
}
