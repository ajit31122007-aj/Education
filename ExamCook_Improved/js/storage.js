/* ============================================================
   ExamCook — LocalStorage Persistence Layer
   Per-user progress, daily reset, streaks, charts, bookmarks,
   notifications, and achievements. Frontend demo storage only.
   ============================================================ */

(function (window) {
  'use strict';

  const KEYS = {
    USERS: 'examcook_users',
    SESSION: 'examcook_session',
    STATE: 'examcook_state', // legacy key; migrated once into a user-scoped key
    STATE_PREFIX: 'examcook_state_user_',
    THEME: 'examcook_theme'
  };

  const DEMO_USER = {
    id: 'user-demo-1',
    name: 'Aarav Sharma',
    email: 'student@examcook.in',
    password: btoa('ExamCook@123'), // Demo only; never use base64 for production authentication.
    exam: 'SSC CGL',
    phone: '',
    city: '',
    bio: 'Preparing for SSC CGL with ExamCook.',
    avatarColor: 'linear-gradient(135deg, #071B49, #08A65A)',
    avatarData: null,
    joinedAt: '2026-09-12',
    settings: {
      emailAlerts: true,
      dailyReminder: true,
      soundEffects: false,
      negativeMarking: true
    }
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function shiftDate(dateString, amount) {
    const parts = String(dateString || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    date.setDate(date.getDate() + amount);
    return localDateString(date);
  }

  function getWeekStart(date = new Date()) {
    const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = (monday.getDay() + 6) % 7;
    monday.setDate(monday.getDate() - day);
    return localDateString(monday);
  }

  function createDefaultState() {
    return {
      version: 2,
      credits: 0,
      streak: 0,
      bestStreak: 0,
      lastPracticeDate: null,
      dailyPracticeDate: localDateString(),
      weekStart: getWeekStart(),
      weeklyDays: [false, false, false, false, false, false, false],
      studyMinutesByDay: [0, 0, 0, 0, 0, 0, 0],
      weeklyScores: [null, null, null, null, null, null, null],
      weeklyAccuracy: [null, null, null, null, null, null, null],
      downloads: 0,
      bookmarks: [],
      solvedPractice: {},
      totalPracticeSolved: 0,
      subjectStats: {},
      testHistory: [],
      activities: [],
      notifications: []
    };
  }

  function isOldSeedData(state) {
    const seedIds = ['hist-1', 'hist-2', 'hist-3', 'hist-4', 'hist-5'];
    const history = Array.isArray(state?.testHistory) ? state.testHistory : [];
    return history.some((item) => seedIds.includes(item.id));
  }

  function getUsers() {
    const users = safeParse(localStorage.getItem(KEYS.USERS), []);
    return Array.isArray(users) ? users : [];
  }

  function saveUsers(users) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(Array.isArray(users) ? users : []));
  }

  function getSession() {
    return safeParse(localStorage.getItem(KEYS.SESSION), null);
  }

  function setSession(userObj) {
    const safeUser = { ...userObj };
    delete safeUser.password;
    localStorage.setItem(KEYS.SESSION, JSON.stringify(safeUser));
    return safeUser;
  }

  function clearSession() {
    localStorage.removeItem(KEYS.SESSION);
  }

  function getActiveUser() {
    const session = getSession();
    if (session && session.id) return session;
    const users = getUsers();
    const fallback = users.find((user) => user.id === DEMO_USER.id) || users[0] || DEMO_USER;
    const safeUser = { ...fallback };
    delete safeUser.password;
    return safeUser;
  }

  function isLoggedIn() {
    return Boolean(getSession());
  }

  function getStateKey(userId) {
    const id = userId || getActiveUser().id || DEMO_USER.id;
    return `${KEYS.STATE_PREFIX}${String(id).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  }

  function normalizeState(state) {
    const base = createDefaultState();
    const source = state && typeof state === 'object' ? state : {};
    const merged = { ...base, ...source };

    merged.version = 2;
    merged.credits = Math.max(0, Number(merged.credits) || 0);
    merged.streak = Math.max(0, Number(merged.streak) || 0);
    merged.bestStreak = Math.max(merged.streak, Number(merged.bestStreak) || 0);
    merged.downloads = Math.max(0, Number(merged.downloads) || 0);
    merged.totalPracticeSolved = Math.max(0, Number(merged.totalPracticeSolved) || 0);
    merged.weeklyDays = Array.isArray(merged.weeklyDays) && merged.weeklyDays.length === 7
      ? merged.weeklyDays.map(Boolean)
      : base.weeklyDays;
    merged.studyMinutesByDay = Array.isArray(merged.studyMinutesByDay) && merged.studyMinutesByDay.length === 7
      ? merged.studyMinutesByDay.map((value) => Math.max(0, Number(value) || 0))
      : base.studyMinutesByDay;
    merged.weeklyScores = Array.isArray(merged.weeklyScores) && merged.weeklyScores.length === 7
      ? merged.weeklyScores
      : base.weeklyScores;
    merged.weeklyAccuracy = Array.isArray(merged.weeklyAccuracy) && merged.weeklyAccuracy.length === 7
      ? merged.weeklyAccuracy
      : base.weeklyAccuracy;
    merged.bookmarks = Array.isArray(merged.bookmarks) ? merged.bookmarks : [];
    merged.solvedPractice = merged.solvedPractice && typeof merged.solvedPractice === 'object' ? merged.solvedPractice : {};
    merged.subjectStats = merged.subjectStats && typeof merged.subjectStats === 'object' ? merged.subjectStats : {};
    merged.testHistory = Array.isArray(merged.testHistory) ? merged.testHistory : [];
    merged.activities = Array.isArray(merged.activities) ? merged.activities : [];
    merged.notifications = Array.isArray(merged.notifications) ? merged.notifications : [];
    return merged;
  }

  function initStorage() {
    const users = getUsers();
    if (!users.some((user) => user.id === DEMO_USER.id)) {
      users.unshift(DEMO_USER);
      saveUsers(users);
    } else if (!localStorage.getItem(KEYS.USERS)) {
      saveUsers([DEMO_USER]);
    }

    const activeUser = getActiveUser();
    const scopedKey = getStateKey(activeUser.id);
    if (!localStorage.getItem(scopedKey)) {
      const legacy = safeParse(localStorage.getItem(KEYS.STATE), null);
      // The old release prefilled fake sample attempts. Do not present those as a student's real work.
      const initialState = legacy && !isOldSeedData(legacy) ? normalizeState(legacy) : createDefaultState();
      localStorage.setItem(scopedKey, JSON.stringify(initialState));
    }
    localStorage.removeItem(KEYS.STATE);

    const theme = localStorage.getItem(KEYS.THEME) || 'light';
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  }

  function updateUserProfile(updates) {
    const active = getActiveUser();
    const users = getUsers();
    const idx = users.findIndex((user) => user.id === active.id);
    const merged = { ...active, ...updates };

    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates };
      saveUsers(users);
    }
    if (isLoggedIn()) setSession(merged);
    addNotification('Profile Updated', 'Your student profile details were saved.');
    return merged;
  }

  function getState() {
    const key = getStateKey();
    const stored = normalizeState(safeParse(localStorage.getItem(key), null));
    const today = localDateString();

    if (stored.dailyPracticeDate !== today) {
      stored.dailyPracticeDate = today;
      stored.solvedPractice = {};
    }

    const currentWeek = getWeekStart();
    if (stored.weekStart !== currentWeek) {
      stored.weekStart = currentWeek;
      stored.weeklyDays = [false, false, false, false, false, false, false];
      stored.studyMinutesByDay = [0, 0, 0, 0, 0, 0, 0];
      stored.weeklyScores = [null, null, null, null, null, null, null];
      stored.weeklyAccuracy = [null, null, null, null, null, null, null];
    }

    localStorage.setItem(key, JSON.stringify(stored));
    return stored;
  }

  function saveState(state) {
    const clean = normalizeState(state);
    localStorage.setItem(getStateKey(), JSON.stringify(clean));
    return clean;
  }

  function getCurrentStreak(state = getState()) {
    if (!state.lastPracticeDate) return 0;
    const today = localDateString();
    const yesterday = shiftDate(today, -1);
    return state.lastPracticeDate === today || state.lastPracticeDate === yesterday ? state.streak : 0;
  }

  function markPracticeToday(state) {
    const today = localDateString();
    if (state.lastPracticeDate !== today) {
      state.streak = state.lastPracticeDate === shiftDate(today, -1) ? state.streak + 1 : 1;
      state.lastPracticeDate = today;
      state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
    }
    const dayIndex = (new Date().getDay() + 6) % 7;
    state.weeklyDays[dayIndex] = true;
    return dayIndex;
  }

  function addNotification(title, message) {
    const state = getState();
    state.notifications.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      message,
      time: 'Just now',
      read: false
    });
    state.notifications = state.notifications.slice(0, 20);
    saveState(state);
  }

  function markNotificationRead(id) {
    const state = getState();
    const item = state.notifications.find((notification) => notification.id === id);
    if (item) item.read = true;
    saveState(state);
  }

  function markAllNotificationsRead() {
    const state = getState();
    state.notifications.forEach((notification) => { notification.read = true; });
    saveState(state);
  }

  function clearNotifications() {
    const state = getState();
    state.notifications = [];
    saveState(state);
  }

  function addActivity(icon, tone, title, meta) {
    const state = getState();
    state.activities.unshift({
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      icon,
      tone,
      title,
      meta,
      time: new Date().toISOString()
    });
    state.activities = state.activities.slice(0, 20);
    saveState(state);
  }

  function recordTestResult(result) {
    const state = getState();
    const safeResult = { ...result, id: result.id || `hist-${Date.now()}` };
    const creditsEarned = safeResult.percentage >= 80 ? 50 : safeResult.percentage >= 60 ? 35 : 20;
    const dayIndex = markPracticeToday(state);

    state.testHistory.push(safeResult);
    state.credits += creditsEarned;
    state.studyMinutesByDay[dayIndex] = (state.studyMinutesByDay[dayIndex] || 0) + Math.max(1, Math.round((safeResult.durationSec || 0) / 60));
    state.weeklyScores[dayIndex] = Number(safeResult.percentage) || 0;
    state.weeklyAccuracy[dayIndex] = Number(safeResult.accuracy) || 0;

    if (safeResult.subjectBreakdown) {
      Object.keys(safeResult.subjectBreakdown).forEach((subject) => {
        if (!state.subjectStats[subject]) state.subjectStats[subject] = { attempted: 0, correct: 0 };
        const item = safeResult.subjectBreakdown[subject];
        state.subjectStats[subject].attempted += Number(item.total) || 0;
        state.subjectStats[subject].correct += Number(item.correct) || 0;
      });
    }

    saveState(state);
    addActivity('award', 'green', `Completed ${safeResult.title}`, `Score ${safeResult.percentage}% • Accuracy ${safeResult.accuracy}% • +${creditsEarned} Credits`);
    addNotification('Test Submitted!', `You scored ${safeResult.score}/${safeResult.maxScore} (${safeResult.percentage}%) in ${safeResult.title}. +${creditsEarned} Credits added!`);
    return creditsEarned;
  }

  function recordPracticeAnswer(questionId, selectedIdx, isCorrect, subject) {
    const state = getState();
    const alreadySolved = Object.prototype.hasOwnProperty.call(state.solvedPractice, questionId);

    if (alreadySolved) return { alreadySolved: true, creditsAdded: 0 };

    state.solvedPractice[questionId] = Number(selectedIdx);
    state.totalPracticeSolved += 1;
    if (isCorrect) state.credits += 5;

    if (!state.subjectStats[subject]) state.subjectStats[subject] = { attempted: 0, correct: 0 };
    state.subjectStats[subject].attempted += 1;
    if (isCorrect) state.subjectStats[subject].correct += 1;

    const dayIndex = markPracticeToday(state);
    state.studyMinutesByDay[dayIndex] = (state.studyMinutesByDay[dayIndex] || 0) + 2;
    saveState(state);
    return { alreadySolved: false, creditsAdded: isCorrect ? 5 : 0 };
  }

  function recordDownload(itemTitle) {
    const state = getState();
    state.downloads += 1;
    saveState(state);
    addActivity('download', 'blue', `Downloaded ${itemTitle}`, 'Saved as an offline text file');
    addNotification('Download Complete', `${itemTitle} has been downloaded.`);
  }

  function toggleBookmark(itemId) {
    const state = getState();
    const index = state.bookmarks.indexOf(itemId);
    let added = false;
    if (index === -1) {
      state.bookmarks.push(itemId);
      added = true;
    } else {
      state.bookmarks.splice(index, 1);
    }
    saveState(state);
    return added;
  }

  function getComputedStats() {
    const state = getState();
    const history = state.testHistory;
    const totalTests = history.length;
    const avgScore = totalTests
      ? Math.round(history.reduce((sum, item) => sum + (Number(item.percentage) || 0), 0) / totalTests)
      : 0;
    const totalTestSeconds = history.reduce((sum, item) => sum + (Number(item.durationSec) || 0), 0);
    const dailyMinutes = state.studyMinutesByDay.reduce((sum, value) => sum + (Number(value) || 0), 0);
    const avgAccuracy = totalTests
      ? Math.round(history.reduce((sum, item) => sum + (Number(item.accuracy) || 0), 0) / totalTests)
      : 0;

    return {
      totalTests,
      avgScore,
      avgAccuracy,
      timeSpentSec: Math.max(totalTestSeconds, dailyMinutes * 60),
      credits: state.credits,
      streak: getCurrentStreak(state),
      bestStreak: state.bestStreak,
      downloads: state.downloads,
      solvedCount: state.totalPracticeSolved
    };
  }

  function getAchievements() {
    const stats = getComputedStats();
    return [
      { id: 'ach-first', title: 'First Mock Done', desc: 'Complete at least 1 mock test.', icon: 'flag', unlocked: stats.totalTests >= 1 },
      { id: 'ach-five', title: 'Consistent Contender', desc: 'Complete 5 or more mock tests.', icon: 'award', unlocked: stats.totalTests >= 5 },
      { id: 'ach-streak', title: '7-Day Fire Streak', desc: 'Practice for 7 consecutive days.', icon: 'flame', unlocked: stats.streak >= 7 },
      { id: 'ach-score', title: 'Top Scorer Club', desc: 'Reach 75%+ average test score.', icon: 'trophy', unlocked: stats.avgScore >= 75 },
      { id: 'ach-practice', title: 'Daily Grinder', desc: 'Solve 10+ daily practice questions.', icon: 'zap', unlocked: stats.solvedCount >= 10 },
      { id: 'ach-credits', title: 'Credit Scholar', desc: 'Accumulate 500+ ExamCook credits.', icon: 'sparkles', unlocked: stats.credits >= 500 }
    ];
  }

  function getTheme() {
    return localStorage.getItem(KEYS.THEME) || 'light';
  }

  function setTheme(theme) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    localStorage.setItem(KEYS.THEME, normalized);
    document.documentElement.setAttribute('data-theme', normalized);
    window.dispatchEvent(new CustomEvent('examcook:themechange', { detail: normalized }));
    return normalized;
  }

  function toggleTheme() {
    return setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function formatDuration(totalSeconds) {
    const value = Math.max(0, Number(totalSeconds) || 0);
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }

  function formatRelativeTime(iso) {
    const timestamp = new Date(iso).getTime();
    if (!Number.isFinite(timestamp)) return 'Recently';
    const diff = Math.max(0, Date.now() - timestamp);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return 'Yesterday';
    return `${days}d ago`;
  }

  function formatDate(iso) {
    const date = new Date(iso);
    if (!Number.isFinite(date.getTime())) return '—';
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function resetDemoData() {
    saveState(createDefaultState());
  }

  initStorage();

  window.ExamCookStorage = {
    KEYS,
    DEMO_USER,
    getUsers,
    saveUsers,
    getSession,
    setSession,
    clearSession,
    getActiveUser,
    isLoggedIn,
    updateUserProfile,
    getState,
    saveState,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    addActivity,
    recordTestResult,
    recordPracticeAnswer,
    recordDownload,
    toggleBookmark,
    getComputedStats,
    getAchievements,
    getTheme,
    setTheme,
    toggleTheme,
    formatDuration,
    formatRelativeTime,
    formatDate,
    resetDemoData
  };
})(window);
