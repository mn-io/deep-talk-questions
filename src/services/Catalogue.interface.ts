export interface Question {
  value: string;
  index: number;
  category: Category;
}

export interface Category {
  name: string;
  questions: Question[];
  index: number;
}

export type Catalogue = Category[];
