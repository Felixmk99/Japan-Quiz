import {
  correctOptionSet, currentQuestion, enabledJokers, jokerState, optionOrder, questionPoints, summarize,
} from '../../core/game.js';
import { describeCorrectAnswer, describeResponse } from '../../core/answers.js';
import { JOKERS } from '../../core/jokers.js';
import { hashString } from '../../core/random.js';
import { brushMark, jokerIcon } from '../art.js';
import { html, raw } from '../html.js';
import { kanjiNumber, layout, playerCrest, points } from './common.js';

const LETTERS = 'ABCDEFGHIJ';

const HELP = {
  single: 'Eine Antwort ist richtig.',
  multiple: 'Mehrere Antworten sind richtig – wähle alle aus.',
  number: 'Tippe eine Zahl ein.',
  text: 'Tippe deine Antwort ein.',
};

const PRAISE = ['Sugoi – richtig!', 'Richtig, sehr gut!', 'Hervorragend!', 'Genau so ist es!', 'Banzai – richtig!'];
const COMFORT = ['Leider daneben.', 'Schade, das war nicht richtig.', 'Knapp vorbei ist auch daneben.', 'Leider falsch.'];

const pick = (list, seed) => list[hashString(seed) % list.length];

function progressDots(quiz, record) {
  return html`
    <ol class="progress" aria-label="Fortschritt: Frage ${Math.min(record.index + 1, quiz.questions.length)} von ${quiz.questions.length}">
      ${quiz.questions.map((question, index) => {
        const answer = record.answers[question.id];
        const state = answer ? (answer.correct ? 'is-correct' : 'is-wrong') : index === record.index ? 'is-current' : '';
        const label = answer ? (answer.correct ? 'richtig' : 'falsch') : index === record.index ? 'aktuell' : 'offen';
        return html`<li class="progress__dot ${state}"><span class="visually-hidden">Frage ${index + 1}: ${label}</span></li>`;
      })}
    </ol>`;
}

function optionList(ctx, player, question, turn, answer) {
  const multiple = question.type === 'multiple';
  const correct = correctOptionSet(question);
  const chosen = new Set(answer ? [].concat(answer.response) : [].concat(ctx.ui.selection ?? []));
  return html`
    <fieldset class="options" ${raw(answer ? 'disabled' : '')}>
      <legend class="visually-hidden">Antwortmöglichkeiten</legend>
      ${optionOrder(ctx.quiz, player.id, question).map((index, position) => {
        const eliminated = turn.eliminated.includes(index);
        const classes = ['option'];
        if (eliminated) classes.push('is-eliminated');
        if (answer && correct.has(index)) classes.push(chosen.has(index) ? 'is-correct' : 'is-missed');
        if (answer && !correct.has(index) && chosen.has(index)) classes.push('is-wrong');
        if (turn.retry && eliminated && [].concat(turn.retry.response).includes(index)) classes.push('is-retry');
        return html`
          <label class="${classes.join(' ')}" data-testid="option">
            <input type="${multiple ? 'checkbox' : 'radio'}" name="choice" value="${index}"
              ${raw(chosen.has(index) && !eliminated ? 'checked' : '')} ${raw(eliminated || answer ? 'disabled' : '')}>
            <span class="option__key" aria-hidden="true">${LETTERS[position] ?? position + 1}</span>
            <span class="option__text">${question.options[index]}</span>
            ${eliminated && !answer ? html`<span class="visually-hidden">(ausgeschieden)</span>` : ''}
            ${answer && correct.has(index) ? html`<span class="option__badge">${chosen.has(index) ? 'richtig' : 'wäre richtig'}</span>` : ''}
          </label>`;
      })}
    </fieldset>`;
}

