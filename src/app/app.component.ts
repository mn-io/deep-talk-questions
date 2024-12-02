import {Component, effect, inject, Signal, signal} from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import {HttpClientService} from '../services/http-client.service';
import {Question, QuestionsCataloque} from '../services/Questions.interface';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [
    // RouterOutlet,
    FormsModule,
    CommonModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  standalone: true,
})
export class AppComponent {
  private httpClientService: HttpClientService = inject(HttpClientService);

  catalogueSignal: Signal<QuestionsCataloque>;
  currentQuestionSignal = signal<Question | null>(null);

  private currentCategoryIndex = 0;
  private currentQuestionIndex = 0;

  constructor() {
    this.catalogueSignal = this.httpClientService.getCataloque();
    effect(this.onEffect.bind(this));
  }

  onEffect() {
    const question = this.getQuestion(this.currentCategoryIndex, this.currentQuestionIndex);
    if (question) {
      question.asked = true;
      this.currentQuestionSignal.set(question)
    }
  }

  nextHandler() {
    const question = this.currentQuestionSignal();
    const currentCategoryQuestionsLength = question?.category.questions.length || 0;

    if (this.currentQuestionIndex + 1 <= currentCategoryQuestionsLength) {
      this.currentQuestionIndex++;
      this.onEffect();
      return;
    }

    const catalogue = this.catalogueSignal()
    const categoriesLength = catalogue.length;

    if (this.currentCategoryIndex >= categoriesLength) {
      return;
    }

    let currentCategoryIndex = this.currentCategoryIndex + 1;
    while (currentCategoryIndex < categoriesLength) {
      if (catalogue[currentCategoryIndex].selected) {
        this.currentQuestionIndex = 0;
        this.currentCategoryIndex = currentCategoryIndex;
        this.onEffect();
        return;
      }
      currentCategoryIndex = currentCategoryIndex + 1;
    }
  }

  prevHandler() {
    const question = this.currentQuestionSignal();
    const currentCategoryQuestionsLength = question?.category.questions.length || 0;

    if (this.currentQuestionIndex - 1 >= 0) {
      this.currentQuestionIndex--;
      this.onEffect();
      return;
    }

    if (this.currentCategoryIndex <= 0) {
      return;
    }

    const catalogue = this.catalogueSignal()
    let currentCategoryIndex = this.currentCategoryIndex - 1;
    while (currentCategoryIndex >= 0) {
      if (catalogue[currentCategoryIndex].selected) {
        this.currentQuestionIndex = catalogue[currentCategoryIndex]?.questions.length - 1 || 0;
        this.currentCategoryIndex = currentCategoryIndex;
        this.onEffect();
        return;
      }
      currentCategoryIndex = currentCategoryIndex - 1;
    }
  }

  randomHandler() {
    console.log("rnd", this.currentQuestionIndex);
    this.onEffect();
  }

  randomAllHandler() {
    console.log("rnd", this.currentQuestionIndex);
    this.onEffect();
  }

  private getQuestion(categoryCount: number, questionCount: number) {
    console.log("question:", categoryCount, questionCount);
    return this.catalogueSignal()[categoryCount]?.questions[questionCount];
  }
}
