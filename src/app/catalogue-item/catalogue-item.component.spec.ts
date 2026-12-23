import { TestBed } from '@angular/core/testing';
import { parseCatalogue } from '../quiz/catalogue-parser';
import { createState } from '../quiz/quiz-state';
import { CatalogueItemComponent } from './catalogue-item.component';

describe('CatalogueItemComponent', () => {
  const catalogue = parseCatalogue('# Erste\n- eins?\n- zwei?');

  async function render() {
    const fixture = TestBed.createComponent(CatalogueItemComponent);
    fixture.componentRef.setInput('category', catalogue.categories[0]);
    fixture.componentRef.setInput('categoryState', createState(catalogue, () => 0).categories[0]);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const find = <T extends HTMLElement>(selector: string) => element.querySelector<T>(selector)!;
    return { fixture, element, find };
  }

  it('shows how many questions are open', async () => {
    const { element } = await render();

    expect(element.textContent).toContain('1 noch offen von 2');
  });

  it('lists the questions only when expanded and reports the picked one', async () => {
    const { fixture, element, find } = await render();
    const picked = vi.fn();
    fixture.componentInstance.questionPicked.subscribe(picked);
    expect(element.querySelector('li')).toBeNull();

    find('.collapsor').click();
    await fixture.whenStable();
    element.querySelectorAll<HTMLElement>('.question-link')[1].click();

    expect(element.querySelector('li')!.classList).toContain('question-asked');
    expect(picked).toHaveBeenCalledWith(1);
  });

  it('reports a changed selection', async () => {
    const { fixture, find } = await render();
    const changed = vi.fn();
    fixture.componentInstance.selectedChange.subscribe(changed);

    find('input').click();

    expect(changed).toHaveBeenCalledWith(false);
  });
});
