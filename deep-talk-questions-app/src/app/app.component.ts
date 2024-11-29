import { Component, effect, inject, Signal, signal } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { HttpClientService } from '../services/http-client.service';
import { QuestionsCataloque } from '../services/Questions.interface';

@Component({
  selector: 'app-root',
  imports: [
    // RouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  standalone: true,
})
export class AppComponent {
  title = 'deep talk questions';

  catalogueSignal: Signal<QuestionsCataloque>;
  httpClientService: HttpClientService = inject(HttpClientService);

  currentQuestion = 0;
  currentCategory = 0;

  questionSignal = signal<String>("");

  constructor() {
    this.catalogueSignal = this.httpClientService.getCataloque();
    effect(this.onEffect.bind(this));
  }

  onEffect() {
    const question = this.catalogueSignal()[this.currentCategory]?.questions[this.currentQuestion];
    console.log("signal", question)
    this.questionSignal.set(question)
    this.currentQuestion++;
  }

  // nextQuestion() : String {
  //   return this.catalogueSignal()
  // }

  // previousQuestion() : String {

  // }
}
