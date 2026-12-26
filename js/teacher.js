import { getInstitution, topicsFor, QUESTION_BANK } from './data.js';
import {
  watchlist,
  openDoubts,
  answeredDoubts,
  savedTime,
  classById,
  getStudent,
  subjectsForClass,
  aiDigest,
  upcomingSessions,
} from './store.js';
import {
  icon,
  esc,
  avatar,
  subjectTag,
  bar,
  tone,
  timeAgo,
  lastActiveLabel,
  greeting,
  emptyState,
  pageHead,
  sessionDateLabel,
} from './shared.js';

export function renderTeacherHome(state) {
  const inst = getInstitution(state.institutionType);
  const word = inst.teacherWord.toLowerCase();
  const flagged = watchlist(state);
  const open = openDoubts(state);
  const saved = savedTime(state);
  const classList = state.classes.map((c) => c.short).join(' & ') || `no ${inst.classWordPlural.toLowerCase()} yet`;
  const digest = aiDigest(state);
  const classAssignments = state.assignments.filter((a) => !a.personalFor);
  const warmupReady = (topic) => classAssignments.some((a) => a.warmup && a.topic === topic);
  const hasBankQuestions = (topic) => QUESTION_BANK.some((q) => (q.institution || 'school') === state.institutionType && q.topic === topic);
  const nextTopic = digest.find((d) => hasBankQuestions(d.topic) && !warmupReady(d.topic));
  const bankReady = digest.some((d) => hasBankQuestions(d.topic));

  return `
  <section class="greet">
    <p class="greet-eyebrow">${greeting()},</p>
    <h1 class="page-title">${esc(inst.teacher.name)}</h1>
    <p class="page-sub">${esc(inst.teacher.subjects.join(' & '))} · ${esc(inst.classWordPlural)} ${esc(classList)}</p>
  </section>

  <section class="card saved-card">
    <div class="saved-top">
      <span class="saved-ic">${icon('zap', 22)}</span>
      <div>
        <strong>${saved.hours.toFixed(1)} hrs saved</strong>
        <span>Estimated ${word} time saved this month</span>
      </div>
    </div>
    <div class="saved-breakdown">
      <div><span>Answers auto-graded</span><strong>${saved.graded} × 2 min</strong></div>
      <div><span>Doubts answered</span><strong>${saved.answered} × 6 min</strong></div>
    </div>
  </section>

  <section class="card digest-card">
    <div class="row between gap8">
      <h3 class="card-title">${icon('spark', 16)} Top confusions today</h3>
      <span class="tag tag-info">from Saarthi AI</span>
    </div>
    ${digest.length
      ? `<ol class="digest-list">
          ${digest.map((d, i) => `<li>
            <span class="digest-rank">${i + 1}</span>
            <span class="grow"><strong>${esc(d.topic)}</strong><small>${d.count} AI question${d.count === 1 ? '' : 's'} today</small></span>
          </li>`).join('')}
        </ol>
        ${nextTopic
          ? `<button type="button" class="btn btn-primary btn-sm btn-block" data-action="ai-warmup">${icon('clipboard', 15)} Create warm-up quiz — ${esc(nextTopic.topic)}</button>`
          : bankReady
            ? `<div class="warmup-done">${icon('checkCircle', 15)} Warm-up quizzes ready for today's top topics</div>`
            : `<p class="muted small" style="margin-top:8px">No question bank items for today's topics yet.</p>`}`
      : `<p class="muted small" style="margin-top:8px">No AI questions yet today. Students can ask Saarthi AI from their Home tab.</p>`}
  </section>

  <div class="stat-grid">
    <div class="stat danger"><span class="num">${flagged.length}</span><span class="lbl">Need attention</span></div>
    <div class="stat warn"><span class="num">${open.length}</span><span class="lbl">Open doubts</span></div>
    <div class="stat primary"><span class="num">${classAssignments.length}</span><span class="lbl">Practice sets</span></div>
  </div>

  <div class="section-head">
    <h2 class="section-title">Students who need you</h2>
    <button type="button" class="text-btn" data-action="go-tab" data-tab="students">View all ${icon('chevronRight', 14)}</button>
  </div>
  <section class="card list-card">
    ${flagged.length
      ? `<div class="list">${flagged.slice(0, 4).map((s) => studentRow(state, s)).join('')}</div>`
      : `<p class="muted small">Everyone is on track this week.</p>`}
  </section>

  <div class="section-head">
    <h2 class="section-title">Doubt inbox</h2>
    <button type="button" class="text-btn" data-action="go-tab" data-tab="doubts">Open inbox ${icon('chevronRight', 14)}</button>
  </div>
  ${open.length
    ? open.slice(0, 2).map((d) => teacherDoubtCard(state, d)).join('')
    : emptyState('checkCircle', 'Inbox clear', 'No open doubts right now.')}`;
}

