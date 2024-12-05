import {Component, effect, inject, signal} from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import {StateManager} from '../services/state-manager.service';
import {Catalogue} from '../services/Catalogue.interface';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {CatalogueItemComponent} from './catalogue-item/catalogue-item.component';
import {CategoryState} from '../services/State.interface';

@Component({
  selector: 'app-root',
  imports: [
    // RouterOutlet,
    FormsModule,
    CommonModule,
    CatalogueItemComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  standalone: true,
})
export class AppComponent {
  private readonly stateManager: StateManager = inject(StateManager);

  readonly stateSignal = StateManager.EMPTY_STATE;
  readonly catalogueSignal = signal<Catalogue>([]);
  selectAll = true;

  constructor() {
    this.stateManager.initNew(this.stateSignal, this.catalogueSignal);

    effect(() => {
      this.stateManager.setCurrentQuestionAsked();
    });
  }

  getCurrentQuestion() {
    try {
      return this.stateManager.getCurrentQuestionFromCatalogue();
    } catch (e) {
      return {
        value: "",
        index: 0,
        category: {questions: []}
      }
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
    this.stateSignal().catalogue.forEach((category: CategoryState) => category.selected = this.selectAll);
  }

  onCheckboxChange() {
    this.selectAll = this.stateSignal().catalogue.map((category: CategoryState) => category.selected).every(Boolean);
  }
}
