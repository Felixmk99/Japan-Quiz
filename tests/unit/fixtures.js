// Ein kleiner, fester Fragenkatalog für die Unit-Tests
// (unabhängig von den echten Fragen in src/content/quiz.js).
export function makeQuiz(overrides = {}) {
  return {
    title: 'Test-Quiz',
    pointsPerQuestion: 10,
    shuffleOptions: true,
    players: [
      { id: 'mama', name: 'Mama', crest: 'sakura' },
      { id: 'papa', name: 'Papa', crest: 'fuji' },
    ],
    questions: [
      { id: 'q-single', type: 'single', question: 'Tor?', options: ['Torii', 'Pagode', 'Tatami', 'Shoji'], answer: 'Torii' },
      { id: 'q-multi', type: 'multiple', question: 'Städte?', options: ['Kyoto', 'Nara', 'Sapporo', 'Hiroshima'], answer: ['Kyoto', 'Nara'] },
      { id: 'q-number', type: 'number', question: 'Fuji?', answer: 3776, tolerance: 50, unit: 'm', points: 20 },
      { id: 'q-text', type: 'text', question: 'Zug?', answer: ['Shinkansen', 'Bullet Train'] },
    ],
    ...overrides,
  };
}
