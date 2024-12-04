import {Component, DoCheck, effect, inject, Signal, signal} from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import {CatalogueLoader} from '../services/catalogue-loader.service';
import {StateManager} from '../services/state-manager.service';
import {Question, Catalogue} from '../services/Catalogue.interface';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {CatalogueItemComponent} from './catalogue-item/catalogue-item.component';
import {State} from '../services/State.interface';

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
export class AppComponent implements DoCheck {
  private readonly stateManager: StateManager = inject(StateManager);

  readonly stateSignal = StateManager.EMPTY_STATE;
  readonly catalogueSignal = signal<Catalogue>([]);

  constructor() {
    this.stateManager.initNew(this.stateSignal, this.catalogueSignal);

    effect(() => {
      this.stateManager.setCurrentQuestionAsked();
    });
  }

  getCurrentQuestion() {
    return this.stateManager.getCurrentQuestionFromCatalogue();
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

  ngDoCheck(): void {
    //  console.log(this.currentQuestionSignal()?.category?.index)
  }
}
