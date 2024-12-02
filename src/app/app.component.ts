import { Component, effect, inject, Signal, signal } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { HttpClientService } from '../services/http-client.service';
import { Question, QuestionsCataloque } from '../services/Questions.interface';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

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
    const question = this.catalogueSignal()[this.currentCategoryIndex]?.questions[this.currentQuestionIndex];
    if (question) {
      question.asked = true;
      this.currentQuestionSignal.set(question)
    }
  }

  nextHandler() {
    const questionsLengthPerCategory = this.currentQuestionSignal()?.category.questions.length || 0
    let nextCategoryIndex = this.currentCategoryIndex;
    let nextQuestionIndex = this.currentQuestionIndex + 1;
    if (nextQuestionIndex >= questionsLengthPerCategory) {
      nextQuestionIndex = 0;
      nextCategoryIndex++;
      const catalogue = this.catalogueSignal()

      while (nextCategoryIndex < catalogue.length) {
        if(catalogue[nextCategoryIndex].selected) {
          break;
        } else {
          nextCategoryIndex++;
        }
      }
    }
    this.currentCategoryIndex = nextCategoryIndex;
    this.currentQuestionIndex = nextQuestionIndex;

    console.log("next",  this.currentCategoryIndex, this.currentQuestionIndex);
    this.onEffect();
  }

  randomHandler() {
    console.log("rnd", this.currentQuestionIndex);
    this.onEffect();
  }

  prevHandler() {
    this.currentQuestionIndex--;
    console.log("prev", this.currentQuestionIndex);
    this.onEffect();
  }
}
