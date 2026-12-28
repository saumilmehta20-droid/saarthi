import { INSTITUTIONS, INSTITUTION_TYPES, getInstitution, topicsFor, teacherNamesFor } from './data.js';
import {
  loadState,
  saveState,
  resetState,
  switchInstitution,
  createClass,
  addStudent,
  addTeacher,
  cleanClassBasics,
  currentStudent,
  getStudent,
  classById,
  askDoubt,
  answerDoubt,
  assignPractice,
  completeAttempt,
  practiceMistakes,
  subjectsForClass,
  teacherForSubject,
  addNote,
  deleteNote,
  scheduleSession,
  cancelSession,
  sessionById,
  recordAiQuestion,
  useAiHint,
  aiHintAllowed,
  createWarmupQuiz,
  AI_HINT_CAP,
  sharedResourceById,
  addChatMessage,
  addSharedResource,
  RESOURCE_TYPES,
} from './store.js';
import {
  AI_LANGS,
  AI_SUGGESTIONS,
  aiStrings,
  detectConcept,
  findConcept,
  conceptStep,
  conceptStepCount,
  conceptRetry,
  findGrounding,
  guardrailHit,
  escalationSummary,
} from './ai.js';
import {
  icon,
  logoMark,
  esc,
  avatarClass,
  timeAgo,
  initials,
  firstName,
  subjectTag,
  sessionDateLabel,
  dateInputValue,
  meetCode,
} from './shared.js';
import {
  renderStudentHome,
  renderStudentPractice,
  renderStudentDoubts,
  renderStudentSessions,
  renderStudentProgress,
  renderStudentCommunity,
  renderQuiz,
} from './student.js';
import {
  renderTeacherHome,
  renderTeacherAssign,
  renderTeacherDoubts,
  renderTeacherSessions,
  renderTeacherStudents,
} from './teacher.js';
import { renderAdminHome, renderAdminClasses, renderAdminTeachers } from './admin.js';

let state = loadState();

function defaultDraft(s = state) {
  const inst = getInstitution(s.institutionType);
  const classId = s.classes[0]?.id || '';
  const subject = classId ? subjectsForClass(s, classId)[0]?.name : inst.subjects[0];
  return {
    classId,
    subject: subject || inst.subjects[0],
    topic: 'Mixed',
    count: 5,
    due: 'Tomorrow',
  };
}

const ui = {
  role: 'student',
  studentTab: 'home',
  teacherTab: 'home',
  adminTab: 'home',
  quiz: null,
  sheet: null,
  assignDraft: defaultDraft(),
  doubtFilter: 'open',
  studentFilter: 'all',
  newClass: null,
  ai: null,
  sessionClassId: null,
  classTab: 'chat',
  resourceFilter: 'All',
  resourceImage: null,
  resourceImageBusy: false,
};

function institutionSubjects() {
  const inst = getInstitution(state.institutionType);
  const names = [...inst.subjects];
  state.classes.forEach((c) => {
    subjectsForClass(state, c.id).forEach((s) => names.push(s.name));
  });
  return [...new Set(names)];
}

function roleMeta() {
  const inst = getInstitution(state.institutionType);
  const student = currentStudent(state);
  const cls = classById(state, student.classId);
  return {
    student: {
      name: firstName(student.name),
      sub: 'Student',
      full: student.name,
      detail: `Student · ${cls ? cls.short : inst.name}`,
      av: initials(student.name),
    },
    teacher: {
      name: inst.teacher.short,
      sub: inst.teacherWord,
      full: inst.teacher.name,
      detail: `${inst.teacherWord} · ${inst.teacher.subjects.join(' & ')}`,
      av: inst.teacher.initials,
    },
    admin: {
      name: inst.admin.chip,
      sub: 'Admin',
      full: inst.admin.full,
      detail: `${inst.label} admin · ${state.school.name}`,
      av: inst.admin.initials,
    },
  };
}

function tabs() {
  const inst = getInstitution(state.institutionType);
  return {
    student: [
      { key: 'home', label: 'Home', icon: 'home' },
      { key: 'practice', label: 'Practice', icon: 'book' },
      { key: 'doubts', label: 'Doubts', icon: 'help' },
      { key: 'sessions', label: 'Sessions', icon: 'video' },
      { key: 'community', label: 'Class', icon: 'chat' },
      { key: 'progress', label: 'Progress', icon: 'chart' },
    ],
    teacher: [
      { key: 'home', label: 'Home', icon: 'home' },
      { key: 'assign', label: 'Assign', icon: 'clipboard' },
      { key: 'doubts', label: 'Doubts', icon: 'help' },
      { key: 'sessions', label: 'Sessions', icon: 'video' },
      { key: 'students', label: 'Students', icon: 'users' },
    ],
    admin: [
      { key: 'home', label: 'Overview', icon: 'home' },
      { key: 'classes', label: inst.classWordPlural, icon: 'building' },
      { key: 'teachers', label: 'Team', icon: 'idcard' },
    ],
  };
}

let toastTimer = null;

function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2800);
}

function activeTab() {
  if (ui.role === 'student') return ui.studentTab;
  if (ui.role === 'teacher') return ui.teacherTab;
  return ui.adminTab;
}

function renderTopbar() {
  const meta = roleMeta()[ui.role];
  document.getElementById('topbar').innerHTML = `
    <div class="brand">
      <span class="brand-mark">${logoMark(22)}</span>
      <div class="brand-text">
        <div class="brand-name">Saarthi</div>
        <div class="brand-tag">Less paperwork. More teaching.</div>
      </div>
    </div>
    <button type="button" class="role-chip" data-action="open-role-sheet" aria-label="Switch demo role">
      <span class="avatar avatar-sm ${avatarClass(`role-${ui.role}`)}">${meta.av}</span>
      <span class="role-chip-text"><strong>${esc(meta.name)}</strong><small>${esc(meta.sub)}</small></span>
      ${icon('chevronDown', 15)}
    </button>`;
}

function renderFab() {
  const fab = document.getElementById('ai-fab');
  const studentView = ui.role === 'student' && !ui.quiz;
  if (fab) {
    if (!fab.innerHTML) fab.innerHTML = `${icon('spark', 22)}<span>AI</span>`;
    fab.hidden = !studentView || Boolean(ui.sheet);
  }
  document.body.classList.toggle('has-ai-fab', studentView);
}

function renderView() {
  let html = '';
  if (ui.role === 'student') {
    if (ui.quiz) {
      html = renderQuiz(state, ui);
    } else {
      const views = {
        home: renderStudentHome,
        practice: renderStudentPractice,
        doubts: renderStudentDoubts,
        sessions: renderStudentSessions,
        community: renderStudentCommunity,
        progress: renderStudentProgress,
      };
      html = (views[ui.studentTab] || renderStudentHome)(state, ui);
    }
  } else if (ui.role === 'teacher') {
    const views = {
      home: renderTeacherHome,
      assign: renderTeacherAssign,
      doubts: renderTeacherDoubts,
      sessions: renderTeacherSessions,
      students: renderTeacherStudents,
    };
    html = (views[ui.teacherTab] || renderTeacherHome)(state, ui);
  } else {
    const views = { home: renderAdminHome, classes: renderAdminClasses, teachers: renderAdminTeachers };
    html = (views[ui.adminTab] || renderAdminHome)(state, ui);
  }
  document.getElementById('view').innerHTML = `<div class="view-inner">${html}</div>`;
  const chatThread = document.getElementById('chat-thread');
  if (chatThread) chatThread.scrollTop = chatThread.scrollHeight;
  document.getElementById('tabbar').hidden = Boolean(ui.quiz);
  renderFab();
}

function renderTabs() {
  const active = activeTab();
  document.getElementById('tabbar').innerHTML = tabs()[ui.role]
    .map((t) => `<button type="button" class="tab ${t.key === active && !ui.quiz ? 'active' : ''}" data-action="go-tab" data-tab="${t.key}">${icon(t.icon, 22)}<span>${esc(t.label)}</span></button>`)
    .join('');
}

function render() {
  renderTopbar();
  renderView();
  renderTabs();
}

function renderSheet() {
  renderFab();
  const root = document.getElementById('sheet-root');
  if (!root) return;
  if (!ui.sheet) {
    root.innerHTML = '';
    return;
  }
  let inner = '';
  if (ui.sheet.type === 'role') inner = roleSheetHtml();
  if (ui.sheet.type === 'ask') inner = askSheetHtml();
  if (ui.sheet.type === 'answer') inner = answerSheetHtml();
  if (ui.sheet.type === 'new-class') inner = newClassSheetHtml();
  if (ui.sheet.type === 'student') inner = studentSheetHtml();
  if (ui.sheet.type === 'teacher') inner = teacherSheetHtml();
  if (ui.sheet.type === 'note') inner = noteSheetHtml();
  if (ui.sheet.type === 'session') inner = sessionSheetHtml();
  if (ui.sheet.type === 'meet') inner = meetSheetHtml();
  if (ui.sheet.type === 'ai') inner = aiSheetHtml();
  if (ui.sheet.type === 'share-resource') inner = shareResourceSheetHtml();
  if (ui.sheet.type === 'resource') inner = resourceSheetHtml();
  if (!inner) {
    root.innerHTML = '';
    return;
  }
  const sheetClass = ui.sheet.type === 'ai' ? 'sheet ai-sheet' : 'sheet';
  root.innerHTML = `<div class="sheet-layer">
    <button type="button" class="sheet-backdrop" data-action="close-sheet" aria-label="Close"></button>
    <div class="${sheetClass}" role="dialog" aria-modal="true">${inner}</div>
  </div>`;
  if (ui.sheet.type === 'ai') {
    const thread = root.querySelector('#ai-thread');
    if (thread) thread.scrollTop = thread.scrollHeight;
    if (ui.ai && !ui.ai.messages.length) {
      const input = root.querySelector('#ai-form input');
      if (input) window.setTimeout(() => input.focus(), 60);
    }
    return;
  }
  const field = root.querySelector('textarea, input[type="text"]');
  if (field) window.setTimeout(() => field.focus(), 60);
}

