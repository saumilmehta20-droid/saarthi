import {
  INSTITUTIONS,
  QUESTION_BY_ID,
  QUESTION_BANK,
  createSeedState,
  createCommunitySeed,
  questionsFor,
  topicsFor,
  getInstitution,
  teacherNamesFor,
  makeMeetLink,
  localDay,
} from './data.js';

const STORAGE_KEY = 'saarthi-data-v2';
const LEGACY_KEY = 'saarthi-data-v1';

function freshDb() {
  return {
    version: 2,
    active: 'school',
    states: {
      school: createSeedState('school'),
      college: createSeedState('college'),
    },
  };
}

function migrateLegacy(old) {
  const schoolSeed = createSeedState('school');
  return {
    ...schoolSeed,
    school: {
      ...schoolSeed.school,
      baselineGraded: old.school?.baselineGraded ?? schoolSeed.school.baselineGraded,
      baselineAnswered: old.school?.baselineAnswered ?? schoolSeed.school.baselineAnswered,
    },
    currentStudentId: old.currentStudentId || 'st1',
    students: Array.isArray(old.students) ? old.students : schoolSeed.students,
    assignments: Array.isArray(old.assignments) ? old.assignments : schoolSeed.assignments,
    attempts: Array.isArray(old.attempts) ? old.attempts : schoolSeed.attempts,
    doubts: Array.isArray(old.doubts) ? old.doubts : schoolSeed.doubts,
  };
}

function normalizeState(state) {
  if (!state || typeof state !== 'object') return state;
  const inst = getInstitution(state.institutionType);
  if (!Array.isArray(state.classes)) state.classes = [];
  if (!Array.isArray(state.students)) state.students = [];
  if (!Array.isArray(state.assignments)) state.assignments = [];
  if (!Array.isArray(state.teachers)) state.teachers = [];
  if (!Array.isArray(state.attempts)) state.attempts = [];
  if (!Array.isArray(state.doubts)) state.doubts = [];
  if (!Array.isArray(state.mistakes)) {
    state.mistakes = [];
  } else {
    state.mistakes = state.mistakes.filter((m) => m && typeof m === 'object' && m.studentId && QUESTION_BY_ID[m.questionId]);
    state.mistakes.forEach((m) => {
      if (!Number.isFinite(m.wrongCount) || m.wrongCount < 1) m.wrongCount = 1;
      if (typeof m.resolved !== 'boolean') m.resolved = false;
      if (m.firstAt === undefined) m.firstAt = m.lastAt || Date.now();
      if (m.lastAt === undefined) m.lastAt = m.firstAt;
      if (m.resolvedAt === undefined) m.resolvedAt = null;
    });
  }
  if (!Array.isArray(state.chatMessages) || !Array.isArray(state.sharedResources)) {
    const seed = createCommunitySeed(state.institutionType, state.students, Date.now());
    if (!Array.isArray(state.chatMessages)) state.chatMessages = seed.chatMessages;
    if (!Array.isArray(state.sharedResources)) state.sharedResources = seed.sharedResources;
  }
  state.chatMessages = state.chatMessages.filter((m) => m && typeof m === 'object' && m.classId && m.studentId && typeof m.text === 'string');
  state.sharedResources = state.sharedResources.filter((r) => r && typeof r === 'object' && r.id && r.classId && r.studentId);
  state.classes.forEach((c) => {
    if (!Array.isArray(c.subjects) || !c.subjects.length) {
      c.subjects = inst.subjects.map((name) => ({ name, teacher: inst.teacher.name }));
    } else {
      c.subjects = c.subjects
        .filter((s) => s && s.name)
        .map((s) => ({ name: String(s.name), teacher: s.teacher || inst.teacher.name }));
    }
  });
  state.doubts.forEach((d) => {
    if (typeof d.anonymous !== 'boolean') d.anonymous = false;
    if (!d.source) d.source = 'student';
    if (!d.teacher) {
      const student = state.students.find((s) => s.id === d.studentId);
      d.teacher = teacherForSubject(state, student?.classId, d.subject);
    }
  });
  if (!Array.isArray(state.notes)) state.notes = createSeedState(state.institutionType).notes;
  if (!Array.isArray(state.sessions)) state.sessions = createSeedState(state.institutionType).sessions;
  state.sessions.forEach((s) => {
    if (!s.link) s.link = makeMeetLink();
  });
  if (!state.aiStats || typeof state.aiStats !== 'object') {
    state.aiStats = { day: localDay(), byTopic: {} };
  }
  if (!state.aiStats.byTopic) state.aiStats.byTopic = {};
  if (!state.aiUsage || typeof state.aiUsage !== 'object') state.aiUsage = {};
  return state;
}

function readDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 2 && parsed.states && parsed.states[parsed.active] && INSTITUTIONS[parsed.active]) {
        if (!parsed.states.school) parsed.states.school = createSeedState('school');
        if (!parsed.states.college) parsed.states.college = createSeedState('college');
        normalizeState(parsed.states.school);
        normalizeState(parsed.states.college);
        return parsed;
      }
    }
  } catch {
    void 0;
  }

  let legacy = null;
  try {
    const rawLegacy = localStorage.getItem(LEGACY_KEY);
    if (rawLegacy) {
      const old = JSON.parse(rawLegacy);
      if (old && old.version === 1 && Array.isArray(old.students)) legacy = migrateLegacy(old);
    }
  } catch {
    void 0;
  }

  const fresh = freshDb();
  if (legacy) fresh.states.school = legacy;
  return fresh;
}

let db = readDb();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    void 0;
  }
}

export function loadState() {
  return db.states[db.active] || db.states.school;
}

export function saveState(state) {
  db.active = state.institutionType;
  db.states[state.institutionType] = state;
  persist();
}

export function switchInstitution(state, type) {
  if (!INSTITUTIONS[type] || type === state.institutionType) return state;
  db.states[state.institutionType] = state;
  db.active = type;
  if (!db.states[type]) db.states[type] = createSeedState(type);
  persist();
  return db.states[type];
}

export function resetState() {
  const type = db.active;
  const fresh = createSeedState(type);
  db.states[type] = fresh;
  persist();
  return fresh;
}

export function classById(state, id) {
  return state.classes.find((c) => c.id === id);
}

export function getStudent(state, id) {
  return state.students.find((s) => s.id === id);
}

export function currentStudent(state) {
  return getStudent(state, state.currentStudentId);
}

export function questionsOf(assignment) {
  return assignment.questionIds.map((id) => QUESTION_BY_ID[id]).filter(Boolean);
}

export function assignmentsForClass(state, classId, studentId = null) {
  return state.assignments.filter((a) => a.classId === classId && (!a.personalFor || a.personalFor === studentId));
}

export function subjectsForClass(state, classId) {
  const cls = state.classes.find((c) => c.id === classId);
  if (cls && Array.isArray(cls.subjects) && cls.subjects.length) return cls.subjects;
  const inst = getInstitution(state.institutionType);
  return inst.subjects.map((name) => ({ name, teacher: inst.teacher.name }));
}

export function subjectNamesForClass(state, classId) {
  return subjectsForClass(state, classId).map((s) => s.name);
}

export function teacherForSubject(state, classId, subject) {
  const found = subjectsForClass(state, classId).find((s) => s.name === subject);
  return found ? found.teacher : getInstitution(state.institutionType).teacher.name;
}

function autoShort(name) {
  const classMatch = name.match(/^class\s+(.+)$/i);
  if (classMatch) return classMatch[1].slice(0, 16);
  const semMatch = name.match(/^(.+?)\s*[—–-]?\s*sem(?:ester)?\s*(\d+)$/i);
  if (semMatch) return `${semMatch[1].trim()} · S${semMatch[2]}`.slice(0, 18);
  return name.slice(0, 14);
}

export function cleanClassBasics(state, { name, short }) {
  const inst = getInstitution(state.institutionType);
  const word = inst.classWord.toLowerCase();
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
  if (!cleanName) return { error: `Enter a name for the new ${word}.` };
  if (cleanName.length > 40) return { error: 'Name is too long (max 40 characters).' };
  if (state.classes.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
    return { error: `A ${word} with this name already exists.` };
  }
  const cleanShort = String(short || '').trim() || autoShort(cleanName);
  return { name: cleanName, short: cleanShort.slice(0, 18) };
}

