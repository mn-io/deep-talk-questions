/** Pure state transitions. A transition that changes nothing returns the given state. */
import { Catalogue, CategoryState, State } from './models';

export type Random = () => number;

export function createState(catalogue: Catalogue, random: Random = Math.random): State {
  const state: State = {
    categories: catalogue.categories.map((category) => ({
      index: category.index,
      selected: true,
      questions: category.questions.map(({ index }) => ({ index, asked: false })),
    })),
    currentCategoryIndex: 0,
    currentQuestionIndex: Math.floor(random() * catalogue.categories[0].questions.length),
    catalogueHash: catalogue.hash,
    total: catalogue.categories.reduce((sum, category) => sum + category.questions.length, 0),
  };
  return markAsked(state);
}

/** Whether a value read from storage is a usable state for this catalogue. */
export function isStateFor(value: unknown, catalogue: Catalogue): value is State {
  const state = value as State | null;
  return (
    state?.catalogueHash === catalogue.hash &&
    Array.isArray(state.categories) &&
    state.categories.length === catalogue.categories.length &&
    catalogue.categories.every((category, i) => {
      const questions = state.categories[i]?.questions;
      return Array.isArray(questions) && questions.length === category.questions.length;
    }) &&
    catalogue.categories[state.currentCategoryIndex]?.questions[state.currentQuestionIndex] !==
      undefined
  );
}

export function markAsked(state: State): State {
  const { currentCategoryIndex, currentQuestionIndex } = state;
  if (state.categories[currentCategoryIndex].questions[currentQuestionIndex].asked) {
    return state;
  }
  return updateCategory(state, currentCategoryIndex, (category) => ({
    ...category,
    questions: category.questions.map((question, i) =>
      i === currentQuestionIndex ? { ...question, asked: true } : question,
    ),
  }));
}

/** Another tab's asked questions and selection, keeping this tab's position. */
export function adoptProgress(state: State, other: State): State {
  return markAsked({ ...state, categories: other.categories });
}

export function goTo(state: State, categoryIndex: number, questionIndex: number): State {
  return markAsked({
    ...state,
    currentCategoryIndex: categoryIndex,
    currentQuestionIndex: questionIndex,
  });
}

/** The following question, continuing with the next selected category. */
export function next(state: State): State {
  const { currentCategoryIndex, currentQuestionIndex, categories } = state;
  if (currentQuestionIndex < categories[currentCategoryIndex].questions.length - 1) {
    return goTo(state, currentCategoryIndex, currentQuestionIndex + 1);
  }
  const category = categories.slice(currentCategoryIndex + 1).find((c) => c.selected);
  return category ? goTo(state, category.index, 0) : state;
}

/** The preceding question, continuing with the previous selected category. */
export function previous(state: State): State {
  const { currentCategoryIndex, currentQuestionIndex, categories } = state;
  if (currentQuestionIndex > 0) {
    return goTo(state, currentCategoryIndex, currentQuestionIndex - 1);
  }
  const category = categories.slice(0, currentCategoryIndex).findLast((c) => c.selected);
  return category ? goTo(state, category.index, category.questions.length - 1) : state;
}

export function hasNext(state: State): boolean {
  const { currentCategoryIndex, currentQuestionIndex, categories } = state;
  return (
    currentQuestionIndex < categories[currentCategoryIndex].questions.length - 1 ||
    categories.slice(currentCategoryIndex + 1).some((c) => c.selected)
  );
}

export function hasPrevious(state: State): boolean {
  return (
    state.currentQuestionIndex > 0 ||
    state.categories.slice(0, state.currentCategoryIndex).some((c) => c.selected)
  );
}

export function openQuestions(category: CategoryState) {
  return category.questions.filter((question) => !question.asked);
}

export function openCount(state: State): number {
  return state.categories.reduce((sum, category) => sum + openQuestions(category).length, 0);
}

export function randomInCategory(state: State, random: Random = Math.random): State {
  const pool = openQuestions(state.categories[state.currentCategoryIndex]);
  return pool.length ? goTo(state, state.currentCategoryIndex, pick(pool, random).index) : state;
}

export function hasOpenInSelection(state: State): boolean {
  return state.categories.some((c) => c.selected && openQuestions(c).length > 0);
}

/** Picks a selected category first, then one of its open questions. */
export function randomFromSelection(state: State, random: Random = Math.random): State {
  const pool = state.categories.filter((c) => c.selected && openQuestions(c).length > 0);
  if (!pool.length) {
    return state;
  }
  const category = pick(pool, random);
  return goTo(state, category.index, pick(openQuestions(category), random).index);
}

export function setSelected(state: State, categoryIndex: number, selected: boolean): State {
  return updateCategory(state, categoryIndex, (category) => ({ ...category, selected }));
}

export function setAllSelected(state: State, selected: boolean): State {
  return { ...state, categories: state.categories.map((c) => ({ ...c, selected })) };
}

function updateCategory(
  state: State,
  categoryIndex: number,
  change: (category: CategoryState) => CategoryState,
): State {
  return {
    ...state,
    categories: state.categories.map((c, i) => (i === categoryIndex ? change(c) : c)),
  };
}

function pick<T>(items: readonly T[], random: Random): T {
  return items[Math.floor(random() * items.length)];
}