function sheetHeader(title, sub) {
  return `<div class="sheet-head">
    <div>
      <h3>${esc(title)}</h3>
      ${sub ? `<p class="sheet-sub">${esc(sub)}</p>` : ''}
    </div>
    <button type="button" class="icon-btn" data-action="close-sheet" aria-label="Close">${icon('x', 18)}</button>
  </div>`;
}

function roleSheetHtml() {
  const roles = roleMeta();
  const inst = getInstitution(state.institutionType);
  const option = (key) => {
    const r = roles[key];
    const selected = ui.role === key;
    return `<button type="button" class="role-option ${selected ? 'selected' : ''}" data-action="switch-role" data-role="${key}">
      <span class="avatar ${avatarClass(`role-${key}`)}">${r.av}</span>
      <span class="grow role-option-text"><strong>${esc(r.full)}</strong><small>${esc(r.detail)}</small></span>
      ${selected ? `<span class="role-check">${icon('check', 16)}</span>` : icon('chevronRight', 16)}
    </button>`;
  };
  return `<div class="sheet-handle"></div>
  ${sheetHeader('Demo mode', 'Switch institution type or role — no login needed.')}
  <div class="role-mode">
    <div class="field">
      <span>Institution type</span>
      <div class="segmented segmented-block" role="tablist" aria-label="Institution type">
        ${INSTITUTION_TYPES.map((t) => `<button type="button" class="seg-btn ${state.institutionType === t ? 'active' : ''}" role="tab" aria-selected="${state.institutionType === t}" data-action="set-institution" data-type="${t}">${esc(INSTITUTIONS[t].label)}</button>`).join('')}
      </div>
    </div>
    <p class="form-hint">Showing ${esc(inst.name)} — the ${esc(inst.label.toLowerCase())} version of Saarthi.</p>
  </div>
  <div class="role-list">${option('student')}${option('teacher')}${option('admin')}</div>
  <button type="button" class="btn btn-ghost btn-block" data-action="reset-demo">${icon('refresh', 16)} Reset demo data</button>`;
}

function askSheetHtml() {
  const student = currentStudent(state);
  const inst = getInstitution(state.institutionType);
  const word = inst.teacherWord.toLowerCase();
  const cls = classById(state, student.classId);
  const subjects = subjectsForClass(state, student.classId);
  return `<div class="sheet-handle"></div>
  ${sheetHeader('Ask a doubt', `Your ${word} will reply here. Be specific so they can help quickly.`)}
  <div class="sheet-context">${icon('user', 15)} ${esc(student.name)} · ${esc(cls ? cls.name : inst.name)}</div>
  <form id="ask-form" class="form">
    <label class="field">
      <span>Subject</span>
      <select name="subject">
        ${subjects.map((s) => `<option value="${esc(s.name)}">${esc(s.name)} — ${esc(s.teacher)}</option>`).join('')}
      </select>
    </label>
    <label class="field">
      <span>Your question</span>
      <textarea name="text" rows="4" placeholder="e.g. I don't understand how to balance chemical equations." required></textarea>
    </label>
    <p class="form-hint">${icon('shield', 13)} Goes straight to the ${esc(word)} who teaches that subject.</p>
    <button type="submit" class="btn btn-primary btn-block">${icon('send', 16)} Send to ${esc(word)}</button>
  </form>`;
}

function answerSheetHtml() {
  const doubt = state.doubts.find((d) => d.id === ui.sheet.doubtId);
  if (!doubt) return '';
  const student = getStudent(state, doubt.studentId);
  if (!student) return '';
  const cls = classById(state, student.classId);
  return `<div class="sheet-handle"></div>
  ${sheetHeader(`Reply to ${student.name}`, `${cls ? cls.name : ''} · ${doubt.subject} · asked ${timeAgo(doubt.createdAt)}`)}
  <blockquote class="doubt-quote">${esc(doubt.text)}</blockquote>
  <form id="answer-form" class="form">
    <label class="field">
      <span>Your reply</span>
      <textarea name="answer" rows="4" placeholder="Write a short, clear explanation..." required></textarea>
    </label>
    <div class="quick-replies">
      <button type="button" class="chip" data-action="quick-reply" data-text="Check the explanation in the practice set — it walks through this exact step.">Use practice explanation</button>
      <button type="button" class="chip" data-action="quick-reply" data-text="Great question! Let's solve it together in the next class.">Discuss in class</button>
    </div>
    <button type="submit" class="btn btn-primary btn-block">${icon('send', 16)} Send reply</button>
  </form>`;
}

function defaultSubjectRows(inst) {
  return [
    { name: '', teacher: inst.teacher.name },
    { name: '', teacher: inst.teacher.name },
  ];
}

function readNewClassSubjects(form, nc) {
  return nc.subjects.map((row, i) => {
    const nameEl = form.querySelector(`[name="subject-${i}"]`);
    const teacherEl = form.querySelector(`[name="teacher-${i}"]`);
    return {
      name: nameEl ? nameEl.value : row.name,
      teacher: teacherEl ? teacherEl.value : row.teacher,
    };
  });
}