function studentRow(state, s) {
  return `<div class="list-row">
    ${avatar(s.name)}
    <div class="row-main">
      <div class="row-title">${esc(s.name)} <span class="tag tag-neutral">${esc(classById(state, s.classId)?.short || '—')}</span></div>
      <div class="row-sub">${s.reasons.map(esc).join(' · ')}</div>
    </div>
    <span class="tag tag-danger">Support</span>
  </div>`;
}

function teacherDoubtCard(state, d) {
  const student = getStudent(state, d.studentId);
  if (!student) return '';
  const anonymous = Boolean(d.anonymous);
  const displayName = anonymous ? 'Anonymous student' : student.name;
  return `<article class="card doubt-card ${anonymous ? 'anonymous' : ''}">
    <div class="doubt-head">
      ${anonymous ? `<span class="avatar avatar-anon">${icon('shield', 17)}</span>` : avatar(student.name)}
      <div class="who">
        <strong>${esc(displayName)}</strong>
        <span>${esc(classById(state, student.classId)?.name || '')} · ${esc(d.subject)}${d.source === 'ai' ? ' · via Saarthi AI' : ''}</span>
      </div>
      <span class="time">${timeAgo(d.createdAt)}</span>
    </div>
    ${d.source === 'ai' ? `<div class="row wrap gap6"><span class="tag tag-info">${icon('spark', 11)} Anonymous · Saarthi AI chat summary</span></div>` : ''}
    <p class="doubt-text">${esc(d.text)}</p>
    ${d.status === 'open'
      ? `<button type="button" class="btn btn-primary btn-sm align-start" data-action="open-answer" data-id="${d.id}">${icon('send', 15)} Answer doubt</button>`
      : `<div class="answer-box">
          <div class="answer-head">${icon('checkCircle', 15)} ${d.answeredBy === getInstitution(state.institutionType).teacher.name ? 'You' : esc(d.answeredBy || 'You')} replied ${timeAgo(d.answeredAt)}</div>
          <p>${esc(d.answer)}</p>
        </div>`}
  </article>`;
}

function noteRow(n) {
  return `<div class="note-row">
    <span class="note-ic">${icon('fileText', 17)}</span>
    <div class="grow">
      <strong>${esc(n.title)}</strong>
      <small>${esc(n.subject)} · ${esc(n.kind)}${n.fileName ? ` · ${esc(n.fileName)}` : ''}</small>
    </div>
    <button type="button" class="icon-btn icon-btn-sm" data-action="delete-note" data-id="${esc(n.id)}" aria-label="Delete ${esc(n.title)}">${icon('trash', 16)}</button>
  </div>`;
}

function notesCard(state) {
  const notes = [...state.notes].sort((a, b) => b.uploadedAt - a.uploadedAt);
  return `<section class="card notes-card">
    <div class="row between gap8">
      <div>
        <h3 class="card-title">${icon('fileText', 16)} AI grounding — your notes</h3>
        <p class="meta">Saarthi AI answers only from these notes.</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" data-action="open-note">${icon('plus', 15)} Add note</button>
    </div>
    ${notes.length
      ? `<div class="note-list">${notes.map(noteRow).join('')}</div>`
      : `<p class="muted small" style="margin-top:8px">No notes yet. Add one so AI can answer from your method.</p>`}
  </section>`;
}

function teacherSessionCard(state, session) {
  const cls = classById(state, session.classId);
  return `<article class="card session-card">
    <div class="row between gap8">
      <div class="row gap6 wrap">${subjectTag(session.subject)}<span class="tag tag-neutral">${esc(cls?.short || '')}</span></div>
      <span class="session-when">${icon('calendar', 13)} ${esc(sessionDateLabel(session.at))}</span>
    </div>
    <h3>${esc(session.topic)}</h3>
    <p class="meta">${icon('user', 13)} ${esc(session.teacher)} · ${session.duration} min · by ${esc(session.createdBy)}${session.createdByRole === 'student' ? ' (student request)' : ''}</p>
    ${session.note ? `<p class="session-note">${esc(session.note)}</p>` : ''}
    <div class="row gap8">
      <button type="button" class="btn btn-primary btn-sm grow" data-action="open-meet" data-id="${esc(session.id)}">${icon('video', 15)} Open Meet link</button>
      <button type="button" class="btn btn-ghost btn-sm" data-action="cancel-session" data-id="${esc(session.id)}">${icon('x', 15)} Cancel</button>
    </div>
  </article>`;
}