function answerInput(ctx, question, answer) {
  const isNumber = question.type === 'number';
  const value = answer ? describeResponse(question, answer.response).replace(question.unit ? ` ${question.unit}` : '', '') : ctx.ui.text;
  return html`
    <div class="answer-input ${answer ? (answer.correct ? 'is-correct' : 'is-wrong') : ''}">
      <label class="visually-hidden" for="answer-input">Deine Antwort</label>
      <input id="answer-input" name="answer" type="text" value="${value}" autocomplete="off" autocapitalize="off"
        spellcheck="false" ${raw(isNumber ? 'inputmode="decimal"' : '')} placeholder="${isNumber ? 'Zahl eingeben' : 'Antwort eingeben'}"
        ${raw(answer ? 'disabled' : '')}>
      ${question.unit ? html`<span class="answer-input__unit">${question.unit}</span>` : ''}
    </div>`;
}

function hintBox(turn) {
  if (!turn.hint) return '';
  return html`
    <aside class="notice notice--hint" data-testid="hint">
      ${jokerIcon('omikuji')}
      <p><strong>Das Orakel sagt:</strong> ${turn.hint}</p>
    </aside>`;
}

function darumaBox(turn, answer) {
  if (answer) return '';
  if (turn.retry) {
    const direction = turn.retry.direction === 'high' ? ' Deine Zahl war zu hoch.'
      : turn.retry.direction === 'low' ? ' Deine Zahl war zu niedrig.' : '';
    return html`
      <aside class="notice notice--retry" role="alert" data-testid="retry">
        ${jokerIcon('daruma')}
        <p><strong>Nanakorobi yaoki!</strong> Siebenmal hinfallen, achtmal aufstehen: Das war leider falsch.${direction}
        Daruma schenkt dir einen zweiten Versuch.</p>
      </aside>`;
  }
  if (turn.darumaArmed) {
    return html`
      <aside class="notice notice--daruma" data-testid="daruma-armed">
        ${jokerIcon('daruma')}
        <p><strong>Daruma wacht über diese Frage.</strong> Liegst du falsch, darfst du es noch einmal versuchen.</p>
      </aside>`;
  }
  return '';
}

function feedback(ctx, player, question, answer) {
  const seed = `${player.id}:${question.id}`;
  const exact = question.type === 'number' && answer.correct && answer.response !== question.answer;
  return html`
    <section class="feedback ${answer.correct ? 'feedback--correct' : 'feedback--wrong'}" tabindex="-1" data-testid="feedback">
      <h2 class="feedback__verdict">
        ${answer.correct ? pick(PRAISE, seed) : pick(COMFORT, seed)}
        <span class="feedback__points">${answer.correct ? `+${points(questionPoints(ctx.quiz, question))}` : '0 Punkte'}</span>
      </h2>
      ${!answer.correct || exact || question.type === 'text'
        ? html`<p class="feedback__answer">Richtige Antwort: <strong>${describeCorrectAnswer(question)}</strong></p>` : ''}
      ${question.explanation ? html`<p class="feedback__explanation"><span class="feedback__label">Wusstest du?</span> ${question.explanation}</p>` : ''}
    </section>`;
}

function jokerBar(ctx, record) {
  const jokers = enabledJokers(ctx.quiz);
  if (!jokers.length) return '';
  const pending = ctx.ui.pendingJoker;
  return html`
    <section class="jokers" aria-labelledby="jokers-title">
      <h2 id="jokers-title" class="jokers__title">Joker</h2>
      <div class="jokers__list">
        ${jokers.map((id) => {
          const state = jokerState(record, ctx.quiz, id);
          const label = state.used ? 'verbraucht' : state.available ? JOKERS[id].tagline : 'hier nicht möglich';
          return html`
            <button type="button" class="joker ${state.used ? 'is-used' : ''} ${pending === id ? 'is-pending' : ''}"
              data-action="joker" data-joker="${id}" data-testid="joker-${id}" ${raw(state.available ? '' : 'disabled')}
              aria-label="${JOKERS[id].name}: ${JOKERS[id].description} (${label})">
              ${jokerIcon(id)}
              <span class="joker__name">${JOKERS[id].name}</span>
              <span class="joker__tag">${label}</span>
            </button>`;
        })}
      </div>
      ${pending ? html`
        <div class="joker-confirm" role="dialog" aria-labelledby="joker-confirm-text" data-testid="joker-confirm">
          <p id="joker-confirm-text"><strong>${JOKERS[pending].name} jetzt einsetzen?</strong> ${JOKERS[pending].description} Jeder Joker gilt nur einmal.</p>
          <div class="joker-confirm__actions">
            <button type="button" class="button button--primary" data-action="joker-confirm" data-testid="joker-confirm-yes">Einsetzen</button>
            <button type="button" class="button button--ghost" data-action="joker-cancel">Abbrechen</button>
          </div>
        </div>` : ''}
    </section>`;
}