function newClassSheetHtml() {
  const inst = getInstitution(state.institutionType);
  const nc = ui.newClass;
  if (!nc) return '';
  const word = inst.classWord.toLowerCase();
  const steps = `<div class="wizard-steps">
    <span class="wizard-pill ${nc.step === 1 ? 'active' : 'done'}">${nc.step === 1 ? '1' : icon('check', 12)} Basics</span>
    <span class="wizard-line"></span>
    <span class="wizard-pill ${nc.step === 2 ? 'active' : ''}">2 Subjects</span>
  </div>`;
  if (nc.step === 1) {
    return `<div class="sheet-handle"></div>
    ${sheetHeader(`New ${word}`, `Add a ${word} to ${inst.name}. It will appear across the app right away.`)}
    ${steps}
    <form id="new-class-form" class="form" novalidate>
      <label class="field">
        <span>${esc(inst.classWord)} name</span>
        <input type="text" name="name" value="${esc(nc.name)}" placeholder="${esc(inst.newPlaceholder)}" maxlength="40" autocomplete="off" required>
      </label>
      <label class="field">
        <span>Short label <em>optional</em></span>
        <input type="text" name="short" value="${esc(nc.short)}" placeholder="${esc(inst.shortPlaceholder)}" maxlength="18" autocomplete="off">
      </label>
      <p class="form-hint">Short labels show up on tags and filters. Leave it blank and we'll make one from the name.</p>
      <p class="sheet-error" id="new-class-error" role="alert" hidden></p>
      <button type="submit" class="btn btn-primary btn-block">Continue ${icon('chevronRight', 16)}</button>
    </form>`;
  }
  const rows = nc.subjects.slice(0, nc.count);
  while (rows.length < nc.count) rows.push({ name: '', teacher: inst.teacher.name });
  const teachers = teacherNamesFor(state.institutionType, state.teachers || []);
  const suggestions = [...new Set([...inst.subjects, ...institutionSubjects()])];
  return `<div class="sheet-handle"></div>
  ${sheetHeader('Subjects & teachers', `Which subjects will ${nc.name} study, and who will clear doubts for each?`)}
  ${steps}
  <form id="new-class-form" class="form" novalidate>
    <label class="field">
      <span>How many subjects?</span>
      <select data-newclass-count>
        ${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${n === nc.count ? 'selected' : ''}>${n} subject${n === 1 ? '' : 's'}</option>`).join('')}
      </select>
    </label>
    <div class="subject-rows">
      ${rows.map((row, i) => `<div class="subject-row">
        <label class="field">
          <span>Subject ${i + 1}</span>
          <input type="text" name="subject-${i}" value="${esc(row.name)}" placeholder="e.g. ${esc(suggestions[i % suggestions.length] || 'Mathematics')}" maxlength="30" autocomplete="off">
        </label>
        <label class="field">
          <span>${esc(inst.teacherWord)}</span>
          <select name="teacher-${i}">
            ${teachers.map((t) => `<option value="${esc(t)}" ${t === row.teacher ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select>
        </label>
      </div>`).join('')}
    </div>
    <p class="form-hint">${icon('shield', 13)} Doubts for a subject go to the ${esc(inst.teacherWord.toLowerCase())} you pick here.</p>
    <datalist id="subject-suggestions">${suggestions.map((s) => `<option value="${esc(s)}"></option>`).join('')}</datalist>
    <p class="sheet-error" id="new-class-error" role="alert" hidden></p>
    <div class="wizard-actions">
      <button type="button" class="btn btn-ghost" data-action="new-class-back">${icon('arrowLeft', 16)} Back</button>
      <button type="submit" class="btn btn-primary grow">${icon('plus', 16)} Create ${esc(word)}</button>
    </div>
  </form>`;
}

function studentSheetHtml() {
  const inst = getInstitution(state.institutionType);
  const wanted = ui.sheet && ui.sheet.classId;
  const classId = state.classes.some((c) => c.id === wanted) ? wanted : state.classes[0]?.id;
  if (!classId) {
    return `<div class="sheet-handle"></div>
    ${sheetHeader('Add student', 'Pick a class first.')}
    <p class="form-hint">Create a ${esc(inst.classWord.toLowerCase())} before adding students.</p>`;
  }
  return `<div class="sheet-handle"></div>
  ${sheetHeader('Add student', `The student is added to the ${esc(inst.classWord.toLowerCase())} and shows up on the ${esc(inst.teacherWord.toLowerCase())} dashboard.`)}
  <form id="student-form" class="form" novalidate>
    <label class="field">
      <span>Student name</span>
      <input type="text" name="name" placeholder="e.g. Riya Sharma" maxlength="40" autocomplete="off" required>
    </label>
    <div class="field-row">
      <label class="field">
        <span>${esc(inst.classWord)}</span>
        <select name="classId">
          ${state.classes.map((c) => `<option value="${esc(c.id)}" ${c.id === classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span>Roll no. <em>optional</em></span>
        <input type="text" name="roll" inputmode="numeric" placeholder="Auto" maxlength="3" autocomplete="off">
      </label>
    </div>
    <p class="form-hint">${icon('users', 13)} Leave roll blank and we'll give the next free number automatically.</p>
    <p class="sheet-error" id="student-error" role="alert" hidden></p>
    <button type="submit" class="btn btn-primary btn-block">${icon('plus', 16)} Add student</button>
  </form>`;
}

function teacherSheetHtml() {
  const inst = getInstitution(state.institutionType);
  const word = inst.teacherWord.toLowerCase();
  return `<div class="sheet-handle"></div>
  ${sheetHeader(`Add ${word}`, `They appear in the Team list and can be picked for subjects when you create a ${esc(inst.classWord.toLowerCase())}.`)}
  <form id="teacher-form" class="form" novalidate>
    <label class="field">
      <span>Full name</span>
      <input type="text" name="name" placeholder="${inst.type === 'school' ? 'e.g. Ms. Ritu Sharma' : 'e.g. Dr. Ritu Sharma'}" maxlength="40" autocomplete="off" required>
    </label>
    <label class="field">
      <span>Subject${inst.type === 'college' ? 's' : ''}</span>
      <input type="text" name="subject" placeholder="${inst.type === 'school' ? 'e.g. English & Hindi' : 'e.g. Commerce & Management'}" maxlength="60" autocomplete="off" required>
    </label>
    <label class="field">
      <span>${esc(inst.classWordPlural)} <em>optional</em></span>
      <input type="text" name="classes" placeholder="e.g. ${esc(state.classes.map((c) => c.short).slice(0, 2).join(', ') || '9-A')}" maxlength="60" autocomplete="off">
    </label>
    <p class="form-hint">${icon('shield', 13)} Added ${word}s can be assigned to subjects and doubt sessions.</p>
    <p class="sheet-error" id="teacher-error" role="alert" hidden></p>
    <button type="submit" class="btn btn-primary btn-block">${icon('plus', 16)} Add ${word}</button>
  </form>`;
}

function noteSheetHtml() {
  const subjects = institutionSubjects();
  return `<div class="sheet-handle"></div>
  ${sheetHeader('Add a note', 'Saarthi AI answers only from these notes, so students learn your method.')}
  <form id="note-form" class="form" novalidate>
    <div class="field-row">
      <label class="field">
        <span>Subject</span>
        <select name="subject">
          ${subjects.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span>Type</span>
        <select name="kind">
          <option value="PDF">PDF</option>
          <option value="Slides">Slides</option>
          <option value="Notes">Notes</option>
        </select>
      </label>
    </div>
    <label class="field">
      <span>Title</span>
      <input type="text" name="title" placeholder="e.g. Trigonometry — Class Notes" maxlength="60" autocomplete="off">
    </label>
    <label class="field">
      <span>Upload file <em>PDF, slides or text</em></span>
      <input type="file" name="file" accept=".pdf,.ppt,.pptx,.txt,.md" class="file-input">
    </label>
    <label class="field">
      <span>Key points <em>optional</em></span>
      <textarea name="excerpt" rows="3" placeholder="Paste the method or key lines the AI should follow..."></textarea>
    </label>
    <p class="form-hint">${icon('shield', 13)} Topics not covered by your notes show a "Verify with teacher" tag instead of a guess.</p>
    <p class="sheet-error" id="note-error" role="alert" hidden></p>
    <button type="submit" class="btn btn-primary btn-block">${icon('upload', 16)} Add to AI notes</button>
  </form>`;
}

const RESOURCE_ICONS = { Notes: 'book', Diagram: 'image', 'Cheat sheet': 'clipboard' };
let imageJob = 0;

function resourceImagePreviewHtml() {
  if (ui.resourceImageBusy) return '<p class="form-hint">Optimising image...</p>';
  const img = ui.resourceImage;
  if (!img) return '';
  return `<div class="resource-upload-preview">
    <img src="${esc(img.dataUrl)}" alt="Selected diagram preview">
    <div class="row between gap8">
      <span class="small muted grow">${esc(img.fileName)}</span>
      <button type="button" class="btn btn-ghost btn-sm" data-action="resource-remove-image">Remove</button>
    </div>
  </div>`;
}

function updateResourceImagePreview() {
  const box = document.getElementById('resource-image-preview');
  if (box) box.innerHTML = resourceImagePreviewHtml();
  const submit = document.getElementById('share-resource-submit');
  if (submit) submit.disabled = Boolean(ui.resourceImageBusy);
}

function showResourceError(message) {
  const el = document.getElementById('share-resource-error');
  if (!el) return;
  el.textContent = message || '';
  el.hidden = !message;
}

function readDiagramFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      reject(new Error('Choose an image file (PNG, JPG or SVG).'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('Image is too large. Pick one under 8 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that image. Try another one.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That image could not be opened. Try another one.'));
      img.onload = () => {
        try {
          const maxSide = 960;
          const w0 = img.naturalWidth || img.width || 1;
          const h0 = img.naturalHeight || img.height || 1;
          const scale = Math.min(1, maxSide / Math.max(w0, h0));
          const w = Math.max(1, Math.round(w0 * scale));
          const h = Math.max(1, Math.round(h0 * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          if (!dataUrl || dataUrl.length > 900000) dataUrl = canvas.toDataURL('image/jpeg', 0.65);
          if (!dataUrl || dataUrl.length > 900000) {
            reject(new Error('Image is still too large. Try a smaller or simpler image.'));
            return;
          }
          const baseName = String(file.name || 'diagram.jpg').replace(/\.[^.]+$/, '');
          resolve({ dataUrl, fileName: `${baseName}.jpg` });
        } catch {
          const raw = String(reader.result || '');
          if (raw.startsWith('data:image/') && raw.length <= 900000) {
            resolve({ dataUrl: raw, fileName: String(file.name || 'diagram.png') });
          } else {
            reject(new Error('Could not process that image. Try a PNG or JPG.'));
          }
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function shareResourceSheetHtml() {
  const student = currentStudent(state);
  const cls = classById(state, student.classId);
  const subjects = subjectsForClass(state, student.classId);
  return `<div class="sheet-handle"></div>
  ${sheetHeader(`Share with ${cls?.name || 'your class'}`, 'Post notes, a diagram or a cheat sheet for your classmates.')}
  <form id="share-resource-form" class="form" novalidate>
    <div class="field-row">
      <label class="field">
        <span>Type</span>
        <select name="type">
          ${RESOURCE_TYPES.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span>Subject</span>
        <select name="subject">
          ${subjects.map((s) => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('')}
        </select>
      </label>
    </div>
    <label class="field">
      <span>Title</span>
      <input type="text" name="title" placeholder="e.g. Trigonometry ratios cheat sheet" maxlength="70" autocomplete="off">
    </label>
    <label class="field">
      <span>Notes or key points <em>optional for diagrams</em></span>
      <textarea name="content" rows="3" maxlength="2000" placeholder="Write the key points, formulas or steps..."></textarea>
    </label>
    <label class="field">
      <span>Diagram image <em>PNG, JPG or SVG</em></span>
      <input type="file" name="image" id="resource-image-input" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" class="file-input">
    </label>
    <div id="resource-image-preview">${resourceImagePreviewHtml()}</div>
    <p class="form-hint">${icon('image', 13)} Diagrams need an image. Notes and cheat sheets can be text, an image, or both.</p>
    <p class="sheet-error" id="share-resource-error" role="alert" hidden></p>
    <button type="submit" id="share-resource-submit" class="btn btn-primary btn-block" ${ui.resourceImageBusy ? 'disabled' : ''}>${icon('upload', 16)} Share with class</button>
  </form>`;
}

function resourceSheetHtml() {
  const resource = ui.sheet ? sharedResourceById(state, ui.sheet.resourceId) : null;
  if (!resource) {
    return `<div class="sheet-handle"></div>
    ${sheetHeader('Resource not found', 'It may have been removed by a classmate.')}`;
  }
  const iconName = RESOURCE_ICONS[resource.type] || 'book';
  return `<div class="sheet-handle"></div>
  ${sheetHeader(resource.title, `${resource.type} · ${resource.subject}`)}
  <div class="resource-detail">
    <p class="meta"><span class="res-type ${resource.type === 'Diagram' ? 'res-diagram' : resource.type === 'Cheat sheet' ? 'res-cheat' : 'res-notes'}">${icon(iconName, 13)} ${esc(resource.type)}</span> Shared by ${esc(resource.authorName)} · ${timeAgo(resource.at)}</p>
    ${resource.image ? `<img class="resource-detail-img" src="${esc(resource.image)}" alt="${esc(resource.title)}">` : ''}
    ${resource.content ? `<p class="resource-detail-text">${esc(resource.content)}</p>` : ''}
  </div>
  <div class="resource-detail-actions">
    <button type="button" class="btn btn-primary grow" data-action="resource-discuss" data-id="${esc(resource.id)}">${icon('chat', 16)} Discuss in class chat</button>
    ${resource.image ? `<a class="btn btn-ghost" href="${esc(resource.image)}" download="${esc(resource.fileName || 'diagram.jpg')}">${icon('download', 16)} Save</a>` : ''}
  </div>`;
}

function sessionSheetHtml() {
  const inst = getInstitution(state.institutionType);
  const isTeacher = ui.role === 'teacher';
  const student = currentStudent(state);
  let classId = student.classId;
  if (isTeacher) {
    const valid = state.classes.some((c) => c.id === ui.sessionClassId);
    classId = valid ? ui.sessionClassId : state.classes[0]?.id;
  }
  const cls = classById(state, classId);
  if (!cls) {
    return `<div class="sheet-handle"></div>
    ${sheetHeader('Schedule a doubt session', 'Pick a class first.')}
    <p class="form-hint">Add a ${esc(inst.classWord.toLowerCase())} from the admin view before scheduling a session.</p>`;
  }
  const subjects = subjectsForClass(state, classId);
  const sub = isTeacher
    ? 'A Google Meet link is created instantly and shared with the class.'
    : 'Pick a slot and a Meet link is created instantly for you and your teacher.';
  return `<div class="sheet-handle"></div>
  ${sheetHeader('Schedule a doubt session', sub)}
  <form id="session-form" class="form" novalidate>
    ${isTeacher
      ? `<label class="field">
          <span>${esc(inst.classWord)}</span>
          <select name="classId" data-session-class>
            ${state.classes.map((c) => `<option value="${esc(c.id)}" ${c.id === classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
        </label>`
      : `<div class="sheet-context">${icon('users', 15)} ${esc(cls.name)} · ${esc(cls.short)}<input type="hidden" name="classId" value="${esc(classId)}"></div>`}
    <div class="field-row">
      <label class="field">
        <span>Subject</span>
        <select name="subject">
          ${subjects.map((s) => `<option value="${esc(s.name)}">${esc(s.name)} — ${esc(s.teacher)}</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span>Duration</span>
        <select name="duration">
          ${[30, 45, 60].map((m) => `<option value="${m}" ${m === 45 ? 'selected' : ''}>${m} min</option>`).join('')}
        </select>
      </label>
    </div>
    <label class="field">
      <span>Topic</span>
      <input type="text" name="topic" placeholder="e.g. Linear Equations — word problems" maxlength="60" autocomplete="off">
    </label>
    <div class="field-row">
      <label class="field">
        <span>Date</span>
        <input type="date" name="date" value="${dateInputValue(1)}" min="${dateInputValue(0)}">
      </label>
      <label class="field">
        <span>Time</span>
        <input type="time" name="time" value="17:00">
      </label>
    </div>
    <label class="field">
      <span>Note <em>optional</em></span>
      <input type="text" name="note" placeholder="What should students prepare?" maxlength="80" autocomplete="off">
    </label>
    <p class="form-hint">${icon('video', 13)} Powered by a Google Meet link — ${esc(isTeacher ? 'students get a notification card.' : 'your subject teacher is added automatically.')}</p>
    <p class="sheet-error" id="session-error" role="alert" hidden></p>
    <button type="submit" class="btn btn-primary btn-block">${icon('video', 16)} ${isTeacher ? 'Schedule with Google Meet' : 'Request doubt session'}</button>
  </form>`;
}

function meetSheetHtml() {
  const session = sessionById(state, ui.sheet.sessionId);
  if (!session) return '';
  const cls = classById(state, session.classId);
  return `<div class="sheet-handle"></div>
  ${sheetHeader('Doubt session', 'Your class meets on Google Meet.')}
  <div class="meet-card">
    <div class="meet-top">
      <span class="meet-logo">${icon('video', 20)}</span>
      <div><strong>Saarthi Meet</strong><span>Google Meet link ready</span></div>
    </div>
    <div class="meet-topic">${esc(session.topic)}</div>
    <div class="meet-meta">${subjectTag(session.subject)}<span class="tag tag-neutral">${esc(cls?.short || '')}</span></div>
    <ul class="meet-list">
      <li>${icon('calendar', 15)} ${esc(sessionDateLabel(session.at))} · ${session.duration} min</li>
      <li>${icon('user', 15)} ${esc(session.teacher)} · scheduled by ${esc(session.createdBy)}</li>
      <li>${icon('link', 15)} meet.google.com/${esc(meetCode(session.link))}</li>
    </ul>
    ${session.note ? `<p class="meet-note">${esc(session.note)}</p>` : ''}
    <div class="meet-actions">
      <a class="btn btn-primary btn-block" href="${esc(session.link)}" target="_blank" rel="noopener">${icon('video', 16)} Join with Google Meet</a>
      <button type="button" class="btn btn-ghost btn-block" data-action="copy-meet-link" data-id="${esc(session.id)}">${icon('copy', 16)} Copy link</button>
    </div>
    <p class="form-hint">Demo link — in a real deployment this opens your school's Meet room.</p>
  </div>`;
}

function newAiState() {
  const inst = getInstitution(state.institutionType);
  const student = currentStudent(state);
  const subjects = subjectsForClass(state, student.classId);
  return {
    subject: subjects[0]?.name || inst.subjects[0],
    lang: 'en',
    messages: [],
    status: 'idle',
    conceptKey: null,
    lesson: null,
    stepIndex: 0,
    misses: 0,
    escalated: false,
    escalateTeacher: null,
  };
}

async function askGemini(payload) {
  try {
    const response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data || !data.ok || !data.lesson || typeof data.lesson !== 'object') return null;
    return data.lesson;
  } catch {
    return null;
  }
}

function aiSourceFromLesson(source, str) {
  if (source && source.title) {
    return `<div class="ai-source">${icon('fileText', 13)}<span>${esc(str.grounded(source.title, source.by || ''))}</span></div>`;
  }
  return `<div class="ai-source">${icon('globe', 13)}<span>${esc(str.generalSource)}</span><span class="tag tag-warn">${esc(str.verifyTag)}</span></div>`;
}

function aiResolve(ai) {
  const student = currentStudent(state);
  const concept = ai.conceptKey ? findConcept(ai.conceptKey) : null;
  const classSubjects = subjectsForClass(state, student.classId);
  let subject = ai.subject;
  if (concept && classSubjects.some((s) => s.name === concept.subject)) subject = concept.subject;
  if (!classSubjects.some((s) => s.name === subject)) subject = classSubjects[0]?.name || ai.subject;
  return { concept, subject, teacher: teacherForSubject(state, student.classId, subject) };
}

function aiSourceHtml(concept, str) {
  const note = findGrounding(state.notes, concept);
  if (note) {
    return `<div class="ai-source">${icon('fileText', 13)}<span>${esc(str.grounded(note.title, note.uploadedBy))}</span></div>`;
  }
  return `<div class="ai-source warn">${icon('shield', 13)}<span>${esc(str.notGrounded)}</span><span class="tag tag-warn">${esc(str.verifyTag)}</span></div>`;
}

function aiBotHtml(m, ai, str, resolved) {
  const head = `<div class="ai-who">${icon('spark', 14)} ${esc(str.aiName)}</div>`;
  if (m.kind === 'hint' || m.kind === 'retry') {
    const concept = m.conceptKey ? findConcept(m.conceptKey) : null;
    const text = m.text || (concept ? (m.kind === 'retry' ? conceptRetry(concept, ai.lang) : conceptStep(concept, ai.lang, m.stepIndex)) : '');
    if (!text) return '';
    const sourceHtml = m.source ? aiSourceFromLesson(m.source, str) : (concept ? aiSourceHtml(concept, str) : aiSourceFromLesson(null, str));
    if (m.kind === 'retry') {
      return `<div class="ai-msg bot" data-kind="retry">${head}
        <p class="ai-lead">${esc(str.retryLead)}</p>
        <p>${esc(text)}</p>
        ${sourceHtml}
        <p class="ai-prompt">${esc(str.stepPrompt)}</p>
      </div>`;
    }
    const total = m.total || (concept ? conceptStepCount(concept) : 1);
    return `<div class="ai-msg bot" data-kind="hint">${head}
      ${m.stepIndex === 0 ? `<p class="ai-lead">${esc(str.validate)}</p>` : ''}
      <span class="ai-step-label">${esc(str.stepLabel(m.stepIndex + 1, total))}</span>
      <p>${esc(text)}</p>
      ${sourceHtml}
      <p class="ai-prompt">${esc(str.stepPrompt)}</p>
    </div>`;
  }
  if (m.kind === 'complete') {
    return `<div class="ai-msg bot" data-kind="complete">${head}<p class="ai-lead">${esc(str.complete)}</p></div>`;
  }
  if (m.kind === 'guard') {
    return `<div class="ai-msg bot" data-kind="guard">${head}<p class="ai-lead">${esc(str.guardLead)}</p><p>${esc(str.guardText)}</p></div>`;
  }
  if (m.kind === 'low') {
    return `<div class="ai-msg bot" data-kind="low">${head}<p class="ai-lead">${esc(str.lowLead)}</p><p>${esc(str.lowText(resolved.teacher))}</p><div class="ai-verify">${icon('shield', 13)}<span class="tag tag-warn">${esc(str.verifyTag)}</span></div></div>`;
  }
  if (m.kind === 'cap') {
    return `<div class="ai-msg bot" data-kind="cap">${head}<p class="ai-lead">${esc(str.capLead(AI_HINT_CAP, m.topic || resolved.concept?.topic || ''))}</p><p>${esc(str.capText)}</p></div>`;
  }
  return '';
}

function aiControlsHtml(ai, str) {
  if (ai.status !== 'await') return '';
  const concept = ai.conceptKey ? findConcept(ai.conceptKey) : null;
  const total = ai.lesson ? ai.lesson.steps.length : (concept ? conceptStepCount(concept) : 0);
  if (!total) return '';
  const last = ai.stepIndex >= total - 1;
  return `<div class="ai-controls">
    <button type="button" class="btn btn-primary btn-sm" data-action="ai-next">${icon('check', 15)} ${esc(last ? str.yesDone : str.yesNext)}</button>
    <button type="button" class="btn btn-ghost btn-sm" data-action="ai-retry">${icon('refresh', 15)} ${esc(str.notQuite)}</button>
  </div>`;
}

function aiEscalateHtml(ai, resolved, str) {
  if (ai.escalated) {
    return `<div class="ai-escalate done">${icon('checkCircle', 16)}<p>${esc(str.escalated(ai.escalateTeacher || resolved.teacher))}</p></div>`;
  }
  const show = ai.status === 'low' || ai.status === 'capped' || (ai.status === 'await' && ai.misses >= 2);
  if (!show) return '';
  return `<div class="ai-escalate">
    <div class="ai-escalate-text">
      <strong>${esc(str.escalateTitle)}</strong>
      <p>${esc(str.escalateText(resolved.teacher))}</p>
    </div>
    <button type="button" class="btn btn-primary btn-sm" data-action="ai-escalate">${icon('send', 15)} ${esc(str.escalateBtn(resolved.teacher))}</button>
  </div>`;
}

const VOICE_LOCALES = { en: 'en-IN', hg: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' };
let voiceSession = null;

function voiceStop() {
  const session = voiceSession;
  voiceSession = null;
  const btn = document.querySelector('[data-action="ai-voice"]');
  if (btn) {
    const str = aiStrings(ui.ai?.lang || 'en');
    btn.classList.remove('listening');
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', str.voiceAsk);
    btn.setAttribute('title', str.voiceAsk);
  }
  if (session) {
    try {
      session.recognition.abort();
    } catch {
      void 0;
    }
  }
}

function voiceStart() {
  const ai = ui.ai;
  if (!ai || ai.status === 'thinking') return;
  if (voiceSession) {
    voiceStop();
    return;
  }
  const str = aiStrings(ai.lang);
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    toast(str.voiceUnsupported);
    return;
  }
  let recognition;
  try {
    recognition = new Recognition();
  } catch {
    toast(str.voiceUnsupported);
    return;
  }
  const input = document.querySelector('#ai-form input[name="text"]');
  const session = {
    recognition,
    finalText: '',
    baseValue: input ? input.value.trim() : '',
  };
  recognition.lang = VOICE_LOCALES[ai.lang] || 'en-IN';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;
  const setListening = (on) => {
    const btn = document.querySelector('[data-action="ai-voice"]');
    if (!btn) return;
    btn.classList.toggle('listening', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? str.voiceStop : str.voiceAsk);
    btn.setAttribute('title', on ? str.voiceStop : str.voiceAsk);
  };
  recognition.onstart = () => {
    if (voiceSession !== session) return;
    setListening(true);
    toast(str.voiceListening);
  };
  recognition.onresult = (event) => {
    if (voiceSession !== session) return;
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (result.isFinal) session.finalText += result[0].transcript;
      else interim += result[0].transcript;
    }
    const el = document.querySelector('#ai-form input[name="text"]');
    if (el) {
      const spoken = `${session.finalText}${interim}`.trim();
      el.value = session.baseValue ? `${session.baseValue} ${spoken}`.trim() : spoken;
    }
  };
  recognition.onerror = (event) => {
    if (voiceSession !== session || event.error === 'aborted') return;
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') toast(str.voiceDenied);
    else toast(str.voiceError);
  };
  recognition.onend = () => {
    if (voiceSession !== session) return;
    voiceSession = null;
    setListening(false);
    const el = document.querySelector('#ai-form input[name="text"]');
    if (el && session.finalText.trim()) {
      el.value = session.baseValue ? `${session.baseValue} ${session.finalText.trim()}`.trim() : session.finalText.trim();
      el.focus();
    }
  };
  voiceSession = session;
  try {
    recognition.start();
    setListening(true);
  } catch {
    voiceSession = null;
    setListening(false);
    toast(str.voiceError);
  }
}

function aiSheetHtml() {
  const ai = ui.ai;
  if (!ai) return '';
  const str = aiStrings(ai.lang);
  const student = currentStudent(state);
  const subjects = subjectsForClass(state, student.classId);
  const filled = ai.messages.length > 0;
  const busy = ai.status === 'thinking';
  const resolved = aiResolve(ai);
  const thread = [`<div class="ai-msg bot welcome"><div class="ai-who">${icon('spark', 14)} ${esc(str.aiName)}</div><p>${esc(str.welcome)}</p></div>`];
  ai.messages.forEach((m) => {
    if (m.role === 'user') thread.push(`<div class="ai-msg user"><p>${esc(m.text)}</p></div>`);
    else thread.push(aiBotHtml(m, ai, str, resolved));
  });
  if (busy) {
    thread.push(`<div class="ai-msg bot thinking" data-kind="thinking"><div class="ai-who">${icon('spark', 14)} ${esc(str.aiName)}</div><p class="ai-lead">${esc(str.thinking)}</p></div>`);
  }
  const suggest = !filled
    ? `<div class="ai-suggest">${(AI_SUGGESTIONS[state.institutionType] || []).map((q) => `<button type="button" class="chip" data-action="ai-suggest" data-text="${esc(q)}">${esc(q)}</button>`).join('')}</div>`
    : '';
  const subjectRow = !filled
    ? `<div class="ai-subjects">
        <span class="ai-mini-label">${icon('book', 13)} ${esc(str.subjectLabel)}</span>
        <div class="chip-row">${subjects.map((s) => `<button type="button" class="chip ${s.name === ai.subject ? 'chip-active' : ''}" data-action="ai-subject" data-subject="${esc(s.name)}">${esc(s.name)}</button>`).join('')}</div>
      </div>`
    : '';
  return `<div class="sheet-handle"></div>
  <div class="sheet-head">
    <div>
      <h3 class="ai-title">${icon('spark', 18)} ${esc(str.aiName)}</h3>
      <p class="sheet-sub">Step-by-step help, grounded in your teacher's notes.</p>
    </div>
    <div class="row gap6">
      ${filled ? `<button type="button" class="icon-btn" data-action="ai-reset" aria-label="${esc(str.newChat)}" title="${esc(str.newChat)}">${icon('plus', 17)}</button>` : ''}
      <button type="button" class="icon-btn" data-action="close-sheet" aria-label="Close">${icon('x', 18)}</button>
    </div>
  </div>
  <div class="ai-lang-row">
    <span class="ai-mini-label">${icon('globe', 13)} ${esc(str.langLabel)}</span>
    <div class="segmented">${AI_LANGS.map((l) => `<button type="button" class="seg-btn ${ai.lang === l.key ? 'active' : ''}" data-action="ai-lang" data-lang="${l.key}">${esc(l.label)}</button>`).join('')}</div>
  </div>
  ${subjectRow}
  <div class="ai-thread" id="ai-thread">${thread.join('')}${suggest}</div>
  <div class="ai-bottom">
    ${aiControlsHtml(ai, str)}
    ${aiEscalateHtml(ai, resolved, str)}
    <form id="ai-form" class="ai-form" novalidate>
      <input type="text" name="text" placeholder="${esc(str.placeholder)}" autocomplete="off" aria-label="${esc(str.placeholder)}" ${busy ? 'disabled' : ''}>
      <button type="button" class="btn btn-ghost btn-mic" data-action="ai-voice" aria-label="${esc(str.voiceAsk)}" title="${esc(str.voiceAsk)}" aria-pressed="false" ${busy ? 'disabled' : ''}>${icon('mic', 17)}</button>
      <button type="submit" class="btn btn-primary btn-send" aria-label="Send" ${busy ? 'disabled' : ''}>${icon('send', 17)}</button>
    </form>
  </div>`;
}

async function aiAsk(text) {
  const ai = ui.ai;
  if (!ai || ai.status === 'thinking') return;
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return;
  const student = currentStudent(state);
  const cls = classById(state, student.classId);
  ai.messages.push({ role: 'user', text: clean });
  ai.misses = 0;
  ai.escalated = false;
  ai.escalateTeacher = null;
  ai.conceptKey = null;
  ai.lesson = null;
  const concept = detectConcept(state.institutionType, clean, ai.subject);
  if (concept && !aiHintAllowed(state, student.id, concept.topic)) {
    recordAiQuestion(state, concept.topic);
    ai.messages.push({ role: 'bot', kind: 'cap', topic: concept.topic });
    ai.status = 'capped';
    saveState(state);
    renderSheet();
    return;
  }
  ai.status = 'thinking';
  renderSheet();
  const subject = ai.subject;
  const teacher = teacherForSubject(state, student.classId, subject);
  const notes = state.notes
    .filter((n) => n.subject === subject)
    .slice(0, 12)
    .map((n) => ({ title: n.title, by: n.uploadedBy || teacher, excerpt: n.excerpt || '' }));
  const remote = await askGemini({
    question: clean,
    subject,
    language: ai.lang,
    institutionType: state.institutionType,
    conceptTopic: concept ? concept.topic : '',
    teacher,
    className: cls ? cls.name : '',
    notes,
  });
  if (ui.ai !== ai) return;
  const rawSteps = remote && Array.isArray(remote.steps)
    ? remote.steps.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 4)
    : [];
  const generated = rawSteps.length >= 2
    ? {
      topic: String(remote.topic || concept?.topic || 'General').trim().slice(0, 80) || 'General',
      steps: rawSteps,
      retry: String(remote.retry || '').trim() || rawSteps[0],
      source: remote.grounded === true && remote.noteTitle ? { title: String(remote.noteTitle), by: String(remote.noteBy || teacher) } : null,
    }
    : null;
  if (generated) {
    recordAiQuestion(state, generated.topic);
    ai.conceptKey = concept ? concept.key : null;
    if (!aiHintAllowed(state, student.id, generated.topic)) {
      ai.messages.push({ role: 'bot', kind: 'cap', topic: generated.topic });
      ai.status = 'capped';
      saveState(state);
      renderSheet();
      return;
    }
    useAiHint(state, student.id, generated.topic);
    ai.lesson = generated;
    ai.stepIndex = 0;
    ai.messages.push({
      role: 'bot',
      kind: 'hint',
      conceptKey: ai.conceptKey,
      stepIndex: 0,
      text: generated.steps[0],
      total: generated.steps.length,
      source: generated.source,
    });
    ai.status = 'await';
    saveState(state);
    renderSheet();
    return;
  }
  if (!concept) {
    if (guardrailHit(clean)) {
      ai.messages.push({ role: 'bot', kind: 'guard' });
      ai.status = 'guard';
      renderSheet();
      return;
    }
    ai.messages.push({ role: 'bot', kind: 'low' });
    ai.status = 'low';
    renderSheet();
    return;
  }
  recordAiQuestion(state, concept.topic);
  if (!aiHintAllowed(state, student.id, concept.topic)) {
    ai.messages.push({ role: 'bot', kind: 'cap', topic: concept.topic });
    ai.status = 'capped';
    saveState(state);
    renderSheet();
    return;
  }
  ai.conceptKey = concept.key;
  ai.stepIndex = 0;
  useAiHint(state, student.id, concept.topic);
  ai.messages.push({ role: 'bot', kind: 'hint', conceptKey: concept.key, stepIndex: 0 });
  ai.status = 'await';
  saveState(state);
  renderSheet();
}

function aiNext() {
  const ai = ui.ai;
  if (!ai || ai.status !== 'await') return;
  const concept = ai.conceptKey ? findConcept(ai.conceptKey) : null;
  const lesson = ai.lesson;
  const total = lesson ? lesson.steps.length : (concept ? conceptStepCount(concept) : 0);
  if (!total) return;
  if (ai.stepIndex >= total - 1) {
    ai.messages.push({ role: 'bot', kind: 'complete' });
    ai.status = 'done';
    return;
  }
  const student = currentStudent(state);
  const topic = lesson ? lesson.topic : concept.topic;
  if (!aiHintAllowed(state, student.id, topic)) {
    ai.messages.push({ role: 'bot', kind: 'cap', topic });
    ai.status = 'capped';
    saveState(state);
    return;
  }
  useAiHint(state, student.id, topic);
  ai.stepIndex += 1;
  const msg = { role: 'bot', kind: 'hint', conceptKey: concept ? concept.key : null, stepIndex: ai.stepIndex };
  if (lesson) {
    msg.text = lesson.steps[ai.stepIndex];
    msg.total = total;
    msg.source = lesson.source;
  }
  ai.messages.push(msg);
  saveState(state);
}

function aiRetry() {
  const ai = ui.ai;
  if (!ai || ai.status !== 'await') return;
  const concept = ai.conceptKey ? findConcept(ai.conceptKey) : null;
  const lesson = ai.lesson;
  if (!lesson && !concept) return;
  const student = currentStudent(state);
  const topic = lesson ? lesson.topic : concept.topic;
  if (!aiHintAllowed(state, student.id, topic)) {
    ai.messages.push({ role: 'bot', kind: 'cap', topic });
    ai.status = 'capped';
    saveState(state);
    return;
  }
  useAiHint(state, student.id, topic);
  ai.misses += 1;
  const msg = { role: 'bot', kind: 'retry', conceptKey: concept ? concept.key : null };
  if (lesson) {
    msg.text = lesson.retry;
    msg.source = lesson.source;
  }
  ai.messages.push(msg);
  saveState(state);
}

function aiEscalate() {
  const ai = ui.ai;
  if (!ai || ai.escalated) return;
  const summary = escalationSummary(ai);
  const resolved = aiResolve(ai);
  askDoubt(state, {
    subject: resolved.subject,
    text: summary.text,
    anonymous: true,
    source: 'ai',
    teacher: resolved.teacher,
  });
  ai.escalated = true;
  ai.escalateTeacher = resolved.teacher;
  saveState(state);
  renderView();
  toast(`Sent anonymously to ${resolved.teacher}`);
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function finishQuiz() {
  const result = completeAttempt(state, ui.quiz.assignmentId, ui.quiz.selected);
  saveState(state);
  ui.quiz = { ...ui.quiz, result };
  render();
  scrollTop();
}

function resetUiForState() {
  voiceStop();
  ui.studentTab = 'home';
  ui.teacherTab = 'home';
  ui.adminTab = 'home';
  ui.quiz = null;
  ui.sheet = null;
  ui.doubtFilter = 'open';
  ui.studentFilter = 'all';
  ui.assignDraft = defaultDraft();
  ui.newClass = null;
  ui.ai = null;
  ui.sessionClassId = null;
  ui.classTab = 'chat';
  ui.resourceFilter = 'All';
  ui.resourceImage = null;
  ui.resourceImageBusy = false;
  imageJob += 1;
}

function clearSheet() {
  voiceStop();
  ui.sheet = null;
  ui.ai = null;
  ui.newClass = null;
  ui.resourceImage = null;
  ui.resourceImageBusy = false;
  imageJob += 1;
  renderSheet();
}

function handleAction(action, target) {
  switch (action) {
    case 'open-role-sheet':
      ui.sheet = { type: 'role' };
      renderSheet();
      break;
    case 'close-sheet':
      clearSheet();
      break;
    case 'set-institution': {
      const type = target.dataset.type;
      if (!INSTITUTIONS[type] || type === state.institutionType) break;
      state = switchInstitution(state, type);
      resetUiForState();
      render();
      renderSheet();
      scrollTop();
      toast(`Switched to ${INSTITUTIONS[type].label} mode`);
      break;
    }
    case 'switch-role': {
      const role = target.dataset.role;
      const roles = roleMeta();
      if (!roles[role]) break;
      voiceStop();
      ui.role = role;
      ui.quiz = null;
      ui.ai = null;
      ui.newClass = null;
      ui.sheet = null;
      render();
      renderSheet();
      scrollTop();
      toast(`Viewing as ${roles[role].sub}`);
      break;
    }
    case 'reset-demo': {
      state = resetState();
      ui.role = 'student';
      resetUiForState();
      render();
      renderSheet();
      scrollTop();
      toast('Demo data reset');
      break;
    }
    case 'open-new-class': {
      if (ui.role !== 'admin') break;
      const inst = getInstitution(state.institutionType);
      ui.newClass = { step: 1, name: '', short: '', count: 2, subjects: defaultSubjectRows(inst) };
      ui.sheet = { type: 'new-class' };
      renderSheet();
      break;
    }
    case 'new-class-back': {
      const nc = ui.newClass;
      if (!nc) break;
      const form = document.getElementById('new-class-form');
      if (form) nc.subjects = readNewClassSubjects(form, nc);
      nc.step = 1;
      renderSheet();
      break;
    }
    case 'ai-warmup': {
      if (ui.role !== 'teacher') break;
      const assignment = createWarmupQuiz(state);
      if (!assignment) {
        toast('Warm-up quiz already ready for today');
        break;
      }
      saveState(state);
      renderView();
      toast(`${assignment.title} assigned to ${classById(state, assignment.classId)?.name || ''}`);
      break;
    }
    case 'open-note':
      if (ui.role !== 'teacher') break;
      ui.sheet = { type: 'note' };
      renderSheet();
      break;
    case 'open-resource-share': {
      if (ui.role !== 'student') break;
      imageJob += 1;
      ui.resourceImage = null;
      ui.resourceImageBusy = false;
      ui.sheet = { type: 'share-resource' };
      renderSheet();
      break;
    }
    case 'open-resource': {
      if (ui.role !== 'student') break;
      if (!sharedResourceById(state, target.dataset.id)) break;
      ui.sheet = { type: 'resource', resourceId: target.dataset.id };
      renderSheet();
      break;
    }
    case 'resource-discuss': {
      if (ui.role !== 'student') break;
      const resource = sharedResourceById(state, target.dataset.id);
      if (!resource) break;
      ui.sheet = null;
      ui.studentTab = 'community';
      ui.classTab = 'chat';
      renderSheet();
      render();
      scrollTop();
      const input = document.querySelector('#chat-form input[name="text"]');
      if (input) {
        input.value = `About your ${resource.type.toLowerCase()} "${resource.title}": `;
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
      break;
    }
    case 'resource-remove-image': {
      if (ui.role !== 'student' || !ui.sheet || ui.sheet.type !== 'share-resource') break;
      imageJob += 1;
      ui.resourceImage = null;
      ui.resourceImageBusy = false;
      const input = document.getElementById('resource-image-input');
      if (input) input.value = '';
      updateResourceImagePreview();
      break;
    }
    case 'class-tab': {
      if (ui.role !== 'student') break;
      ui.classTab = target.dataset.tab === 'resources' ? 'resources' : 'chat';
      renderView();
      scrollTop();
      break;
    }
    case 'resource-filter': {
      if (ui.role !== 'student') break;
      const filter = target.dataset.filter || 'All';
      ui.resourceFilter = ['All', ...RESOURCE_TYPES].includes(filter) ? filter : 'All';
      renderView();
      scrollTop();
      break;
    }
    case 'open-student': {
      if (ui.role !== 'admin') break;
      if (!state.classes.length) {
        toast(`Add a ${getInstitution(state.institutionType).classWord.toLowerCase()} first`);
        break;
      }
      ui.sheet = { type: 'student', classId: target.dataset.classId || state.classes[0].id };
      renderSheet();
      break;
    }
    case 'open-teacher':
      if (ui.role !== 'admin') break;
      ui.sheet = { type: 'teacher' };
      renderSheet();
      break;
    case 'delete-note': {
      if (ui.role !== 'teacher') break;
      if (!deleteNote(state, target.dataset.id)) break;
      saveState(state);
      renderView();
      toast('Note removed from AI grounding');
      break;
    }
    case 'open-session': {
      if (ui.role !== 'student' && ui.role !== 'teacher') break;
      ui.sessionClassId = ui.role === 'teacher' ? state.classes[0]?.id || null : null;
      ui.sheet = { type: 'session' };
      renderSheet();
      break;
    }
    case 'open-meet':
      ui.sheet = { type: 'meet', sessionId: target.dataset.id };
      renderSheet();
      break;
    case 'copy-meet-link': {
      const session = sessionById(state, target.dataset.id);
      if (!session) break;
      const copied = () => toast(`Meet link copied — ${meetCode(session.link)}`);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(session.link).then(copied, copied);
      } else {
        copied();
      }
      break;
    }
    case 'cancel-session': {
      if (ui.role !== 'student' && ui.role !== 'teacher') break;
      const session = sessionById(state, target.dataset.id);
      if (!session) break;
      if (ui.role === 'student' && session.createdByRole !== 'student') break;
      cancelSession(state, session.id);
      saveState(state);
      ui.sheet = null;
      renderSheet();
      render();
      toast('Session cancelled');
      break;
    }
    case 'open-ai':
      if (ui.role !== 'student') break;
      ui.ai = newAiState();
      ui.sheet = { type: 'ai' };
      renderSheet();
      break;
    case 'ai-voice':
      if (!ui.ai) break;
      voiceStart();
      break;
    case 'ai-lang':
      if (!ui.ai || !target.dataset.lang) break;
      voiceStop();
      ui.ai.lang = target.dataset.lang;
      renderSheet();
      break;
    case 'ai-subject':
      if (!ui.ai || ui.ai.messages.length || !target.dataset.subject) break;
      voiceStop();
      ui.ai.subject = target.dataset.subject;
      renderSheet();
      break;
    case 'ai-suggest':
      if (!ui.ai) break;
      voiceStop();
      aiAsk(target.dataset.text || '');
      renderSheet();
      break;
    case 'ai-next':
      aiNext();
      renderSheet();
      break;
    case 'ai-retry':
      aiRetry();
      renderSheet();
      break;
    case 'ai-escalate':
      aiEscalate();
      renderSheet();
      break;
    case 'ai-reset':
      if (!ui.ai) break;
      voiceStop();
      ui.ai = newAiState();
      renderSheet();
      break;
    case 'practice-mistakes': {
      if (ui.role !== 'student') break;
      const assignment = practiceMistakes(state);
      if (!assignment) {
        toast('No mistakes to revise right now');
        break;
      }
      saveState(state);
      ui.quiz = { assignmentId: assignment.id, index: 0, selected: [], result: null };
      render();
      scrollTop();
      break;
    }
    case 'go-tab': {
      const tab = target.dataset.tab;
      if (!tab) break;
      if (ui.role === 'student') ui.studentTab = tab;
      if (ui.role === 'teacher') ui.teacherTab = tab;
      if (ui.role === 'admin') ui.adminTab = tab;
      ui.quiz = null;
      render();
      scrollTop();
      break;
    }
    case 'start-assignment': {
      const id = target.dataset.id;
      const assignment = state.assignments.find((a) => a.id === id);
      if (!assignment) break;
      ui.quiz = { assignmentId: id, index: 0, selected: [], result: null };
      render();
      scrollTop();
      break;
    }
    case 'quiz-select': {
      if (!ui.quiz || ui.quiz.result) break;
      const index = Number(target.dataset.index);
      if (ui.quiz.selected[ui.quiz.index] !== undefined) break;
      ui.quiz.selected[ui.quiz.index] = index;
      render();
      break;
    }
    case 'quiz-next': {
      if (!ui.quiz) break;
      const assignment = state.assignments.find((a) => a.id === ui.quiz.assignmentId);
      if (!assignment) break;
      if (ui.quiz.selected[ui.quiz.index] === undefined) break;
      if (ui.quiz.index >= assignment.questionIds.length - 1) {
        finishQuiz();
      } else {
        ui.quiz.index += 1;
        render();
        scrollTop();
      }
      break;
    }
    case 'quiz-exit': {
      const wasDone = Boolean(ui.quiz && ui.quiz.result);
      ui.quiz = null;
      if (wasDone) ui.studentTab = 'home';
      render();
      scrollTop();
      break;
    }
    case 'quiz-done': {
      ui.quiz = null;
      ui.studentTab = 'home';
      render();
      scrollTop();
      break;
    }
    case 'open-ask':
      ui.sheet = { type: 'ask' };
      renderSheet();
      break;
    case 'open-answer':
      ui.sheet = { type: 'answer', doubtId: target.dataset.id };
      renderSheet();
      break;
    case 'quick-reply': {
      const field = document.querySelector('#answer-form textarea');
      if (!field) break;
      field.value = target.dataset.text || '';
      field.focus();
      break;
    }
    case 'teacher-doubt-filter':
      ui.doubtFilter = target.dataset.filter;
      renderView();
      break;
    case 'teacher-student-filter':
      ui.studentFilter = target.dataset.filter;
      renderView();
      break;
    case 'invite-teacher':
      toast(`Invite link copied for ${target.dataset.name || 'teacher'} (demo)`);
      break;
    default:
      break;
  }
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  handleAction(target.dataset.action, target);
});

document.addEventListener('change', (event) => {
  const countEl = event.target.closest('[data-newclass-count]');
  if (countEl && ui.newClass) {
    const nc = ui.newClass;
    const form = document.getElementById('new-class-form');
    if (form) nc.subjects = readNewClassSubjects(form, nc);
    const inst = getInstitution(state.institutionType);
    nc.count = Math.min(6, Math.max(1, Number(countEl.value) || 1));
    while (nc.subjects.length < nc.count) nc.subjects.push({ name: '', teacher: inst.teacher.name });
    renderSheet();
    return;
  }
  const sessionClassEl = event.target.closest('[data-session-class]');
  if (sessionClassEl) {
    ui.sessionClassId = sessionClassEl.value;
    renderSheet();
    return;
  }
  const imageInput = event.target.closest('#resource-image-input');
  if (imageInput) {
    const file = imageInput.files && imageInput.files[0] ? imageInput.files[0] : null;
    const job = ++imageJob;
    ui.resourceImage = null;
    ui.resourceImageBusy = Boolean(file);
    showResourceError('');
    updateResourceImagePreview();
    if (!file) {
      ui.resourceImageBusy = false;
      updateResourceImagePreview();
      return;
    }
    readDiagramFile(file).then((img) => {
      if (job !== imageJob) return;
      ui.resourceImage = img;
    }).catch((err) => {
      if (job !== imageJob) return;
      showResourceError(err && err.message ? err.message : 'Could not use that image.');
      if (imageInput.isConnected) imageInput.value = '';
    }).finally(() => {
      if (job !== imageJob) return;
      ui.resourceImageBusy = false;
      if (ui.sheet && ui.sheet.type === 'share-resource') updateResourceImagePreview();
    });
    return;
  }
  const target = event.target.closest('[data-draft]');
  if (!target) return;
  const key = target.dataset.draft;
  ui.assignDraft[key] = key === 'count' ? Number(target.value) : target.value;
  if (key === 'classId') {
    ui.assignDraft.subject = subjectsForClass(state, ui.assignDraft.classId)[0]?.name || ui.assignDraft.subject;
    ui.assignDraft.topic = 'Mixed';
  }
  if (key === 'subject') ui.assignDraft.topic = 'Mixed';
  renderView();
});

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.id === 'chat-form') {
    event.preventDefault();
    if (ui.role !== 'student') return;
    const input = form.querySelector('input[name="text"]');
    const result = addChatMessage(state, input ? input.value : '');
    if (result.error) {
      toast(result.error);
      if (input) input.focus();
      return;
    }
    saveState(state);
    renderView();
    const nextInput = document.querySelector('#chat-form input[name="text"]');
    if (nextInput) nextInput.focus();
    return;
  }

  if (form.id === 'share-resource-form') {
    event.preventDefault();
    if (ui.role !== 'student') return;
    if (ui.resourceImageBusy) {
      showResourceError('Wait for the image to finish processing.');
      return;
    }
    const data = new FormData(form);
    const result = addSharedResource(state, {
      type: String(data.get('type') || ''),
      subject: String(data.get('subject') || ''),
      title: String(data.get('title') || ''),
      content: String(data.get('content') || ''),
      image: ui.resourceImage ? ui.resourceImage.dataUrl : null,
      fileName: ui.resourceImage ? ui.resourceImage.fileName : null,
    });
    if (result.error) {
      showResourceError(result.error);
      const titleEl = form.querySelector('input[name="title"]');
      if (titleEl && !titleEl.value.trim()) titleEl.focus();
      else if (result.error === 'Add a diagram image to share.') {
        const fileEl = form.querySelector('#resource-image-input');
        if (fileEl) fileEl.focus();
      }
      return;
    }
    const student = currentStudent(state);
    const cls = classById(state, student.classId);
    saveState(state);
    clearSheet();
    ui.studentTab = 'community';
    ui.classTab = 'resources';
    ui.resourceFilter = 'All';
    render();
    scrollTop();
    toast(`Shared with ${cls?.name || 'your class'}`);
    return;
  }

  if (form.id === 'ask-form') {
    event.preventDefault();
    const data = new FormData(form);
    const inst = getInstitution(state.institutionType);
    const student = currentStudent(state);
    const subjects = subjectsForClass(state, student.classId);
    const text = String(data.get('text') || '').trim();
    if (!text) return;
    const subject = String(data.get('subject') || subjects[0]?.name || inst.subjects[0]);
    askDoubt(state, { subject, text });
    saveState(state);
    ui.sheet = null;
    renderSheet();
    ui.studentTab = 'doubts';
    render();
    scrollTop();
    toast(`Doubt sent to ${teacherForSubject(state, student.classId, subject)}`);
    return;
  }

  if (form.id === 'answer-form') {
    event.preventDefault();
    const data = new FormData(form);
    const text = String(data.get('answer') || '').trim();
    if (!text || !ui.sheet) return;
    answerDoubt(state, ui.sheet.doubtId, text);
    saveState(state);
    ui.sheet = null;
    renderSheet();
    renderView();
    toast('Reply sent to the student');
    return;
  }

  if (form.id === 'ai-form') {
    event.preventDefault();
    if (!ui.ai) return;
    voiceStop();
    const input = form.querySelector('input[name="text"]');
    aiAsk(input ? input.value : '');
    renderSheet();
    const nextInput = document.querySelector('#ai-form input');
    if (nextInput) nextInput.focus();
    return;
  }

  if (form.id === 'new-class-form') {
    event.preventDefault();
    const nc = ui.newClass;
    if (!nc) return;
    const showErr = (msg) => {
      const errEl = form.querySelector('#new-class-error');
      if (errEl) {
        errEl.textContent = msg;
        errEl.hidden = false;
      }
    };
    if (nc.step === 1) {
      const data = new FormData(form);
      const basics = cleanClassBasics(state, { name: String(data.get('name') || ''), short: String(data.get('short') || '') });
      if (basics.error) {
        showErr(basics.error);
        const nameInput = form.querySelector('input[name="name"]');
        if (nameInput) nameInput.focus();
        return;
      }
      nc.name = basics.name;
      nc.short = basics.short;
      nc.step = 2;
      nc.count = Math.min(6, Math.max(1, Number(nc.count) || 2));
      renderSheet();
      const first = document.querySelector('#new-class-form input[name="subject-0"]');
      if (first) window.setTimeout(() => first.focus(), 60);
      return;
    }
    const subjects = [];
    for (let i = 0; i < nc.count; i += 1) {
      const nameEl = form.querySelector(`[name="subject-${i}"]`);
      const teacherEl = form.querySelector(`[name="teacher-${i}"]`);
      subjects.push({ name: nameEl ? nameEl.value : '', teacher: teacherEl ? teacherEl.value : '' });
    }
    const result = createClass(state, { name: nc.name, short: nc.short, subjects });
    if (result.error) {
      showErr(result.error);
      const empty = [...form.querySelectorAll('input[name^="subject-"]')].find((el) => !el.value.trim());
      if (empty) empty.focus();
      return;
    }
    saveState(state);
    ui.sheet = null;
    ui.newClass = null;
    renderSheet();
    ui.adminTab = 'classes';
    render();
    scrollTop();
    const count = result.cls.subjects.length;
    toast(`${result.cls.name} added with ${count} subject${count === 1 ? '' : 's'}`);
    return;
  }

  if (form.id === 'student-form') {
    event.preventDefault();
    if (ui.role !== 'admin') return;
    const showErr = (msg) => {
      const errEl = form.querySelector('#student-error');
      if (errEl) {
        errEl.textContent = msg;
        errEl.hidden = false;
      }
    };
    const data = new FormData(form);
    const result = addStudent(state, {
      name: String(data.get('name') || ''),
      classId: String(data.get('classId') || ''),
      roll: String(data.get('roll') || ''),
    });
    if (result.error) {
      showErr(result.error);
      const nameEl = form.querySelector('input[name="name"]');
      if (nameEl && !nameEl.value.trim()) nameEl.focus();
      return;
    }
    saveState(state);
    ui.sheet = null;
    renderSheet();
    render();
    toast(`${result.student.name} added to ${result.cls.name}`);
    return;
  }

  if (form.id === 'teacher-form') {
    event.preventDefault();
    if (ui.role !== 'admin') return;
    const showErr = (msg) => {
      const errEl = form.querySelector('#teacher-error');
      if (errEl) {
        errEl.textContent = msg;
        errEl.hidden = false;
      }
    };
    const data = new FormData(form);
    const result = addTeacher(state, {
      name: String(data.get('name') || ''),
      subject: String(data.get('subject') || ''),
      classes: String(data.get('classes') || ''),
    });
    if (result.error) {
      showErr(result.error);
      const nameEl = form.querySelector('input[name="name"]');
      if (nameEl && !nameEl.value.trim()) nameEl.focus();
      return;
    }
    saveState(state);
    ui.sheet = null;
    renderSheet();
    ui.adminTab = 'teachers';
    render();
    toast(`${result.teacher.name} added to Team`);
    return;
  }

  if (form.id === 'note-form') {
    event.preventDefault();
    const data = new FormData(form);
    const fileInput = form.querySelector('input[type="file"]');
    const file = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
    let title = String(data.get('title') || '').trim();
    let kind = String(data.get('kind') || 'Notes');
    let excerpt = String(data.get('excerpt') || '').trim();
    let fileName = null;
    if (file) {
      fileName = file.name;
      if (!title) title = file.name.replace(/\.[^.]+$/, '');
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (ext === 'pdf') kind = 'PDF';
      else if (ext === 'ppt' || ext === 'pptx') kind = 'Slides';
      else if (ext === 'txt' || ext === 'md') kind = 'Notes';
      if (!excerpt && (ext === 'txt' || ext === 'md' || (file.type || '').startsWith('text/'))) {
        try {
          excerpt = (await file.text()).slice(0, 800);
        } catch {
          excerpt = '';
        }
      }
      if (!excerpt) excerpt = `Uploaded file: ${file.name}`;
    }
    const showErr = (msg) => {
      const errEl = form.querySelector('#note-error');
      if (errEl) {
        errEl.textContent = msg;
        errEl.hidden = false;
      }
    };
    if (!title && !file) {
      showErr('Add a title or choose a file.');
      const titleEl = form.querySelector('input[name="title"]');
      if (titleEl) titleEl.focus();
      return;
    }
    const result = addNote(state, { subject: String(data.get('subject') || ''), title, kind, excerpt, fileName });
    if (result.error) {
      showErr(result.error);
      return;
    }
    saveState(state);
    ui.sheet = null;
    renderSheet();
    renderView();
    toast('Note added to AI grounding');
    return;
  }

  if (form.id === 'session-form') {
    event.preventDefault();
    const data = new FormData(form);
    const role = ui.role === 'teacher' ? 'teacher' : 'student';
    const student = currentStudent(state);
    const classId = role === 'student'
      ? student.classId
      : String(data.get('classId') || ui.sessionClassId || state.classes[0]?.id || '');
    const result = scheduleSession(state, {
      classId,
      subject: String(data.get('subject') || ''),
      topic: String(data.get('topic') || ''),
      date: String(data.get('date') || ''),
      time: String(data.get('time') || ''),
      duration: Number(data.get('duration')) || 45,
      note: String(data.get('note') || ''),
      role,
    });
    if (result.error) {
      const errEl = form.querySelector('#session-error');
      if (errEl) {
        errEl.textContent = result.error;
        errEl.hidden = false;
      }
      const topicEl = form.querySelector('input[name="topic"]');
      if (topicEl && !topicEl.value.trim()) topicEl.focus();
      return;
    }
    saveState(state);
    ui.sheet = null;
    renderSheet();
    render();
    scrollTop();
    toast(role === 'student' ? 'Doubt session scheduled — Meet link ready' : 'Doubt session scheduled with Google Meet');
    return;
  }

  if (form.id === 'assign-form') {
    event.preventDefault();
    const inst = getInstitution(state.institutionType);
    const draft = ui.assignDraft;
    const classId = state.classes.some((c) => c.id === draft.classId) ? draft.classId : state.classes[0]?.id;
    if (!classId) {
      toast(`Add a ${inst.classWord.toLowerCase()} first`);
      return;
    }
    const allowed = subjectsForClass(state, classId).map((s) => s.name);
    const subject = allowed.includes(draft.subject) ? draft.subject : allowed[0] || inst.subjects[0];
    const validTopic = draft.topic === 'Mixed' || topicsFor(state.institutionType, classId, subject).includes(draft.topic);
    const assignment = assignPractice(state, {
      classId,
      subject,
      topic: validTopic ? draft.topic : 'Mixed',
      count: Number(draft.count) || 5,
      due: draft.due,
    });
    if (!assignment) {
      toast(`No ${subject} questions available yet`);
      return;
    }
    saveState(state);
    draft.classId = classId;
    draft.subject = subject;
    ui.assignDraft.topic = 'Mixed';
    render();
    scrollTop();
    toast(`${assignment.title} assigned to ${classById(state, assignment.classId)?.name || ''}`);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && ui.sheet) clearSheet();
});

render();
renderSheet();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
