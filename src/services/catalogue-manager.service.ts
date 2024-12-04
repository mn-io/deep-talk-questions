import {HttpClient} from '@angular/common/http';
import {effect, Injectable, Signal, signal} from '@angular/core';
import {Category, Catalogue} from './Catalogue.interface'
import {sha256} from 'js-sha256';

const LOCALSTORAGE_KEY_SHA = "sha.questions";
const LOCALSTORAGE_KEY_DATA = "data.questions";

@Injectable({
  providedIn: 'root'
})
export class CatalogueManager {

  catalogueSignal = signal<Catalogue>([]);

  private readonly _url = '/questions.md';

  constructor(private http: HttpClient) {
    http.get(this._url, {responseType: 'text'}).subscribe(markdown => {
      const sha = sha256(markdown)
      // const existingSha = localStorage.getItem(LOCALSTORAGE_KEY_SHA);
      // const existingCatalogue = localStorage.getItem(LOCALSTORAGE_KEY_DATA);

      // if(existingSha === sha && !!existingCatalogue) {
      //   console.log("use existing data")
      //   this.catalogueSignal.set(JSON.parse(existingCatalogue));
      //   return;
      // }

      // console.log("parse new data")
      // localStorage.setItem(LOCALSTORAGE_KEY_SHA, sha);
      const catalogue = CatalogueManager.parseMarkdown(markdown);
      this.catalogueSignal.set(catalogue);
    });

    // effect(() => {
    //   localStorage.setItem(LOCALSTORAGE_KEY_DATA, JSON.stringify(this.catalogueSignal()));
    // });
  }

  getCatalogue(): Signal<Catalogue> {
    return this.catalogueSignal;
  }

  private static parseMarkdown(markdown: String): Catalogue {
    const lines = markdown.split('\n');
    const categories: Category[] = [];
    let currentCategory: Category | null = null;

    let categoryCounter = 1;
    let questionCounter = 1;

    for (let line of lines) {
      line = line.trim();
      if (line.startsWith('#')) {
        if (currentCategory) {
          categories.push(currentCategory);
        }
        currentCategory = {
          name: line.replace(/^#+/, '').trim(),
          selected: true,
          questions: [],
          count: categoryCounter,
        };
        categoryCounter++;
        questionCounter = 1;
      } else if (line.startsWith('-') && currentCategory) {
        const question = {
          value: line.slice(1).trim(),
          asked: false,
          count: questionCounter,
          category: currentCategory,
        }
        questionCounter++;
        currentCategory.questions.push(question);
      }
    }

    if (currentCategory) {
      categories.push(currentCategory);
    }

    return categories;
  }
}
