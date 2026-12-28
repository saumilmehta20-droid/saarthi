import { getInstitution, QUESTION_BY_ID } from './data.js';
import {
  currentStudent,
  assignmentsForClass,
  classById,
  questionsOf,
  sessionsForClass,
  subjectsForClass,
  activeMistakes,
  resolvedMistakeCount,
  classChatMessages,
  classSharedResources,
  RESOURCE_TYPES,
} from './store.js';
import {
  icon,
  esc,
  avatar,
  subjectTag,
  bar,
  tone,
  timeAgo,
  greeting,
  firstName,
  emptyState,
  pageHead,
  sessionDateLabel,
} from './shared.js';

function assignmentCard(state, student, a) {
  const done = a.attempts?.[student.id];
  const dueCls = a.due === 'Today' ? 'tag-warn' : a.due === 'Tomorrow' ? 'tag-info' : 'tag-neutral';
  return `<article class="card assignment-card">
    <div class="row between">
      ${subjectTag(a.subject)}
      <span class="tag ${dueCls}">Due ${esc(a.due)}</span>
    </div>
    <div>
      <h3>${esc(a.title)}</h3>
      <p class="meta">${a.questionIds.length} questions · ${esc(classById(state, a.classId)?.name || '')} · by ${esc(a.assignedBy)}</p>
    </div>
    ${done ? `<div class="done-line">${icon('checkCircle', 15)} Scored ${done.score}/${done.total} · ${done.pct}%</div>` : ''}
    <button type="button" class="btn ${done ? 'btn-soft' : 'btn-primary'} btn-block" data-action="start-assignment" data-id="${a.id}">
      ${icon(done ? 'refresh' : 'book', 17)} ${done ? 'Practice again' : 'Start practice'}
    </button>
  </article>`;
}

export function renderStudentHome(state) {
  const student = currentStudent(state);
  const inst = getInstitution(state.institutionType);
  const word = inst.teacherWord.toLowerCase();
  const cls = classById(state, student.classId);
  const all = assignmentsForClass(state, student.classId, student.id);
  const pending = all.filter((a) => !a.attempts?.[student.id]);
  const done = all.filter((a) => a.attempts?.[student.id]);
  const shown = [...pending, ...done].slice(0, 3);
  const waiting = state.doubts.filter((d) => d.studentId === student.id && d.status === 'open').length;
  const next = sessionsForClass(state, student.classId)[0];

  return `
  <section class="hero">
    <div class="row between gap8">
      <div>
        <p class="hero-eyebrow">${greeting()},</p>
        <h2 class="hero-name">${esc(firstName(student.name))}</h2>
      </div>
      <span class="streak-chip">${icon('flame', 15)} ${student.streak}-day streak</span>
    </div>
    <p class="hero-sub">${esc(cls?.name || inst.name)} · Roll no. ${student.roll}</p>
    <div class="hero-stats">
      <div><strong>${student.accuracy}%</strong><span>Accuracy</span></div>
      <div><strong>${student.solved}</strong><span>Solved</span></div>
      <div><strong>${student.xp}</strong><span>XP</span></div>
    </div>
  </section>

  <div class="section-head">
    <h2 class="section-title">Practice for you</h2>
    <button type="button" class="text-btn" data-action="go-tab" data-tab="practice">View all ${icon('chevronRight', 14)}</button>
  </div>
  ${shown.length
    ? shown.map((a) => assignmentCard(state, student, a)).join('')
    : emptyState('book', 'No practice yet', `Your ${word} has not assigned anything. Check back soon.`)}

  ${next ? `<section class="card session-next">
    <div class="row between gap8">
      <span class="session-label">${icon('video', 15)} Next doubt session</span>
      <span class="tag tag-info">${esc(sessionDateLabel(next.at))}</span>
    </div>
    <h3>${esc(next.topic)}</h3>
    <p class="meta">${esc(next.subject)} · with ${esc(next.teacher)} · ${next.duration} min</p>
    <div class="row gap8">
      <button type="button" class="btn btn-primary btn-sm grow" data-action="open-meet" data-id="${esc(next.id)}">${icon('video', 15)} Join with Google Meet</button>
      <button type="button" class="btn btn-ghost btn-sm" data-action="go-tab" data-tab="sessions">All sessions</button>
    </div>
  </section>` : ''}

  <section class="card doubt-banner">
    <div class="row gap12">
      <span class="banner-ic">${icon('spark', 22)}</span>
      <div class="grow">
        <strong>Stuck on a doubt?</strong>
        <p>Ask Saarthi AI for step-by-step help, or send it to your ${word}.</p>
      </div>
    </div>
    <div class="banner-actions">
      <button type="button" class="btn btn-primary grow" data-action="open-ai">${icon('spark', 17)} Ask AI now</button>
      <button type="button" class="btn btn-ghost grow" data-action="open-ask">${icon('plus', 17)} Ask ${esc(word)}${waiting ? ` · ${waiting}` : ''}</button>
    </div>
  </section>`;
}

