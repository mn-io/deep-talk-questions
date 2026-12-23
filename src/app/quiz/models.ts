export interface Question {
  readonly value: string;
  readonly index: number;
}

export interface Category {
  readonly name: string;
  readonly index: number;
  readonly questions: readonly Question[];
}

export interface Catalogue {
  readonly categories: readonly Category[];
  readonly hash: string;
}

export interface QuestionState {
  readonly index: number;
  readonly asked: boolean;
}

export interface CategoryState {
  readonly index: number;
  readonly selected: boolean;
  readonly questions: readonly QuestionState[];
}

/** Persisted in localStorage: changing this shape discards the users' progress. */
export interface State {
  readonly categories: readonly CategoryState[];
  readonly currentCategoryIndex: number;
  readonly currentQuestionIndex: number;
  readonly catalogueHash: string;
  readonly total: number;
}
