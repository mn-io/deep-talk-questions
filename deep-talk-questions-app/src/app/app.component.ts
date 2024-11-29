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
  httpClientService: HttpClientService = inject(HttpClientService);

  catalogueSignal: Signal<QuestionsCataloque>;
  questionSignal = signal<Question | null>(null);

  currentQuestion = 0;
  currentCategory = 0;

  constructor() {
    this.catalogueSignal = this.httpClientService.getCataloque();
    effect(this.onEffect.bind(this));
  }

  onEffect() {
    const question = this.catalogueSignal()[this.currentCategory]?.questions[this.currentQuestion];
    console.log("signal", this.catalogueSignal()[this.currentCategory])
    this.questionSignal.set(question)
  }

  nextHandler() {
    this.currentQuestion++;
    console.log("next", this.currentQuestion);
    this.onEffect();
  }

  randomHandler() {
    console.log("rnd", this.currentQuestion);
    this.onEffect();
  }

  prevHandler() {
    this.currentQuestion--;
    console.log("prev", this.currentQuestion);
    this.onEffect();
  }
}
