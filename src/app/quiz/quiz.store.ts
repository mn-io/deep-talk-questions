import { computed, inject, Injectable, signal } from '@angular/core';
import { CatalogueLoader } from './catalogue-loader.service';
import { Catalogue, State } from './models';
import * as quiz from './quiz-state';
import { StateStorage } from './state-storage.service';

export type Status = 'loading' | 'ready' | 'error';

interface Session {
  readonly catalogue: Catalogue;
  readonly state: State;
}

@Injectable({ providedIn: 'root' })
export class QuizStore {
  private readonly loader = inject(CatalogueLoader);
  private readonly storage = inject(StateStorage);

  private readonly session = signal<Session | null>(null);
  private readonly failed = signal(false);

  readonly status = computed<Status>(() =>
    this.session() ? 'ready' : this.failed() ? 'error' : 'loading',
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

  load(): void {
    this.failed.set(false);
    this.loader.load().subscribe({
      next: (catalogue) => this.start(catalogue),
      error: (error) => {
        console.error(error);
        this.failed.set(true);
      },
    });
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
