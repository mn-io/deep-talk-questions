import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faArrowLeft,
  faArrowRight,
  faArrowRotateBack,
  faHeart,
  faRandom,
} from '@fortawesome/free-solid-svg-icons';
import { CatalogueItem } from './catalogue-item/catalogue-item';
import { ClickThrottle } from './click-throttle';
import { QuizStore } from './quiz/quiz-store';

@Component({
  selector: 'app-root',
  imports: [CatalogueItem, ClickThrottle, FaIconComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly store = inject(QuizStore);
  private readonly question = viewChild<ElementRef<HTMLElement>>('question');

  protected readonly faArrowRight = faArrowRight;
  protected readonly faArrowLeft = faArrowLeft;
  protected readonly faRandom = faRandom;
  protected readonly faArrowRotateBack = faArrowRotateBack;
  protected readonly faHeart = faHeart;

  constructor() {
    this.store.load();
  }

  pickQuestion(categoryIndex: number, questionIndex: number) {
    this.store.goTo(categoryIndex, questionIndex);
    this.question()?.nativeElement.scrollIntoView({ block: 'nearest' });
  }

  clearState() {
    if (window.confirm('Die Anwendung wird zurückgesetzt, sicher?')) {
      this.store.reset();
    }
  }
}
