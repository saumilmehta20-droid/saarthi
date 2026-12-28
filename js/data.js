export const INSTITUTIONS = {
  school: {
    type: 'school',
    label: 'School',
    name: 'Sunrise Public School',
    session: '2026–27',
    classWord: 'Class',
    classWordPlural: 'Classes',
    newPlaceholder: 'e.g. Class 8-B',
    shortPlaceholder: '8-B',
    classesSub: 'How each class is doing.',
    classSnapshotTitle: 'Class snapshot',
    classOwner: 'Class teacher',
    teamSub: 'Teachers on the pilot and their workload.',
    teacherWord: 'Teacher',
    subjects: ['Mathematics', 'Science'],
    teacher: { name: 'Ms. Kavita Rao', short: 'Ms. Rao', initials: 'KR', subjects: ['Mathematics', 'Science'] },
    admin: { chip: 'Principal', full: 'Principal S. Nair', initials: 'SN' },
    teachers: [
      { name: 'Ms. Kavita Rao', subject: 'Mathematics & Science', classes: '9-A, 10-A', active: true },
      { name: 'Mr. Rakesh Deshmukh', subject: 'English & Hindi', classes: '9-A, 10-A', active: false },
      { name: 'Ms. Sunita Patil', subject: 'Social Science', classes: '9-A, 10-A', active: false },
    ],
    baselineGraded: 186,
    baselineAnswered: 46,
  },
  college: {
    type: 'college',
    label: 'College',
    name: 'Sunrise Degree College',
    session: '2026–27',
    classWord: 'Batch',
    classWordPlural: 'Batches',
    newPlaceholder: 'e.g. B.Com — Sem 1',
    shortPlaceholder: 'B.Com · S1',
    classesSub: 'How each batch is doing.',
    classSnapshotTitle: 'Batch snapshot',
    classOwner: 'Faculty',
    teamSub: 'Faculty on the pilot and their workload.',
    teacherWord: 'Faculty',
    subjects: ['Mathematics', 'Physics'],
    teacher: { name: 'Prof. Kavita Rao', short: 'Prof. Rao', initials: 'KR', subjects: ['Mathematics', 'Physics'] },
    admin: { chip: 'Principal', full: 'Principal S. Nair', initials: 'SN' },
    teachers: [
      { name: 'Prof. Kavita Rao', subject: 'Mathematics & Physics', classes: 'B.Sc Sem 1, B.Sc Sem 3', active: true },
      { name: 'Dr. Anil Kulkarni', subject: 'Chemistry', classes: 'B.Sc Sem 1', active: false },
      { name: 'Prof. Meera Nair', subject: 'Commerce & Management', classes: 'B.Com Sem 1', active: false },
    ],
    baselineGraded: 148,
    baselineAnswered: 34,
  },
};

export const INSTITUTION_TYPES = ['school', 'college'];

export function getInstitution(type) {
  return INSTITUTIONS[type] || INSTITUTIONS.school;
}

export function teacherNamesFor(type, extra = []) {
  const inst = getInstitution(type);
  const extraNames = Array.isArray(extra) ? extra.map((t) => (typeof t === 'string' ? t : t && t.name)).filter(Boolean) : [];
  const names = [inst.teacher.name, ...inst.teachers.map((t) => t.name), ...extraNames];
  return [...new Set(names)];
}

export const CLASS_SEED = {
  school: [
    { id: '9a', name: 'Class 9-A', short: '9-A', subjects: [{ name: 'Mathematics', teacher: 'Ms. Kavita Rao' }, { name: 'Science', teacher: 'Ms. Kavita Rao' }] },
    { id: '10a', name: 'Class 10-A', short: '10-A', subjects: [{ name: 'Mathematics', teacher: 'Ms. Kavita Rao' }, { name: 'Science', teacher: 'Ms. Kavita Rao' }] },
  ],
  college: [
    { id: 'bsc1', name: 'B.Sc — Semester 1', short: 'B.Sc Sem 1', subjects: [{ name: 'Mathematics', teacher: 'Prof. Kavita Rao' }, { name: 'Physics', teacher: 'Prof. Kavita Rao' }] },
    { id: 'bsc3', name: 'B.Sc — Semester 3', short: 'B.Sc Sem 3', subjects: [{ name: 'Mathematics', teacher: 'Prof. Kavita Rao' }, { name: 'Physics', teacher: 'Prof. Kavita Rao' }] },
  ],
};

const MEET_LETTERS = 'abcdefghijkmnopqrstuvwxyz';

export function makeMeetLink() {
  const part = (len) => Array.from({ length: len }, () => MEET_LETTERS[Math.floor(Math.random() * MEET_LETTERS.length)]).join('');
  return `https://meet.google.com/${part(3)}-${part(4)}-${part(3)}`;
}

const NOTES_SEED = {
  school: [
    { id: 'n1', subject: 'Mathematics', title: 'Linear Equations — Class Notes', kind: 'PDF', fileName: 'linear-equations-notes.pdf', excerpt: 'Solve word problems by letting the unknown be x. Write the relation exactly as the words say, then do the same operation on both sides. For the pen and pencil problem: p + (p + 2) = 18, so p = 8.', daysAgo: 6 },
    { id: 'n2', subject: 'Mathematics', title: 'Fractions — Quick Recap', kind: 'Slides', fileName: 'fractions-recap.pptx', excerpt: 'To add or subtract fractions, first make the denominators the same using the LCM. To multiply, multiply numerators and denominators. To divide, multiply by the reciprocal.', daysAgo: 4 },
    { id: 'n3', subject: 'Science', title: 'Motion — Formula Sheet', kind: 'PDF', fileName: 'motion-formula-sheet.pdf', excerpt: 'Speed = distance ÷ time. Velocity is speed with direction. Acceleration = change in velocity ÷ time. If velocity is constant, change in velocity is zero, so acceleration is zero.', daysAgo: 5 },
    { id: 'n4', subject: 'Mathematics', title: 'Quadratic Equations — Method Guide', kind: 'Notes', fileName: null, excerpt: 'Try factorising first when the numbers are small: split the middle term so the product is c and the sum is b. Use the formula x = (−b ± √(b² − 4ac)) / 2a when factorising is hard or the discriminant is not a perfect square.', daysAgo: 3 },
  ],
  college: [
    { id: 'n1', subject: 'Mathematics', title: 'Limits — Lecture Slides', kind: 'Slides', fileName: 'limits-lecture.pptx', excerpt: 'If direct substitution gives 0/0, factorise and cancel, or rationalise, before substituting. For (x² − a²)/(x − a) cancel (x − a) to get x + a, then substitute.', daysAgo: 7 },
    { id: 'n2', subject: 'Mathematics', title: 'Derivatives — Formula Notes', kind: 'PDF', fileName: 'derivatives-formula-notes.pdf', excerpt: 'Power rule: d/dx xⁿ = n xⁿ⁻¹. The derivative of sin x is cos x. At a point, differentiate first, then substitute the x-value.', daysAgo: 5 },
    { id: 'n3', subject: 'Physics', title: 'Projectile Motion — Worked Examples', kind: 'PDF', fileName: 'projectile-worked-examples.pdf', excerpt: 'Resolve velocity into u cos θ horizontally and u sin θ vertically. Horizontal velocity stays constant; vertical velocity decreases by g each second, so it is zero at the highest point.', daysAgo: 4 },
    { id: 'n4', subject: 'Physics', title: 'Electric Potential vs Field — Notes', kind: 'Notes', fileName: null, excerpt: 'Electric field is a vector: force per unit positive charge, pointing away from positive charges. Electric potential is a scalar: work done per unit charge; it has a value but no direction.', daysAgo: 2 },
  ],
};