export function normalizeClassSubjects(state, subjects) {
  const inst = getInstitution(state.institutionType);
  if (!Array.isArray(subjects) || !subjects.length) {
    return { subjects: inst.subjects.map((name) => ({ name, teacher: inst.teacher.name })) };
  }
  if (subjects.length > 6) return { error: 'You can add up to 6 subjects.' };
  const out = [];
  const seen = new Set();
  for (let i = 0; i < subjects.length; i += 1) {
    const raw = subjects[i] || {};
    const sname = String(raw.name || '').trim().replace(/\s+/g, ' ');
    if (!sname) return { error: `Enter a name for subject ${i + 1}.` };
    if (sname.length > 30) return { error: 'Subject name is too long (max 30 characters).' };
    if (seen.has(sname.toLowerCase())) return { error: `"${sname}" is added twice.` };
    seen.add(sname.toLowerCase());
    const teacher = String(raw.teacher || '').trim().replace(/\s+/g, ' ') || inst.teacher.name;
    if (teacher.length > 40) return { error: 'Teacher name is too long (max 40 characters).' };
    out.push({ name: sname, teacher });
  }
  return { subjects: out };
}

export function createClass(state, { name, short, subjects }) {
  const basics = cleanClassBasics(state, { name, short });
  if (basics.error) return { error: basics.error };
  const norm = normalizeClassSubjects(state, subjects);
  if (norm.error) return { error: norm.error };
  let id;
  do {
    id = `c-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
  } while (state.classes.some((c) => c.id === id));
  const cls = { id, name: basics.name, short: basics.short, subjects: norm.subjects };
  state.classes.push(cls);
  return { cls };
}

export function teamFor(state) {
  const inst = getInstitution(state.institutionType);
  return [...inst.teachers, ...(Array.isArray(state.teachers) ? state.teachers : [])];
}

export function addStudent(state, { name, classId, roll }) {
  const inst = getInstitution(state.institutionType);
  const word = inst.classWord.toLowerCase();
  const cls = state.classes.find((c) => c.id === classId);
  if (!cls) return { error: `Choose a ${word}.` };
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
  if (!cleanName) return { error: 'Enter the student\'s name.' };
  if (cleanName.length > 40) return { error: 'Name is too long (max 40 characters).' };
  if (state.students.some((s) => s.classId === classId && s.name.toLowerCase() === cleanName.toLowerCase())) {
    return { error: `${cleanName} is already in ${cls.name}.` };
  }
  let rollNo = null;
  const rawRoll = String(roll ?? '').trim();
  if (rawRoll) {
    const n = Number(rawRoll);
    if (!Number.isInteger(n) || n < 1 || n > 999) return { error: 'Enter a roll number between 1 and 999.' };
    if (state.students.some((s) => s.classId === classId && Number(s.roll) === n)) {
      return { error: `Roll ${n} is already taken in ${cls.name}.` };
    }
    rollNo = n;
  } else {
    rollNo = state.students.filter((s) => s.classId === classId).reduce((max, s) => Math.max(max, Number(s.roll) || 0), 0) + 1;
  }
  let id;
  do {
    id = `st-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
  } while (state.students.some((s) => s.id === id));
  const subjects = subjectsForClass(state, classId);
  const mastery = {};
  subjects.forEach((s) => { mastery[s.name] = 0; });
  const student = {
    id,
    name: cleanName,
    classId,
    roll: rollNo,
    accuracy: 0,
    solved: 0,
    lastActiveDays: 0,
    weakTopic: '',
    mastery,
    xp: 0,
    streak: 0,
    lastPracticeDay: todayISO(),
  };
  state.students.push(student);
  return { student, cls };
}

