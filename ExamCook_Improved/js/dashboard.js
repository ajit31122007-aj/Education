/* ============================================================
   ExamCook — Student Dashboard Analytics (js/dashboard.js)
   Renders KPI cards, Chart.js graphs (Weekly Performance,
   Test Score History, Subject-wise Performance, Study Time),
   Recent Activity, and Notifications feed.
   ============================================================ */

(function () {
  'use strict';

  const Storage = window.ExamCookStorage;
  const UI = window.ExamCookUI;

  const charts = {};

  function chartColors() {
    const isDark = Storage.getTheme() === 'dark';
    return {
      text: isDark ? '#A1B2D1' : '#566789',
      grid: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(7,27,73,0.07)',
      navy: isDark ? '#60A5FA' : '#071B49',
      green: '#08A65A',
      amber: '#D97706',
      blue: '#2563EB',
      purple: '#7C3AED',
      surface: isDark ? '#0D1A36' : '#FFFFFF'
    };
  }

  function destroyChart(key) {
    if (charts[key]) {
      charts[key].destroy();
      charts[key] = null;
    }
  }

  function setChartEmptyState(canvas, hasData, message) {
    if (!canvas) return;
    canvas.style.display = hasData ? '' : 'none';
    let note = canvas.parentElement?.querySelector('.chart-empty-note');
    if (!note && canvas.parentElement) {
      note = document.createElement('div');
      note.className = 'chart-empty-note text-muted';
      note.style.cssText = 'min-height:180px;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;font-size:0.88rem;';
      canvas.parentElement.appendChild(note);
    }
    if (note) {
      note.textContent = message;
      note.style.display = hasData ? 'none' : 'flex';
    }
  }

  function renderKPIs() {
    const stats = Storage.getComputedStats();
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('kpiTotalTests', stats.totalTests);
    set('kpiAvgScore', `${stats.avgScore}%`);
    set('kpiTimeSpent', Storage.formatDuration(stats.timeSpentSec));
    set('kpiCredits', stats.credits);
    set('kpiAccuracyTrend', `Avg Accuracy: ${stats.avgAccuracy}%`);
    set('kpiStreakNote', `${stats.streak}-day active streak`);
  }

  // 1. Weekly Performance Line Chart
  function renderWeeklyChart(range = '7d') {
    const canvas = document.getElementById('weeklyPerformanceChart');
    if (!canvas) return;
    if (typeof window.Chart === 'undefined') {
      setChartEmptyState(canvas, false, 'Charts could not load. Connect to the internet and refresh this page.');
      return;
    }

    const state = Storage.getState();
    const c = chartColors();
    destroyChart('weekly');

    let labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    let scoreData = state.weeklyScores || [null, null, null, null, null, null, null];
    let accData = state.weeklyAccuracy || [null, null, null, null, null, null, null];

    if (range === 'all') {
      const hist = state.testHistory || [];
      labels = hist.map((h, i) => `T${i + 1}`);
      scoreData = hist.map((h) => Number(h.percentage) || 0);
      accData = hist.map((h) => Number(h.accuracy) || 0);
    }
    const hasData = scoreData.some((value) => value !== null && value !== undefined);
    setChartEmptyState(canvas, hasData, 'Complete a mock test to see your score and accuracy trends.');
    if (!hasData) {
      destroyChart('weekly');
      return;
    }

    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 260);
    grad.addColorStop(0, 'rgba(8, 166, 90, 0.28)');
    grad.addColorStop(1, 'rgba(8, 166, 90, 0.01)');

    charts.weekly = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Score %',
            data: scoreData,
            borderColor: c.green,
            backgroundColor: grad,
            borderWidth: 3,
            tension: 0.38,
            fill: true,
            pointRadius: 4,
            pointBackgroundColor: '#FFFFFF',
            pointBorderColor: c.green,
            pointBorderWidth: 2.5
          },
          {
            label: 'Accuracy %',
            data: accData,
            borderColor: c.navy,
            backgroundColor: 'transparent',
            borderWidth: 2.2,
            borderDash: [6, 4],
            tension: 0.38,
            pointRadius: 3,
            pointBackgroundColor: c.navy
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: { color: c.text, usePointStyle: true, boxWidth: 8, font: { weight: '600', size: 12 } }
          },
          tooltip: { backgroundColor: '#071B49', padding: 12, cornerRadius: 10 }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: c.text, font: { weight: '600' } }
          },
          y: {
            min: 0,
            max: 100,
            grid: { color: c.grid },
            ticks: { color: c.text, callback: (v) => v + '%' }
          }
        }
      }
    });
  }

  // 2. Test Score History Bar Chart
  function renderHistoryChart() {
    const canvas = document.getElementById('scoreHistoryChart');
    if (!canvas) return;
    if (typeof window.Chart === 'undefined') {
      setChartEmptyState(canvas, false, 'Charts could not load. Connect to the internet and refresh this page.');
      return;
    }

    const state = Storage.getState();
    const recent = (state.testHistory || []).slice(-6);
    const c = chartColors();
    destroyChart('history');
    setChartEmptyState(canvas, recent.length > 0, 'Your completed mock tests will appear here.');
    if (!recent.length) return;

    charts.history = new window.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: recent.map((h) => h.title.split(' ').slice(0, 2).join(' ')),
        datasets: [
          {
            label: 'Score %',
            data: recent.map((h) => h.percentage),
            backgroundColor: recent.map((h) => (h.percentage >= 75 ? c.green : c.navy)),
            borderRadius: 8,
            maxBarThickness: 38
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#071B49',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              title: (items) => recent[items[0].dataIndex]?.title || '',
              label: (item) => `Score: ${item.raw}%`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: c.text, font: { size: 11, weight: '600' } }
          },
          y: {
            min: 0,
            max: 100,
            grid: { color: c.grid },
            ticks: { color: c.text, callback: (v) => v + '%' }
          }
        }
      }
    });
  }

  // 3. Subject-wise Accuracy Doughnut Chart
  function renderSubjectChart() {
    const canvas = document.getElementById('subjectChart');
    if (!canvas) return;
    if (typeof window.Chart === 'undefined') {
      setChartEmptyState(canvas, false, 'Charts could not load. Connect to the internet and refresh this page.');
      return;
    }

    const stats = Storage.getState().subjectStats || {};
    const labels = Object.keys(stats);
    const values = labels.map((s) => {
      const item = stats[s];
      return item.attempted ? Math.round((item.correct / item.attempted) * 100) : 0;
    });
    const c = chartColors();
    destroyChart('subject');
    setChartEmptyState(canvas, labels.length > 0, 'Subject accuracy appears after you attempt tests or daily questions.');
    if (!labels.length) return;

    charts.subject = new window.Chart(canvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: labels.map((l) => l.replace(' Language', '').replace(' Aptitude', '')),
        datasets: [
          {
            data: values,
            backgroundColor: [c.green, c.navy, c.blue, c.amber],
            borderColor: c.surface,
            borderWidth: 3,
            hoverOffset: 6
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
            labels: { color: c.text, usePointStyle: true, padding: 14, font: { size: 12, weight: '600' } }
          },
          tooltip: {
            backgroundColor: '#071B49',
            callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw}% accuracy` }
          }
        }
      }
    });
  }

  // 4. Study Time Bar Chart (Minutes / Day)
  function renderStudyTimeChart() {
    const canvas = document.getElementById('studyTimeChart');
    if (!canvas) return;
    if (typeof window.Chart === 'undefined') {
      setChartEmptyState(canvas, false, 'Charts could not load. Connect to the internet and refresh this page.');
      return;
    }

    const state = Storage.getState();
    const c = chartColors();
    destroyChart('studyTime');
    const minutes = state.studyMinutesByDay || [0, 0, 0, 0, 0, 0, 0];
    const hasData = minutes.some((value) => Number(value) > 0);
    setChartEmptyState(canvas, hasData, 'Study time will be tracked as you practice.');
    if (!hasData) return;

    charts.studyTime = new window.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Minutes',
            data: minutes,
            backgroundColor: 'rgba(37, 99, 235, 0.85)',
            borderRadius: 7,
            maxBarThickness: 28
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: '#071B49', callbacks: { label: (ctx) => `${ctx.raw} mins` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: c.text, font: { size: 11, weight: '600' } } },
          y: { grid: { color: c.grid }, ticks: { color: c.text, callback: (v) => v + 'm' } }
        }
      }
    });
  }

  // Render Recent Activity Feed
  function renderRecentActivity() {
    const el = document.getElementById('recentActivityList');
    if (!el) return;

    const activities = (Storage.getState().activities || []).slice(0, 5);
    if (!activities.length) {
      el.innerHTML = `<p class="text-muted text-center" style="padding:18px;">No activity yet. Start your first mock test!</p>`;
      return;
    }

    el.innerHTML = activities
      .map(
        (act) => `
        <div class="list-item">
          <div class="icon-box icon-${act.tone || 'green'}" style="width:38px;height:38px;border-radius:10px;">
            <i data-lucide="${act.icon || 'activity'}" style="width:18px;height:18px;"></i>
          </div>
          <div class="list-item-body">
            <div class="list-item-title">${UI.escapeHtml(act.title)}</div>
            <div class="list-item-meta">${UI.escapeHtml(act.meta)}</div>
          </div>
          <span class="text-muted" style="font-size:0.74rem;white-space:nowrap;">${Storage.formatRelativeTime(act.time)}</span>
        </div>`
      )
      .join('');
    UI.refreshIcons();
  }

  // Render Dashboard Notification Panel
  function renderDashboardNotifications() {
    const el = document.getElementById('dashboardNotifList');
    if (!el) return;

    const notifs = (Storage.getState().notifications || []).slice(0, 4);
    if (!notifs.length) {
      el.innerHTML = `<p class="text-muted text-center" style="padding:16px;">No new notifications.</p>`;
      return;
    }

    el.innerHTML = notifs
      .map(
        (n) => `
        <div class="list-item ${n.read ? '' : 'unread'}" data-dash-notif="${n.id}" style="cursor:pointer;">
          <div class="icon-box ${n.read ? 'icon-navy' : 'icon-green'}" style="width:34px;height:34px;border-radius:9px;">
            <i data-lucide="bell" style="width:16px;height:16px;"></i>
          </div>
          <div class="list-item-body">
            <div class="list-item-title">${UI.escapeHtml(n.title)}</div>
            <div class="list-item-meta">${UI.escapeHtml(n.message)}</div>
          </div>
          <span class="text-muted" style="font-size:0.72rem;white-space:nowrap;">${UI.escapeHtml(n.time)}</span>
        </div>`
      )
      .join('');

    el.querySelectorAll('[data-dash-notif]').forEach((item) => {
      item.addEventListener('click', () => {
        Storage.markNotificationRead(item.getAttribute('data-dash-notif'));
        renderDashboardNotifications();
        UI.renderNotifications();
      });
    });
    UI.refreshIcons();
  }

  // Render Subject Progress Bars
  function renderSubjectBars() {
    const el = document.getElementById('subjectProgressBars');
    if (!el) return;

    const stats = Storage.getState().subjectStats || {};
    const tones = ['', 'navy', 'blue', 'amber'];
    if (!Object.keys(stats).length) {
      el.innerHTML = '<p class="text-muted" style="padding:16px 0;">Complete a mock test or daily question to build subject mastery.</p>';
      return;
    }
    el.innerHTML = Object.keys(stats)
      .map((subj, i) => {
        const s = stats[subj];
        const pct = s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0;
        return `
          <div class="progress-row">
            <div class="progress-label">
              <span>${UI.escapeHtml(subj)}</span>
              <span>${pct}% (${s.correct}/${s.attempted})</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${tones[i % tones.length]}" style="width:${pct}%"></div>
            </div>
          </div>`;
      })
      .join('');
  }

  // Wire range switcher buttons
  let currentRange = '7d';
  function initRangeTabs() {
    document.querySelectorAll('[data-perf-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-perf-range]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentRange = btn.getAttribute('data-perf-range');
        renderWeeklyChart(currentRange);
      });
    });
  }

  function renderAllCharts() {
    renderWeeklyChart(currentRange);
    renderHistoryChart();
    renderSubjectChart();
    renderStudyTimeChart();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('weeklyPerformanceChart')) return;
    renderKPIs();
    renderAllCharts();
    renderRecentActivity();
    renderDashboardNotifications();
    renderSubjectBars();
    initRangeTabs();

    document.getElementById('dashMarkAllRead')?.addEventListener('click', () => {
      Storage.markAllNotificationsRead();
      renderDashboardNotifications();
      UI.renderNotifications();
      UI.toast('All notifications cleared', 'info');
    });

    window.addEventListener('examcook:themechange', () => {
      renderAllCharts();
    });
  });
})();
