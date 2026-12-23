import { Component, computed, input, output, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { Category, CategoryState } from '../quiz/models';
import { openQuestions } from '../quiz/quiz-state';

@Component({
  selector: 'app-catalogue-item',
  imports: [FaIconComponent],
  templateUrl: './catalogue-item.component.html',
  styleUrl: './catalogue-item.component.css',
})
export class CatalogueItemComponent {
  readonly category = input.required<Category>();
  readonly categoryState = input.required<CategoryState>();
  readonly highlighted = input(false);

  readonly selectedChange = output<boolean>();
  readonly questionPicked = output<number>();

  readonly collapsed = signal(true);
  readonly openCount = computed(() => openQuestions(this.categoryState()).length);

  protected readonly faChevronDown = faChevronDown;
  protected readonly faChevronUp = faChevronUp;

  toggleCollapsed() {
    this.collapsed.update((collapsed) => !collapsed);
  }
}
