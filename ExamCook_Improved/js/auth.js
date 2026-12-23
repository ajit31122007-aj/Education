/* ============================================================
   ExamCook — Authentication Script (js/auth.js)
   Handles Login, Signup, Validation, Password Visibility Toggle,
   Forgot Password Modal, and Local demo authentication controls.
   ============================================================ */

(function () {
  'use strict';

  const Storage = window.ExamCookStorage;
  const UI = window.ExamCookUI;

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(groupId, message) {
    const group = document.getElementById(groupId);
    if (!group) return;
    const err = group.querySelector('.form-error');
    if (message) {
      group.classList.add('has-error');
      if (err) err.textContent = message;
    } else {
      group.classList.remove('has-error');
    }
  }

  // Password visibility toggle buttons
  function initPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.getAttribute('data-toggle-password'));
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}"></i>`;
        UI.refreshIcons();
      });
    });
  }

  // Password strength meter on Signup
  function initStrengthMeter() {
    const pwInput = document.getElementById('signupPassword');
    const fill = document.getElementById('strengthFill');
    const label = document.getElementById('strengthLabel');
    if (!pwInput || !fill) return;

    pwInput.addEventListener('input', () => {
      const val = pwInput.value;
      let score = 0;
      if (val.length >= 6) score += 1;
      if (val.length >= 8) score += 1;
      if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score += 1;
      if (/[^A-Za-z0-9]/.test(val)) score += 1;

      const levels = [
        { w: '0%', c: 'transparent', t: '' },
        { w: '25%', c: '#DC2626', t: 'Weak' },
        { w: '50%', c: '#D97706', t: 'Fair' },
        { w: '75%', c: '#2563EB', t: 'Good' },
        { w: '100%', c: '#08A65A', t: 'Strong' }
      ];
      fill.style.width = levels[score].w;
      fill.style.backgroundColor = levels[score].c;
      if (label) {
        label.textContent = levels[score].t ? `Strength: ${levels[score].t}` : '';
        label.style.color = levels[score].c;
      }
    });
  }

  // Third-party Google OAuth is not configured in this static browser demo.
  function initGoogleAuth() {
    document.querySelectorAll('[data-google-auth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        UI.toast('Google sign-in is not connected in this demo. Please use email and password.', 'warning');
      });
    });
  }

  // Forgot Password Modal
  function initForgotPasswordModal() {
    const openBtn = document.getElementById('forgotPasswordBtn');
    const modal = document.getElementById('forgotModal');
    const closeBtns = document.querySelectorAll('[data-close-forgot]');
    const form = document.getElementById('forgotForm');

    openBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      modal?.classList.add('open');
    });
    closeBtns.forEach((b) =>
      b.addEventListener('click', () => modal?.classList.remove('open'))
    );
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('forgotEmail').value.trim();
      if (!EMAIL_REGEX.test(email)) {
        setError('forgotEmailGroup', 'Please enter a valid email address.');
        return;
      }
      setError('forgotEmailGroup', '');
      modal.classList.remove('open');
      form.reset();
      UI.toast('Email format accepted. Password reset delivery is not configured in this demo.', 'warning');
    });
  }

  // Login Form
  function initLoginForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    const demoBtn = document.getElementById('fillDemoBtn');
    demoBtn?.addEventListener('click', () => {
      document.getElementById('loginEmail').value = 'student@examcook.in';
      document.getElementById('loginPassword').value = 'ExamCook@123';
      setError('loginEmailGroup', '');
      setError('loginPasswordGroup', '');
      UI.toast('Demo credentials filled! Click Login to enter.', 'info');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;
      let valid = true;

      if (!EMAIL_REGEX.test(email)) {
        setError('loginEmailGroup', 'Enter a valid email address.');
        valid = false;
      } else {
        setError('loginEmailGroup', '');
      }

      if (password.length < 6) {
        setError('loginPasswordGroup', 'Password must be at least 6 characters.');
        valid = false;
      } else {
        setError('loginPasswordGroup', '');
      }

      if (!valid) return;

      const users = Storage.getUsers();
      const match = users.find((u) => u.email.toLowerCase() === email);
      if (!match) {
        setError('loginEmailGroup', 'No account found with this email. Please sign up.');
        return;
      }
      if (match.password !== btoa(password)) {
        setError('loginPasswordGroup', 'Incorrect password. Try demo: ExamCook@123');
        return;
      }

      Storage.setSession(match);
      Storage.addNotification('Welcome back!', `Logged in as ${match.name}. Ready for today's practice?`);
      UI.toast(`Welcome back, ${match.name}!`, 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 600);
    });
  }

  // Signup Form
  function initSignupForm() {
    const form = document.getElementById('signupForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('signupName').value.trim();
      const email = document.getElementById('signupEmail').value.trim().toLowerCase();
      const exam = document.getElementById('signupExam').value;
      const password = document.getElementById('signupPassword').value;
      const confirm = document.getElementById('signupConfirm').value;
      const terms = document.getElementById('signupTerms').checked;

      let valid = true;

      if (name.length < 2) {
        setError('signupNameGroup', 'Please enter your full name.');
        valid = false;
      } else {
        setError('signupNameGroup', '');
      }

      if (!EMAIL_REGEX.test(email)) {
        setError('signupEmailGroup', 'Enter a valid email address.');
        valid = false;
      } else {
        setError('signupEmailGroup', '');
      }

      if (!exam) {
        setError('signupExamGroup', 'Please choose your target exam.');
        valid = false;
      } else {
        setError('signupExamGroup', '');
      }

      if (password.length < 6) {
        setError('signupPasswordGroup', 'Password must be at least 6 characters.');
        valid = false;
      } else {
        setError('signupPasswordGroup', '');
      }

      if (confirm !== password) {
        setError('signupConfirmGroup', 'Passwords do not match.');
        valid = false;
      } else {
        setError('signupConfirmGroup', '');
      }

      if (!terms) {
        UI.toast('Please accept the Terms & Privacy Policy.', 'warning');
        valid = false;
      }

      if (!valid) return;

      const users = Storage.getUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        setError('signupEmailGroup', 'This email is already registered. Please log in.');
        return;
      }

      const newUser = {
        id: 'user-' + Date.now(),
        name,
        email,
        password: btoa(password),
        exam,
        phone: '',
        city: '',
        bio: `Preparing for ${exam} with ExamCook.`,
        avatarData: null,
        joinedAt: new Date().toISOString().slice(0, 10),
        settings: { emailAlerts: true, dailyReminder: true, soundEffects: false, negativeMarking: true }
      };

      users.push(newUser);
      Storage.saveUsers(users);
      Storage.setSession(newUser);
      Storage.addNotification('Welcome to ExamCook!', `Your ${exam} workspace is ready. Start a mock test today!`);
      UI.toast('Account created successfully! Redirecting...', 'success');

      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 650);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPasswordToggles();
    initStrengthMeter();
    initGoogleAuth();
    initForgotPasswordModal();
    initLoginForm();
    initSignupForm();
  });
})();