const SESSION_SEED = {
  school: [
    { id: 's1', classId: '9a', subject: 'Mathematics', topic: 'Linear Equations — word problem practice', daysAhead: 1, hour: 17, minute: 0, duration: 45, note: 'Bring one word problem you found tricky.' },
    { id: 's2', classId: '10a', subject: 'Science', topic: 'Electricity — circuits and Ohm\u2019s law', daysAhead: 2, hour: 18, minute: 0, duration: 45, note: 'We will solve two numericals together.' },
  ],
  college: [
    { id: 'cs1', classId: 'bsc1', subject: 'Mathematics', topic: 'Limits — the 0/0 forms', daysAhead: 1, hour: 17, minute: 30, duration: 45, note: 'Bring your limit questions from the practice set.' },
    { id: 'cs2', classId: 'bsc3', subject: 'Physics', topic: 'Electrostatics — doubt clearing', daysAhead: 2, hour: 17, minute: 0, duration: 60, note: 'Potential vs field, and numericals.' },
  ],
};

const AI_STATS_SEED = {
  school: { 'Linear Equations': 14, 'Quadratic Equations': 9, 'Electricity': 6 },
  college: { Derivatives: 11, 'Limits & Continuity': 8, 'Projectile Motion': 5 },
};

export function localDay(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sessionAt(now, daysAhead, hour, minute) {
  const d = new Date(now);
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
}

export const QUESTION_BANK = [
  { id: 'q1', institution: 'school', classId: '9a', subject: 'Mathematics', topic: 'Number Systems', q: 'Which of the following is an irrational number?', options: ['√16', '√7', '0.25', '22/7'], answer: 1, explanation: '√16 = 4 and 0.25 = 1/4 are rational, and 22/7 is a fraction. √7 has a non-terminating, non-repeating decimal expansion, so it is irrational.' },
  { id: 'q2', institution: 'school', classId: '9a', subject: 'Mathematics', topic: 'Number Systems', q: 'The value of 2√3 + √3 is:', options: ['2√6', '3√3', '3√6', '2√3'], answer: 1, explanation: 'Both terms are like surds (√3), so add the coefficients: 2√3 + 1√3 = 3√3.' },
  { id: 'q3', institution: 'school', classId: '9a', subject: 'Mathematics', topic: 'Linear Equations', q: 'Solve for x: 2x + 5 = 15', options: ['3', '5', '7', '10'], answer: 1, explanation: 'Subtract 5 from both sides: 2x = 10. Divide by 2: x = 5.' },
  { id: 'q4', institution: 'school', classId: '9a', subject: 'Mathematics', topic: 'Linear Equations', q: 'If x/3 + 2 = 5, then x is:', options: ['6', '9', '12', '15'], answer: 1, explanation: 'x/3 = 5 − 2 = 3, so x = 3 × 3 = 9.' },
  { id: 'q5', institution: 'school', classId: '9a', subject: 'Mathematics', topic: 'Linear Equations', q: 'The cost of a pen is ₹2 more than a pencil. Together they cost ₹18. The pencil costs:', options: ['₹6', '₹8', '₹10', '₹16'], answer: 1, explanation: 'Let the pencil cost p. Then the pen costs p + 2, so p + (p + 2) = 18, which gives 2p = 16 and p = ₹8.' },
  { id: 'q6', institution: 'school', classId: '9a', subject: 'Mathematics', topic: 'Lines & Angles', q: 'Two angles whose sum is 90° are called:', options: ['Supplementary angles', 'Complementary angles', 'Vertically opposite angles', 'Linear pair'], answer: 1, explanation: 'Complementary angles add up to 90°. Supplementary angles add up to 180°.' },
  { id: 'q7', institution: 'school', classId: '9a', subject: 'Mathematics', topic: 'Lines & Angles', q: 'If two parallel lines are cut by a transversal, then each pair of alternate interior angles is:', options: ['Equal', 'Supplementary', 'Complementary', 'Unequal'], answer: 0, explanation: 'A transversal cutting parallel lines makes alternate interior angles equal. This is the alternate interior angles property.' },

  { id: 'q8', institution: 'school', classId: '9a', subject: 'Science', topic: 'Motion', q: 'The SI unit of acceleration is:', options: ['m/s', 'm/s²', 'km/h', 'newton'], answer: 1, explanation: 'Acceleration = change in velocity ÷ time = (m/s) ÷ s = m/s².' },
  { id: 'q9', institution: 'school', classId: '9a', subject: 'Science', topic: 'Motion', q: 'A car travels 60 km in 2 hours. Its average speed is:', options: ['20 km/h', '30 km/h', '40 km/h', '120 km/h'], answer: 1, explanation: 'Average speed = total distance ÷ total time = 60 ÷ 2 = 30 km/h.' },
  { id: 'q10', institution: 'school', classId: '9a', subject: 'Science', topic: 'Motion', q: 'If a body moves with uniform velocity, its acceleration is:', options: ['Zero', 'Positive', 'Negative', 'Constant but non-zero'], answer: 0, explanation: 'Uniform velocity means velocity does not change with time, so the rate of change of velocity (acceleration) is zero.' },
  { id: 'q11', institution: 'school', classId: '9a', subject: 'Science', topic: 'Matter Around Us', q: 'Which state of matter has a definite volume but no definite shape?', options: ['Solid', 'Liquid', 'Gas', 'Plasma'], answer: 1, explanation: 'Particles in a liquid are close enough to give it a fixed volume, but they can slide past each other, so a liquid takes the shape of its container.' },
  { id: 'q12', institution: 'school', classId: '9a', subject: 'Science', topic: 'Matter Around Us', q: 'The process in which a solid changes directly into a gas is called:', options: ['Evaporation', 'Sublimation', 'Condensation', 'Fusion'], answer: 1, explanation: 'Sublimation is a solid turning straight into gas, as in camphor or dry ice. Evaporation is liquid turning into gas.' },
  { id: 'q13', institution: 'school', classId: '9a', subject: 'Science', topic: 'Cell', q: 'Which organelle is called the powerhouse of the cell?', options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi apparatus'], answer: 2, explanation: 'Mitochondria release energy in the form of ATP during cellular respiration, so they are called the powerhouse of the cell.' },
  { id: 'q14', institution: 'school', classId: '9a', subject: 'Science', topic: 'Cell', q: 'Which of these is found in a plant cell but NOT in an animal cell?', options: ['Cell membrane', 'Chloroplast', 'Nucleus', 'Cytoplasm'], answer: 1, explanation: 'Chloroplasts (and a cell wall) are found only in plant cells. Both plant and animal cells have a cell membrane, nucleus and cytoplasm.' },

  { id: 'q15', institution: 'school', classId: '10a', subject: 'Mathematics', topic: 'Real Numbers', q: 'The HCF of 12 and 18 is:', options: ['2', '3', '6', '36'], answer: 2, explanation: '12 = 2² × 3 and 18 = 2 × 3². Taking the lowest power of each common prime factor gives HCF = 2 × 3 = 6.' },
  { id: 'q16', institution: 'school', classId: '10a', subject: 'Mathematics', topic: 'Real Numbers', q: 'The prime factorisation of 60 is:', options: ['2² × 3 × 5', '2 × 3 × 5', '2³ × 3 × 5', '2² × 3² × 5'], answer: 0, explanation: '60 = 4 × 15 = 2² × 3 × 5.' },
  { id: 'q17', institution: 'school', classId: '10a', subject: 'Mathematics', topic: 'Quadratic Equations', q: 'The roots of x² − 5x + 6 = 0 are:', options: ['1 and 6', '2 and 3', '−2 and −3', '−1 and 6'], answer: 1, explanation: 'x² − 5x + 6 = (x − 2)(x − 3). Setting each factor to zero gives x = 2 and x = 3.' },
  { id: 'q18', institution: 'school', classId: '10a', subject: 'Mathematics', topic: 'Quadratic Equations', q: 'The discriminant of the quadratic equation ax² + bx + c = 0 is:', options: ['b² − 4ac', 'b² + 4ac', '4ac − b²', '−b/2a'], answer: 0, explanation: 'The discriminant D = b² − 4ac tells us the nature of the roots of a quadratic equation.' },
  { id: 'q19', institution: 'school', classId: '10a', subject: 'Mathematics', topic: 'Quadratic Equations', q: 'If one root of x² − 7x + k = 0 is 2, then k is:', options: ['5', '9', '10', '14'], answer: 2, explanation: 'Substitute x = 2: 2² − 7(2) + k = 0, so 4 − 14 + k = 0, which gives k = 10.' },
  { id: 'q20', institution: 'school', classId: '10a', subject: 'Mathematics', topic: 'Trigonometry', q: 'The value of sin 30° is:', options: ['1/2', '1/√2', '√3/2', '1'], answer: 0, explanation: 'From the standard trigonometric table, sin 30° = 1/2. Note that cos 30° = √3/2.' },
  { id: 'q21', institution: 'school', classId: '10a', subject: 'Mathematics', topic: 'Trigonometry', q: 'In a right triangle, if sin θ = 3/5, then cos θ is:', options: ['3/5', '4/5', '5/3', '4/3'], answer: 1, explanation: 'Using sin²θ + cos²θ = 1: cos²θ = 1 − 9/25 = 16/25, so cos θ = 4/5.' },

  { id: 'q22', institution: 'school', classId: '10a', subject: 'Science', topic: 'Chemical Reactions', q: 'Which gas is released when dilute hydrochloric acid reacts with zinc?', options: ['Oxygen', 'Hydrogen', 'Carbon dioxide', 'Chlorine'], answer: 1, explanation: 'Zn + 2HCl → ZnCl₂ + H₂. The bubbles you see are hydrogen gas.' },
  { id: 'q23', institution: 'school', classId: '10a', subject: 'Science', topic: 'Chemical Reactions', q: 'The chemical formula of quicklime is:', options: ['CaCO₃', 'CaO', 'Ca(OH)₂', 'CaCl₂'], answer: 1, explanation: 'Quicklime is calcium oxide (CaO). Calcium hydroxide is slaked lime and CaCO₃ is limestone.' },
  { id: 'q24', institution: 'school', classId: '10a', subject: 'Science', topic: 'Electricity', q: 'The SI unit of electric current is:', options: ['Volt', 'Ohm', 'Ampere', 'Watt'], answer: 2, explanation: 'Current is measured in amperes (A). Volt is the unit of potential difference, ohm of resistance and watt of power.' },
  { id: 'q25', institution: 'school', classId: '10a', subject: 'Science', topic: 'Electricity', q: "According to Ohm's law, V equals:", options: ['I / R', 'I × R', 'R / I', 'I²R'], answer: 1, explanation: "Ohm's law states V = IR, where V is potential difference, I is current and R is resistance." },
  { id: 'q26', institution: 'school', classId: '10a', subject: 'Science', topic: 'Electricity', q: 'Three resistors of 2 Ω each are connected in series. The total resistance is:', options: ['2/3 Ω', '3 Ω', '6 Ω', '1 Ω'], answer: 2, explanation: 'In series, resistances add: R = 2 + 2 + 2 = 6 Ω.' },
  { id: 'q27', institution: 'school', classId: '10a', subject: 'Science', topic: 'Light', q: 'The image formed by a plane mirror is:', options: ['Real and inverted', 'Virtual and erect', 'Real and erect', 'Virtual and inverted'], answer: 1, explanation: 'A plane mirror always forms a virtual, erect image of the same size, behind the mirror.' },
  { id: 'q28', institution: 'school', classId: '10a', subject: 'Science', topic: 'Light', q: 'A concave mirror is also called a:', options: ['Diverging mirror', 'Converging mirror', 'Plane mirror', 'Convex mirror'], answer: 1, explanation: 'A concave mirror converges parallel rays of light to a focus, so it is called a converging mirror.' },

  { id: 'c1', institution: 'college', classId: 'bsc1', subject: 'Mathematics', topic: 'Limits & Continuity', q: 'What is the value of lim(x→2) (x² − 4)/(x − 2)?', options: ['0', '2', '4', 'Undefined'], answer: 2, explanation: 'For x ≠ 2, (x² − 4)/(x − 2) = x + 2. So the limit as x → 2 is 2 + 2 = 4.' },
  { id: 'c2', institution: 'college', classId: 'bsc1', subject: 'Mathematics', topic: 'Limits & Continuity', q: 'A function f is continuous at x = a if:', options: ['f(a) exists only', 'lim(x→a) f(x) = f(a)', 'f(a) = 0', 'f is differentiable at a'], answer: 1, explanation: 'Continuity at a needs both the limit to exist and to equal the function value at that point.' },
  { id: 'c3', institution: 'college', classId: 'bsc1', subject: 'Mathematics', topic: 'Derivatives', q: 'The derivative of sin x with respect to x is:', options: ['cos x', '−cos x', 'sin x', '−sin x'], answer: 0, explanation: 'd/dx (sin x) = cos x.' },
  { id: 'c4', institution: 'college', classId: 'bsc1', subject: 'Mathematics', topic: 'Derivatives', q: 'If y = x³, then dy/dx at x = 2 is:', options: ['6', '8', '12', '16'], answer: 2, explanation: 'dy/dx = 3x², so at x = 2 it is 3 × 2² = 12.' },
  { id: 'c5', institution: 'college', classId: 'bsc1', subject: 'Mathematics', topic: 'Matrices', q: 'The determinant of the matrix [[3, 1], [2, 4]] is:', options: ['10', '12', '14', '6'], answer: 0, explanation: 'det = 3 × 4 − 1 × 2 = 12 − 2 = 10.' },

  { id: 'c6', institution: 'college', classId: 'bsc1', subject: 'Physics', topic: 'Units & Measurement', q: 'Which of the following is a derived unit?', options: ['metre', 'kilogram', 'newton', 'second'], answer: 2, explanation: 'Newton = kg·m/s², so it is built from base units and is a derived unit.' },
  { id: 'c7', institution: 'college', classId: 'bsc1', subject: 'Physics', topic: 'Units & Measurement', q: 'The dimensional formula of force is:', options: ['[M L T⁻²]', '[M L² T⁻²]', '[M L T⁻¹]', '[M L⁻¹ T⁻²]'], answer: 0, explanation: 'F = ma, so dimensions are [M] × [L T⁻²] = [M L T⁻²].' },
  { id: 'c8', institution: 'college', classId: 'bsc1', subject: 'Physics', topic: 'Projectile Motion', q: 'For a projectile launched at angle θ with speed u, the horizontal range is maximum when θ is:', options: ['30°', '45°', '60°', '90°'], answer: 1, explanation: 'R = u² sin 2θ / g is maximum when sin 2θ = 1, i.e. 2θ = 90°, so θ = 45°.' },
  { id: 'c9', institution: 'college', classId: 'bsc1', subject: 'Physics', topic: 'Projectile Motion', q: "At the highest point of a projectile's path, its vertical velocity is:", options: ['Maximum', 'Equal to u', 'Zero', 'u sin θ'], answer: 2, explanation: 'The vertical component becomes zero at the top; only the horizontal component (u cos θ) remains.' },
  { id: 'c10', institution: 'college', classId: 'bsc1', subject: 'Physics', topic: 'Work & Energy', q: 'The work done by a force is zero when the force is:', options: ['Parallel to displacement', 'Perpendicular to displacement', 'Opposite to displacement', 'Equal to displacement'], answer: 1, explanation: 'W = F s cos θ. When θ = 90°, cos 90° = 0, so the work done is zero.' },

  { id: 'c11', institution: 'college', classId: 'bsc3', subject: 'Mathematics', topic: 'Integration', q: 'The value of ∫ x² dx is:', options: ['x³ + C', 'x³/3 + C', '3x² + C', 'x²/2 + C'], answer: 1, explanation: '∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C, so ∫ x² dx = x³/3 + C.' },
  { id: 'c12', institution: 'college', classId: 'bsc3', subject: 'Mathematics', topic: 'Integration', q: '∫ (1/x) dx equals:', options: ['ln|x| + C', '−1/x² + C', 'x ln x + C', '1 + C'], answer: 0, explanation: 'The derivative of ln|x| is 1/x, so its antiderivative is ln|x| + C.' },
  { id: 'c13', institution: 'college', classId: 'bsc3', subject: 'Mathematics', topic: 'Differential Equations', q: 'The order of the differential equation d²y/dx² + 3 dy/dx + 2y = 0 is:', options: ['0', '1', '2', '3'], answer: 2, explanation: 'The order is the highest derivative present. Here d²y/dx² makes it a second-order equation.' },
  { id: 'c14', institution: 'college', classId: 'bsc3', subject: 'Mathematics', topic: 'Differential Equations', q: 'The general solution of dy/dx = 2y is:', options: ['y = Ce^(2x)', 'y = 2x + C', 'y = Ce^(x/2)', 'y = Cx²'], answer: 0, explanation: 'Separating variables and integrating gives ln|y| = 2x + c, so y = Ce^(2x).' },
  { id: 'c15', institution: 'college', classId: 'bsc3', subject: 'Mathematics', topic: 'Probability', q: 'The probability of an impossible event is:', options: ['1', '0', '1/2', '−1'], answer: 1, explanation: 'An impossible event can never occur, so its probability is 0.' },

  { id: 'c16', institution: 'college', classId: 'bsc3', subject: 'Physics', topic: 'Electrostatics', q: 'The SI unit of electric charge is:', options: ['ampere', 'coulomb', 'volt', 'farad'], answer: 1, explanation: 'Charge is measured in coulombs (C), where 1 C = 1 A·s.' },
  { id: 'c17', institution: 'college', classId: 'bsc3', subject: 'Physics', topic: 'Electrostatics', q: 'The electric field inside a charged conductor in electrostatic equilibrium is:', options: ['Maximum', 'Zero', 'Uniform and non-zero', 'Infinite'], answer: 1, explanation: 'Free charges arrange themselves on the surface so that the field inside cancels out to zero.' },
  { id: 'c18', institution: 'college', classId: 'bsc3', subject: 'Physics', topic: 'Current Electricity', q: "Kirchhoff's junction rule is based on the conservation of:", options: ['Energy', 'Charge', 'Momentum', 'Mass'], answer: 1, explanation: 'Total current entering a junction equals the current leaving it, which is conservation of charge.' },
  { id: 'c19', institution: 'college', classId: 'bsc3', subject: 'Physics', topic: 'Current Electricity', q: 'Two resistors of 4 Ω and 6 Ω are connected in parallel. Their equivalent resistance is:', options: ['10 Ω', '2.4 Ω', '5 Ω', '1.5 Ω'], answer: 1, explanation: '1/R = 1/4 + 1/6 = 5/12, so R = 12/5 = 2.4 Ω.' },
  { id: 'c20', institution: 'college', classId: 'bsc3', subject: 'Physics', topic: 'Optics', q: 'For total internal reflection to occur, light must travel from:', options: ['rarer to denser medium', 'denser to rarer medium', 'vacuum to glass', 'air to water'], answer: 1, explanation: 'Total internal reflection needs light going from a denser to a rarer medium at an angle greater than the critical angle.' },
];

export const QUESTION_BY_ID = Object.fromEntries(QUESTION_BANK.map((q) => [q.id, q]));

export function questionsFor(institutionType, classId, subject) {
  const typed = QUESTION_BANK.filter((q) => (q.institution || 'school') === institutionType && q.subject === subject);
  const exact = typed.filter((q) => q.classId === classId);
  return exact.length ? exact : typed;
}

export function topicsFor(institutionType, classId, subject) {
  return [...new Set(questionsFor(institutionType, classId, subject).map((q) => q.topic))];
}

const DAY = 86400000;
const HOUR = 3600000;
const MIN = 60000;

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

const STUDENT_SEED = {
  school: [
    ['st1', 'Aarav Sharma', '9a', 78, 14, 0, 'Linear Equations'],
    ['st2', 'Diya Patel', '9a', 91, 18, 0, null],
    ['st3', 'Rohan Verma', '9a', 52, 8, 1, 'Linear Equations'],
    ['st4', 'Ishita Singh', '9a', 84, 12, 0, null],
    ['st5', 'Kabir Khan', '9a', 61, 9, 2, 'Lines & Angles'],
    ['st6', 'Meera Nair', '9a', 88, 15, 0, null],
    ['st7', 'Arjun Reddy', '9a', 45, 5, 5, 'Motion'],
    ['st8', 'Sneha Kulkarni', '9a', 73, 11, 1, 'Matter Around Us'],
    ['st9', 'Vivaan Gupta', '10a', 82, 13, 0, null],
    ['st10', 'Ananya Iyer', '10a', 94, 19, 0, null],
    ['st11', 'Aditya Joshi', '10a', 58, 9, 1, 'Electricity'],
    ['st12', 'Riya Mehta', '10a', 76, 12, 2, 'Quadratic Equations'],
    ['st13', 'Karan Malhotra', '10a', 49, 6, 1, 'Quadratic Equations'],
    ['st14', 'Tanvi Desai', '10a', 87, 16, 0, null],
    ['st15', 'Ishan Bose', '10a', 66, 10, 4, 'Light'],
    ['st16', 'Priya Menon', '10a', 79, 11, 0, null],
  ],
  college: [
    ['st1', 'Aditya Menon', 'bsc1', 79, 13, 0, 'Limits & Continuity'],
    ['st2', 'Sneha Iyer', 'bsc1', 90, 17, 0, null],
    ['st3', 'Rahul Deshpande', 'bsc1', 55, 8, 1, 'Derivatives'],
    ['st4', 'Nikita Sharma', 'bsc1', 85, 12, 0, null],
    ['st5', 'Farhan Qureshi', 'bsc1', 62, 9, 2, 'Projectile Motion'],
    ['st6', 'Ananya Rao', 'bsc1', 88, 15, 0, null],
    ['st7', 'Vikram Patil', 'bsc1', 47, 5, 5, 'Units & Measurement'],
    ['st8', 'Pooja Hegde', 'bsc1', 74, 11, 1, 'Matrices'],
    ['st9', 'Rohan Kulkarni', 'bsc3', 81, 13, 0, null],
    ['st10', 'Shreya Ghosh', 'bsc3', 93, 19, 0, null],
    ['st11', 'Manish Tiwari', 'bsc3', 59, 9, 1, 'Integration'],
    ['st12', 'Aditi Joshi', 'bsc3', 77, 12, 2, 'Differential Equations'],
    ['st13', 'Sahil Bhatia', 'bsc3', 50, 6, 1, 'Electrostatics'],
    ['st14', 'Kavya Nair', 'bsc3', 86, 16, 0, null],
    ['st15', 'Imran Shaikh', 'bsc3', 65, 10, 4, 'Optics'],
    ['st16', 'Ritu Agarwal', 'bsc3', 78, 11, 0, null],
  ],
};

const STREAKS = [6, 9, 2, 7, 3, 8, 1, 4, 5, 10, 2, 6, 1, 8, 3, 5];

const ASSIGNMENT_SEED = {
  school: [
    { id: 'a1', classId: '9a', subject: 'Mathematics', topic: 'Linear Equations', title: 'Linear Equations — Practice Set', questionIds: ['q1', 'q2', 'q3', 'q4', 'q5'], due: 'Tomorrow', createdAgo: 2 * DAY },
    { id: 'a2', classId: '9a', subject: 'Science', topic: 'Motion', title: 'Motion & Matter — Quick Check', questionIds: ['q8', 'q9', 'q10', 'q11', 'q12'], due: 'Today', createdAgo: DAY },
    { id: 'a3', classId: '10a', subject: 'Mathematics', topic: 'Quadratic Equations', title: 'Quadratic Equations — Practice Set', questionIds: ['q15', 'q16', 'q17', 'q18', 'q19'], due: 'Tomorrow', createdAgo: 2 * DAY },
    { id: 'a4', classId: '10a', subject: 'Science', topic: 'Electricity', title: 'Electricity — Quick Check', questionIds: ['q22', 'q23', 'q24', 'q25', 'q26'], due: 'This week', createdAgo: Math.round(1.5 * DAY) },
  ],
  college: [
    { id: 'ca1', classId: 'bsc1', subject: 'Mathematics', topic: 'Derivatives', title: 'Limits & Derivatives — Practice Set', questionIds: ['c1', 'c2', 'c3', 'c4', 'c5'], due: 'Tomorrow', createdAgo: 2 * DAY },
    { id: 'ca2', classId: 'bsc1', subject: 'Physics', topic: 'Projectile Motion', title: 'Projectiles & Energy — Quick Check', questionIds: ['c6', 'c7', 'c8', 'c9', 'c10'], due: 'Today', createdAgo: DAY },
    { id: 'ca3', classId: 'bsc3', subject: 'Mathematics', topic: 'Integration', title: 'Integration & ODEs — Practice Set', questionIds: ['c11', 'c12', 'c13', 'c14', 'c15'], due: 'Tomorrow', createdAgo: 2 * DAY },
    { id: 'ca4', classId: 'bsc3', subject: 'Physics', topic: 'Current Electricity', title: 'Electrostatics & Circuits — Quick Check', questionIds: ['c16', 'c17', 'c18', 'c19', 'c20'], due: 'This week', createdAgo: Math.round(1.5 * DAY) },
  ],
};

const ATTEMPT_SEED = {
  school: {
    a1: [['st2', 5], ['st4', 4], ['st6', 5], ['st8', 4], ['st3', 2], ['st5', 2]],
    a2: [['st1', 4], ['st2', 5], ['st4', 4], ['st6', 4], ['st8', 3], ['st5', 3]],
    a3: [['st9', 4], ['st10', 5], ['st12', 3], ['st14', 4], ['st16', 4], ['st13', 1], ['st11', 2]],
    a4: [['st9', 3], ['st10', 5], ['st11', 2], ['st14', 5], ['st15', 3]],
  },
  college: {
    ca1: [['st2', 5], ['st4', 4], ['st6', 5], ['st8', 4], ['st3', 2], ['st5', 2]],
    ca2: [['st1', 4], ['st2', 5], ['st4', 4], ['st6', 4], ['st8', 3], ['st5', 3]],
    ca3: [['st9', 4], ['st10', 5], ['st12', 3], ['st14', 4], ['st16', 4], ['st13', 1], ['st11', 2]],
    ca4: [['st9', 3], ['st10', 5], ['st11', 2], ['st14', 5], ['st15', 3]],
  },
};

const DOUBT_SEED = {
  school: [
    { id: 'd1', studentId: 'st3', subject: 'Mathematics', text: 'I still get confused while forming equations from word problems. Can you explain the pen and pencil example again?', status: 'open', minutesAgo: 35 },
    { id: 'd2', studentId: 'st5', subject: 'Science', text: "Why is acceleration zero when velocity is constant? Doesn't moving mean speeding up?", status: 'open', minutesAgo: 120 },
    { id: 'd3', studentId: 'st13', subject: 'Mathematics', text: 'How do I decide whether to use factorising or the quadratic formula to solve an equation?', status: 'open', minutesAgo: 300 },
    { id: 'd4', studentId: 'st11', subject: 'Science', text: 'How do I know if resistors are in series or parallel in a circuit diagram?', status: 'answered', minutesAgo: 1500, answeredMinutesAgo: 1380, answer: 'Look at the current path: if the same current must pass through every resistor one after another, they are in series. If the path splits into branches, they are in parallel.', answeredBy: 'Ms. Kavita Rao' },
    { id: 'd5', studentId: 'st1', subject: 'Mathematics', text: 'Why do we take the LCM of the denominators when adding fractions?', status: 'answered', minutesAgo: 2880, answeredMinutesAgo: 2700, answer: 'Because the LCM is the smallest number that both denominators divide evenly. It lets us rewrite each fraction with the same denominator without changing its value, and only then can we add the numerators.', answeredBy: 'Ms. Kavita Rao' },
  ],
  college: [
    { id: 'cd1', studentId: 'st3', subject: 'Mathematics', text: 'I can follow limits when I can substitute directly, but what do I do when the denominator becomes zero?', status: 'open', minutesAgo: 40 },
    { id: 'cd2', studentId: 'st5', subject: 'Physics', text: "Why is the vertical velocity zero at the highest point of a projectile? Doesn't the ball stop moving completely?", status: 'open', minutesAgo: 130 },
    { id: 'cd3', studentId: 'st13', subject: 'Physics', text: 'What is the difference between electric potential and electric field? I keep mixing them up.', status: 'open', minutesAgo: 280 },
    { id: 'cd4', studentId: 'st11', subject: 'Mathematics', text: 'When should I use integration by parts instead of substitution?', status: 'answered', minutesAgo: 1500, answeredMinutesAgo: 1370, answer: 'Use integration by parts when the integrand is a product of two different types of functions, such as x·sin x or x·e^x, and substitution does not simplify it. The rule is ∫u dv = uv − ∫v du; choose u as the factor that becomes simpler when differentiated.', answeredBy: 'Prof. Kavita Rao' },
    { id: 'cd5', studentId: 'st1', subject: 'Mathematics', text: 'How do I know whether two matrices can be multiplied?', status: 'answered', minutesAgo: 2880, answeredMinutesAgo: 2700, answer: 'Matrix multiplication A × B is possible only when the number of columns in A equals the number of rows in B. The result then has the number of rows of A and the number of columns of B.', answeredBy: 'Prof. Kavita Rao' },
  ],
};

function diagramUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const ANGLE_DIAGRAM = diagramUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 250"><rect width="480" height="250" rx="18" fill="#f8fafc"/><g stroke="#0f766e" stroke-width="4" stroke-linecap="round"><line x1="40" y1="190" x2="440" y2="190"/><line x1="150" y1="190" x2="360" y2="55"/></g><g fill="#334155" font-family="Arial, sans-serif" font-size="17" font-weight="700"><text x="60" y="225">parallel line 1</text><text x="290" y="225">parallel line 2</text><text x="368" y="72">transversal</text></g><g fill="#b45309" font-family="Arial, sans-serif" font-size="19" font-weight="700"><text x="214" y="176">1</text><text x="228" y="138">2</text><text x="196" y="124">3</text><text x="184" y="172">4</text></g><text x="40" y="36" fill="#0f766e" font-family="Arial, sans-serif" font-size="18" font-weight="700">Angle pairs: 1=3, 2=4, 1+2=180</text></svg>`);

const MIRROR_DIAGRAM = diagramUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 250"><rect width="480" height="250" rx="18" fill="#f8fafc"/><line x1="290" y1="30" x2="290" y2="220" stroke="#475569" stroke-width="6" stroke-linecap="round"/><line x1="215" y1="120" x2="365" y2="120" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 6"/><g stroke="#0f766e" stroke-width="4" stroke-linecap="round" fill="none"><path d="M95 65 L290 120"/><path d="M290 120 L385 82"/></g><g fill="#0f766e"><circle cx="95" cy="65" r="6"/><path d="M250 108 l22 3 l-16 12z"/><path d="M350 98 l-18 -11 l-2 18z"/></g><g fill="#334155" font-family="Arial, sans-serif" font-size="17" font-weight="700"><text x="300" y="54">mirror</text><text x="58" y="52">incident ray</text><text x="365" y="56">reflected ray</text><text x="304" y="146">normal</text><text x="150" y="155">i</text><text x="296" y="168">r</text></g><text x="40" y="36" fill="#0f766e" font-family="Arial, sans-serif" font-size="18" font-weight="700">Plane mirror: angle i = angle r</text></svg>`);

const PROJECTILE_DIAGRAM = diagramUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 250"><rect width="480" height="250" rx="18" fill="#f8fafc"/><g stroke="#94a3b8" stroke-width="2"><line x1="45" y1="205" x2="445" y2="205"/><line x1="45" y1="205" x2="45" y2="35"/></g><path d="M55 205 Q 250 35 430 205" fill="none" stroke="#0f766e" stroke-width="4" stroke-dasharray="9 7"/><g stroke="#b45309" stroke-width="4" stroke-linecap="round" fill="none"><path d="M55 205 L150 92"/><path d="M128 118 L150 92 L120 100"/></g><g fill="#334155" font-family="Arial, sans-serif" font-size="17" font-weight="700"><text x="156" y="96">u</text><text x="258" y="122">highest point: v=0</text><text x="385" y="232">range R</text><text x="58" y="226">launch</text><text x="58" y="52">vertical</text></g><text x="40" y="34" fill="#0f766e" font-family="Arial, sans-serif" font-size="18" font-weight="700">Projectile: horizontal speed stays u cos</text></svg>`);

const TIR_DIAGRAM = diagramUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 250"><rect width="480" height="250" rx="18" fill="#f8fafc"/><rect x="40" y="120" width="400" height="100" rx="10" fill="#dbeafe"/><line x1="40" y1="120" x2="440" y2="120" stroke="#0f766e" stroke-width="4"/><line x1="240" y1="45" x2="240" y2="225" stroke="#94a3b8" stroke-width="2" stroke-dasharray="7 6"/><g stroke="#b45309" stroke-width="4" stroke-linecap="round" fill="none"><path d="M105 180 L240 120"/><path d="M240 120 L375 57"/></g><g fill="#b45309"><path d="M195 138 l22 -12 l1 20z"/><path d="M330 82 l-22 5 l12 15z"/></g><g fill="#334155" font-family="Arial, sans-serif" font-size="17" font-weight="700"><text x="64" y="152">denser medium</text><text x="314" y="103">rarer medium</text><text x="252" y="62">normal</text><text x="204" y="108">i</text><text x="252" y="152">i &gt; critical angle</text></g><text x="40" y="34" fill="#0f766e" font-family="Arial, sans-serif" font-size="18" font-weight="700">Total internal reflection: denser to rarer</text></svg>`);

const COMMUNITY_SEED = {
  school: {
    '9a': {
      resources: [
        { studentId: 'st2', type: 'Cheat sheet', subject: 'Mathematics', title: 'Linear Equations - 5-step cheat sheet', content: '1. Read the problem and name the unknown.\n2. Turn each sentence into an equation.\n3. Collect like terms on both sides.\n4. Do the same operation on both sides.\n5. Substitute the answer back to check.', minutesAgo: 55 },
        { studentId: 'st6', type: 'Diagram', subject: 'Mathematics', title: 'Angle pairs on parallel lines', content: 'Corresponding angles are equal, alternate interior angles are equal, and co-interior angles add up to 180 degrees.', image: ANGLE_DIAGRAM, fileName: 'angle-pairs.svg', minutesAgo: 240 },
        { studentId: 'st4', type: 'Notes', subject: 'Science', title: 'Motion: speed, velocity and acceleration', content: 'Speed = distance / time.\nVelocity = displacement / time (with direction).\nAcceleration = change in velocity / time.\nConstant velocity means zero acceleration.', minutesAgo: 420 },
      ],
      messages: [
        { studentId: 'st2', text: 'I made a quick Linear Equations cheat sheet for tomorrow\'s practice set.', resource: 0, minutesAgo: 54 },
        { studentId: 'st4', text: 'Thanks Diya! The word-problem steps are so much clearer now.', minutesAgo: 47 },
        { studentId: 'st6', text: 'Sharing my angle pairs diagram too - useful for Lines & Angles questions.', resource: 1, minutesAgo: 235 },
        { studentId: 'st3', text: 'Can someone explain Q4 of the practice set after school?', minutesAgo: 88 },
      ],
    },
    '10a': {
      resources: [
        { studentId: 'st10', type: 'Cheat sheet', subject: 'Mathematics', title: 'Quadratic Equations - factorise or formula?', content: 'Try factorising first when the numbers are small.\nUse x = (-b +/- sqrt(b^2 - 4ac)) / 2a when factorising is hard.\nCheck the discriminant b^2 - 4ac before you start.', minutesAgo: 150 },
        { studentId: 'st14', type: 'Diagram', subject: 'Science', title: 'Ray diagram: plane mirror reflection', content: 'The angle of incidence equals the angle of reflection. The image is virtual, erect and the same size as the object.', image: MIRROR_DIAGRAM, fileName: 'mirror-reflection.svg', minutesAgo: 330 },
      ],
      messages: [
        { studentId: 'st10', text: 'Quick quadratic cheat sheet is up - factorise vs formula in one card.', resource: 0, minutesAgo: 148 },
        { studentId: 'st15', text: 'The discriminant tip saved me on the last numerical.', minutesAgo: 132 },
        { studentId: 'st14', text: 'Posted a mirror ray diagram for the Light chapter.', resource: 1, minutesAgo: 328 },
      ],
    },
  },
  college: {
    bsc1: {
      resources: [
        { studentId: 'st2', type: 'Cheat sheet', subject: 'Mathematics', title: 'Derivatives - quick rules', content: 'd/dx x^n = n x^(n-1)\nd/dx sin x = cos x\nd/dx cos x = -sin x\nd/dx (u v) = u dv + v du\nAt a point: differentiate first, then substitute.', minutesAgo: 70 },
        { studentId: 'st6', type: 'Diagram', subject: 'Physics', title: 'Projectile motion - velocity components', content: 'Horizontal velocity stays u cos(theta). Vertical velocity becomes zero at the highest point.', image: PROJECTILE_DIAGRAM, fileName: 'projectile-components.svg', minutesAgo: 260 },
        { studentId: 'st4', type: 'Notes', subject: 'Mathematics', title: 'Limits: what to try when you get 0/0', content: '1. Factorise and cancel common factors.\n2. Multiply by the conjugate if there is a square root.\n3. Simplify, then substitute again.', minutesAgo: 390 },
      ],
      messages: [
        { studentId: 'st2', text: 'Shared a Derivatives quick-rules cheat sheet before the quiz.', resource: 0, minutesAgo: 69 },
        { studentId: 'st8', text: 'The product rule reminder is exactly what I needed.', minutesAgo: 58 },
        { studentId: 'st6', text: 'Here is my projectile motion diagram with the velocity components.', resource: 1, minutesAgo: 258 },
        { studentId: 'st3', text: 'Anyone else stuck on the 0/0 limits? Let us compare steps.', minutesAgo: 110 },
      ],
    },
    bsc3: {
      resources: [
        { studentId: 'st10', type: 'Cheat sheet', subject: 'Mathematics', title: 'Integration formulas - one page', content: 'integral x^n dx = x^(n+1)/(n+1) + C\nintegral 1/x dx = ln|x| + C\nintegral e^x dx = e^x + C\nIntegration by parts: integral u dv = uv - integral v du', minutesAgo: 180 },
        { studentId: 'st14', type: 'Diagram', subject: 'Physics', title: 'Total internal reflection ray diagram', content: 'Light going from a denser to a rarer medium reflects back inside when the angle of incidence is greater than the critical angle.', image: TIR_DIAGRAM, fileName: 'total-internal-reflection.svg', minutesAgo: 360 },
      ],
      messages: [
        { studentId: 'st10', text: 'Integration formulas cheatsheet - one page for the whole unit.', resource: 0, minutesAgo: 178 },
        { studentId: 'st12', text: 'Saving this for the ODE practice set too.', minutesAgo: 165 },
        { studentId: 'st14', text: 'Made a TIR ray diagram for Optics revision.', resource: 1, minutesAgo: 358 },
      ],
    },
  },
};

export function createCommunitySeed(type, students = [], now = Date.now()) {
  const byId = Object.fromEntries((students || []).map((s) => [s.id, s.name]));
  const defs = COMMUNITY_SEED[type] || {};
  const sharedResources = [];
  const chatMessages = [];
  Object.entries(defs).forEach(([classId, seed]) => {
    const resIds = [];
    (seed.resources || []).forEach((r, i) => {
      const id = `res-${type}-${classId}-${i + 1}`;
      resIds.push(id);
      sharedResources.push({
        id,
        classId,
        studentId: r.studentId,
        authorName: byId[r.studentId] || 'Classmate',
        subject: r.subject,
        type: r.type,
        title: r.title,
        content: r.content || '',
        image: r.image || null,
        fileName: r.fileName || null,
        at: now - r.minutesAgo * MIN,
      });
    });
    (seed.messages || []).forEach((m, i) => {
      chatMessages.push({
        id: `msg-${type}-${classId}-${i + 1}`,
        classId,
        studentId: m.studentId,
        authorName: byId[m.studentId] || 'Classmate',
        text: m.text,
        resourceId: m.resource === undefined ? null : resIds[m.resource] || null,
        at: now - m.minutesAgo * MIN,
      });
    });
  });
  return { chatMessages, sharedResources };
}

export function createSeedState(type = 'school') {
  const institutionType = INSTITUTIONS[type] ? type : 'school';
  const inst = INSTITUTIONS[institutionType];
  const now = Date.now();
  const yesterdayISO = new Date(now - DAY).toISOString().slice(0, 10);

  const students = STUDENT_SEED[institutionType].map(([id, name, classId, accuracy, solved, lastActiveDays, weakTopic], i) => ({
    id,
    name,
    classId,
    roll: (i % 8) + 1,
    accuracy,
    solved,
    lastActiveDays,
    weakTopic,
    mastery: {
      [inst.subjects[0]]: clamp(accuracy + (((i * 7) % 11) - 5), 20, 98),
      [inst.subjects[1]]: clamp(accuracy + (((i * 5) % 11) - 5), 20, 98),
    },
    xp: 60 + solved * 25 + accuracy,
    streak: STREAKS[i],
    lastPracticeDay: yesterdayISO,
  }));

  const assignments = ASSIGNMENT_SEED[institutionType].map((a) => ({
    id: a.id,
    classId: a.classId,
    subject: a.subject,
    topic: a.topic,
    title: a.title,
    questionIds: a.questionIds,
    due: a.due,
    assignedBy: inst.teacher.name,
    createdAt: now - a.createdAgo,
    attempts: {},
  }));

  const attempts = [];
  let seedIndex = 0;
  for (const a of assignments) {
    for (const [studentId, score] of ATTEMPT_SEED[institutionType][a.id] || []) {
      seedIndex += 1;
      const total = a.questionIds.length;
      const pct = Math.round((score / total) * 100);
      const at = now - seedIndex * 4 * HOUR - 30 * MIN;
      attempts.push({
        id: `att-seed-${institutionType}-${seedIndex}`,
        assignmentId: a.id,
        studentId,
        score,
        total,
        pct,
        weakTopics: pct < 100 ? [a.topic] : [],
        at,
        title: a.title,
        subject: a.subject,
      });
      a.attempts[studentId] = { score, total, pct, at };
    }
  }
  attempts.sort((x, y) => x.at - y.at);

  const doubts = DOUBT_SEED[institutionType].map((d) => ({
    id: d.id,
    studentId: d.studentId,
    subject: d.subject,
    text: d.text,
    status: d.status,
    createdAt: now - d.minutesAgo * MIN,
    answer: d.answer || null,
    answeredBy: d.answeredBy || null,
    answeredAt: d.status === 'answered' ? now - d.answeredMinutesAgo * MIN : null,
  }));

  const classes = CLASS_SEED[institutionType].map((c) => ({ ...c, subjects: c.subjects.map((s) => ({ ...s })) }));

  const notes = NOTES_SEED[institutionType].map((n) => ({
    id: `note-${institutionType}-${n.id}`,
    subject: n.subject,
    title: n.title,
    kind: n.kind,
    fileName: n.fileName,
    excerpt: n.excerpt,
    uploadedBy: inst.teacher.name,
    uploadedAt: now - n.daysAgo * DAY,
  }));

  const sessions = SESSION_SEED[institutionType].map((s, i) => {
    const cls = classes.find((c) => c.id === s.classId);
    const subject = cls?.subjects?.find((x) => x.name === s.subject);
    const teacher = subject?.teacher || inst.teacher.name;
    return {
      id: s.id,
      classId: s.classId,
      subject: s.subject,
      teacher,
      topic: s.topic,
      at: sessionAt(now, s.daysAhead, s.hour, s.minute),
      duration: s.duration,
      note: s.note,
      link: makeMeetLink(),
      createdBy: teacher,
      createdByRole: 'teacher',
      createdAt: now - (i + 1) * 3 * HOUR,
    };
  });

  const community = createCommunitySeed(institutionType, students, now);

  return {
    version: 2,
    institutionType,
    school: {
      name: inst.name,
      session: inst.session,
      baselineGraded: inst.baselineGraded,
      baselineAnswered: inst.baselineAnswered,
    },
    currentStudentId: 'st1',
    classes,
    students,
    teachers: [],
    assignments,
    attempts,
    doubts,
    notes,
    sessions,
    aiStats: { day: localDay(now), byTopic: { ...AI_STATS_SEED[institutionType] } },
    aiUsage: {},
    mistakes: [],
    chatMessages: community.chatMessages,
    sharedResources: community.sharedResources,
  };
}
