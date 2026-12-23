import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { catalogueResource } from './catalogue-resource';
import { Catalogue, State } from './models';
import * as quiz from './quiz-state';
import { StateStorage } from './state-storage';

export type Status = 'loading' | 'ready' | 'error';

interface Session {
  readonly catalogue: Catalogue;
  readonly state: State;
}

@Injectable({ providedIn: 'root' })
export class QuizStore {
  private readonly catalogue = catalogueResource();
  private readonly storage = inject(StateStorage);

  private readonly session = signal<Session | null>(null);

  readonly status = computed<Status>(() =>
    this.session() ? 'ready' : this.catalogue.error() ? 'error' : 'loading',
  );
  readonly categories = computed(() => this.session()?.catalogue.categories ?? []);
  readonly state = computed(() => this.session()?.state ?? null);

  readonly current = computed(() => {
    const session = this.session();
    if (!session) {
      return null;
    }
    const category = session.catalogue.categories[session.state.currentCategoryIndex];
    return { category, question: category.questions[session.state.currentQuestionIndex] };
  });

  readonly total = computed(() => this.state()?.total ?? 0);
  readonly openCount = this.select(quiz.openCount, 0);
  readonly openPercent = computed(() =>
    this.total() ? Math.round((this.openCount() * 10000) / this.total()) / 100 : 0,
  );
  readonly allSelected = this.select((s) => s.categories.every((c) => c.selected), false);
  readonly hasNext = this.select(quiz.hasNext, false);
  readonly hasPrevious = this.select(quiz.hasPrevious, false);
  readonly hasOpenInSelection = this.select(quiz.hasOpenInSelection, false);
  readonly hasOpenInCategory = this.select(
    (s) => quiz.openQuestions(s.categories[s.currentCategoryIndex]).length > 0,
    false,
  );

  constructor() {
    effect(() => {
      if (this.catalogue.hasValue()) {
        const catalogue = this.catalogue.value();
        untracked(() => this.start(catalogue));
      }
    });
    effect(() => {
      const error = this.catalogue.error();
      if (error) {
        console.error(error);
      }
    });
    this.storage.onExternalSave((saved) => this.adopt(saved));
  }

  retry() {
    this.catalogue.reload();
  }

  next() {
    this.apply(quiz.next);
  }

  previous() {
    this.apply(quiz.previous);
  }

  randomInCategory() {
    this.apply((state) => quiz.randomInCategory(state));
  }

  randomFromSelection() {
    this.apply((state) => quiz.randomFromSelection(state));
  }

  goTo(categoryIndex: number, questionIndex: number) {
    this.apply((state) => quiz.goTo(state, categoryIndex, questionIndex));
  }

  setSelected(categoryIndex: number, selected: boolean) {
    this.apply((state) => quiz.setSelected(state, categoryIndex, selected));
  }

  setAllSelected(selected: boolean) {
    this.apply((state) => quiz.setAllSelected(state, selected));
  }

  reset() {
    const session = this.session();
    if (session) {
      this.commit(session.catalogue, quiz.createState(session.catalogue));
    }
  }

  private start(catalogue: Catalogue) {
    const saved = this.storage.load();
    const state = quiz.isStateFor(saved, catalogue)
      ? quiz.markAsked(saved)
      : quiz.createState(catalogue);
    this.commit(catalogue, state);
  }

  /** Another tab saved: take over its progress. Not saved back, or the tabs would ping-pong. */
  private adopt(saved: unknown) {
    const session = this.session();
    if (session && quiz.isStateFor(saved, session.catalogue)) {
      this.session.set({ ...session, state: quiz.adoptProgress(session.state, saved) });
    }
  }

  private apply(transition: (state: State) => State) {
    const session = this.session();
    if (session) {
      this.commit(session.catalogue, transition(session.state));
    }
  }

  private commit(catalogue: Catalogue, state: State) {
    this.session.set({ catalogue, state });
    this.storage.save(state);
  }

  private select<T>(project: (state: State) => T, fallback: T) {
    return computed(() => {
      const state = this.state();
      return state ? project(state) : fallback;
    });
  }
}