export function addTeacher(state, { name, subject, classes }) {
  const inst = getInstitution(state.institutionType);
  const word = inst.teacherWord.toLowerCase();
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
  if (!cleanName) return { error: `Enter the ${word}'s name.` };
  if (cleanName.length > 40) return { error: 'Name is too long (max 40 characters).' };
  if (!Array.isArray(state.teachers)) state.teachers = [];
  const existing = teacherNamesFor(state.institutionType, state.teachers).map((n) => n.toLowerCase());
  if (existing.includes(cleanName.toLowerCase())) return { error: `${cleanName} is already on the team.` };
  const cleanSubject = String(subject || '').trim().replace(/\s+/g, ' ');
  if (!cleanSubject) return { error: 'Add at least one subject.' };
  if (cleanSubject.length > 60) return { error: 'Subject is too long (max 60 characters).' };
  const cleanClasses = String(classes || '').trim().replace(/\s+/g, ' ').slice(0, 60) || 'Not assigned yet';
  let id;
  do {
    id = `t-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
  } while (state.teachers.some((t) => t.id === id));
  const teacher = { id, name: cleanName, subject: cleanSubject, classes: cleanClasses, active: false };
  state.teachers.push(teacher);
  return { teacher };
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function completeAttempt(state, assignmentId, selected) {
  const assignment = state.assignments.find((a) => a.id === assignmentId);
  const student = currentStudent(state);
  const questions = questionsOf(assignment);
  const weakSet = new Set();
  let score = 0;
  const at = Date.now();
  if (!Array.isArray(state.mistakes)) state.mistakes = [];

  questions.forEach((q, i) => {
    const correct = selected[i] === q.answer;
    if (correct) score += 1;
    else weakSet.add(q.topic);
    const existing = state.mistakes.find((m) => m.studentId === student.id && m.questionId === q.id);
    if (correct) {
      if (existing && !existing.resolved) {
        existing.resolved = true;
        existing.resolvedAt = at;
      }
      return;
    }
    if (existing) {
      existing.resolved = false;
      existing.resolvedAt = null;
      existing.wrongCount = existing.wrongCount + 1;
      existing.chosen = selected[i];
      existing.lastAt = at;
      existing.classId = assignment.classId;
      existing.subject = q.subject;
      existing.topic = q.topic;
      existing.assignmentId = assignment.id;
      existing.assignmentTitle = assignment.title;
    } else {
      state.mistakes.push({
        studentId: student.id,
        questionId: q.id,
        classId: assignment.classId,
        subject: q.subject,
        topic: q.topic,
        chosen: selected[i],
        wrongCount: 1,
        firstAt: at,
        lastAt: at,
        resolved: false,
        resolvedAt: null,
        assignmentId: assignment.id,
        assignmentTitle: assignment.title,
      });
    }
  });

  const total = questions.length;
  const pct = Math.round((score / total) * 100);
  const weakTopics = [...weakSet];
  const xpGained = score * 10;

  const solved = student.solved || 0;
  student.accuracy = Math.round((student.accuracy * solved + pct) / (solved + 1));
  student.solved = solved + 1;
  if (assignment.subject !== 'Revision') {
    student.mastery[assignment.subject] = Math.round(((student.mastery[assignment.subject] ?? pct) * 3 + pct) / 4);
  }
  student.xp = (student.xp || 0) + xpGained;
  student.lastActiveDays = 0;

  const today = todayISO();
  const streakGrew = student.lastPracticeDay !== today;
  if (streakGrew) {
    student.streak = (student.streak || 0) + 1;
    student.lastPracticeDay = today;
  }

  if (weakTopics.length) student.weakTopic = weakTopics[0];
  else if (student.weakTopic && assignment.questionIds.some((id) => QUESTION_BY_ID[id]?.topic === student.weakTopic)) student.weakTopic = null;

  assignment.attempts[student.id] = { score, total, pct, at };
  state.attempts.push({
    id: `att-${at}`,
    assignmentId,
    studentId: student.id,
    score,
    total,
    pct,
    weakTopics,
    at,
    title: assignment.title,
    subject: assignment.subject,
  });

  return { assignment, questions, answers: selected, score, total, pct, weakTopics, xpGained, streakGrew, student };
}

export function activeMistakes(state, studentId = currentStudent(state).id) {
  if (!Array.isArray(state.mistakes)) return [];
  return state.mistakes
    .filter((m) => m.studentId === studentId && !m.resolved && QUESTION_BY_ID[m.questionId])
    .sort((a, b) => b.wrongCount - a.wrongCount || b.lastAt - a.lastAt);
}

export function resolvedMistakeCount(state, studentId = currentStudent(state).id) {
  if (!Array.isArray(state.mistakes)) return 0;
  return state.mistakes.filter((m) => m.studentId === studentId && m.resolved && QUESTION_BY_ID[m.questionId]).length;
}

export function practiceMistakes(state) {
  const student = currentStudent(state);
  const active = activeMistakes(state, student.id).slice(0, 10);
  if (!active.length) return null;
  const inst = getInstitution(state.institutionType);
  const questionIds = active.map((m) => m.questionId);
  const cls = classById(state, student.classId);
  state.assignments = state.assignments.filter((a) => !(a.personalFor === student.id && a.revision));
  let id;
  do {
    id = `rev-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
  } while (state.assignments.some((a) => a.id === id));
  const assignment = {
    id,
    classId: student.classId,
    subject: 'Revision',
    topic: 'Mixed',
    title: 'Mistake notebook revision',
    questionIds,
    due: 'Today',
    assignedBy: 'Saarthi',
    createdAt: Date.now(),
    attempts: {},
    personalFor: student.id,
    revision: true,
    revisionClass: cls ? cls.name : inst.name,
  };
  state.assignments.unshift(assignment);
  return assignment;
}

