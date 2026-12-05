// Erzeugt site/data/quiz-offline.json für den Gastmodus ohne Server: node server/make-offline-quiz.js
import fs from 'node:fs';
import { QUIZ, TOPICS } from './quizbank.js';
const counts = {}; QUIZ.forEach(q => counts[q.topic] = (counts[q.topic] || 0) + 1);
const out = { topics: Object.entries(TOPICS).map(([id, name]) => ({ id, name, count: id === 'mix' ? 15 : counts[id] || 0 })), questions: QUIZ };
fs.mkdirSync(new URL('../site/data/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../site/data/quiz-offline.json', import.meta.url), JSON.stringify(out));
console.log('quiz-offline.json:', QUIZ.length, 'Fragen');
