import { HttpClient } from '@angular/common/http';
import { Injectable, Signal, signal } from '@angular/core';
import { Category, QuestionsCataloque } from './Questions.interface'

@Injectable({
  providedIn: 'root'
})
export class HttpClientService {
  catalogueSignal = signal<QuestionsCataloque>([]);

  constructor(private http: HttpClient) {
    http.get('/questions.md', { responseType: 'text' }).subscribe(markdown => {
      const catalogue = HttpClientService.parseMarkdown(markdown);
      this.catalogueSignal.set(catalogue);

      console.log(catalogue)
    });
  }

  getCataloque(): Signal<QuestionsCataloque> {
    return this.catalogueSignal;
  }

  static parseMarkdown(markdown: String): QuestionsCataloque {
    const lines = markdown.split('\n');
    const categories: Category[] = [];
    let currentCategory: Category | null = null;
  
    let idCounter = 1;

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
          id: idCounter,
        };
        idCounter++;
      } else if (line.startsWith('-') && currentCategory) {
        currentCategory.questions.push(line.slice(1).trim());
      }
    }
  
    if (currentCategory) {
      categories.push(currentCategory);
    }
  
    return categories;
  }
}
