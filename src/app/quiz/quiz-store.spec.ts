import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CATALOGUE_URL } from './catalogue-resource';
import { QuizStore } from './quiz-store';

// Node's own `localStorage` global hides the one from jsdom and is unusable without a file.
function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}

describe('QuizStore', () => {
  let store: QuizStore;
  let http: HttpTestingController;

  const settle = () => TestBed.inject(ApplicationRef).whenStable();
  const respond = async (body: string) => {
    http.expectOne(CATALOGUE_URL).flush(body);
    await settle();
  };
  const otherTabSaves = (newValue: string) =>
    window.dispatchEvent(new StorageEvent('storage', { key: 'state', newValue }));
  const saved = () => JSON.parse(localStorage.getItem('state')!);

  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(QuizStore);
    http = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('saves the shown question as asked immediately', async () => {
    await respond('# A\n- a1\n- a2');
    const { currentQuestionIndex } = saved();

    expect(saved().categories[0].questions[currentQuestionIndex].asked).toBe(true);
    expect(store.openCount()).toBe(1);
  });

  it('starts fresh when the saved state is broken', async () => {
    localStorage.setItem('state', '{broken');
    await respond('# A\n- a1');

    expect(store.status()).toBe('ready');
  });

  it('reports a failed request and can retry', async () => {
    http.expectOne(CATALOGUE_URL).flush('', { status: 500, statusText: 'Error' });
    await settle();
    expect(store.status()).toBe('error');

    store.retry();
    TestBed.tick();
    await respond('# A\n- a1');
    expect(store.status()).toBe('ready');
  });

  it('reports a file without questions', async () => {
    await respond('<html></html>');
    expect(store.status()).toBe('error');
  });

  it('takes over progress from another tab without moving or saving', async () => {
    await respond('# A\n- a1\n- a2\n- a3');
    const own = saved();
    const position = store.current()!.question.index;
    const other = structuredClone(own);
    other.currentQuestionIndex = (position + 1) % 3;
    other.categories[0].questions[other.currentQuestionIndex].asked = true;
    other.categories[0].selected = false;

    otherTabSaves(JSON.stringify(other));

    expect(store.current()!.question.index).toBe(position);
    expect(store.openCount()).toBe(1);
    expect(store.allSelected()).toBe(false);
    expect(saved()).toEqual(own);
  });

  it('ignores unusable data from another tab', async () => {
    await respond('# A\n- a1\n- a2');

    otherTabSaves('{broken');
    otherTabSaves('{}');

    expect(store.openCount()).toBe(1);
  });
});
