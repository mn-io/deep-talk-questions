import {Component, computed, EventEmitter, inject, input, Output, signal, ChangeDetectionStrategy} from '@angular/core';
import {Category, Question} from '../../services/Catalogue.interface';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {CategoryState} from '../../services/State.interface';
import {StateManager} from '../../services/state-manager.service';
import {faChevronDown, faChevronUp, faRandom} from "@fortawesome/free-solid-svg-icons";
import {FaIconComponent} from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-catalogue-item',
  imports: [
    FormsModule,
    CommonModule,
    FaIconComponent,
  ],
  templateUrl: './catalogue-item.component.html',
  styleUrl: './catalogue-item.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class CatalogueItemComponent {
  private stateManager: StateManager = inject(StateManager);

  readonly category = input.required<Category>();
  readonly categoryState = input.required<CategoryState>();

  readonly highlighted = computed(() =>
    this.stateManager.getCurrentCategoryState().index === this.categoryState().index
  );
  readonly collapsed = signal(true);

  @Output() checkboxChange = new EventEmitter<any>();

  protected readonly faRandom = faRandom;
  protected readonly faChevronDown = faChevronDown;
  protected readonly faChevronUp = faChevronUp;

  onCheckboxChange() {
    this.checkboxChange.emit();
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
