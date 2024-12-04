import {inject, Injectable, signal, Signal, WritableSignal} from '@angular/core';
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
    catalogue: []
  });

  private catalogueLoader: CatalogueLoader = inject(CatalogueLoader);

  private stateSignal: WritableSignal<State> = StateManager.EMPTY_STATE;
  private catalogue: Catalogue = [];

  constructor() {
  }

  async initNew(stateSignal: WritableSignal<State>, catalogueSignal: WritableSignal<Catalogue>) {
    const catalogue = await this.catalogueLoader.load();
    const newState: State = {
      catalogue: catalogue.map(category => (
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
      currentQuestionIndex: 0,
    };

    catalogueSignal.set(catalogue);
    this.catalogue = catalogue;

    this.stateSignal = stateSignal;
    this.stateSignal.set(newState);
  }

  setCurrentQuestion(categoryIndex: number, questionIndex: number) {
    this.stateSignal.update(cs => ({
      ...cs,
      currentCategoryIndex: categoryIndex,
      currentQuestionIndex: questionIndex,
    }));
  }

  setCurrentQuestionAsked() {
    const s = this.getCurrentQuestionState();
    if (s) {
      this.stateSignal.update(cs => {
        cs.catalogue[cs.currentCategoryIndex].questions[cs.currentQuestionIndex].asked = true;
        return cs
      })
    }
  }

  getCurrentQuestionFromCatalogue(): Question | null {
    const s = this.stateSignal();

    if (s.currentCategoryIndex >= this.catalogue.length) {
      return null;
    }
    const category = this.catalogue[s.currentCategoryIndex];
    if (s.currentQuestionIndex >= category.questions.length) {
      return null;
    }

    return category.questions[s.currentQuestionIndex];
  }

  getCurrentCategoryFromCatalogue(): Category | null {
    const s = this.stateSignal();
    if (s.currentCategoryIndex >= this.catalogue.length) {
      return null;
    }
    return this.catalogue[s.currentCategoryIndex];
  }

  getCurrentQuestionState(): QuestionState | null {
    const s = this.stateSignal();
    const categoryState = s.catalogue[s.currentCategoryIndex];
    if (s.currentCategoryIndex >= this.catalogue.length) {
      return null;
    }
    return categoryState.questions[s.currentQuestionIndex];
  }

  getCurrentCategoryState(): CategoryState {
    const s = this.stateSignal();
    return s.catalogue[s.currentCategoryIndex];
  }

  setNext() {
    const s = this.stateSignal();
    const currentCategoryFromCatalogue = this.getCurrentCategoryFromCatalogue();
    if (!currentCategoryFromCatalogue) {
      return;
    }
    const currentCategoryQuestionsLength = currentCategoryFromCatalogue.questions.length || 0;

    console.log("next", {
      currentQuestion: s.currentQuestionIndex,
      quesLen: currentCategoryQuestionsLength,
      currentCategory: s.currentCategoryIndex,
      catLen: this.catalogue.length
    })

    if (s.currentQuestionIndex < currentCategoryQuestionsLength - 1) {
      this.stateSignal.update(cs => ({
        ...cs,
        currentQuestionIndex: s.currentQuestionIndex + 1
      }));
      console.log("next", "stop simply")
      return;
    }

    if (s.currentCategoryIndex >= this.catalogue.length) {
      console.log("next", "stop limit")
      return;
    }

    let currentCategoryIndex = s.currentCategoryIndex + 1;
    while (currentCategoryIndex < this.catalogue.length) {
      if (s.catalogue[currentCategoryIndex].selected) {
        this.stateSignal.update(cs => ({
          ...cs,
          currentQuestionIndex: 0,
          currentCategoryIndex
        }));

        console.log("next", "stop loop")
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
      if (s.catalogue[currentCategoryIndex].selected) {

        //TODO: update directly
        this.stateSignal.update(cs => ({
          ...cs,
          currentQuestionIndex: s.catalogue[currentCategoryIndex]?.questions.length - 1 || 0,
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
      currentQuestionIndex: randomQuestion.index - 1,
    }));
  }

  setNextRandomFromAll() {
    const questionPool = this.stateSignal().catalogue
      .filter(value => value.selected)
      .map(value => value.questions.filter((question) => !question.asked))
      .flat();

    if (questionPool.length === 0) {
      return;
    }
    const randomIndex = Math.floor(Math.random() * questionPool.length);
    const randomQuestion = questionPool[randomIndex];

    // this.currentCategoryIndex = randomQuestion.category.index - 1;
    this.stateSignal.update(cs => ({
      ...cs,
      currentQuestionIndex: randomQuestion.index - 1,
      currentCategoryIndex: randomQuestion.index - 1 //TODO
    }));
  }
}
