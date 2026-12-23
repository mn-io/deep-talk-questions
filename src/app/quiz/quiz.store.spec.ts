import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CATALOGUE_URL } from './catalogue-loader.service';
import { QuizStore } from './quiz.store';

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

  const respond = (body: string) => http.expectOne(CATALOGUE_URL).flush(body);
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
    store.load();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('saves the shown question as asked immediately', () => {
    respond('# A\n- a1\n- a2');
    const { currentQuestionIndex } = saved();

    expect(saved().categories[0].questions[currentQuestionIndex].asked).toBe(true);
    expect(store.openCount()).toBe(1);
  });

  it('starts fresh when the saved state is broken', () => {
    localStorage.setItem('state', '{broken');
    respond('# A\n- a1');

    expect(store.status()).toBe('ready');
  });

  it('reports a failed request and can retry', () => {
    http.expectOne(CATALOGUE_URL).flush('', { status: 500, statusText: 'Error' });
    expect(store.status()).toBe('error');

    store.load();
    respond('# A\n- a1');
    expect(store.status()).toBe('ready');
  });

  it('reports a file without questions', () => {
    respond('<html></html>');
    expect(store.status()).toBe('error');
  });
});
