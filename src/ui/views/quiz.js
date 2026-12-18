import { CHEERS, NEARLY, PROVERBS } from '../../content/culture.js';
import {
  answerPoints, chapterBreak, correctOptionSet, currentQuestion, enabledJokers, jokerState, markFor, optionOrder, questionPoints,
  summarize,
} from '../../core/game.js';
import { describeCorrectAnswer, describeResponse } from '../../core/answers.js';
import { JOKERS } from '../../core/jokers.js';
import { hashString } from '../../core/random.js';
import { brushMark, jokerIcon, seal } from '../art.js';
import { html, raw } from '../html.js';
import { kanjiNumber, layout, playerCrest, points } from './common.js';

const LETTERS = 'ABCDEFGHIJ';
/** Ab so vielen Fragen wird die Fortschrittsleiste enger. */
const DENSE_PROGRESS = 30;
// Bis zu so vielen Zeichen gilt eine Antwort als kurz (fürs 2 × 2-Raster am Computer).
const SHORT_OPTION = 30;

const HELP = {
  single: 'Eine Antwort ist richtig.',
  multiple: 'Mehrere Antworten sind richtig, wähle alle aus. Es gibt Teilpunkte, aber falsche Kreuze kosten.',
  number: 'Tippe eine Zahl ein.',
  text: 'Tippe deine Antwort ein.',
};

const COMFORT = ['Leider daneben.', 'Schade, das war nicht richtig.', 'Knapp vorbei ist auch daneben.', 'Leider falsch.'];
const MARK_LABEL = { correct: 'richtig', partial: 'teilweise richtig', wrong: 'falsch' };
const VERDICT = { correct: '◯ Richtig', partial: '△ Teilweise', wrong: '✕ Falsch' };

const pick = (list, seed) => list[hashString(seed) % list.length];

function progressDots(quiz, record) {
  return html`
    <ol class="progress ${quiz.questions.length >= DENSE_PROGRESS ? 'progress--dense' : ''}" aria-label="Fortschritt: Frage ${Math.min(record.index + 1, quiz.questions.length)} von ${quiz.questions.length}">
      ${quiz.questions.map((question, index) => {
        const mark = markFor(record.answers[question.id]);
        const state = mark ? `is-${mark}` : index === record.index ? 'is-current' : '';
        const label = mark ? MARK_LABEL[mark] : index === record.index ? 'aktuell' : 'offen';
        return html`<li class="progress__dot ${state}"><span class="visually-hidden">Frage ${index + 1}: ${label}</span></li>`;
      })}
    </ol>`;
}

function optionList(ctx, player, question, turn, answer) {
  const multiple = question.type === 'multiple';
  const correct = correctOptionSet(question);
  const chosen = new Set(answer ? [].concat(answer.response) : [].concat(ctx.ui.selection ?? []));
  // Kurze Antworten stehen am Computer im 2 × 2-Raster (A B / C D), lange und ungerade untereinander.
  const grid = question.options.length % 2 === 0 && question.options.every((option) => option.length <= SHORT_OPTION);
  return html`
    <fieldset class="options ${grid ? 'options--grid' : ''}" ${raw(answer ? 'disabled' : '')}>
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
      <input id="answer-input" name="answer" type="text" value="${value}" autocomplete="off" autocorrect="off"
        autocapitalize="off" spellcheck="false" ${raw(isNumber ? 'inputmode="decimal"' : '')} placeholder="${isNumber ? 'Zahl eingeben' : 'Antwort eingeben'}"
        ${raw(answer ? 'disabled' : '')}>
      ${question.unit ? html`<span class="answer-input__unit">${question.unit}</span>` : ''}
    </div>
    ${isNumber && !answer ? html`<p class="answer-input__help" data-testid="number-help" hidden>Bitte nur eine Zahl eintippen, zum Beispiel 1500 oder 3,5.</p>` : ''}`;
}

function hintBox(turn) {
  if (!turn.hint) return '';
  return html`
    <aside class="notice notice--hint" data-testid="hint">
      ${jokerIcon('omikuji')}
      <p><strong>Das Orakel sagt:</strong> ${turn.hint}</p>
    </aside>`;
}

