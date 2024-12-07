import {effect, inject, Injectable, signal, WritableSignal} from '@angular/core';
import {Catalogue, Category, Question} from './Catalogue.interface';
import {CategoryState, QuestionState, State} from './State.interface';
import {CatalogueLoader} from './catalogue-loader.service';

@Injectable({
  providedIn: 'root'
})
export class StateManager {

  public static readonly EMPTY_STATE = signal({
    currentQuestionIndex: 0,
    currentCategoryIndex: 0,
    categories: [],
    catalogueHash: CatalogueLoader.EMPTY_CATALOGUE.hash,
    total: 0,
  });

  private catalogueLoader: CatalogueLoader = inject(CatalogueLoader);

  private stateSignal: WritableSignal<State> = StateManager.EMPTY_STATE;
  private catalogue: Catalogue = CatalogueLoader.EMPTY_CATALOGUE;

  async initNew(stateSignal: WritableSignal<State>, catalogueSignal: WritableSignal<Catalogue>) {
    const catalogue = await this.catalogueLoader.load();

    let state = this.getStateFromLocalStorage();
    if (!state || state.catalogueHash !== catalogue.hash) {
      const randomQuestionIndex = catalogue.categories.length > 0 ?
        Math.floor(Math.random() * catalogue.categories[0].questions.length) : 0;

      const total = catalogue.categories
        .map((category: Category) => category.questions.length)
        .reduce((sum, length) => sum + length, 0);

      state = {
        categories: catalogue.categories.map(category => (
          {
            index: category.index,
            selected: true,
            questions: category.questions.map(question => (
              {
                index: question.index,
                asked: false
              }
            ))
          }
        )),
        currentCategoryIndex: 0,
        currentQuestionIndex: randomQuestionIndex,
        catalogueHash: catalogue.hash,
        total,
      };
    }

    catalogueSignal.set(catalogue);
    this.catalogue = catalogue;

    this.stateSignal = stateSignal;
    this.stateSignal.set(state);
  }

  setCurrentQuestion(categoryIndex: number, questionIndex: number) {
    this.stateSignal.update(cs => ({
      ...cs,
      currentCategoryIndex: categoryIndex,
      currentQuestionIndex: questionIndex,
    }));
  }

  setCurrentQuestionAsked() {
    try {
      this.getCurrentQuestionState();
      this.stateSignal.update(cs => {
        cs.categories[cs.currentCategoryIndex].questions[cs.currentQuestionIndex].asked = true;
        return cs
      });
    } catch (e) {
      return;
    }
  }

  getCurrentQuestionFromCatalogue(): Question {
    const s = this.stateSignal();

    if (s.currentCategoryIndex >= this.catalogue.categories.length) {
      throw Error(`Cannot get current question from catalogue, category does not exist`);
    }
    const category = this.catalogue.categories[s.currentCategoryIndex];
    if (s.currentQuestionIndex >= category.questions.length) {
      throw Error(`Cannot get current question from catalogue, question does not exist`);
    }

    return category.questions[s.currentQuestionIndex];
  }

  getCurrentCategoryFromCatalogue(): Category {
    const s = this.stateSignal();
    if (s.currentCategoryIndex >= this.catalogue.categories.length) {
      throw Error(`Cannot get current question from catalogue, category does not exist`);
    }
    return this.catalogue.categories[s.currentCategoryIndex];
  }

  getCurrentQuestionState(): QuestionState {
    const s = this.stateSignal();
    if (s.currentCategoryIndex >= this.catalogue.categories.length) {
      throw Error(`Cannot get current question from catalogue, category does not exist`);
    }
    const categoryState = s.categories[s.currentCategoryIndex];
    if (s.currentQuestionIndex >= categoryState.questions.length) {
      throw Error(`Cannot get current question from catalogue, question does not exist`);
    }
    return categoryState.questions[s.currentQuestionIndex];
  }