export function renderTeacherSessions(state) {
  const inst = getInstitution(state.institutionType);
  const word = inst.classWord.toLowerCase();
  if (!state.classes.length) {
    return `${pageHead('Doubt sessions', 'Schedule live doubt-clearing on Google Meet.')}
    ${emptyState('video', `No ${word} yet`, `Add a ${word} from the admin view before scheduling a session.`)}`;
  }
  const list = upcomingSessions(state);
  return `${pageHead(
    'Doubt sessions',
    'Schedule live doubt-clearing on Google Meet — the link is shared with the class instantly.',
    `<button type="button" class="btn btn-primary btn-sm" data-action="open-session">${icon('plus', 16)} Schedule session</button>`,
  )}
  ${list.length
    ? `<div class="stack">${list.map((s) => teacherSessionCard(state, s)).join('')}</div>`
    : emptyState('video', 'No sessions scheduled', 'Schedule a session and students see it on their Home and Sessions tabs.')}`;
}

export function renderTeacherAssign(state, ui) {
  const inst = getInstitution(state.institutionType);
  const word = inst.classWord.toLowerCase();
  if (!state.classes.length) {
    return `${pageHead('Assign practice', 'Pick a topic. Students get instant answers and explanations.')}
  ${emptyState('building', `No ${word} yet`, `Add a ${word} from the admin view before assigning practice.`)}`;
  }
  const draft = ui.assignDraft;
  if (!state.classes.some((c) => c.id === draft.classId)) draft.classId = state.classes[0].id;
  const classSubjects = subjectsForClass(state, draft.classId);
  if (!classSubjects.some((s) => s.name === draft.subject)) draft.subject = classSubjects[0]?.name || inst.subjects[0];
  const topics = topicsFor(state.institutionType, draft.classId, draft.subject);
  if (draft.topic !== 'Mixed' && !topics.includes(draft.topic)) draft.topic = 'Mixed';
  const topicOptions = ['Mixed', ...topics];
  const counts = [3, 5];
  const dues = ['Today', 'Tomorrow', 'This week'];
  const classSize = (classId) => state.students.filter((s) => s.classId === classId).length;
  const cls = classById(state, draft.classId);
  const size = classSize(draft.classId);
  const topicLabel = draft.topic === 'Mixed' ? 'Mixed revision' : draft.topic;
  const submitLabel = size ? `Assign to ${size} students` : 'Assign practice';
  const hint = size ? '' : `<p class="form-hint">No students in ${esc(cls.name)} yet. The set will be ready as soon as they join.</p>`;

  return `${pageHead('Assign practice', 'Pick a topic. Students get instant answers and explanations.')}
  <form id="assign-form" class="card form-card">
    <div class="field-row">
      <label class="field">
        <span>${esc(inst.classWord)}</span>
        <select data-draft="classId">
          ${state.classes.map((c) => `<option value="${c.id}" ${c.id === draft.classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span>Subject</span>
        <select data-draft="subject">
          ${classSubjects.map((s) => `<option value="${esc(s.name)}" ${s.name === draft.subject ? 'selected' : ''}>${esc(s.name)} — ${esc(s.teacher)}</option>`).join('')}
        </select>
      </label>
    </div>
    <label class="field">
      <span>Topic</span>
      <select data-draft="topic">
        ${topicOptions.map((t) => `<option value="${esc(t)}" ${t === draft.topic ? 'selected' : ''}>${t === 'Mixed' ? 'Mixed revision' : esc(t)}</option>`).join('')}
      </select>
    </label>
    <div class="field-row">
      <label class="field">
        <span>Questions</span>
        <select data-draft="count">
          ${counts.map((n) => `<option value="${n}" ${n === Number(draft.count) ? 'selected' : ''}>${n} questions</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span>Due</span>
        <select data-draft="due">
          ${dues.map((d) => `<option value="${esc(d)}" ${d === draft.due ? 'selected' : ''}>${esc(d)}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="assign-preview">
      ${icon('clipboard', 16)}
      <span>${Number(draft.count)} questions · ${esc(draft.subject)} · ${esc(cls.name)} · ${esc(topicLabel)}</span>
    </div>
    ${hint}
    <button type="submit" class="btn btn-primary btn-block">${icon('send', 16)} ${submitLabel}</button>
  </form>

  <div class="section-head">
    <h2 class="section-title">Assigned practice</h2>
    <span class="muted small">${state.assignments.filter((a) => !a.personalFor).length} active</span>
  </div>
  <div class="stack">
    ${state.assignments.filter((a) => !a.personalFor).map((a) => {
      const total = classSize(a.classId);
      const done = Object.keys(a.attempts || {}).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      return `<article class="card assign-row">
        <div class="row between">
          ${subjectTag(a.subject)}
          <span class="tag tag-neutral">${esc(classById(state, a.classId)?.short || '—')}</span>
        </div>
        <h3 class="assign-title">${esc(a.title)}</h3>
        <p class="meta">${a.questionIds.length} questions · Due ${esc(a.due)} · ${done} of ${total} completed</p>
        ${bar(pct, pct >= 80 ? 'ok' : '')}
      </article>`;
    }).join('')}
  </div>`;
}

export function renderTeacherDoubts(state, ui) {
  const filter = ui.doubtFilter;
  const open = openDoubts(state);
  const answered = answeredDoubts(state);
  const list = filter === 'open' ? open : answered;

  return `${pageHead('Doubt inbox', 'One clear reply can help many students.')}
  ${notesCard(state)}
  <div>
    <div class="segmented" role="tablist" aria-label="Filter doubts">
      <button type="button" class="seg-btn ${filter === 'open' ? 'active' : ''}" data-action="teacher-doubt-filter" data-filter="open">Open · ${open.length}</button>
      <button type="button" class="seg-btn ${filter === 'answered' ? 'active' : ''}" data-action="teacher-doubt-filter" data-filter="answered">Answered · ${answered.length}</button>
    </div>
  </div>
  ${list.length
    ? `<div class="stack">${list.map((d) => teacherDoubtCard(state, d)).join('')}</div>`
    : filter === 'open'
      ? emptyState('checkCircle', 'Inbox clear', 'No open doubts right now. New questions will appear here.')
      : emptyState('help', 'No replies yet', 'Answer a doubt and it will show up here.')}`;
}

export function renderTeacherStudents(state, ui) {
  const flagged = new Map(watchlist(state).map((s) => [s.id, s]));
  const filters = [['all', 'All'], ...state.classes.map((c) => [c.id, c.short])];
  const filter = filters.some(([key]) => key === ui.studentFilter) ? ui.studentFilter : 'all';
  const rows = state.students
    .map((s) => flagged.get(s.id) || {
      ...s,
      reasons: [`Accuracy ${s.accuracy}%`, lastActiveLabel(s.lastActiveDays)],
      needsAttention: false,
    })
    .filter((s) => filter === 'all' || s.classId === filter)
    .sort((a, b) => Number(b.needsAttention) - Number(a.needsAttention) || a.accuracy - b.accuracy);

  return `${pageHead('Students', `${state.students.length} students · ${flagged.size} need support`)}
  <div>
    <div class="segmented">
      ${filters.map(([key, label]) => `<button type="button" class="seg-btn ${filter === key ? 'active' : ''}" data-action="teacher-student-filter" data-filter="${key}">${esc(label)}</button>`).join('')}
    </div>
  </div>
  <div class="stack">
    ${rows.length ? rows.map((s) => studentCard(state, s)).join('') : emptyState('users', 'No students here', 'Try another class filter.')}
  </div>`;
}

function studentCard(state, s) {
  return `<article class="card student-card ${s.needsAttention ? 'flagged' : ''}">
    <div class="row gap12">
      ${avatar(s.name)}
      <div class="grow">
        <div class="row-title">${esc(s.name)} <span class="tag tag-neutral">${esc(classById(state, s.classId)?.short || '—')}</span></div>
        <div class="row-sub">Roll ${s.roll} · ${lastActiveLabel(s.lastActiveDays)}</div>
      </div>
      <span class="tag ${s.needsAttention ? 'tag-danger' : 'tag-success'}">${s.needsAttention ? 'Needs support' : 'On track'}</span>
    </div>
    <div class="student-metrics">
      <div class="row between meter-head"><span class="small muted">Accuracy</span><strong class="small">${s.solved > 0 || s.accuracy > 0 ? `${s.accuracy}%` : 'New'}</strong></div>
      ${bar(s.accuracy, tone(s.accuracy, 80, 60))}
    </div>
    ${s.needsAttention
      ? `<div class="reason-list">${s.reasons.map((r) => `<span class="reason">${esc(r)}</span>`).join('')}</div>`
      : ''}
    ${s.weakTopic
      ? `<div class="row gap6"><span class="small muted">Weak topic</span><span class="tag tag-warn">${esc(s.weakTopic)}</span></div>`
      : ''}
  </article>`;
}
