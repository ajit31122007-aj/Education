/* ============================================================
   ExamCook — Mock Test Engine & Question Bank (js/mock-test.js)
   Includes 25 original competitive exam MCQs, 10 Mock Tests,
   search & filtering, CBT exam interface, countdown timer with
   auto-submit, palette tracking, result analytics & solutions.
   ============================================================ */

(function () {
  'use strict';

  const Storage = window.ExamCookStorage;
  const UI = window.ExamCookUI;

  // 25+ Sample Competitive Exam Questions across 4 core subjects
  const QUESTION_BANK = [
    // Quantitative Aptitude (7)
    {
      id: 'q1',
      subject: 'Quantitative Aptitude',
      difficulty: 'Easy',
      text: 'A train 180 m long passes a pole in 9 seconds. What is the speed of the train in km/h?',
      options: ['64 km/h', '72 km/h', '78 km/h', '80 km/h'],
      answer: 1,
      explanation: 'Speed = Distance / Time = 180 / 9 = 20 m/s. Convert to km/h: 20 × (18/5) = 72 km/h.'
    },
    {
      id: 'q2',
      subject: 'Quantitative Aptitude',
      difficulty: 'Easy',
      text: 'If 20% of a number is 48, what is 35% of the same number?',
      options: ['72', '80', '84', '96'],
      answer: 2,
      explanation: '20% = 48 ⇒ 100% = 48 × 5 = 240. Therefore, 35% of 240 = (35/100) × 240 = 84.'
    },
    {
      id: 'q3',
      subject: 'Quantitative Aptitude',
      difficulty: 'Medium',
      text: 'A shopkeeper buys an article for ₹600 and sells it at a profit of 25%. If he gives a discount of 20% on the marked price, what is the marked price?',
      options: ['₹875', '₹900', '₹937.50', '₹960'],
      answer: 2,
      explanation: 'SP = 600 × 1.25 = ₹750. Since SP is 80% of MP, MP = 750 / 0.8 = ₹937.50.'
    },
    {
      id: 'q4',
      subject: 'Quantitative Aptitude',
      difficulty: 'Medium',
      text: 'A and B can complete a piece of work in 12 days and 18 days respectively. Working together, in how many days will they finish the work?',
      options: ['6.4 days', '7.2 days', '7.5 days', '8 days'],
      answer: 1,
      explanation: 'Combined rate = 1/12 + 1/18 = 5/36 per day. Time = 36/5 = 7.2 days.'
    },
    {
      id: 'q5',
      subject: 'Quantitative Aptitude',
      difficulty: 'Medium',
      text: 'What is the simple interest on ₹5,000 at 8% per annum for 3 years?',
      options: ['₹1,000', '₹1,120', '₹1,200', '₹1,250'],
      answer: 2,
      explanation: 'SI = (P × R × T) / 100 = (5000 × 8 × 3) / 100 = ₹1,200.'
    },
    {
      id: 'q6',
      subject: 'Quantitative Aptitude',
      difficulty: 'Hard',
      text: 'The ratio of present ages of Ravi and Kiran is 4:5. After 6 years, the ratio becomes 5:6. What is Ravi’s present age?',
      options: ['20 years', '24 years', '28 years', '30 years'],
      answer: 1,
      explanation: '(4x + 6) / (5x + 6) = 5/6 ⇒ 24x + 36 = 25x + 30 ⇒ x = 6. Ravi’s age = 4 × 6 = 24 years.'
    },
    {
      id: 'q7',
      subject: 'Quantitative Aptitude',
      difficulty: 'Hard',
      text: 'If x + 1/x = 5, what is the value of x² + 1/x²?',
      options: ['21', '23', '25', '27'],
      answer: 1,
      explanation: 'Square both sides: x² + 1/x² + 2 = 25 ⇒ x² + 1/x² = 23.'
    },

    // Reasoning (6)
    {
      id: 'q8',
      subject: 'Reasoning',
      difficulty: 'Easy',
      text: 'Find the missing number in the series: 3, 8, 15, 24, 35, ?',
      options: ['44', '46', '48', '50'],
      answer: 2,
      explanation: 'Pattern is n² - 1: 2²-1=3, 3²-1=8, 4²-1=15, 5²-1=24, 6²-1=35, next is 7²-1 = 48.'
    },
    {
      id: 'q9',
      subject: 'Reasoning',
      difficulty: 'Easy',
      text: 'In a certain code language, "COOK" is written as "DPPL". How is "EXAM" written in that code?',
      options: ['FYBN', 'FXBN', 'FYAN', 'EZBM'],
      answer: 0,
      explanation: 'Each letter shifts +1 forward: E→F, X→Y, A→B, M→N ⇒ FYBN.'
    },
    {
      id: 'q10',
      subject: 'Reasoning',
      difficulty: 'Medium',
      text: 'Pointing to a photograph, Amit said, "She is the daughter of my grandfather’s only son." How is the girl related to Amit?',
      options: ['Cousin', 'Sister', 'Aunt', 'Mother'],
      answer: 1,
      explanation: 'Amit’s grandfather’s only son is Amit’s father. The daughter of his father is his sister.'
    },
    {
      id: 'q11',
      subject: 'Reasoning',
      difficulty: 'Medium',
      text: 'Choose the odd one out: 121, 169, 225, 256, 289, 343.',
      options: ['169', '256', '289', '343'],
      answer: 3,
      explanation: 'All numbers except 343 are perfect squares (11², 13², 15², 16², 17²). 343 is a perfect cube (7³).'
    },
    {
      id: 'q12',
      subject: 'Reasoning',
      difficulty: 'Medium',
      text: 'A person walks 6 km North, turns right and walks 8 km. How far is he from his starting point?',
      options: ['10 km', '12 km', '14 km', '9 km'],
      answer: 0,
      explanation: 'By Pythagoras theorem: √(6² + 8²) = √(36 + 64) = √100 = 10 km.'
    },
    {
      id: 'q13',
      subject: 'Reasoning',
      difficulty: 'Hard',
      text: 'At 3:30 PM, what is the smaller angle between the hour hand and the minute hand of a clock?',
      options: ['65°', '70°', '75°', '80°'],
      answer: 2,
      explanation: 'Angle = |30H - 5.5M| = |30(3) - 5.5(30)| = |90 - 165| = 75°.'
    },

    // English Language (6)
    {
      id: 'q14',
      subject: 'English Language',
      difficulty: 'Easy',
      text: 'Choose the correct synonym of the word "METICULOUS".',
      options: ['Careless', 'Thorough', 'Hasty', 'Vague'],
      answer: 1,
      explanation: '"Meticulous" means showing great attention to detail; "Thorough" is the closest synonym.'
    },
    {
      id: 'q15',
      subject: 'English Language',
      difficulty: 'Easy',
      text: 'Choose the correct antonym of "CANDID".',
      options: ['Honest', 'Frank', 'Deceitful', 'Direct'],
      answer: 2,
      explanation: '"Candid" means truthful and straightforward. Its opposite is "Deceitful".'
    },
    {
      id: 'q16',
      subject: 'English Language',
      difficulty: 'Medium',
      text: 'Identify the correctly spelt word:',
      options: ['Accomodation', 'Accommodation', 'Acomodation', 'Accommadation'],
      answer: 1,
      explanation: '"Accommodation" contains double "c" and double "m".'
    },
    {
      id: 'q17',
      subject: 'English Language',
      difficulty: 'Medium',
      text: 'Choose the right meaning of the idiom: "Burn the midnight oil".',
      options: ['Waste resources', 'Work or study late at night', 'Feel angry', 'Take a shortcut'],
      answer: 1,
      explanation: '"Burn the midnight oil" means to work or study diligently late into the night.'
    },
    {
      id: 'q18',
      subject: 'English Language',
      difficulty: 'Medium',
      text: 'Fill in the blank: Neither the manager nor the employees _____ present at the meeting.',
      options: ['was', 'were', 'is', 'has been'],
      answer: 1,
      explanation: 'With "neither...nor", the verb agrees with the closer subject ("employees"), which is plural → "were".'
    },
    {
      id: 'q19',
      subject: 'English Language',
      difficulty: 'Hard',
      text: 'One-word substitution: "A person who knows many languages".',
      options: ['Philatelist', 'Polyglot', 'Stoic', 'Altruist'],
      answer: 1,
      explanation: 'A "Polyglot" is someone who speaks or understands several languages.'
    },

    // General Awareness (6)
    {
      id: 'q20',
      subject: 'General Awareness',
      difficulty: 'Easy',
      text: 'Which Article of the Indian Constitution abolishes untouchability?',
      options: ['Article 14', 'Article 16', 'Article 17', 'Article 19'],
      answer: 2,
      explanation: 'Article 17 of the Indian Constitution abolishes untouchability and forbids its practice in any form.'
    },
    {
      id: 'q21',
      subject: 'General Awareness',
      difficulty: 'Easy',
      text: 'Who is known as the "Father of the Indian Constitution"?',
      options: ['Mahatma Gandhi', 'Dr. B. R. Ambedkar', 'Dr. Rajendra Prasad', 'Jawaharlal Nehru'],
      answer: 1,
      explanation: 'Dr. B. R. Ambedkar chaired the Drafting Committee of the Constituent Assembly.'
    },
    {
      id: 'q22',
      subject: 'General Awareness',
      difficulty: 'Medium',
      text: 'Which bank serves as the central bank of India?',
      options: ['State Bank of India', 'NABARD', 'Reserve Bank of India', 'SIDBI'],
      answer: 2,
      explanation: 'The Reserve Bank of India (RBI), established in 1935, is India’s central banking institution.'
    },
    {
      id: 'q23',
      subject: 'General Awareness',
      difficulty: 'Medium',
      text: 'What is the SI unit of electrical resistance?',
      options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
      answer: 2,
      explanation: 'The SI unit of electrical resistance is the Ohm (Ω).'
    },
    {
      id: 'q24',
      subject: 'General Awareness',
      difficulty: 'Medium',
      text: 'Which river is also known as "Dakshin Ganga" (Ganga of the South)?',
      options: ['Krishna', 'Cauvery', 'Godavari', 'Narmada'],
      answer: 2,
      explanation: 'The Godavari is the largest peninsular river in India and is often called Dakshin Ganga.'
    },
    {
      id: 'q25',
      subject: 'General Awareness',
      difficulty: 'Hard',
      text: 'Which schedule of the Indian Constitution lists the 22 officially recognized languages?',
      options: ['Sixth Schedule', 'Seventh Schedule', 'Eighth Schedule', 'Tenth Schedule'],
      answer: 2,
      explanation: 'The Eighth Schedule of the Indian Constitution enumerates 22 official languages.'
    }
  ];

  // Catalog of 10 Mock Tests
  const TEST_CATALOG = [
    {
      id: 'mock-ssc-1',
      title: 'SSC CGL Tier-I Sample Mock #1',
      exam: 'SSC',
      type: 'Comprehensive Sample',
      difficulty: 'Medium',
      durationMin: 18,
      questionCount: 20,
      maxScore: 40,
      desc: 'Balanced sample questions from Quant, Reasoning, English, and General Awareness.',
      questionIds: QUESTION_BANK.slice(0, 20).map((q) => q.id)
    },
    {
      id: 'mock-bank-1',
      title: 'IBPS PO Prelims Speed Test',
      exam: 'Banking',
      type: 'Comprehensive Sample',
      difficulty: 'Medium',
      durationMin: 16,
      questionCount: 20,
      maxScore: 40,
      desc: 'Speed-focused sample practice covering arithmetic, reasoning, grammar, and banking awareness.',
      questionIds: QUESTION_BANK.slice(2, 22).map((q) => q.id)
    },
    {
      id: 'mock-rrb-1',
      title: 'RRB NTPC CBT-1 Sample Practice Set',
      exam: 'Railway',
      type: 'Comprehensive Sample',
      difficulty: 'Easy',
      durationMin: 15,
      questionCount: 20,
      maxScore: 40,
      desc: 'Railway-style practice questions with instant solutions and accuracy tracking.',
      questionIds: QUESTION_BANK.slice(0, 20).map((q) => q.id)
    },
    {
      id: 'mock-upsc-1',
      title: 'UPSC Prelims GS Mini Mock',
      exam: 'UPSC',
      type: 'Comprehensive Sample',
      difficulty: 'Hard',
      durationMin: 20,
      questionCount: 20,
      maxScore: 40,
      desc: 'Sample General Studies and aptitude questions for focused practice.',
      questionIds: QUESTION_BANK.slice(5, 25).map((q) => q.id)
    },
    {
      id: 'mock-sec-quant',
      title: 'Quantitative Aptitude Sectional Drill',
      exam: 'SSC',
      type: 'Sectional',
      difficulty: 'Medium',
      durationMin: 10,
      questionCount: 7,
      maxScore: 14,
      desc: 'Master percentages, profit & loss, SI, ages, trains, and algebra shortcuts.',
      questionIds: QUESTION_BANK.filter((q) => q.subject === 'Quantitative Aptitude').map((q) => q.id)
    },
    {
      id: 'mock-sec-reason',
      title: 'Logical Reasoning Booster',
      exam: 'Banking',
      type: 'Sectional',
      difficulty: 'Easy',
      durationMin: 8,
      questionCount: 6,
      maxScore: 12,
      desc: 'Series, coding-decoding, blood relations, directions, and clock angle problems.',
      questionIds: QUESTION_BANK.filter((q) => q.subject === 'Reasoning').map((q) => q.id)
    },
    {
      id: 'mock-sec-eng',
      title: 'English Grammar & Vocab Test',
      exam: 'SSC',
      type: 'Sectional',
      difficulty: 'Easy',
      durationMin: 8,
      questionCount: 6,
      maxScore: 12,
      desc: 'Synonyms, antonyms, idioms, spelling rules, and subject-verb agreement.',
      questionIds: QUESTION_BANK.filter((q) => q.subject === 'English Language').map((q) => q.id)
    },
    {
      id: 'mock-sec-ga',
      title: 'General Awareness Rapid Fire',
      exam: 'UPSC',
      type: 'Sectional',
      difficulty: 'Medium',
      durationMin: 6,
      questionCount: 6,
      maxScore: 12,
      desc: 'Polity articles, RBI basics, rivers of India, science units, and Constitution schedules.',
      questionIds: QUESTION_BANK.filter((q) => q.subject === 'General Awareness').map((q) => q.id)
    },
    {
      id: 'mock-ssc-hard',
      title: 'SSC CHSL Advanced Ranker Set',
      exam: 'SSC',
      type: 'Comprehensive Sample',
      difficulty: 'Hard',
      durationMin: 22,
      questionCount: 25,
      maxScore: 50,
      desc: 'Complete 25-question challenge featuring every tough question in the ExamCook bank.',
      questionIds: QUESTION_BANK.map((q) => q.id)
    },
    {
      id: 'mock-rrb-speed',
      title: 'Railway Group D Quick Sprint',
      exam: 'Railway',
      type: 'Sectional',
      difficulty: 'Easy',
      durationMin: 12,
      questionCount: 12,
      maxScore: 24,
      desc: 'Fast-paced 12-question sprint ideal for daily warm-up before full mock tests.',
      questionIds: QUESTION_BANK.slice(0, 12).map((q) => q.id)
    }
  ];

  // Runtime state for active exam
  let examState = null;
  let timerInterval = null;
  let activeCategory = 'All';
  let resultChartInstance = null;

  function getQuestionById(id) {
    return QUESTION_BANK.find((q) => q.id === id);
  }

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // Render Test Catalog Grid with active filters
  function renderCatalog() {
    const grid = document.getElementById('mockTestGrid');
    if (!grid) return;

    const search = (document.getElementById('testSearch')?.value || '').trim().toLowerCase();
    const exam = document.getElementById('testExamFilter')?.value || 'All';
    const diff = document.getElementById('testDiffFilter')?.value || 'All';

    const filtered = TEST_CATALOG.filter((t) => {
      if (activeCategory !== 'All' && t.type !== activeCategory) return false;
      if (exam !== 'All' && t.exam !== exam) return false;
      if (diff !== 'All' && t.difficulty !== diff) return false;
      if (search && !`${t.title} ${t.desc} ${t.exam}`.toLowerCase().includes(search)) return false;
      return true;
    });

    const countEl = document.getElementById('testResultCount');
    if (countEl) countEl.textContent = `${filtered.length} test${filtered.length === 1 ? '' : 's'} available`;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <i data-lucide="search-x" style="width:40px;height:40px;margin:0 auto;"></i>
          <h3>No matching tests found</h3>
          <p>Try clearing your search or choosing a different exam filter.</p>
        </div>`;
      UI.refreshIcons();
      return;
    }

    const diffClass = { Easy: 'badge-green', Medium: 'badge-amber', Hard: 'badge-red' };

    grid.innerHTML = filtered
      .map(
        (t) => `
        <article class="card card-hover test-card">
          <div class="test-card-badges">
            <span class="badge badge-navy">${UI.escapeHtml(t.exam)}</span>
            <span class="badge badge-blue">${UI.escapeHtml(t.type)}</span>
            <span class="badge ${diffClass[t.difficulty] || 'badge-green'}">${t.difficulty}</span>
          </div>
          <div>
            <h3>${UI.escapeHtml(t.title)}</h3>
            <p class="mt-1">${UI.escapeHtml(t.desc)}</p>
          </div>
          <div class="test-specs">
            <div><strong>${t.questionCount}</strong><span>Questions</span></div>
            <div><strong>${t.durationMin}m</strong><span>Duration</span></div>
            <div><strong>${t.maxScore}</strong><span>Marks</span></div>
          </div>
          <div class="test-card-footer">
            <span class="text-muted" style="font-size:0.78rem;display:inline-flex;align-items:center;gap:4px;">
              <i data-lucide="book-open" style="width:14px;height:14px;"></i> Exam-style sample content
            </span>
            <button class="btn btn-primary btn-sm" style="margin-left:auto;" data-start-test="${t.id}">
              Start Test <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </article>`
      )
      .join('');

    grid.querySelectorAll('[data-start-test]').forEach((btn) => {
      btn.addEventListener('click', () => startTest(btn.getAttribute('data-start-test')));
    });

    UI.refreshIcons();
  }

  // Launch Live CBT Exam Interface
  function startTest(testId, customTitle = null) {
    const test = TEST_CATALOG.find((t) => t.id === testId);
    if (!test) {
      UI.toast('This practice test could not be found. Please choose another test.', 'error');
      return;
    }
    const questions = test.questionIds.map(getQuestionById).filter(Boolean);
    if (!questions.length || questions.length !== test.questionCount) {
      UI.toast('This test is temporarily unavailable because its question set is incomplete.', 'error');
      return;
    }

    examState = {
      test: customTitle ? { ...test, title: customTitle } : test,
      questions,
      currentIdx: 0,
      answers: {}, // { index: optionIdx }
      marked: {},  // { index: true }
      visited: { 0: true },
      remainingSec: test.durationMin * 60,
      totalSec: test.durationMin * 60,
      submitted: false,
      negativeMarking: Storage.getActiveUser()?.settings?.negativeMarking !== false
    };

    const examScreen = document.getElementById('examScreen');
    examScreen.classList.remove('hidden');
    examScreen.setAttribute('aria-modal', 'true');
    document.body.style.overflow = 'hidden';

    document.getElementById('examTitle').textContent = examState.test.title;
    document.getElementById('examSubtitle').textContent = `${test.exam} • ${test.type} • +2 correct / ${examState.negativeMarking ? '-0.5 wrong' : 'no negative'}`;

    renderCurrentQuestion();
    renderPalette();
    startTimer();
  }

  function startTimer() {
    clearInterval(timerInterval);
    const timerEl = document.getElementById('examTimer');
    const timerText = document.getElementById('examTimerText');
    examState.deadlineAt = Date.now() + examState.remainingSec * 1000;

    function update() {
      if (!examState || examState.submitted) {
        clearInterval(timerInterval);
        return;
      }
      examState.remainingSec = Math.max(0, Math.ceil((examState.deadlineAt - Date.now()) / 1000));
      timerText.textContent = formatTimer(examState.remainingSec);
      timerEl.classList.toggle('warning', examState.remainingSec <= 120);
      if (examState.remainingSec <= 0) {
        clearInterval(timerInterval);
        UI.toast('Time is up! Auto-submitting your test...', 'warning');
        submitExam(true);
      }
    }

    update();
    timerInterval = setInterval(update, 250);
  }

  function renderCurrentQuestion() {
    const idx = examState.currentIdx;
    const q = examState.questions[idx];
    examState.visited[idx] = true;

    document.getElementById('qNumberLabel').textContent = `Question ${idx + 1} of ${examState.questions.length}`;
    document.getElementById('qSubjectBadge').textContent = q.subject;
    document.getElementById('qDiffBadge').textContent = q.difficulty;
    document.getElementById('qDiffBadge').className = `badge ${q.difficulty === 'Hard' ? 'badge-red' : q.difficulty === 'Medium' ? 'badge-amber' : 'badge-green'}`;
    document.getElementById('qText').textContent = q.text;

    const optionsEl = document.getElementById('qOptionsList');
    const letters = ['A', 'B', 'C', 'D'];
    const selected = examState.answers[idx];

    optionsEl.innerHTML = q.options
      .map(
        (opt, oIdx) => `
        <button type="button" class="option-item ${selected === oIdx ? 'selected' : ''}" data-option-idx="${oIdx}">
          <span class="option-key">${letters[oIdx]}</span>
          <span>${UI.escapeHtml(opt)}</span>
        </button>`
      )
      .join('');

    optionsEl.querySelectorAll('[data-option-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        examState.answers[idx] = Number(btn.getAttribute('data-option-idx'));
        renderCurrentQuestion();
        renderPalette();
      });
    });

    const markBtn = document.getElementById('markReviewBtn');
    const isMarked = Boolean(examState.marked[idx]);
    markBtn.innerHTML = `<i data-lucide="flag"></i> ${isMarked ? 'Unmark Review' : 'Mark for Review'}`;

    document.getElementById('prevQuestionBtn').disabled = idx === 0;
    document.getElementById('nextQuestionBtn').innerHTML =
      idx === examState.questions.length - 1
        ? 'Review & Submit <i data-lucide="check-circle-2"></i>'
        : 'Save & Next <i data-lucide="arrow-right"></i>';

    UI.refreshIcons();
  }

  function renderPalette() {
    const grid = document.getElementById('paletteGrid');
    const total = examState.questions.length;

    let answered = 0;
    let marked = 0;
    let unattempted = 0;

    grid.innerHTML = examState.questions
      .map((_, i) => {
        const hasAns = Object.prototype.hasOwnProperty.call(examState.answers, i);
        const isMark = Boolean(examState.marked[i]);
        const isVisited = Boolean(examState.visited[i]);

        let cls = 'palette-btn';
        if (hasAns && isMark) {
          cls += ' answered-marked';
          answered += 1;
          marked += 1;
        } else if (hasAns) {
          cls += ' answered';
          answered += 1;
        } else if (isMark) {
          cls += ' marked';
          marked += 1;
          unattempted += 1;
        } else if (isVisited) {
          cls += ' visited';
          unattempted += 1;
        } else {
          unattempted += 1;
        }
        if (i === examState.currentIdx) cls += ' current';

        return `<button type="button" class="${cls}" data-jump-idx="${i}">${i + 1}</button>`;
      })
      .join('');

    grid.querySelectorAll('[data-jump-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        examState.currentIdx = Number(btn.getAttribute('data-jump-idx'));
        renderCurrentQuestion();
        renderPalette();
      });
    });

    document.getElementById('statAnswered').textContent = answered;
    document.getElementById('statMarked').textContent = marked;
    document.getElementById('statUnattempted').textContent = unattempted;
    document.getElementById('paletteProgressText').textContent = `${answered}/${total} Answered`;
  }

  function openSubmitModal() {
    if (!examState || examState.submitted) return;
    const total = examState.questions.length;
    const answered = Object.keys(examState.answers).length;
    const marked = Object.keys(examState.marked).filter((k) => examState.marked[k]).length;
    const unattempted = total - answered;

    document.getElementById('modalAnsCount').textContent = answered;
    document.getElementById('modalUnattCount').textContent = unattempted;
    document.getElementById('modalMarkCount').textContent = marked;
    document.getElementById('submitConfirmModal').classList.add('open');
  }

  function submitExam(auto = false) {
    if (!examState || examState.submitted) return;
    examState.submitted = true;
    clearInterval(timerInterval);
    document.getElementById('submitConfirmModal').classList.remove('open');

    const total = examState.questions.length;
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;
    const subjectBreakdown = {};

    examState.questions.forEach((q, i) => {
      if (!subjectBreakdown[q.subject]) subjectBreakdown[q.subject] = { correct: 0, total: 0 };
      subjectBreakdown[q.subject].total += 1;

      if (!Object.prototype.hasOwnProperty.call(examState.answers, i)) {
        unattempted += 1;
      } else if (examState.answers[i] === q.answer) {
        correct += 1;
        subjectBreakdown[q.subject].correct += 1;
      } else {
        incorrect += 1;
      }
    });

    const penalty = examState.negativeMarking ? incorrect * 0.5 : 0;
    const rawScore = Math.max(0, Number((correct * 2 - penalty).toFixed(2)));
    const maxScore = total * 2;
    const percentage = Math.round((rawScore / maxScore) * 100);
    const attempted = correct + incorrect;
    const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
    const durationSec = Math.max(10, examState.totalSec - Math.max(0, examState.remainingSec));

    const result = {
      id: 'hist-' + Date.now(),
      testId: examState.test.id,
      title: examState.test.title,
      exam: examState.test.exam,
      type: examState.test.type,
      totalQuestions: total,
      correct,
      incorrect,
      unattempted,
      score: rawScore,
      maxScore,
      percentage,
      accuracy,
      durationSec,
      date: new Date().toISOString(),
      subjectBreakdown
    };

    const creditsEarned = Storage.recordTestResult(result);
    UI.syncUserChrome();
    UI.renderNotifications();

    // Hide live exam overlay and show result section
    document.getElementById('examScreen').classList.add('hidden');
    document.body.style.overflow = '';
    showResultScreen(result, creditsEarned, auto);
  }

  function showResultScreen(result, creditsEarned, auto) {
    document.getElementById('catalogView').classList.add('hidden');
    const resultView = document.getElementById('resultView');
    resultView.classList.remove('hidden');

    const verdict =
      result.percentage >= 80
        ? 'Outstanding Performance!'
        : result.percentage >= 60
        ? 'Good Job — Keep Pushing!'
        : 'Solid Attempt — Review Solutions!';

    document.getElementById('resultVerdict').textContent = auto ? `Auto-Submitted: ${verdict}` : verdict;
    document.getElementById('resultTestTitle').textContent = `${result.title} • Earned +${creditsEarned} Credits`;
    document.getElementById('resultScoreDisplay').textContent = `${result.score}/${result.maxScore}`;
    document.getElementById('resultPctDisplay').textContent = `${result.percentage}% Score`;

    document.getElementById('resTotal').textContent = result.totalQuestions;
    document.getElementById('resCorrect').textContent = result.correct;
    document.getElementById('resIncorrect').textContent = result.incorrect;
    document.getElementById('resUnattempted').textContent = result.unattempted;
    document.getElementById('resAccuracy').textContent = `${result.accuracy}%`;
    document.getElementById('resTime').textContent = Storage.formatDuration(result.durationSec);

    // Subject breakdown bars
    const subjContainer = document.getElementById('resultSubjectBreakdown');
    subjContainer.innerHTML = Object.keys(result.subjectBreakdown)
      .map((subj) => {
        const s = result.subjectBreakdown[subj];
        const pct = Math.round((s.correct / s.total) * 100);
        return `
          <div class="progress-row">
            <div class="progress-label">
              <span>${UI.escapeHtml(subj)}</span>
              <span>${s.correct}/${s.total} (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${pct >= 70 ? '' : pct >= 40 ? 'amber' : 'navy'}" style="width:${pct}%"></div>
            </div>
          </div>`;
      })
      .join('');

    // Result Chart.js doughnut
    const canvas = document.getElementById('resultBreakdownChart');
    if (canvas && typeof window.Chart !== 'undefined') {
      if (resultChartInstance) resultChartInstance.destroy();
      const isDark = Storage.getTheme() === 'dark';
      resultChartInstance = new window.Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: ['Correct', 'Incorrect', 'Unattempted'],
          datasets: [
            {
              data: [result.correct, result.incorrect, result.unattempted],
              backgroundColor: ['#08A65A', '#DC2626', '#94A3B8'],
              borderColor: isDark ? '#0D1A36' : '#FFFFFF',
              borderWidth: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: isDark ? '#A1B2D1' : '#566789', usePointStyle: true, font: { weight: '600' } }
            }
          }
        }
      });
    }

    renderSolutions('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    UI.refreshIcons();
  }

  function renderSolutions(filter = 'all') {
    const list = document.getElementById('solutionsList');
    if (!list || !examState) return;
    const letters = ['A', 'B', 'C', 'D'];

    const items = examState.questions
      .map((q, i) => {
        const picked = Object.prototype.hasOwnProperty.call(examState.answers, i) ? examState.answers[i] : null;
        const status = picked === null ? 'unattempted' : picked === q.answer ? 'correct' : 'incorrect';
        return { q, i, picked, status };
      })
      .filter((item) => filter === 'all' || item.status === filter);

    if (!items.length) {
      list.innerHTML = `<p class="text-muted text-center" style="padding:20px;">No questions match this filter.</p>`;
      return;
    }

    list.innerHTML = items
      .map(({ q, i, picked, status }) => {
        const badgeCls = status === 'correct' ? 'badge-green' : status === 'incorrect' ? 'badge-red' : 'badge-navy';
        const statusLabel = status === 'correct' ? 'Correct (+2)' : status === 'incorrect' ? 'Incorrect' : 'Unattempted';
        return `
          <div class="card mb-2" style="padding:20px;">
            <div class="q-meta" style="margin-bottom:12px;padding-bottom:12px;">
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <strong>Q${i + 1}.</strong>
                <span class="badge badge-blue">${UI.escapeHtml(q.subject)}</span>
                <span class="badge ${badgeCls}">${statusLabel}</span>
              </div>
              <span class="text-muted" style="font-size:0.8rem;">Correct: Option ${letters[q.answer]}</span>
            </div>
            <p style="font-weight:700;margin-bottom:12px;">${UI.escapeHtml(q.text)}</p>
            <div class="grid-2" style="gap:10px;">
              ${q.options
                .map((opt, oIdx) => {
                  let cls = 'option-item';
                  if (oIdx === q.answer) cls += ' correct';
                  else if (oIdx === picked && picked !== q.answer) cls += ' wrong';
                  return `<div class="${cls}" style="padding:10px 14px;cursor:default;">
                    <span class="option-key">${letters[oIdx]}</span>
                    <span>${UI.escapeHtml(opt)}</span>
                  </div>`;
                })
                .join('')}
            </div>
            <div class="explanation-box">
              <strong>Explanation:</strong> ${UI.escapeHtml(q.explanation)}
            </div>
          </div>`;
      })
      .join('');
  }

  function wireControls() {
    // Category tabs
    document.querySelectorAll('[data-test-category]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-test-category]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeCategory = tab.getAttribute('data-test-category');
        renderCatalog();
      });
    });

    document.getElementById('testSearch')?.addEventListener('input', renderCatalog);
    document.getElementById('testExamFilter')?.addEventListener('change', renderCatalog);
    document.getElementById('testDiffFilter')?.addEventListener('change', renderCatalog);

    // Exam screen buttons
    document.getElementById('prevQuestionBtn')?.addEventListener('click', () => {
      if (examState && !examState.submitted && examState.currentIdx > 0) {
        examState.currentIdx -= 1;
        renderCurrentQuestion();
        renderPalette();
      }
    });

    document.getElementById('nextQuestionBtn')?.addEventListener('click', () => {
      if (!examState || examState.submitted) return;
      if (examState.currentIdx < examState.questions.length - 1) {
        examState.currentIdx += 1;
        renderCurrentQuestion();
        renderPalette();
      } else {
        openSubmitModal();
      }
    });

    document.getElementById('markReviewBtn')?.addEventListener('click', () => {
      if (!examState || examState.submitted) return;
      const idx = examState.currentIdx;
      examState.marked[idx] = !examState.marked[idx];
      renderCurrentQuestion();
      renderPalette();
      UI.toast(examState.marked[idx] ? 'Marked for review' : 'Removed review mark', 'info');
    });

    document.getElementById('clearResponseBtn')?.addEventListener('click', () => {
      if (!examState || examState.submitted) return;
      delete examState.answers[examState.currentIdx];
      renderCurrentQuestion();
      renderPalette();
      UI.toast('Response cleared', 'info');
    });

    document.getElementById('openSubmitModalBtn')?.addEventListener('click', openSubmitModal);
    document.getElementById('confirmSubmitBtn')?.addEventListener('click', () => submitExam(false));
    document.querySelectorAll('[data-close-submit]').forEach((b) =>
      b.addEventListener('click', () => document.getElementById('submitConfirmModal').classList.remove('open'))
    );

    document.getElementById('exitExamBtn')?.addEventListener('click', () => {
      if (confirm('Exit this mock test? Your current progress will not be submitted.')) {
        clearInterval(timerInterval);
        document.getElementById('examScreen').classList.add('hidden');
        document.body.style.overflow = '';
      }
    });

    // Result screen buttons
    document.getElementById('backToCatalogBtn')?.addEventListener('click', () => {
      document.getElementById('resultView').classList.add('hidden');
      document.getElementById('catalogView').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('retakeTestBtn')?.addEventListener('click', () => {
      document.getElementById('resultView').classList.add('hidden');
      document.getElementById('catalogView').classList.remove('hidden');
      if (examState?.test?.id) startTest(examState.test.id);
    });

    document.querySelectorAll('[data-sol-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-sol-filter]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        renderSolutions(tab.getAttribute('data-sol-filter'));
      });
    });

    document.addEventListener('keydown', (event) => {
      const screen = document.getElementById('examScreen');
      if (!screen || screen.classList.contains('hidden') || !examState || examState.submitted) return;
      if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target?.tagName || '')) return;
      if (event.key === 'ArrowLeft' && examState.currentIdx > 0) {
        event.preventDefault();
        examState.currentIdx -= 1;
        renderCurrentQuestion();
        renderPalette();
      } else if (event.key === 'ArrowRight' && examState.currentIdx < examState.questions.length - 1) {
        event.preventDefault();
        examState.currentIdx += 1;
        renderCurrentQuestion();
        renderPalette();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('mockTestGrid')) return;
    renderCatalog();
    wireControls();

    // Auto-start if navigated from PYQ or Dashboard with ?test=...
    const params = new URLSearchParams(window.location.search);
    const launchId = params.get('test');
    const customTitle = params.get('title');
    if (launchId) {
      setTimeout(() => startTest(launchId, customTitle), 200);
    }
  });
})();
