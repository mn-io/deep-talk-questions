import { Component, input, numberAttribute } from '@angular/core';
import {Category} from '../../services/Questions.interface';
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
export class CatalogueItemComponent {
  category = input.required<Category>();
  currentCategoryCount = input(0, { transform: numberAttribute });
}
