/* ============================================================
   ExamCook — Daily Practice, PYQs & Study Material (js/practice.js)
   Powers daily quizzes with instant explanations, streak tracking,
   live daily countdown, plus filterable PYQ papers & study materials
   with working offline file downloads.
   ============================================================ */

(function () {
  'use strict';

  const Storage = window.ExamCookStorage;
  const UI = window.ExamCookUI;

  // Daily Practice Questions (16 questions across 4 subjects)
  const DAILY_QUESTIONS = [
    // Quantitative Aptitude
    {
      id: 'dp-1',
      subject: 'Quantitative Aptitude',
      difficulty: 'Easy',
      text: 'What is 15% of 360 + 25% of 200?',
      options: ['98', '104', '110', '116'],
      answer: 1,
      explanation: '15% of 360 = 54, and 25% of 200 = 50. Sum = 54 + 50 = 104.'
    },
    {
      id: 'dp-2',
      subject: 'Quantitative Aptitude',
      difficulty: 'Medium',
      text: 'A boat moves downstream at 18 km/h and upstream at 12 km/h. What is the speed of the stream?',
      options: ['2 km/h', '2.5 km/h', '3 km/h', '4 km/h'],
      answer: 2,
      explanation: 'Speed of stream = (Downstream - Upstream) / 2 = (18 - 12) / 2 = 3 km/h.'
    },
    {
      id: 'dp-3',
      subject: 'Quantitative Aptitude',
      difficulty: 'Medium',
      text: 'The average of five consecutive odd numbers is 27. What is the largest number?',
      options: ['29', '31', '33', '35'],
      answer: 1,
      explanation: 'For consecutive odd numbers, the middle number is the average (27). The numbers are 23, 25, 27, 29, 31.'
    },
    {
      id: 'dp-4',
      subject: 'Quantitative Aptitude',
      difficulty: 'Hard',
      text: 'Find the compound interest on ₹10,000 at 10% per annum for 2 years compounded annually.',
      options: ['₹2,000', '₹2,050', '₹2,100', '₹2,200'],
      answer: 2,
      explanation: 'Amount = 10000 × (1.1)² = ₹12,100. CI = 12100 - 10000 = ₹2,100.'
    },

    // Reasoning
    {
      id: 'dp-5',
      subject: 'Reasoning',
      difficulty: 'Easy',
      text: 'Complete the analogy: Book : Reading :: Fork : ?',
      options: ['Eating', 'Drawing', 'Writing', 'Stirring'],
      answer: 0,
      explanation: 'A book is used for reading; similarly, a fork is used for eating.'
    },
    {
      id: 'dp-6',
      subject: 'Reasoning',
      difficulty: 'Easy',
      text: 'Find the next term: A, C, F, J, O, ?',
      options: ['S', 'T', 'U', 'V'],
      answer: 2,
      explanation: 'Gaps increase by +1: +2, +3, +4, +5, so next is O + 6 = U.'
    },
    {
      id: 'dp-7',
      subject: 'Reasoning',
      difficulty: 'Medium',
      text: 'In a row of 40 students, Riya is 12th from the left. What is her rank from the right?',
      options: ['27th', '28th', '29th', '30th'],
      answer: 2,
      explanation: 'Rank from right = Total - Left + 1 = 40 - 12 + 1 = 29th.'
    },
    {
      id: 'dp-8',
      subject: 'Reasoning',
      difficulty: 'Hard',
      text: 'If today is Wednesday, what day of the week will it be after 100 days?',
      options: ['Thursday', 'Friday', 'Saturday', 'Sunday'],
      answer: 1,
      explanation: '100 mod 7 = 2 odd days. Wednesday + 2 days = Friday.'
    },

    // English
    {
      id: 'dp-9',
      subject: 'English',
      difficulty: 'Easy',
      text: 'Select the synonym of "ABUNDANT".',
      options: ['Scarce', 'Plentiful', 'Brief', 'Empty'],
      answer: 1,
      explanation: '"Abundant" means existing in large quantities — "Plentiful".'
    },
    {
      id: 'dp-10',
      subject: 'English',
      difficulty: 'Easy',
      text: 'Choose the correct preposition: He is proficient _____ Mathematics.',
      options: ['at', 'in', 'on', 'with'],
      answer: 1,
      explanation: 'The correct collocation is "proficient in" a subject or field.'
    },
    {
      id: 'dp-11',
      subject: 'English',
      difficulty: 'Medium',
      text: 'Spot the correct indirect speech: She said, "I am reading a novel."',
      options: [
        'She said that she is reading a novel.',
        'She said that she was reading a novel.',
        'She says that she was reading a novel.',
        'She told that she read a novel.'
      ],
      answer: 1,
      explanation: 'Present continuous ("am reading") changes to past continuous ("was reading") in indirect speech.'
    },
    {
      id: 'dp-12',
      subject: 'English',
      difficulty: 'Hard',
      text: 'Choose the antonym of "PRAGMATIC".',
      options: ['Practical', 'Realistic', 'Idealistic', 'Logical'],
      answer: 2,
      explanation: '"Pragmatic" means practical and sensible; its antonym is "Idealistic".'
    },

    // General Awareness
    {
      id: 'dp-13',
      subject: 'General Awareness',
      difficulty: 'Easy',
      text: 'Which planet is known as the "Red Planet"?',
      options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
      answer: 1,
      explanation: 'Mars appears reddish due to iron oxide (rust) on its surface.'
    },
    {
      id: 'dp-14',
      subject: 'General Awareness',
      difficulty: 'Easy',
      text: 'In which city is the headquarters of ISRO located?',
      options: ['Hyderabad', 'Sriharikota', 'Bengaluru', 'Pune'],
      answer: 2,
      explanation: 'The Indian Space Research Organisation (ISRO) is headquartered in Bengaluru.'
    },
    {
      id: 'dp-15',
      subject: 'General Awareness',
      difficulty: 'Medium',
      text: 'Which gas is most abundant in Earth’s atmosphere?',
      options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'],
      answer: 2,
      explanation: 'Nitrogen makes up about 78% of Earth’s atmosphere.'
    },
    {
      id: 'dp-16',
      subject: 'General Awareness',
      difficulty: 'Hard',
      text: 'Which Article of the Indian Constitution provides for the Finance Commission?',
      options: ['Article 270', 'Article 280', 'Article 312', 'Article 324'],
      answer: 1,
      explanation: 'Article 280 of the Indian Constitution establishes the Finance Commission.'
    }
  ];

  // ---------------- Daily Practice Page ----------------
  let activeSubject = 'All';
  function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  let observedDailyDate = getLocalDateKey();

  function updateDailyCountdown() {
    const el = document.getElementById('dailyResetTimer');
    if (!el) return;
    const now = new Date();
    const currentDate = getLocalDateKey(now);
    if (currentDate !== observedDailyDate) {
      observedDailyDate = currentDate;
      // Storage.getState() clears the previous day's solved questions.
      renderStreakCalendar();
      updatePracticeProgress();
      renderPracticeQuestions();
    }
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const diff = Math.max(0, Math.floor((tomorrow - now) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    el.textContent = `${h}:${m}:${s}`;
  }

  function renderStreakCalendar() {
    const wrap = document.getElementById('streakWeekStrip');
    if (!wrap) return;
    const state = Storage.getState();
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const completed = state.weeklyDays || [true, true, true, true, true, true, true];

    wrap.innerHTML = days
      .map(
        (d, i) => `
        <div class="streak-day ${completed[i] ? 'done' : ''}">
          ${d}
          <span>${completed[i] ? '✓' : '•'}</span>
        </div>`
      )
      .join('');
  }

  function updatePracticeProgress() {
    const state = Storage.getState();
    const solvedMap = state.solvedPractice || {};
    const solvedIds = DAILY_QUESTIONS.filter((q) => Object.prototype.hasOwnProperty.call(solvedMap, q.id));
    const correctIds = solvedIds.filter((q) => solvedMap[q.id] === q.answer);
    const pct = Math.round((solvedIds.length / DAILY_QUESTIONS.length) * 100);

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('dpSolvedCount', `${solvedIds.length}/${DAILY_QUESTIONS.length}`);
    set('dpAccuracy', solvedIds.length ? `${Math.round((correctIds.length / solvedIds.length) * 100)}%` : '0%');
    const currentStreak = Storage.getComputedStats().streak;
    set('dpStreakValue', `${currentStreak} Days`);
    set('dpStreakNote', currentStreak >= 7
      ? 'Gold Badge unlocked — keep your streak going!'
      : `${7 - currentStreak} more consecutive day${7 - currentStreak === 1 ? '' : 's'} to unlock the Gold Badge.`);
    set('dpPctText', `${pct}% Complete`);

    const bar = document.getElementById('dpProgressBar');
    if (bar) bar.style.width = `${pct}%`;

    UI.syncUserChrome();
  }

  function renderPracticeQuestions() {
    const list = document.getElementById('practiceQuestionsList');
    if (!list) return;

    const diffFilter = document.getElementById('dpDiffFilter')?.value || 'All';
    const statusFilter = document.getElementById('dpStatusFilter')?.value || 'All';
    const solvedMap = Storage.getState().solvedPractice || {};

    const filtered = DAILY_QUESTIONS.filter((q) => {
      const isSolved = Object.prototype.hasOwnProperty.call(solvedMap, q.id);
      if (activeSubject !== 'All' && q.subject !== activeSubject) return false;
      if (diffFilter !== 'All' && q.difficulty !== diffFilter) return false;
      if (statusFilter === 'Solved' && !isSolved) return false;
      if (statusFilter === 'Unsolved' && isSolved) return false;
      return true;
    });

    if (!filtered.length) {
      list.innerHTML = `
        <div class="empty-state">
          <i data-lucide="sparkles" style="width:38px;height:38px;margin:0 auto;"></i>
          <h3>No questions in this filter</h3>
          <p>Switch filters to keep building your daily streak.</p>
        </div>`;
      UI.refreshIcons();
      return;
    }

    const letters = ['A', 'B', 'C', 'D'];
    const diffBadge = { Easy: 'badge-green', Medium: 'badge-amber', Hard: 'badge-red' };

    list.innerHTML = filtered
      .map((q) => {
        const picked = Object.prototype.hasOwnProperty.call(solvedMap, q.id) ? solvedMap[q.id] : null;
        const solved = picked !== null;
        return `
          <article class="card practice-card" data-q-card="${q.id}">
            <div class="q-meta" style="margin-bottom:14px;padding-bottom:12px;">
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <span class="badge badge-navy">${UI.escapeHtml(q.subject)}</span>
                <span class="badge ${diffBadge[q.difficulty]}">${q.difficulty}</span>
                ${solved ? `<span class="badge ${picked === q.answer ? 'badge-green' : 'badge-red'}">${picked === q.answer ? 'Solved Correctly' : 'Attempted'}</span>` : ''}
              </div>
              <span class="text-muted" style="font-size:0.8rem;">+5 Credits</span>
            </div>
            <p class="q-text" style="font-size:1.02rem;margin-bottom:16px;">${UI.escapeHtml(q.text)}</p>
            <div class="grid-2" style="gap:10px;">
              ${q.options
                .map((opt, idx) => {
                  let cls = 'option-item';
                  if (solved) {
                    if (idx === q.answer) cls += ' correct';
                    else if (idx === picked && picked !== q.answer) cls += ' wrong';
                  }
                  return `<button type="button" class="${cls}" style="padding:12px 14px;" data-dp-q="${q.id}" data-dp-opt="${idx}" ${solved ? 'disabled' : ''}>
                    <span class="option-key">${letters[idx]}</span>
                    <span>${UI.escapeHtml(opt)}</span>
                  </button>`;
                })
                .join('')}
            </div>
            ${
              solved
                ? `<div class="explanation-box"><strong>Solution:</strong> ${UI.escapeHtml(q.explanation)}</div>`
                : ''
            }
          </article>`;
      })
      .join('');

    list.querySelectorAll('[data-dp-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.getAttribute('data-dp-q');
        const optIdx = Number(btn.getAttribute('data-dp-opt'));
        const q = DAILY_QUESTIONS.find((item) => item.id === qId);
        if (!q) return;

        const isCorrect = optIdx === q.answer;
        const res = Storage.recordPracticeAnswer(qId, optIdx, isCorrect, q.subject);

        if (isCorrect) {
          UI.toast(res.creditsAdded ? 'Correct! +5 Credits added!' : 'Correct answer!', 'success');
        } else {
          UI.toast('Not quite — check the solution below!', 'warning');
        }
        renderPracticeQuestions();
        updatePracticeProgress();
        renderStreakCalendar();
      });
    });

    UI.refreshIcons();
  }

  function initDailyPracticePage() {
    if (!document.getElementById('practiceQuestionsList')) return;

    renderStreakCalendar();
    updatePracticeProgress();
    renderPracticeQuestions();
    updateDailyCountdown();
    setInterval(updateDailyCountdown, 1000);

    document.querySelectorAll('[data-dp-subject]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-dp-subject]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeSubject = tab.getAttribute('data-dp-subject');
        renderPracticeQuestions();
      });
    });

    document.getElementById('dpDiffFilter')?.addEventListener('change', renderPracticeQuestions);
    document.getElementById('dpStatusFilter')?.addEventListener('change', renderPracticeQuestions);

    document.getElementById('startDailyChallengeBtn')?.addEventListener('click', () => {
      window.scrollTo({ top: 340, behavior: 'smooth' });
      UI.toast('Answer the unsolved cards below to earn credits!', 'info');
    });
  }

  // ---------------- PYQ Page ----------------
  // These are in-app PYQ-style sample sets, not verified official past papers.
  const PYQ_PAPERS = [
    { id: 'pyq-ssc-2025-1', title: 'SSC CGL-style PYQ Practice Set', exam: 'SSC', year: '2025', questions: 20, duration: '18 mins', difficulty: 'Medium', testId: 'mock-ssc-1' },
    { id: 'pyq-ssc-2024-2', title: 'SSC CHSL-style PYQ Practice Set', exam: 'SSC', year: '2024', questions: 25, duration: '22 mins', difficulty: 'Hard', testId: 'mock-ssc-hard' },
    { id: 'pyq-bank-2025-1', title: 'IBPS PO-style Practice Set', exam: 'Banking', year: '2025', questions: 20, duration: '16 mins', difficulty: 'Medium', testId: 'mock-bank-1' },
    { id: 'pyq-bank-2023-1', title: 'SBI Clerk-style Reasoning Set', exam: 'Banking', year: '2023', questions: 6, duration: '8 mins', difficulty: 'Easy', testId: 'mock-sec-reason' },
    { id: 'pyq-rrb-2024-1', title: 'RRB NTPC-style Practice Set', exam: 'Railway', year: '2024', questions: 20, duration: '15 mins', difficulty: 'Easy', testId: 'mock-rrb-1' },
    { id: 'pyq-rrb-2022-1', title: 'RRB Group D-style Quick Set', exam: 'Railway', year: '2022', questions: 12, duration: '12 mins', difficulty: 'Easy', testId: 'mock-rrb-speed' },
    { id: 'pyq-upsc-2025-1', title: 'UPSC Prelims-style General Studies Set', exam: 'UPSC', year: '2025', questions: 20, duration: '20 mins', difficulty: 'Hard', testId: 'mock-upsc-1' },
    { id: 'pyq-upsc-2024-1', title: 'UPSC-style General Awareness Set', exam: 'UPSC', year: '2024', questions: 6, duration: '6 mins', difficulty: 'Medium', testId: 'mock-sec-ga' },
    { id: 'pyq-ssc-2023-1', title: 'SSC MTS-style English Set', exam: 'SSC', year: '2023', questions: 6, duration: '8 mins', difficulty: 'Easy', testId: 'mock-sec-eng' }
  ];

  function initPYQPage() {
    const grid = document.getElementById('pyqGrid');
    if (!grid) return;

    let activeExam = 'All';

    function render() {
      const year = document.getElementById('pyqYearFilter')?.value || 'All';
      const q = (document.getElementById('pyqSearch')?.value || '').trim().toLowerCase();
      const bookmarks = Storage.getState().bookmarks || [];

      const items = PYQ_PAPERS.filter((p) => {
        if (activeExam !== 'All' && p.exam !== activeExam) return false;
        if (year !== 'All' && p.year !== year) return false;
        if (q && !`${p.title} ${p.exam} ${p.year}`.toLowerCase().includes(q)) return false;
        return true;
      });

      if (!items.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No papers found</h3><p>Adjust your exam or year filter to see available PYQs.</p></div>`;
        return;
      }

      grid.innerHTML = items
        .map((p) => {
          const isSaved = bookmarks.includes(p.id);
          return `
            <article class="card card-hover test-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div class="test-card-badges">
                  <span class="badge badge-navy">${p.exam}</span>
                  <span class="badge badge-green">${p.year}</span>
                  <span class="badge ${p.difficulty === 'Hard' ? 'badge-red' : p.difficulty === 'Medium' ? 'badge-amber' : 'badge-blue'}">${p.difficulty}</span>
                </div>
                <button class="icon-btn" style="width:34px;height:34px;" data-bookmark="${p.id}" title="${isSaved ? 'Remove bookmark' : 'Bookmark paper'}">
                  <i data-lucide="bookmark" style="width:16px;height:16px;${isSaved ? 'fill:#08A65A;color:#08A65A;' : ''}"></i>
                </button>
              </div>
              <div>
                <h3>${UI.escapeHtml(p.title)}</h3>
                <p class="mt-1">PYQ-style sample questions for practice. This demo set is not a verified official question paper.</p>
              </div>
              <div class="test-specs">
                <div><strong>${p.questions}</strong><span>Questions</span></div>
                <div><strong>${p.duration}</strong><span>Duration</span></div>
                <div><strong>CBT</strong><span>Sample practice</span></div>
              </div>
              <div class="test-card-footer">
                <button class="btn btn-outline btn-sm" style="flex:1;" data-dl-pyq="${p.id}">
                  <i data-lucide="download"></i> Download Sample (.txt)
                </button>
                <a href="mock-tests.html?test=${p.testId}&title=${encodeURIComponent(p.title)}" class="btn btn-primary btn-sm" style="flex:1;">
                  <i data-lucide="play"></i> Practice
                </a>
              </div>
            </article>`;
        })
        .join('');

      grid.querySelectorAll('[data-bookmark]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const added = Storage.toggleBookmark(btn.getAttribute('data-bookmark'));
          UI.toast(added ? 'Paper bookmarked!' : 'Bookmark removed', 'info');
          render();
        });
      });

      grid.querySelectorAll('[data-dl-pyq]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const paper = PYQ_PAPERS.find((x) => x.id === btn.getAttribute('data-dl-pyq'));
          if (!paper) return;
          UI.downloadTextFile(`${paper.id}-sample.txt`, paper.title, [
            { heading: 'Practice Set Details', body: `Exam category: ${paper.exam}\nReference year: ${paper.year}\nInteractive sample questions: ${paper.questions}\nPractice timer: ${paper.duration}\nDifficulty: ${paper.difficulty}` },
            { heading: 'Important Note', body: 'This is an ExamCook PYQ-style practice sample, not an official or complete previous-year paper. Verify official papers from the relevant exam authority.' },
            { heading: 'Sample Question', body: 'A train 180 m long passes a pole in 9 seconds. Find its speed in km/h.\n(A) 64  (B) 72  (C) 78  (D) 80\nAnswer: (B) 72 km/h' },
            { heading: 'How to Practice', body: 'Use the Practice button to launch this mapped in-app CBT sample with a timer and instant scoring. The downloadable file is a brief reference note, not the complete CBT paper.' }
          ]);
        });
      });

      UI.refreshIcons();
    }

    document.querySelectorAll('[data-pyq-exam]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-pyq-exam]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeExam = tab.getAttribute('data-pyq-exam');
        render();
      });
    });

    document.getElementById('pyqYearFilter')?.addEventListener('change', render);
    document.getElementById('pyqSearch')?.addEventListener('input', render);
    render();
  }

  // ---------------- Study Material Page ----------------
  const STUDY_MATERIALS = [
    {
      id: 'mat-quant-formulas',
      title: 'Mathematics Complete Formula Sheet',
      category: 'Mathematics',
      type: 'Formula Sheets',
      pages: '18 Pages',
      size: '2.4 MB',
      desc: 'All essential shortcuts for Algebra, Trigonometry, Mensuration, SI/CI, and Time-Speed-Distance.',
      snippet: 'SI = (P×R×T)/100 | (a+b)² = a² + 2ab + b² | Speed(km/h) = Speed(m/s) × 18/5',
      content: '1. Percentage: x% of y = (x*y)/100\n2. Profit % = (Profit/CP)*100\n3. Simple Interest = (P*R*T)/100\n4. Compound Amount = P*(1 + R/100)^T\n5. Train speed conversion: m/s to km/h multiply by 18/5.\n6. Algebraic identity: x + 1/x = k => x^2 + 1/x^2 = k^2 - 2.'
    },
    {
      id: 'mat-reason-tricks',
      title: 'Reasoning Shortcuts & Tricks Handbook',
      category: 'Reasoning',
      type: 'Notes',
      pages: '14 Pages',
      size: '1.8 MB',
      desc: 'Fast solving templates for Syllogisms, Seating Arrangements, Clock Angles, and Number Series.',
      snippet: 'Clock Angle = |30H - 5.5M| | Right Rank = Total - Left + 1',
      content: '1. Clock Angle Formula: |30H - 5.5M|\n2. Ranking Formula: Rank from Right = Total - Rank from Left + 1\n3. Calendar Odd Days: 100 years = 5, 200 = 3, 300 = 1, 400 = 0.\n4. Alphabet Positions: EJOTY = 5, 10, 15, 20, 25.'
    },
    {
      id: 'mat-eng-grammar',
      title: 'Core English Grammar Rules',
      category: 'English',
      type: 'Notes',
      pages: '22 Pages',
      size: '2.9 MB',
      desc: 'Subject-verb agreement, conditional sentences, active/passive voice, and error spotting rules.',
      snippet: 'Neither...nor → verb agrees with closest noun | Proficient IN a subject',
      content: '1. Neither...nor / Either...or takes verb matching the nearest subject.\n2. With "Each/Every", always use a singular verb.\n3. Correct prepositions: proficient in, fond of, abide by, comply with.\n4. Indirect speech shifts present continuous to past continuous.'
    },
    {
      id: 'mat-ga-polity',
      title: 'Indian Polity & Constitution Quick Revision',
      category: 'General Awareness',
      type: 'Quick Revision',
      pages: '16 Pages',
      size: '2.1 MB',
      desc: 'Important Articles, Fundamental Rights, Amendments, Schedules, and Constitutional Bodies.',
      snippet: 'Art 17: Untouchability | Art 280: Finance Comm | 8th Schedule: 22 Languages',
      content: 'Important Articles:\n- Art 14: Equality before law\n- Art 17: Abolition of untouchability\n- Art 21: Right to life & liberty\n- Art 32: Constitutional remedies\n- Art 280: Finance Commission\n- 8th Schedule: 22 Official Languages'
    },
    {
      id: 'mat-ga-science',
      title: 'General Science One-Liners & SI Units',
      category: 'General Awareness',
      type: 'Important Topics',
      pages: '12 Pages',
      size: '1.5 MB',
      desc: 'Physics units, periodic table facts, vitamins, diseases, and space missions (ISRO).',
      snippet: 'Resistance: Ohm (Ω) | Force: Newton (N) | Power: Watt (W)',
      content: 'SI Units Quick List:\n- Force: Newton (N)\n- Work/Energy: Joule (J)\n- Power: Watt (W)\n- Resistance: Ohm (Ω)\n- Frequency: Hertz (Hz)\n- Atmosphere: 78% Nitrogen, 21% Oxygen'
    },
    {
      id: 'mat-eng-vocab',
      title: 'Essential SSC & Banking Vocabulary',
      category: 'English',
      type: 'Quick Revision',
      pages: '20 Pages',
      size: '2.0 MB',
      desc: 'A starter collection of useful synonyms, antonyms, idioms, and one-word substitutions with examples.',
      snippet: 'Meticulous = Thorough | Candid = Frank | Polyglot = Knows many languages',
      content: 'Top Words:\n- Meticulous: showing great attention to detail\n- Candid: truthful and straightforward\n- Pragmatic: practical rather than idealistic\n- Abundant: plentiful\n- Polyglot: knows many languages\n- Idiom: Burn the midnight oil = study late into the night.'
    }
  ];

  function initStudyMaterialPage() {
    const grid = document.getElementById('materialGrid');
    if (!grid) return;

    let activeType = 'All';

    function render() {
      const cat = document.getElementById('matCategoryFilter')?.value || 'All';
      const search = (document.getElementById('matSearch')?.value || '').trim().toLowerCase();

      const items = STUDY_MATERIALS.filter((m) => {
        if (activeType !== 'All' && m.type !== activeType) return false;
        if (cat !== 'All' && m.category !== cat) return false;
        if (search && !`${m.title} ${m.desc} ${m.category} ${m.snippet}`.toLowerCase().includes(search)) return false;
        return true;
      });

      if (!items.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No study material found</h3><p>Try another keyword or category filter.</p></div>`;
        return;
      }

      grid.innerHTML = items
        .map(
          (m) => `
          <article class="card card-hover test-card">
            <div class="test-card-badges">
              <span class="badge badge-navy">${UI.escapeHtml(m.category)}</span>
              <span class="badge badge-green">${UI.escapeHtml(m.type)}</span>
            </div>
            <div>
              <h3>${UI.escapeHtml(m.title)}</h3>
              <p class="mt-1">${UI.escapeHtml(m.desc)}</p>
            </div>
            <div class="formula-box">${UI.escapeHtml(m.snippet)}</div>
            <div class="test-card-footer">
              <span class="text-muted" style="font-size:0.78rem;">Offline text notes</span>
              <button class="btn btn-primary btn-sm" style="margin-left:auto;" data-dl-mat="${m.id}">
                <i data-lucide="download"></i> Download Notes
              </button>
            </div>
          </article>`
        )
        .join('');

      grid.querySelectorAll('[data-dl-mat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = STUDY_MATERIALS.find((x) => x.id === btn.getAttribute('data-dl-mat'));
          if (!item) return;
          UI.downloadTextFile(`${item.id}.txt`, item.title, [
            { heading: 'Category & Metadata', body: `Category: ${item.category}\nType: ${item.type}\nFormat: Plain text (.txt)` },
            { heading: 'Summary Highlights', body: item.desc },
            { heading: 'Quick Revision Notes', body: item.content }
          ]);
        });
      });

      UI.refreshIcons();
    }

    document.querySelectorAll('[data-mat-type]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-mat-type]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeType = tab.getAttribute('data-mat-type');
        render();
      });
    });

    document.getElementById('matCategoryFilter')?.addEventListener('change', render);
    document.getElementById('matSearch')?.addEventListener('input', render);
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initDailyPracticePage();
    initPYQPage();
    initStudyMaterialPage();
  });
})();
