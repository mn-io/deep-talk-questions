import {Component, input, DoCheck, signal, computed, inject} from '@angular/core';
import {Category, Question} from '../../services/Catalogue.interface';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {CategoryState} from '../../services/State.interface';
import {StateManager} from '../../services/state-manager.service';

@Component({
  selector: 'app-catalogue-item',
  imports: [
    FormsModule,
    CommonModule,
  ],
  templateUrl: './catalogue-item.component.html',
  styleUrl: './catalogue-item.component.css',
  standalone: true,
})
export class CatalogueItemComponent implements DoCheck {
  private readonly stateManager: StateManager = inject(StateManager);

  readonly category = input.required<Category>();
  readonly categoryState = input.required<CategoryState>();

  readonly highlighted = computed(() =>
    this.stateManager.getCurrentCategoryState().index === this.categoryState().index
  );
  readonly collapsed = signal(true);

  ngDoCheck(): void {
    //console.log(this.collapsed()); //TODO: remove impls of this one
    // console.log(this.categoryState())
  }

  notAskedCount() {
    return this.categoryState().questions.filter(question => !question.asked).length;
  }

  collapseHandler() {
    this.collapsed.set(!this.collapsed())
  }

  selectQuestion(question: Question) {
    this.stateManager.setCurrentQuestion(this.category().index, question.index)
  }
}