export function askDoubt(state, { subject, text, anonymous = false, source = 'student', teacher = null }) {
  const student = currentStudent(state);
  const doubt = {
    id: `d-${Date.now()}`,
    studentId: student.id,
    classId: student.classId,
    subject,
    text,
    status: 'open',
    createdAt: Date.now(),
    answer: null,
    answeredBy: null,
    answeredAt: null,
    teacher: teacher || teacherForSubject(state, student.classId, subject),
    anonymous: Boolean(anonymous),
    source,
  };
  state.doubts.unshift(doubt);
  return doubt;
}

export function answerDoubt(state, doubtId, answer) {
  const doubt = state.doubts.find((d) => d.id === doubtId);
  if (!doubt) return null;
  doubt.answer = answer;
  doubt.answeredBy = getInstitution(state.institutionType).teacher.name;
  doubt.answeredAt = Date.now();
  doubt.status = 'answered';
  return doubt;
}

export function assignPractice(state, { classId, subject, topic, count, due, warmup = false }) {
  const inst = getInstitution(state.institutionType);
  const pool = questionsFor(state.institutionType, classId, subject);
  if (!pool.length) return null;

  let picked;
  if (topic === 'Mixed' || !pool.some((q) => q.topic === topic)) {
    picked = shuffle(pool).slice(0, count);
  } else {
    const topicQs = shuffle(pool.filter((q) => q.topic === topic));
    const rest = shuffle(pool.filter((q) => q.topic !== topic));
    picked = [...topicQs, ...rest].slice(0, count);
  }

  const effectiveTopic = topic === 'Mixed' || !pool.some((q) => q.topic === topic) ? 'Mixed' : topic;
  const title = warmup && effectiveTopic !== 'Mixed'
    ? `${effectiveTopic} — Warm-up Quiz`
    : effectiveTopic === 'Mixed' ? `${subject} — Mixed Revision` : `${effectiveTopic} — Practice Set`;
  const assignment = {
    id: `a-${Date.now()}`,
    classId,
    subject,
    topic: effectiveTopic,
    title,
    questionIds: picked.map((q) => q.id),
    due,
    assignedBy: inst.teacher.name,
    createdAt: Date.now(),
    attempts: {},
    warmup: Boolean(warmup),
  };
  state.assignments.unshift(assignment);
  return assignment;
}

