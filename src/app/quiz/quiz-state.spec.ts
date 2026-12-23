import { parseCatalogue } from './catalogue-parser';
import * as quiz from './quiz-state';

const catalogue = parseCatalogue('# A\n- a1\n- a2\n# B\n- b1\n# C\n- c1\n- c2');
const first = () => 0;
const position = (s: { currentCategoryIndex: number; currentQuestionIndex: number }) => [
  s.currentCategoryIndex,
  s.currentQuestionIndex,
];

describe('quiz state', () => {
  const start = quiz.createState(catalogue, first);

  it('starts with the current question marked as asked', () => {
    expect(start.total).toBe(5);
    expect(quiz.openCount(start)).toBe(4);
  });

  it('does not mutate the previous state', () => {
    quiz.next(start);
    expect(quiz.openCount(start)).toBe(4);
  });

  it('skips deselected categories in both directions', () => {
    const state = quiz.goTo(quiz.setSelected(start, 1, false), 0, 1);
    const forward = quiz.next(state);

    expect(position(forward)).toEqual([2, 0]);
    expect(position(quiz.previous(forward))).toEqual([0, 1]);
  });

  it('stays put at both ends', () => {
    expect(quiz.hasPrevious(start)).toBe(false);
    expect(quiz.previous(start)).toBe(start);

    const end = quiz.goTo(start, 2, 1);
    expect(quiz.hasNext(end)).toBe(false);
    expect(quiz.next(end)).toBe(end);
  });

  it('picks random questions only among open ones', () => {
    expect(position(quiz.randomInCategory(start, first))).toEqual([0, 1]);
    const onlyC = quiz.setSelected(quiz.setAllSelected(start, false), 2, true);
    expect(position(quiz.randomFromSelection(onlyC, first))).toEqual([2, 0]);
  });

  it('has nothing to pick without a selection', () => {
    const none = quiz.setAllSelected(start, false);
    expect(quiz.hasOpenInSelection(none)).toBe(false);
    expect(quiz.randomFromSelection(none, first)).toBe(none);
  });

  it.each([
    null,
    'garbage',
    {},
    { ...start, catalogueHash: 'other' },
    { ...start, categories: [] },
    { ...start, currentQuestionIndex: 9 },
  ])('rejects unusable saved state %#', (saved) => {
    expect(quiz.isStateFor(saved, catalogue)).toBe(false);
  });

  it('accepts its own saved state', () => {
    expect(quiz.isStateFor(JSON.parse(JSON.stringify(start)), catalogue)).toBe(true);
  });
});
