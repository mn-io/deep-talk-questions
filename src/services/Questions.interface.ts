export interface  Question {
  value: string;
  asked: boolean;
  count: number;
  category: Category;
}

export interface  Category {
  name: string;
  selected: boolean;
  questions: Question[];
  count: number;
}

export type QuestionsCataloque = Category[];