  getCurrentCategoryState(): CategoryState {
    const s = this.stateSignal();
    if (s.currentCategoryIndex >= this.catalogue.categories.length) {
      throw Error(`Cannot get current question from catalogue, category does not exist`);
    }
    return s.categories[s.currentCategoryIndex];
  }

  setNext() {
    const s = this.stateSignal();
    const currentCategoryFromCatalogue = this.getCurrentCategoryFromCatalogue();
    const currentCategoryQuestionsLength = currentCategoryFromCatalogue.questions.length;

    if (s.currentQuestionIndex < currentCategoryQuestionsLength - 1) {
      this.stateSignal.update(cs => ({
        ...cs,
        currentQuestionIndex: s.currentQuestionIndex + 1
      }));
      return;
    }

    if (s.currentCategoryIndex >= this.catalogue.categories.length) {
      return;
    }

    let currentCategoryIndex = s.currentCategoryIndex + 1;
    while (currentCategoryIndex < this.catalogue.categories.length) {
      if (s.categories[currentCategoryIndex].selected) {
        this.stateSignal.update(cs => ({
          ...cs,
          currentQuestionIndex: 0,
          currentCategoryIndex
        }));
        return;
      }
      currentCategoryIndex = currentCategoryIndex + 1;
    }
  }

  setPrev() {
    const s = this.stateSignal();

    if (s.currentQuestionIndex - 1 >= 0) {
      this.stateSignal.update(cs => ({
        ...cs,
        currentQuestionIndex: s.currentQuestionIndex - 1
      }));
      return;
    }

    if (s.currentCategoryIndex <= 0) {
      return;
    }

    let currentCategoryIndex = s.currentCategoryIndex - 1;
    while (currentCategoryIndex >= 0) {
      if (s.categories[currentCategoryIndex].selected) {
        this.stateSignal.update(cs => ({
          ...cs,
          currentQuestionIndex: s.categories[currentCategoryIndex]?.questions.length - 1 || 0,
          currentCategoryIndex,
        }));

        return;
      }
      currentCategoryIndex = currentCategoryIndex - 1;
    }
  }

  setNextRandom() {
    const questionPool = this.getCurrentCategoryState().questions.filter((question) => !question.asked) || [];

    if (questionPool.length === 0) {
      return;
    }

    const randomIndex = Math.floor(Math.random() * questionPool.length);
    const randomQuestion = questionPool[randomIndex];

    this.stateSignal.update(cs => ({
      ...cs,
      currentQuestionIndex: randomQuestion.index,
    }));
  }

  setNextRandomFromAll() {
    const pool = this.stateSignal().categories
      .filter(categoryState => categoryState.selected)
      .map(categoryState => ({
        index: categoryState.index,
        questions: categoryState.questions.filter((question) => !question.asked)
      }))
      .filter(categoryState => categoryState.questions.length > 0)

    if (pool.length === 0) {
      return;
    }

    // due to filtering, index != category.index
    const randomCategoryIndex = Math.floor(Math.random() * pool.length);
    const randomCategory = pool[randomCategoryIndex];

    // due to filtering, index != question.index
    const randomQuestionIndex = Math.floor(Math.random() * randomCategory.questions.length);
    const randomQuestion = randomCategory.questions[randomQuestionIndex];

    this.stateSignal.update(cs => ({
      ...cs,
      currentCategoryIndex: randomCategory.index,
      currentQuestionIndex: randomQuestion.index,
    }));
  }

  saveStateToLocalStorage() {
    const state = this.stateSignal();
    const catalogueHash = state.catalogueHash;
    if (catalogueHash === CatalogueLoader.EMPTY_CATALOGUE.hash) {
      return;
    }
    localStorage.setItem("state", JSON.stringify(state));
  }

  saveStateToLocalStorageEffect = effect(() => this.saveStateToLocalStorage())

  getStateFromLocalStorage(): State | null {
    const item = localStorage.getItem("state");
    if (!item) {
      return null;
    }
    const state: State = JSON.parse(item);
    return state;
  }

  reset() {
    localStorage.clear();
    window.location.reload();
  }
}
