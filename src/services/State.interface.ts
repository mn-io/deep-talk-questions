export interface QuestionState {
  asked: boolean;
  index: number;
}

export interface CategoryState {
  selected: boolean;
  index: number;
  questions: QuestionState[];
}

export interface State {
  categories: CategoryState[],
  currentCategoryIndex: number,
  currentQuestionIndex: number,
  catalogueHash: string,
  total: number,
}