export function addNote(state, { subject, title, kind = 'Notes', excerpt = '', fileName = null }) {
  const inst = getInstitution(state.institutionType);
  const cleanTitle = String(title || '').trim().replace(/\s+/g, ' ');
  const cleanSubject = String(subject || '').trim();
  if (!cleanSubject) return { error: 'Pick a subject for this note.' };
  if (!cleanTitle) return { error: 'Add a title for this note.' };
  if (cleanTitle.length > 60) return { error: 'Title is too long (max 60 characters).' };
  const kinds = ['PDF', 'Slides', 'Notes'];
  const cleanKind = kinds.includes(kind) ? kind : 'Notes';
  const cleanExcerpt = String(excerpt || '').trim().slice(0, 800);
  let id;
  do {
    id = `note-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  } while (state.notes.some((n) => n.id === id));
  const note = {
    id,
    subject: cleanSubject,
    title: cleanTitle,
    kind: cleanKind,
    fileName: fileName ? String(fileName).slice(0, 80) : null,
    excerpt: cleanExcerpt,
    uploadedBy: inst.teacher.name,
    uploadedAt: Date.now(),
  };
  state.notes.unshift(note);
  return { note };
}

export function deleteNote(state, noteId) {
  const before = state.notes.length;
  state.notes = state.notes.filter((n) => n.id !== noteId);
  return state.notes.length !== before;
}

export function upcomingSessions(state) {
  return [...state.sessions].filter((s) => s.at > Date.now()).sort((a, b) => a.at - b.at);
}

export function sessionsForClass(state, classId) {
  return upcomingSessions(state).filter((s) => s.classId === classId);
}

export function sessionById(state, id) {
  return state.sessions.find((s) => s.id === id) || null;
}

export function scheduleSession(state, { classId, subject, topic, date, time, duration = 45, note = '', role = 'teacher' }) {
  const inst = getInstitution(state.institutionType);
  const cls = state.classes.find((c) => c.id === classId);
  if (!cls) return { error: `Pick a ${inst.classWord.toLowerCase()}.` };
  const subj = subjectsForClass(state, classId).find((s) => s.name === subject);
  if (!subj) return { error: 'Pick a subject for this session.' };
  const cleanTopic = String(topic || '').trim().replace(/\s+/g, ' ');
  if (!cleanTopic) return { error: 'Add a topic for the session.' };
  if (cleanTopic.length > 60) return { error: 'Topic is too long (max 60 characters).' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) || !/^\d{2}:\d{2}$/.test(String(time || ''))) {
    return { error: 'Pick a date and time.' };
  }
  const at = new Date(`${date}T${time}:00`).getTime();
  if (!Number.isFinite(at)) return { error: 'Pick a valid date and time.' };
  if (at <= Date.now()) return { error: 'Pick a time in the future.' };
  const mins = [15, 30, 45, 60, 90].includes(Number(duration)) ? Number(duration) : 45;
  const cleanNote = String(note || '').trim().slice(0, 140);
  const student = currentStudent(state);
  const isStudent = role === 'student';
  let id;
  do {
    id = `s-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
  } while (state.sessions.some((s) => s.id === id));
  const session = {
    id,
    classId,
    subject,
    teacher: subj.teacher,
    topic: cleanTopic,
    at,
    duration: mins,
    note: cleanNote,
    link: makeMeetLink(),
    createdBy: isStudent ? student.name : subj.teacher,
    createdByRole: isStudent ? 'student' : 'teacher',
    createdAt: Date.now(),
  };
  state.sessions.push(session);
  return { session };
}

export function cancelSession(state, sessionId) {
  const before = state.sessions.length;
  state.sessions = state.sessions.filter((s) => s.id !== sessionId);
  return state.sessions.length !== before;
}

export const AI_HINT_CAP = 5;

function ensureAiDay(state) {
  const day = localDay();
  if (!state.aiStats || state.aiStats.day !== day) state.aiStats = { day, byTopic: {} };
  if (!state.aiStats.byTopic) state.aiStats.byTopic = {};
  if (!state.aiUsage || typeof state.aiUsage !== 'object') state.aiUsage = {};
  Object.keys(state.aiUsage).forEach((sid) => {
    if (!state.aiUsage[sid] || state.aiUsage[sid].day !== day) delete state.aiUsage[sid];
  });
}

export function recordAiQuestion(state, topic) {
  ensureAiDay(state);
  if (!topic) return;
  state.aiStats.byTopic[topic] = (state.aiStats.byTopic[topic] || 0) + 1;
}

export function aiHintsUsed(state, studentId, topic) {
  ensureAiDay(state);
  return state.aiUsage[studentId]?.byTopic?.[topic] || 0;
}

export function aiHintAllowed(state, studentId, topic) {
  return aiHintsUsed(state, studentId, topic) < AI_HINT_CAP;
}

export function useAiHint(state, studentId, topic) {
  ensureAiDay(state);
  if (!state.aiUsage[studentId]) state.aiUsage[studentId] = { day: localDay(), byTopic: {} };
  const entry = state.aiUsage[studentId];
  entry.byTopic[topic] = (entry.byTopic[topic] || 0) + 1;
  return entry.byTopic[topic];
}