function darumaBox(question, turn, answer) {
  if (answer) return '';
  if (turn.retry) {
    const direction = turn.retry.direction === 'high' ? ' Deine Zahl war zu hoch.'
      : turn.retry.direction === 'low' ? ' Deine Zahl war zu niedrig.' : '';
    const what = question.type === 'multiple' ? 'Das war noch nicht ganz richtig.' : 'Das war leider falsch.';
    return html`
      <aside class="notice notice--retry" role="alert" data-testid="retry">
        ${jokerIcon('daruma')}
        <p><strong>Nanakorobi yaoki!</strong> Siebenmal hinfallen, achtmal aufstehen: ${what}${direction}
        Daruma schenkt dir einen zweiten Versuch.${question.type === 'multiple' ? ' Keine Sorge: Es zählt der bessere deiner beiden Versuche.' : ''}</p>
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

function solution(ctx, question, answer) {
  if (!ctx.testMode || !ctx.showSolutions || answer) return '';
  return html`<p class="solution" data-testid="solution"><span>Testmodus · Lösung:</span> <strong>${describeCorrectAnswer(question)}</strong></p>`;
}

function verdictLine(phrase) {
  return html`<span class="feedback__ja" lang="ja">${phrase.ja}</span> <span class="feedback__romaji">${phrase.romaji}</span> ${phrase.de}`;
}

function feedback(ctx, player, question, answer) {
  const seed = `${player.id}:${question.id}`;
  const mark = markFor(answer);
  const earned = answerPoints(ctx.quiz, question, answer);
  const exact = question.type === 'number' && answer.correct && answer.response !== question.answer;
  const proverb = mark === 'wrong' ? pick(PROVERBS, seed) : null;
  const showAnswer = mark !== 'correct' || exact || question.type === 'text';
  return html`
    <section class="feedback feedback--${mark}" tabindex="-1" data-testid="feedback">
      <h2 class="feedback__verdict">
        ${mark === 'correct' ? verdictLine(pick(CHEERS, seed))
          : mark === 'partial' ? verdictLine(pick(NEARLY, seed))
            : pick(COMFORT, seed)}
        <span class="feedback__points">${earned > 0 ? `+${points(earned)}` : '0 Punkte'}</span>
      </h2>
      ${answer.typo ? html`<p class="feedback__typo">Kleiner Tippfehler, zählt trotzdem.</p>` : ''}
      ${showAnswer ? html`<p class="feedback__answer">Richtige Antwort: <strong>${describeCorrectAnswer(question)}</strong></p>` : ''}
      ${proverb ? html`
        <p class="feedback__proverb">
          <span class="feedback__proverb-ja" lang="ja">${proverb.ja}</span>
          <span><em>${proverb.romaji}</em>: ${proverb.de}</span>
        </p>` : ''}
      ${question.explanation ? html`<p class="feedback__explanation"><span class="feedback__label">Wusstest du?</span> ${question.explanation}</p>` : ''}
      ${question.page ? html`<p class="feedback__page" data-testid="book-page">Nachzulesen im Buch auf Seite ${question.page}.</p>` : ''}
    </section>`;
}

// 一休み Hitoyasumi: eine kleine Pause. Kommt nach jedem Kapitel, denn 53 Fragen am Stück sind viel.
function chapterBox(quiz, index) {
  const pause = chapterBreak(quiz, index);
  if (!pause) return '';
  return html`
    <aside class="notice notice--pause" data-testid="chapter-break">
      ${seal('休')}
      <p><strong><span lang="ja">一休み</span> Hitoyasumi!</strong> Das Kapitel „${pause.done}“ ist geschafft, alles ist gespeichert.
      Gute Stelle für eine Pause, danach geht’s weiter mit „${pause.next}“.</p>
    </aside>`;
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
          <p id="joker-confirm-text"><strong>${JOKERS[pending].name} jetzt einsetzen?</strong> ${JOKERS[pending].description}
            ${JOKERS[pending].confirm ?? 'Jeder Joker gilt nur einmal.'}</p>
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
        <a class="quiz-bar__pause" href="#/" data-action="pause" data-testid="pause">
          <span aria-hidden="true">‹</span> Pause
        </a>
        <span class="quiz-bar__player">${playerCrest(player, 'crest--small')} ${player.name}</span>
        <span class="quiz-bar__score" data-testid="score"><strong>${score}</strong> ${score === 1 ? 'Punkt' : 'Punkte'}</span>
      </div>
      ${progressDots(quiz, record)}

      <form id="answer-form" class="card question ${answer ? 'is-answered' : ''}" data-form="answer" novalidate>
        ${answer ? html`<div class="question__mark ${ui.justAnswered === question.id ? 'animate' : ''}">${brushMark(markFor(answer))}</div>` : ''}
        <p class="question__meta">
          <span class="question__number">Frage ${number} von ${quiz.questions.length}
            <span class="question__kanji" lang="ja" aria-hidden="true">第${kanjiNumber(number)}問</span></span>
          ${question.category ? html`<span class="tag">${question.category}</span>` : ''}
        </p>
        <h1 class="question__text" tabindex="-1" data-testid="question">${question.question}</h1>
        <p class="question__help">${HELP[question.type]} <span class="question__points">${points(questionPoints(quiz, question))}</span></p>
        ${question.image ? html`<img class="question__image" src="${question.image}" alt="">` : ''}
        ${solution(ctx, question, answer)}
        ${choice ? optionList(ctx, player, question, turn, answer) : answerInput(ctx, question, answer)}
        ${hintBox(turn)}
        ${darumaBox(question, turn, answer)}
        ${answer ? feedback(ctx, player, question, answer) : ''}
        ${answer ? chapterBox(quiz, record.index) : ''}
      </form>

      <div class="quiz__side">
        ${answer ? '' : jokerBar(ctx, record)}

        <div class="action-bar">
          <div class="action-bar__inner">
            ${answer
              ? html`
                <p class="action-bar__verdict is-${markFor(answer)}" aria-hidden="true">${VERDICT[markFor(answer)]}</p>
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
    </div>
  `, { ...ctx, split: true });
}
