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

export interface Catalogue {
  name: string;
  categories: Category[],
  hash: string
}
