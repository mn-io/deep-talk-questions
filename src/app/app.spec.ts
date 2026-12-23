import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { CATALOGUE_URL } from './quiz/catalogue-resource';
import { StateStorage } from './quiz/state-storage';

describe('App', () => {
  async function render() {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: StateStorage,
          useValue: { load: () => null, save: () => undefined, onExternalSave: () => undefined },
        },
      ],
    });
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);
    const element: HTMLElement = fixture.nativeElement;
    const respond = async (body: string, status = 200) => {
      TestBed.tick();
      http.expectOne(CATALOGUE_URL).flush(body, { status, statusText: String(status) });
      await fixture.whenStable();
    };
    const navButtons = () => [...element.querySelectorAll<HTMLButtonElement>('.nav button')];
    return { fixture, element, respond, navButtons };
  }

  afterEach(() => vi.restoreAllMocks());

  it('shows a question and the number of open ones', async () => {
    const { element, respond } = await render();

    await respond('# Erste\n- eins?');

    expect(element.querySelector('.value')!.textContent).toContain('eins?');
    expect(element.textContent).toContain('0 noch offen von 1');
  });

  it('disables buttons that would do nothing', async () => {
    const { respond, navButtons } = await render();

    await respond('# Erste\n- eins?');

    expect(navButtons().map((button) => button.disabled)).toEqual([true, true, true, true]);
  });

  it('offers a retry when the questions cannot be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { fixture, element, respond } = await render();
    await respond('', 500);

    element.querySelector<HTMLButtonElement>('.question button')!.click();
    await respond('# Erste\n- eins?');
    await fixture.whenStable();

    expect(element.querySelector('.value')!.textContent).toContain('eins?');
  });
});
