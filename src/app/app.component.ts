import {Component, computed, effect, inject, signal} from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import {StateManager} from '../services/state-manager.service';
import {Catalogue, Question} from '../services/Catalogue.interface';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {CatalogueItemComponent} from './catalogue-item/catalogue-item.component';
import {CategoryState} from '../services/State.interface';
import {CatalogueLoader} from '../services/catalogue-loader.service';
import {faArrowLeft, faArrowRight, faArrowRotateBack, faHeart, faRandom} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeModule} from '@fortawesome/angular-fontawesome';
import {ClickThrottleDirective} from './click-throttle.directive';

@Component({
  selector: 'app-root',
  imports: [
    // RouterOutlet,
    FormsModule,
    CommonModule,
    CatalogueItemComponent,
    FontAwesomeModule,
    ClickThrottleDirective,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  standalone: true,
})
export class AppComponent {

  private readonly EMPTY_QUESTION = {
    value: "",
    index: 0,
    category: {
      questions: [],
      name: "",
      index: 0,
    }
  };

  private readonly stateManager: StateManager = inject(StateManager);

  readonly stateSignal = StateManager.EMPTY_STATE;
  readonly catalogueSignal = signal<Catalogue>(CatalogueLoader.EMPTY_CATALOGUE);
  selectAll = true;

  protected readonly Math = Math;
  protected readonly faArrowRight = faArrowRight;
  protected readonly faArrowLeft = faArrowLeft;
  protected readonly faRandom = faRandom;
  protected readonly faArrowRotateBack = faArrowRotateBack;
  protected readonly faHeart = faHeart;

  constructor() {
    this.stateManager.initNew(this.stateSignal, this.catalogueSignal);

    effect(() => {
      this.stateManager.setCurrentQuestionAsked();
    });

    effect(() => {
      this.catalogueSignal();
      this.selectAllSetter();
    });
  }

  getCurrentQuestion(): Question {
    try {
      return this.stateManager.getCurrentQuestionFromCatalogue();
    } catch (e) {
      return this.EMPTY_QUESTION;
    }
  }

  nextHandler() {
    this.stateManager.setNext();
  }

  prevHandler() {
    this.stateManager.setPrev();
  }

  randomHandler() {
    this.stateManager.setNextRandom()
  }

  randomAllHandler() {
    this.stateManager.setNextRandomFromAll()
  }

  toggleSelectAll() {
    this.stateSignal().categories.forEach((category: CategoryState) => category.selected = this.selectAll);
    this.stateManager.saveStateToLocalStorage();
  }

  onCheckboxChange() {
    this.selectAllSetter();
    this.stateManager.saveStateToLocalStorage();
  }

  private selectAllSetter() {
    this.selectAll = this.stateSignal().categories.map((category: CategoryState) => category.selected).every(Boolean)
  }

  clearState() {
    const confirm = window.confirm("Die Anwendung wird zurückgesetzt, sicher?");
    if (confirm) {
      this.stateManager.reset();
    }
  }

  notAskedCount = computed(() => {
    return this.stateSignal().categories
      .map((category: CategoryState) => category.questions.filter(question => !question.asked).length)
      .reduce((sum, length) => sum + length, 0);
  })

  currentCategoryAllAsked = computed(() => {
    try {
      const currentCategoryState = this.stateManager.getCurrentCategoryState();
      return currentCategoryState.questions.map(question => question.asked).every(Boolean);
    } catch (e) {
      return true;
    }
  })
}
