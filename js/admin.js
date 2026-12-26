import { INSTITUTIONS, INSTITUTION_TYPES, getInstitution } from './data.js';
import { classStats, schoolStats, savedTime, subjectsForClass, teamFor } from './store.js';
import { icon, esc, avatar, bar, tone, pageHead, emptyState } from './shared.js';

function modeSwitch(state) {
  const inst = getInstitution(state.institutionType);
  return `<section class="card mode-card">
    <div class="row gap12">
      <span class="mode-ic">${icon('building', 20)}</span>
      <div class="grow">
        <strong>${esc(inst.label)} mode active</strong>
        <p class="small muted">${inst.type === 'school'
          ? 'Switch to College for batches, faculty and degree-level questions.'
          : 'Switch to School for classes, teachers and school-level questions.'}</p>
      </div>
    </div>
    <div class="segmented" role="tablist" aria-label="Institution type">
      ${INSTITUTION_TYPES.map((t) => `<button type="button" class="seg-btn ${state.institutionType === t ? 'active' : ''}" role="tab" aria-selected="${state.institutionType === t}" data-action="set-institution" data-type="${t}">${esc(INSTITUTIONS[t].label)}</button>`).join('')}
    </div>
  </section>`;
}

export function renderAdminHome(state) {
  const inst = getInstitution(state.institutionType);
  const s = schoolStats(state);
  const saved = s.saved;
  const classList = state.classes.map((c) => esc(c.short)).join(' & ');

  return `
  <section class="greet">
    <p class="greet-eyebrow">${esc(state.school.name)}</p>
    <h1 class="page-title">${esc(inst.label)} overview</h1>
    <p class="page-sub">Session ${esc(state.school.session)} · ${classList ? `Pilot in ${classList}` : `No ${esc(inst.classWordPlural.toLowerCase())} yet`}</p>
  </section>

  ${modeSwitch(state)}

  <div class="quick-actions">
    <button type="button" class="btn btn-primary btn-sm" data-action="open-new-class">${icon('plus', 15)} New ${esc(inst.classWord.toLowerCase())}</button>
    <button type="button" class="btn btn-ghost btn-sm" data-action="open-student">${icon('user', 15)} Add student</button>
    <button type="button" class="btn btn-ghost btn-sm" data-action="open-teacher">${icon('idcard', 15)} Add ${esc(inst.teacherWord.toLowerCase())}</button>
  </div>

  <section class="card saved-card">
    <div class="saved-top">
      <span class="saved-ic">${icon('zap', 22)}</span>
      <div>
        <strong>${saved.hours.toFixed(1)} hrs freed</strong>
        <span>Estimated ${esc(inst.teacherWord.toLowerCase())} time saved this month</span>
      </div>
    </div>
    <div class="saved-breakdown">
      <div><span>Answers auto-graded</span><strong>${saved.graded} × 2 min</strong></div>
      <div><span>Doubts answered</span><strong>${saved.answered} × 6 min</strong></div>
      <div class="total"><span>Total time freed</span><strong>${Math.round(saved.minutes)} min</strong></div>
    </div>
  </section>

  <div class="stat-grid">
    <div class="stat"><span class="num">${s.totalStudents}</span><span class="lbl">Students on app</span></div>
    <div class="stat primary"><span class="num">${s.completion}%</span><span class="lbl">Practice completed</span></div>
    <div class="stat warn"><span class="num">${s.attention}</span><span class="lbl">Need support</span></div>
  </div>

  <div class="section-head">
    <h2 class="section-title">${esc(inst.classSnapshotTitle)}</h2>
    <button type="button" class="text-btn" data-action="go-tab" data-tab="classes">Details ${icon('chevronRight', 14)}</button>
  </div>
  <section class="card">
    ${state.classes.length
      ? `<div class="stack gap14">
      ${state.classes.map((c) => {
        const cs = classStats(state, c.id);
        const empty = cs.students.length === 0;
        return `<div>
          <div class="row between">
            <div class="row gap8 wrap"><strong class="snap-name">${esc(c.name)}</strong><span class="tag tag-neutral">${empty ? 'No students yet' : `${cs.students.length} students`}</span></div>
            <strong class="snap-pct">${empty ? '—' : `${cs.avgAccuracy}%`}</strong>
          </div>
          <div class="row gap8 meter-row">${bar(empty ? 0 : cs.avgAccuracy, empty ? '' : tone(cs.avgAccuracy, 80, 60))}<span class="small muted nowrap">avg accuracy</span></div>
          <div class="row gap8 meter-row">${bar(empty ? 0 : cs.completion, 'ok')}<span class="small muted nowrap">${empty ? 'no submissions yet' : `${cs.completion}% practice done`}</span></div>
        </div>`;
      }).join('')}
    </div>`
      : `<p class="muted small">No ${esc(inst.classWordPlural.toLowerCase())} yet. Add one from the ${esc(inst.classWordPlural)} tab.</p>`}
  </section>

  <section class="card callout-card">
    <span class="callout-ic">${icon('alert', 20)}</span>
    <div class="grow">
      <strong>${s.attention} students need support</strong>
      <p class="small muted">Low accuracy or inactive for 3+ days. ${esc(inst.teacher.short)} can see who and why on their dashboard.</p>
    </div>
  </section>`;
}

