import {Component, input, DoCheck, signal, computed, Output, EventEmitter} from '@angular/core';
import {Category, Question} from '../../services/Catalogue.interface';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';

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
  category = input.required<Category>();
  currentCategoryCount = input.required<number>(); //TODO: rename

  @Output() questionSelectEvent = new EventEmitter<any>();

  collapsed = signal(true);

  ngDoCheck(): void {
    //console.log(this.collapsed()); //TODO: remove impls of this one
  }

  collapseHandler() {
    this.collapsed.set(!this.collapsed())
  }

  notAskedCount() {
    return this.category().questions.filter(question => !question.asked).length;
  }

  selectQuestion(question: Question) {
    this.questionSelectEvent.emit({
      categoryCount: this.category().count,
      questionCount: question.count,
    });
  }
}
export interface SelectQuestionEvent {
  categoryCount: number;
  questionCount: number;
}