export function renderStudentPractice(state) {
  const student = currentStudent(state);
  const word = getInstitution(state.institutionType).teacherWord.toLowerCase();
  const list = assignmentsForClass(state, student.classId, student.id);
  const completed = list.filter((a) => a.attempts?.[student.id]).length;
  const sorted = [...list].sort(
    (a, b) => Number(Boolean(a.attempts?.[student.id])) - Number(Boolean(b.attempts?.[student.id])),
  );
  return `${pageHead('Practice', `${list.length} practice sets · ${completed} completed`)}
  ${sorted.length
    ? `<div class="stack">${sorted.map((a) => assignmentCard(state, student, a)).join('')}</div>`
    : emptyState('book', 'Nothing assigned yet', `Your ${word} will assign practice sets here.`)}`;
}

function doubtCard(state, d) {
  const word = getInstitution(state.institutionType).teacherWord.toLowerCase();
  const teacher = d.teacher || (d.answeredBy || `Your ${word}`);
  return `<article class="card doubt-card">
    <div class="row between">
      <div class="row gap6 wrap">${subjectTag(d.subject)}${d.source === 'ai' ? `<span class="tag tag-info">${icon('spark', 11)} Anonymous · Saarthi AI</span>` : ''}</div>
      <span class="time">${icon('clock', 13)} ${timeAgo(d.createdAt)}</span>
    </div>
    <p class="doubt-text">${esc(d.text)}</p>
    ${d.status === 'answered'
      ? `<div class="answer-box">
          <div class="answer-head">${icon('checkCircle', 15)} ${esc(d.answeredBy || teacher)} replied ${timeAgo(d.answeredAt)}</div>
          <p>${esc(d.answer)}</p>
        </div>`
      : `<div class="waiting"><span class="dot"></span> Waiting for ${esc(teacher)}'s reply</div>`}
  </article>`;
}

function sessionCard(state, session) {
  const cls = classById(state, session.classId);
  return `<article class="card session-card">
    <div class="row between gap8">
      <div class="row gap6 wrap">${subjectTag(session.subject)}<span class="tag tag-neutral">${esc(cls?.short || '')}</span></div>
      <span class="session-when">${icon('calendar', 13)} ${esc(sessionDateLabel(session.at))}</span>
    </div>
    <h3>${esc(session.topic)}</h3>
    <p class="meta">${icon('user', 13)} ${esc(session.teacher)} · ${session.duration} min${session.createdByRole === 'student' ? ' · requested by you' : ''}</p>
    ${session.note ? `<p class="session-note">${esc(session.note)}</p>` : ''}
    <div class="row gap8">
      <button type="button" class="btn btn-primary btn-sm grow" data-action="open-meet" data-id="${esc(session.id)}">${icon('video', 15)} Join with Google Meet</button>
      ${session.createdByRole === 'student' ? `<button type="button" class="btn btn-ghost btn-sm" data-action="cancel-session" data-id="${esc(session.id)}">${icon('x', 15)} Cancel</button>` : ''}
    </div>
  </article>`;
}

export function renderStudentSessions(state) {
  const student = currentStudent(state);
  const inst = getInstitution(state.institutionType);
  const word = inst.teacherWord.toLowerCase();
  const cls = classById(state, student.classId);
  const list = sessionsForClass(state, student.classId);
  return `${pageHead(
    'Doubt sessions',
    `Live doubt-clearing with your ${word} on Google Meet.`,
    `<button type="button" class="btn btn-primary btn-sm" data-action="open-session">${icon('plus', 16)} Request session</button>`,
  )}
  ${list.length
    ? `<div class="stack">${list.map((s) => sessionCard(state, s)).join('')}</div>`
    : emptyState('video', 'No sessions yet', `Request a doubt session and a Google Meet link is created instantly for ${cls?.name || ''}.`)}`;
}

export function renderStudentDoubts(state) {
  const student = currentStudent(state);
  const inst = getInstitution(state.institutionType);
  const word = inst.teacherWord.toLowerCase();
  const mine = state.doubts.filter((d) => d.studentId === student.id).sort((a, b) => b.createdAt - a.createdAt);
  return `${pageHead(
    'My doubts',
    `Replies from your ${word} appear here.`,
    `<button type="button" class="btn btn-primary btn-sm" data-action="open-ask">${icon('plus', 16)} Ask</button>`,
  )}
  <section class="card ai-banner">
    <div class="row gap12">
      <span class="banner-ic accent">${icon('spark', 22)}</span>
      <div class="grow">
        <strong>Saarthi AI · step by step</strong>
        <p>Get guided hints in English, Hinglish, Hindi or Gujarati from your ${word}'s notes. Still stuck? Send it anonymously.</p>
      </div>
    </div>
    <button type="button" class="btn btn-primary btn-block" data-action="open-ai">${icon('spark', 17)} Start chat</button>
  </section>
  ${mine.length
    ? `<div class="stack">${mine.map((d) => doubtCard(state, d)).join('')}</div>`
    : emptyState('help', 'No doubts yet', `Ask your first doubt and your ${word} will reply here.`)}`;
}

function attemptRow(a) {
  const level = tone(a.pct, 80, 60);
  return `<article class="card attempt-row">
    <div class="grow">
      <strong class="attempt-title">${esc(a.title)}</strong>
      <p class="meta">${esc(a.subject)} · ${timeAgo(a.at)}</p>
    </div>
    <span class="score-pill ${level}">${a.score}/${a.total}</span>
  </article>`;
}

export function renderStudentProgress(state) {
  const student = currentStudent(state);
  const subjects = subjectsForClass(state, student.classId).map((s) => s.name);
  const mine = state.attempts.filter((a) => a.studentId === student.id);
  const history = [...mine].sort((a, b) => b.at - a.at);
  const weak = [...new Set(mine.flatMap((a) => a.weakTopics || []))];
  const mistakes = activeMistakes(state, student.id);
  const fixed = resolvedMistakeCount(state, student.id);

  return `${pageHead('Progress', 'Your accuracy, mastery and practice history.')}
  <section class="card">
    <h3 class="card-title">Subject mastery</h3>
    <div class="stack gap14" style="margin-top:12px">
      ${subjects.map((subject) => {
        const pct = student.mastery[subject] ?? 0;
        return `<div>
          <div class="row between meter-head"><span class="meter-name">${esc(subject)}</span><strong class="meter-value">${pct}%</strong></div>
          ${bar(pct, tone(pct, 80, 60))}
        </div>`;
      }).join('')}
    </div>
  </section>

  <section class="card">
    <h3 class="card-title">Weak topics to revise</h3>
    ${weak.length
      ? `<div class="row wrap gap6" style="margin-top:10px">${weak.map((t) => `<span class="tag tag-danger">${esc(t)}</span>`).join('')}</div>`
      : `<p class="muted small" style="margin-top:8px">No weak topics yet. Every answer so far was correct.</p>`}
  </section>

  <section class="card notebook-card">
    <div class="row between gap8">
      <h3 class="card-title">${icon('clipboardCheck', 16)} Mistake notebook</h3>
      <span class="tag ${mistakes.length ? 'tag-danger' : 'tag-success'}">${mistakes.length ? `${mistakes.length} to revise` : fixed ? `${fixed} fixed` : 'All clear'}</span>
    </div>
    ${mistakes.length
      ? `<p class="small muted" style="margin-top:8px">Wrong answers from your practice sets are saved here automatically. Clear them with a quick revision quiz.</p>
        <div class="mistake-list">
          ${mistakes.map((m) => {
            const q = QUESTION_BY_ID[m.questionId];
            const chosen = q.options[m.chosen];
            return `<article class="mistake-row">
              <div class="row between gap8">
                <div class="row gap6 wrap">${subjectTag(q.subject)}<span class="tag tag-neutral">${esc(q.topic)}</span></div>
                <span class="mistake-count">${icon('xCircle', 13)} Missed ${m.wrongCount}×</span>
              </div>
              <p class="mistake-q">${esc(q.q)}</p>
              <p class="mistake-meta">${chosen ? `You chose "${esc(chosen)}" · ` : ''}${timeAgo(m.lastAt)}</p>
            </article>`;
          }).join('')}
        </div>
        <button type="button" class="btn btn-primary btn-block" data-action="practice-mistakes">${icon('refresh', 16)} ${mistakes.length === 1 ? 'Practice this mistake' : `Practice these ${Math.min(mistakes.length, 10)} mistakes`}</button>`
      : `<div class="focus-box ok-box" style="margin-top:10px">
          <span class="focus-label ok">${icon('checkCircle', 15)} ${fixed ? 'All caught up' : 'Nothing to revise yet'}</span>
          <p class="small">${fixed ? `${fixed} mistake${fixed === 1 ? '' : 's'} fixed so far. New wrong answers will appear here automatically.` : 'Wrong answers from any practice set will be saved here so you can revise them later.'}</p>
        </div>`}
  </section>

  <div class="section-head">
    <h2 class="section-title">Practice history</h2>
    <span class="muted small">${history.length} attempt${history.length === 1 ? '' : 's'}</span>
  </div>
  ${history.length
    ? `<div class="stack">${history.map(attemptRow).join('')}</div>`
    : emptyState('chart', 'No attempts yet', 'Finish a practice set to see your history here.')}`;
}

const RESOURCE_META = {
  Notes: { icon: 'book', cls: 'res-notes' },
  Diagram: { icon: 'image', cls: 'res-diagram' },
  'Cheat sheet': { icon: 'clipboard', cls: 'res-cheat' },
};

function resourceLabel(type) {
  if (type === 'Diagram') return 'Diagrams';
  if (type === 'Cheat sheet') return 'Cheat sheets';
  return 'Notes';
}

function chatBubble(message, student, resourceById) {
  const mine = message.studentId === student.id;
  const resource = message.resourceId ? resourceById.get(message.resourceId) : null;
  const meta = resource ? RESOURCE_META[resource.type] || RESOURCE_META.Notes : null;
  return `<div class="chat-msg ${mine ? 'mine' : ''}">
    ${avatar(message.authorName, 'avatar-sm')}
    <div class="chat-body">
      <span class="chat-meta">${mine ? 'You' : esc(message.authorName)} · ${timeAgo(message.at)}</span>
      <div class="chat-bubble">
        <span>${esc(message.text)}</span>
        ${resource
          ? `<button type="button" class="chat-resource" data-action="open-resource" data-id="${esc(resource.id)}">
              <span class="chat-resource-icon">${icon(meta.icon, 17)}</span>
              <span class="grow"><strong>${esc(resource.title)}</strong><small>${esc(resource.type)} · ${esc(resource.subject)} · tap to view</small></span>
              ${icon('chevronRight', 15)}
            </button>`
          : ''}
      </div>
    </div>
  </div>`;
}

function resourceCard(resource) {
  const meta = RESOURCE_META[resource.type] || RESOURCE_META.Notes;
  return `<article class="card resource-card">
    <div class="row between gap8">
      <span class="res-type ${meta.cls}">${icon(meta.icon, 13)} ${esc(resource.type)}</span>
      <span class="muted small">${timeAgo(resource.at)}</span>
    </div>
    <div>
      <h3 class="resource-title">${esc(resource.title)}</h3>
      <p class="meta">${esc(resource.authorName)} · ${esc(resource.subject)}</p>
    </div>
    ${resource.image
      ? `<button type="button" class="resource-thumb" data-action="open-resource" data-id="${esc(resource.id)}" aria-label="Open ${esc(resource.title)}">
          <img src="${esc(resource.image)}" alt="${esc(resource.title)}" loading="lazy">
        </button>`
      : ''}
    ${resource.content ? `<p class="resource-snippet">${esc(resource.content)}</p>` : ''}
    <div class="row gap8">
      <button type="button" class="btn btn-soft btn-sm grow" data-action="open-resource" data-id="${esc(resource.id)}">${icon('book', 15)} Open</button>
      <button type="button" class="btn btn-ghost btn-sm" data-action="resource-discuss" data-id="${esc(resource.id)}">${icon('chat', 15)} Discuss</button>
    </div>
  </article>`;
}

export function renderStudentCommunity(state, ui) {
  const student = currentStudent(state);
  const cls = classById(state, student.classId);
  const className = cls?.name || 'Your class';
  const classmates = state.students.filter((s) => s.classId === student.classId);
  const tab = ui.classTab === 'resources' ? 'resources' : 'chat';
  const messages = classChatMessages(state, student.classId);
  const resources = classSharedResources(state, student.classId);
  const resourceById = new Map(resources.map((r) => [r.id, r]));
  const filter = ['All', ...RESOURCE_TYPES].includes(ui.resourceFilter) ? ui.resourceFilter : 'All';
  const shown = filter === 'All' ? resources : resources.filter((r) => r.type === filter);
  const countFor = (value) => (value === 'All' ? resources.length : resources.filter((r) => r.type === value).length);
  const filters = `<div class="chip-row resource-filters">
    ${['All', ...RESOURCE_TYPES].map((value) => `<button type="button" class="chip ${filter === value ? 'chip-active' : ''}" data-action="resource-filter" data-filter="${esc(value)}">${esc(value === 'All' ? 'All' : resourceLabel(value))} ${countFor(value)}</button>`).join('')}
  </div>`;

  const chatHtml = `<article class="card chat-card">
    <div class="chat-top">
      <span class="chat-class">${icon('users', 15)} ${esc(className)} group</span>
      <span class="muted small">${classmates.length} classmate${classmates.length === 1 ? '' : 's'}</span>
    </div>
    <div class="chat-thread" id="chat-thread">
      ${messages.length
        ? messages.map((m) => chatBubble(m, student, resourceById)).join('')
        : `<div class="chat-empty">${icon('chat', 24)}<strong>Start the conversation</strong><p class="small">Ask your class a question or share something helpful.</p></div>`}
    </div>
    <form id="chat-form" class="chat-form" novalidate>
      <button type="button" class="btn btn-soft chat-attach" data-action="open-resource-share" aria-label="Share a resource">${icon('image', 18)}</button>
      <input type="text" name="text" placeholder="Message ${esc(className)}..." maxlength="500" autocomplete="off" aria-label="Message class">
      <button type="submit" class="btn btn-primary chat-send" aria-label="Send message">${icon('send', 18)}</button>
    </form>
    <p class="chat-privacy">${icon('shield', 12)} Only students in ${esc(className)} can see this chat.</p>
  </article>`;

  const resourcesHtml = `<div class="stack">
    ${filters}
    ${shown.length
      ? `<div class="stack">${shown.map(resourceCard).join('')}</div>`
      : emptyState('image', filter === 'All' ? 'No shared resources yet' : `No ${resourceLabel(filter).toLowerCase()} yet`, 'Share your notes, a diagram or a cheat sheet with your class.')}
  </div>`;

  return `
  ${pageHead('Classmates', `${className} · talk with classmates and share resources`, `<button type="button" class="btn btn-primary btn-sm" data-action="open-resource-share">${icon('plus', 15)} Share</button>`)}
  <div class="segmented segmented-block community-tabs" role="tablist">
    <button type="button" class="seg-btn ${tab === 'chat' ? 'active' : ''}" data-action="class-tab" data-tab="chat">${icon('chat', 15)} Class chat${messages.length ? ` · ${messages.length}` : ''}</button>
    <button type="button" class="seg-btn ${tab === 'resources' ? 'active' : ''}" data-action="class-tab" data-tab="resources">${icon('book', 15)} Resources${resources.length ? ` · ${resources.length}` : ''}</button>
  </div>
  ${tab === 'chat' ? chatHtml : resourcesHtml}`;
}

export function renderQuiz(state, ui) {
  const quiz = ui.quiz;
  const word = getInstitution(state.institutionType).teacherWord.toLowerCase();
  const assignment = state.assignments.find((a) => a.id === quiz.assignmentId);
  if (!assignment) return emptyState('book', 'Practice not found', `It may have been removed by your ${word}.`);
  const questions = questionsOf(assignment);
  if (quiz.result) return renderResult(state, assignment, quiz.result);

  const index = quiz.index;
  const q = questions[index];
  const chosen = quiz.selected[index];
  const locked = chosen !== undefined;
  const isLast = index === questions.length - 1;
  const progress = Math.round(((index + (locked ? 1 : 0)) / questions.length) * 100);
  const correct = locked && chosen === q.answer;

  const options = q.options.map((opt, i) => {
    let cls = '';
    let mark = '';
    if (locked) {
      if (i === q.answer) {
        cls = 'correct';
        mark = icon('checkCircle', 18);
      } else if (i === chosen) {
        cls = 'wrong';
        mark = icon('xCircle', 18);
      } else {
        cls = 'faded';
      }
    }
    return `<button type="button" class="option ${cls}" data-action="quiz-select" data-index="${i}" ${locked ? 'disabled' : ''}>
      <span class="option-letter">${'ABCD'[i] || i + 1}</span>
      <span class="option-text">${esc(opt)}</span>
      ${mark ? `<span class="option-mark">${mark}</span>` : ''}
    </button>`;
  }).join('');

  return `
  <div class="quiz-top">
    <button type="button" class="icon-btn" data-action="quiz-exit" aria-label="Exit practice">${icon('arrowLeft', 20)}</button>
    <div class="grow">
      <div class="quiz-progress-text">Question ${index + 1} of ${questions.length}</div>
      <div class="quiz-title">${esc(assignment.title)}</div>
    </div>
    ${subjectTag(q.subject)}
  </div>
  ${bar(progress)}
  <article class="card quiz-card">
    <span class="tag tag-neutral">${esc(q.topic)}</span>
    <h2 class="q-text">${esc(q.q)}</h2>
    <div class="options">${options}</div>
  </article>
  ${locked
    ? `<div class="explain ${correct ? 'ok' : 'bad'}">
        <div class="explain-head">${icon(correct ? 'checkCircle' : 'xCircle', 18)} <strong>${correct ? 'Correct!' : 'Not quite'}</strong></div>
        ${correct ? '' : `<p class="explain-correct">Correct answer: <strong>${esc(q.options[q.answer])}</strong></p>`}
        <p>${esc(q.explanation)}</p>
      </div>
      <button type="button" class="btn btn-primary btn-block" data-action="quiz-next">
        ${isLast ? 'See results' : 'Next question'} ${icon('chevronRight', 18)}
      </button>`
    : ''}`;
}

function renderResult(state, assignment, res) {
  const inst = getInstitution(state.institutionType);
  const { score, total, pct, weakTopics, xpGained, questions, answers, streakGrew } = res;
  const headline = pct === 100 ? 'Perfect score!' : pct >= 80 ? 'Great work!' : pct >= 60 ? 'Good effort!' : 'Keep practising';
  const hasWrong = answers.some((answer, i) => answer !== questions[i].answer);
  const list = questions.map((q, i) => {
    const ok = answers[i] === q.answer;
    return `<div class="result-row">
      <span class="result-mark ${ok ? 'ok' : 'bad'}">${icon(ok ? 'check' : 'x', 14)}</span>
      <span class="grow result-q">${esc(q.q)}</span>
    </div>`;
  }).join('');

  return `
  <div class="quiz-top">
    <button type="button" class="icon-btn" data-action="quiz-exit" aria-label="Close results">${icon('x', 20)}</button>
    <div class="grow">
      <div class="quiz-progress-text">Practice complete</div>
      <div class="quiz-title">${esc(assignment.title)}</div>
    </div>
  </div>
  <article class="card result-card">
    <div class="score-ring" style="--p:${pct}">
      <div class="score-inner"><strong>${score}/${total}</strong><span>${pct}%</span></div>
    </div>
    <h2 class="result-headline">${headline}</h2>
    <p class="muted center small">+${xpGained} XP${streakGrew ? ' · Streak extended!' : ''}</p>
    ${weakTopics.length
      ? `<div class="focus-box">
          <span class="focus-label">${icon('alert', 15)} Focus next</span>
          <div class="row wrap gap6">${weakTopics.map((t) => `<span class="tag tag-danger">${esc(t)}</span>`).join('')}</div>
        </div>`
      : `<div class="focus-box ok-box">
          <span class="focus-label ok">${icon('checkCircle', 15)} All correct</span>
          <p class="small">You have mastered this set. Try a mixed revision next.</p>
        </div>`}
    ${pct < 60
      ? `<p class="teacher-note">${icon('user', 15)} ${esc(inst.teacher.name)} can see this result and will follow up.</p>`
      : ''}
    <div class="result-list">${list}</div>
    ${hasWrong ? `<button type="button" class="btn btn-soft btn-block" data-action="practice-mistakes">${icon('refresh', 16)} Revise these mistakes</button>` : ''}
    <button type="button" class="btn btn-primary btn-block" data-action="quiz-done">Back to home</button>
  </article>`;
}