export function renderAdminClasses(state) {
  const inst = getInstitution(state.institutionType);
  return `${pageHead(inst.classWordPlural, inst.classesSub, `<button type="button" class="btn btn-primary btn-sm" data-action="open-new-class">${icon('plus', 16)} New ${esc(inst.classWord.toLowerCase())}</button>`)}
  ${state.classes.length
    ? state.classes.map((c) => {
      const cs = classStats(state, c.id);
      const empty = cs.students.length === 0;
      const statusTag = empty
        ? '<span class="tag tag-neutral">No students yet</span>'
        : `<span class="tag ${cs.attention ? 'tag-danger' : 'tag-success'}">${cs.attention ? `${cs.attention} need support` : 'On track'}</span>`;
      const subjectList = subjectsForClass(state, c.id);
      return `<article class="card class-card">
      <div class="row between gap8">
        <div>
          <h3 class="snap-name">${esc(c.name)}</h3>
          <p class="meta">${esc(inst.classOwner)}: ${esc(inst.teacher.name)} · ${cs.students.length} students</p>
        </div>
        ${statusTag}
      </div>
      <div class="row wrap gap6 subject-chips">
        ${subjectList.map((s) => `<span class="tag tag-neutral">${icon('book', 11)} ${esc(s.name)} · ${esc(s.teacher)}</span>`).join('')}
      </div>
      <div class="class-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-action="open-student" data-class-id="${esc(c.id)}">${icon('plus', 14)} Add student</button>
      </div>
      <div class="stack gap8" style="margin-top:12px">
        <div>
          <div class="row between meter-head"><span class="small muted">Average accuracy</span><strong class="small">${empty ? '—' : `${cs.avgAccuracy}%`}</strong></div>
          ${bar(empty ? 0 : cs.avgAccuracy, empty ? '' : tone(cs.avgAccuracy, 80, 60))}
        </div>
        <div>
          <div class="row between meter-head"><span class="small muted">Practice completion</span><strong class="small">${empty ? '—' : `${cs.completion}%`}</strong></div>
          ${bar(empty ? 0 : cs.completion, 'ok')}
        </div>
      </div>
      ${cs.weakTopics.length
        ? `<div class="row wrap gap6" style="margin-top:12px"><span class="small muted">Common weak topics</span>${cs.weakTopics.map((t) => `<span class="tag tag-warn">${esc(t)}</span>`).join('')}</div>`
        : ''}
      <p class="small muted" style="margin-top:10px">${cs.assignments.length} practice sets · ${cs.completed} submissions</p>
    </article>`;
    }).join('')
    : emptyState('building', `No ${inst.classWordPlural.toLowerCase()} yet`, `Create a ${inst.classWord.toLowerCase()} to start tracking it here.`)}`;
}

export function renderAdminTeachers(state) {
  const inst = getInstitution(state.institutionType);
  const saved = savedTime(state);
  const activeClasses = state.classes.map((c) => c.short).join(', ') || '—';

  const team = teamFor(state);

  return `${pageHead('Team', inst.teamSub, `<button type="button" class="btn btn-primary btn-sm" data-action="open-teacher">${icon('plus', 16)} Add ${esc(inst.teacherWord.toLowerCase())}</button>`)}
  ${team.map((t) => `<article class="card teacher-card">
    <div class="row gap12">
      ${avatar(t.name)}
      <div class="grow">
        <div class="row-title">${esc(t.name)} ${t.active ? '<span class="tag tag-success">On Saarthi</span>' : '<span class="tag tag-neutral">Not on app yet</span>'}</div>
        <div class="row-sub">${esc(t.subject)} · ${esc(t.active ? activeClasses : t.classes)}</div>
      </div>
    </div>
    ${t.active
      ? `<div class="teacher-stats">
          <div><strong>${saved.hours.toFixed(1)} hrs</strong><span>Time saved this month</span></div>
          <div><strong>${saved.answered}</strong><span>Doubts resolved</span></div>
        </div>`
      : `<button type="button" class="btn btn-ghost btn-sm align-start" data-action="invite-teacher" data-name="${esc(t.name)}">${icon('send', 15)} Invite to Saarthi</button>`}
  </article>`).join('')}`;
}