export function aiDigest(state) {
  ensureAiDay(state);
  return Object.entries(state.aiStats.byTopic)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([topic, count]) => ({ topic, count }));
}

export function createWarmupQuiz(state) {
  for (const { topic } of aiDigest(state)) {
    const already = state.assignments.some((a) => a.warmup && a.topic === topic);
    if (already) continue;
    const candidates = QUESTION_BANK.filter((q) => (q.institution || 'school') === state.institutionType && q.topic === topic);
    if (!candidates.length) continue;
    const fits = (cls, q) => Boolean(cls)
      && subjectsForClass(state, cls.id).some((s) => s.name === q.subject)
      && topicsFor(state.institutionType, cls.id, q.subject).includes(topic);
    let chosen = null;
    for (const q of candidates) {
      const cls = state.classes.find((c) => c.id === q.classId && fits(c, q)) || state.classes.find((c) => fits(c, q));
      if (cls) {
        chosen = { classId: cls.id, subject: q.subject };
        break;
      }
    }
    if (!chosen) continue;
    const assignment = assignPractice(state, {
      classId: chosen.classId,
      subject: chosen.subject,
      topic,
      count: 3,
      due: 'Tomorrow',
      warmup: true,
    });
    if (assignment) return assignment;
  }
  return null;
}

export function watchlist(state) {
  return state.students
    .map((s) => {
      const reasons = [];
      if (s.solved > 0 && s.accuracy < 65) reasons.push(`${s.accuracy}% accuracy`);
      if (s.lastActiveDays >= 3) {
        reasons.push(s.lastActiveDays === 1 ? 'Inactive 1 day' : `Inactive ${s.lastActiveDays} days`);
      }
      const lowAttempt = [...state.attempts]
        .filter((a) => a.studentId === s.id && a.pct < 50)
        .sort((a, b) => b.at - a.at)[0];
      if (lowAttempt) reasons.push(`Scored ${lowAttempt.score}/${lowAttempt.total} on ${lowAttempt.title.split(' — ')[0]}`);
      return { ...s, reasons, needsAttention: reasons.length > 0 };
    })
    .filter((s) => s.needsAttention);
}

export function openDoubts(state) {
  return state.doubts.filter((d) => d.status === 'open').sort((a, b) => b.createdAt - a.createdAt);
}

export function answeredDoubts(state) {
  return state.doubts.filter((d) => d.status === 'answered').sort((a, b) => b.answeredAt - a.answeredAt);
}

export function savedTime(state) {
  const graded = state.school.baselineGraded + state.attempts.length;
  const answered = state.school.baselineAnswered + answeredDoubts(state).length;
  const gradedMinutes = graded * 2;
  const answerMinutes = answered * 6;
  const minutes = gradedMinutes + answerMinutes;
  return { graded, answered, gradedMinutes, answerMinutes, minutes, hours: minutes / 60 };
}

export const RESOURCE_TYPES = ['Notes', 'Diagram', 'Cheat sheet'];

export function classChatMessages(state, classId) {
  return state.chatMessages
    .filter((m) => m.classId === classId)
    .sort((a, b) => a.at - b.at);
}

export function classSharedResources(state, classId) {
  return state.sharedResources
    .filter((r) => r.classId === classId)
    .sort((a, b) => b.at - a.at);
}

export function sharedResourceById(state, resourceId) {
  return state.sharedResources.find((r) => r.id === resourceId) || null;
}

export function chatResourceById(state, resourceId) {
  if (!resourceId) return null;
  return sharedResourceById(state, resourceId);
}