export function quizView(ctx, player) {
  const { quiz, state, ui } = ctx;
  const record = state.players[player.id];
  const question = currentQuestion(record, quiz);
  const turn = record.turn;
  const answer = record.answers[question.id] ?? null;
  const number = record.index + 1;
  const last = number === quiz.questions.length;
  const score = summarize(record, quiz).score;
  const choice = question.type === 'single' || question.type === 'multiple';

  return layout(html`
    <div class="quiz" data-question="${question.id}">
      <div class="quiz-bar">
        <a class="quiz-bar__pause" href="#/spieler/${player.id}" data-testid="pause">
          <span aria-hidden="true">‹</span> Pause
        </a>
        <span class="quiz-bar__player">${playerCrest(player, 'crest--small')} ${player.name}</span>
        <span class="quiz-bar__score" data-testid="score"><strong>${score}</strong> ${score === 1 ? 'Punkt' : 'Punkte'}</span>
      </div>
      ${progressDots(quiz, record)}

      <form id="answer-form" class="card question ${answer ? 'is-answered' : ''}" data-form="answer" novalidate>
        ${answer ? html`<div class="question__mark ${ui.justAnswered === question.id ? 'animate' : ''}">${brushMark(answer.correct)}</div>` : ''}
        <p class="question__meta">
          <span class="question__number">Frage ${number} von ${quiz.questions.length}
            <span class="question__kanji" lang="ja" aria-hidden="true">第${kanjiNumber(number)}問</span></span>
          ${question.category ? html`<span class="tag">${question.category}</span>` : ''}
        </p>
        <h1 class="question__text" tabindex="-1" data-testid="question">${question.question}</h1>
        <p class="question__help">${HELP[question.type]} <span class="question__points">${points(questionPoints(quiz, question))}</span></p>
        ${question.image ? html`<img class="question__image" src="${question.image}" alt="">` : ''}
        ${choice ? optionList(ctx, player, question, turn, answer) : answerInput(ctx, question, answer)}
        ${hintBox(turn)}
        ${darumaBox(turn, answer)}
        ${answer ? feedback(ctx, player, question, answer) : ''}
      </form>

      ${answer ? '' : jokerBar(ctx, record)}

      <div class="action-bar">
        <div class="action-bar__inner">
          ${answer
            ? html`
              <p class="action-bar__verdict ${answer.correct ? 'is-correct' : 'is-wrong'}" aria-hidden="true">
                ${answer.correct ? '◯ Richtig' : '✕ Falsch'}
              </p>
              <button type="button" class="button button--primary button--large" data-action="next" data-player="${player.id}" data-testid="next">
                ${last ? 'Zum Ergebnis' : 'Nächste Frage'} <span aria-hidden="true">→</span>
              </button>`
            : html`
              <button type="submit" form="answer-form" class="button button--primary button--large" data-testid="submit"
                ${raw(ui.canSubmit ? '' : 'disabled')}>
                Antwort einloggen
              </button>`}
        </div>
      </div>
    </div>
  `, { ...ctx, plain: false });
}