export function addChatMessage(state, text) {
  const student = currentStudent(state);
  if (!student) return { error: 'Student profile not found.' };
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return { error: 'Write a message first.' };
  if (clean.length > 500) return { error: 'Message is too long (max 500 characters).' };
  let id;
  do {
    id = `msg-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
  } while (state.chatMessages.some((m) => m.id === id));
  const message = {
    id,
    classId: student.classId,
    studentId: student.id,
    authorName: student.name,
    text: clean,
    resourceId: null,
    at: Date.now(),
  };
  state.chatMessages.push(message);
  return { message };
}

export function addSharedResource(state, { type, subject, title, content = '', image = null, fileName = null }) {
  const student = currentStudent(state);
  if (!student) return { error: 'Student profile not found.' };
  if (!RESOURCE_TYPES.includes(type)) return { error: 'Pick a resource type.' };
  const subj = subjectsForClass(state, student.classId).find((s) => s.name === subject);
  if (!subj) return { error: 'Pick a subject from your class.' };
  const cleanTitle = String(title || '').replace(/\s+/g, ' ').trim();
  if (!cleanTitle) return { error: 'Add a title for this resource.' };
  if (cleanTitle.length > 70) return { error: 'Title is too long (max 70 characters).' };
  const cleanContent = String(content || '').trim().slice(0, 2000);
  const hasImage = Boolean(image);
  if (type === 'Diagram' && !hasImage) return { error: 'Add a diagram image to share.' };
  if (!cleanContent && !hasImage) return { error: 'Add some notes or a diagram image to share.' };
  let cleanImage = null;
  if (hasImage) {
    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      return { error: 'That image could not be used. Try another one.' };
    }
    if (image.length > 900000) return { error: 'Image is too large. Try a smaller one.' };
    cleanImage = image;
  }
  let id;
  do {
    id = `res-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
  } while (state.sharedResources.some((r) => r.id === id));
  const now = Date.now();
  const resource = {
    id,
    classId: student.classId,
    studentId: student.id,
    authorName: student.name,
    subject: subj.name,
    type,
    title: cleanTitle,
    content: cleanContent,
    image: cleanImage,
    fileName: cleanImage ? String(fileName || 'diagram.jpg').slice(0, 80) : null,
    at: now,
  };
  state.sharedResources.unshift(resource);
  const label = type === 'Diagram' ? 'diagram' : 'cheat sheet';
  const text = type === 'Notes' ? `Shared notes: ${cleanTitle}` : `Shared a ${label}: ${cleanTitle}`;
  let msgId;
  do {
    msgId = `msg-${now.toString(36)}-${Math.floor(Math.random() * 1000)}`;
  } while (state.chatMessages.some((m) => m.id === msgId));
  const message = {
    id: msgId,
    classId: student.classId,
    studentId: student.id,
    authorName: student.name,
    text: text.slice(0, 500),
    resourceId: resource.id,
    at: now + 1,
  };
  state.chatMessages.push(message);
  return { resource, message };
}

export function classStats(state, classId) {
  const students = state.students.filter((s) => s.classId === classId);
  const assignments = assignmentsForClass(state, classId);
  const avgAccuracy = students.length ? Math.round(students.reduce((sum, s) => sum + s.accuracy, 0) / students.length) : 0;
  const completed = assignments.reduce((sum, a) => sum + Object.keys(a.attempts).length, 0);
  const totalSlots = assignments.length * students.length;
  const completion = totalSlots ? Math.round((completed / totalSlots) * 100) : 0;
  const attention = watchlist(state).filter((s) => s.classId === classId).length;
  const topicCounts = {};
  students.forEach((s) => {
    if (s.weakTopic) topicCounts[s.weakTopic] = (topicCounts[s.weakTopic] || 0) + 1;
  });
  const weakTopics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([topic]) => topic);
  return { students, assignments, avgAccuracy, completion, completed, totalSlots, attention, weakTopics };
}

export function schoolStats(state) {
  const totalStudents = state.students.length;
  const classAssignments = state.assignments.filter((a) => !a.personalFor);
  const totalAssignments = classAssignments.length;
  const allGradedSlots = classAssignments.reduce((sum, a) => sum + Object.keys(a.attempts).length, 0);
  const allSlots = classAssignments.reduce((sum, a) => {
    const count = state.students.filter((s) => s.classId === a.classId).length;
    return sum + count;
  }, 0);
  const completion = allSlots ? Math.round((allGradedSlots / allSlots) * 100) : 0;
  return {
    totalStudents,
    totalAssignments,
    completion,
    openDoubts: openDoubts(state).length,
    answeredDoubts: answeredDoubts(state).length,
    attention: watchlist(state).length,
    saved: savedTime(state),
  };
}
