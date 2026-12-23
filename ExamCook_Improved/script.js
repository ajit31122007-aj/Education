/* ============================================================
   ExamCook — Shared UI Utilities & Home Interactions (script.js)
   Handles theme toggle, mobile nav, collapsible sidebar,
   notification dropdown, toast alerts, download generator,
   and interactive home page preview chart.
   ============================================================ */

(function (window) {
  'use strict';

  const Storage = window.ExamCookStorage;

  // Detect whether current page is inside /pages/
  function isSubPage() {
    return window.location.pathname.includes('/pages/');
  }

  function rootPath(relative) {
    return isSubPage() ? `../${relative}` : relative;
  }

  function pagePath(pageFile) {
    return isSubPage() ? pageFile : `pages/${pageFile}`;
  }

  function getInitials(name) {
    if (!name) return 'EC';
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  // Refresh Lucide icons safely if CDN loaded
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // Toast notifications
  function toast(message, type = 'success') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = {
      success: 'check-circle-2',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'info'
    };

    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<i data-lucide="${icons[type] || 'check-circle-2'}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(el);
    refreshIcons();

    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(24px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Generate & download a formatted plain-text .txt file (not a PDF)
  function downloadTextFile(filename, title, sections) {
    const line = '='.repeat(62);
    const subLine = '-'.repeat(62);
    let content = `${line}\n  EXAMCOOK — Practice smarter. Score higher.\n  ${title}\n${line}\n\n`;
    sections.forEach((sec) => {
      content += `${sec.heading}\n${subLine}\n${sec.body}\n\n`;
    });
    content += `${line}\nGenerated offline from ExamCook Learning Platform\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    if (Storage) {
      Storage.recordDownload(title);
      renderNotifications();
    }
    toast(`Downloaded "${title}"`, 'success');
  }

  // Theme toggle wiring across all pages
  function updateThemeIcons() {
    const isDark = Storage.getTheme() === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', isDark ? 'Light Mode' : 'Dark Mode');
      btn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
    });
    refreshIcons();
  }

  function initThemeToggle() {
    updateThemeIcons();
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = Storage.toggleTheme();
        updateThemeIcons();
        toast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
      });
    });
  }

  // Public Navbar & Mobile Drawer
  function initPublicNavbar() {
    const header = document.querySelector('.site-header');
    if (header) {
      window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 12);
      });
    }

    const menuBtn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        menuBtn.innerHTML = `<i data-lucide="${isOpen ? 'x' : 'menu'}"></i>`;
        refreshIcons();
      });
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => drawer.classList.remove('open'));
      });
    }

    // Update login/signup area if signed in
    const navAuth = document.getElementById('navAuthArea');
    if (navAuth && Storage.isLoggedIn()) {
      const user = Storage.getActiveUser();
      const avatar = user.avatarData
        ? `<img src="${user.avatarData}" alt="${escapeHtml(user.name)}">`
        : `<span class="avatar-circle">${getInitials(user.name)}</span>`;
      navAuth.innerHTML = `
        <a href="${pagePath('dashboard.html')}" class="user-chip">
          ${avatar}
          <span class="hide-xs">${escapeHtml(user.name.split(' ')[0])}</span>
        </a>
        <a href="${pagePath('dashboard.html')}" class="btn btn-primary btn-sm">Dashboard</a>
      `;
    }
  }

  // Collapsible Sidebar (App Pages)
  function initSidebar() {
    const sidebar = document.getElementById('appSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const openBtn = document.getElementById('sidebarToggle');
    const closeBtn = document.getElementById('sidebarClose');

    function closeSidebar() {
      sidebar?.classList.remove('open');
      overlay?.classList.remove('open');
    }

    openBtn?.addEventListener('click', () => {
      sidebar?.classList.add('open');
      overlay?.classList.add('open');
    });
    closeBtn?.addEventListener('click', closeSidebar);
    overlay?.addEventListener('click', closeSidebar);

    // Highlight active link
    const currentFile = window.location.pathname.split('/').pop() || 'dashboard.html';
    document.querySelectorAll('.sidebar-link').forEach((link) => {
      const href = (link.getAttribute('href') || '').split('/').pop();
      link.classList.toggle('active', href === currentFile);
    });

    // Update sidebar streak widget & topbar user chip
    syncUserChrome();
  }

  function syncUserChrome() {
    const user = Storage.getActiveUser();
    const stats = Storage.getComputedStats();

    document.querySelectorAll('[data-user-name]').forEach((el) => {
      el.textContent = user.name;
    });
    document.querySelectorAll('[data-user-firstname]').forEach((el) => {
      el.textContent = user.name.split(' ')[0];
    });
    document.querySelectorAll('[data-user-exam]').forEach((el) => {
      el.textContent = user.exam || 'Competitive Exams';
    });
    document.querySelectorAll('[data-user-streak]').forEach((el) => {
      el.textContent = `${stats.streak} Day${stats.streak === 1 ? '' : 's'}`;
    });
    document.querySelectorAll('[data-user-credits]').forEach((el) => {
      el.textContent = stats.credits;
    });

    document.querySelectorAll('[data-user-avatar]').forEach((el) => {
      if (user.avatarData) {
        el.innerHTML = `<img src="${user.avatarData}" alt="${escapeHtml(user.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
      } else {
        el.textContent = getInitials(user.name);
      }
    });
  }

  // Notifications Dropdown Popover
  function renderNotifications() {
    const state = Storage.getState();
    const items = state.notifications || [];
    const unread = items.filter((n) => !n.read).length;

    document.querySelectorAll('[data-notif-badge]').forEach((badge) => {
      if (unread > 0) {
        badge.textContent = unread > 9 ? '9+' : unread;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    });

    const listEl = document.getElementById('notifListBody');
    if (listEl) {
      if (!items.length) {
        listEl.innerHTML = `<p class="text-muted text-center" style="padding:20px;font-size:0.86rem;">You're all caught up!</p>`;
      } else {
        listEl.innerHTML = items
          .slice(0, 8)
          .map(
            (n) => `
            <div class="list-item ${n.read ? '' : 'unread'}" data-notif-id="${n.id}" style="cursor:pointer;">
              <div class="icon-box ${n.read ? 'icon-navy' : 'icon-green'}" style="width:34px;height:34px;border-radius:9px;">
                <i data-lucide="bell" style="width:16px;height:16px;"></i>
              </div>
              <div class="list-item-body">
                <div class="list-item-title">${escapeHtml(n.title)}</div>
                <div class="list-item-meta">${escapeHtml(n.message)}</div>
                <div class="list-item-meta" style="font-size:0.71rem;margin-top:4px;">${escapeHtml(n.time)}</div>
              </div>
            </div>`
          )
          .join('');

        listEl.querySelectorAll('[data-notif-id]').forEach((el) => {
          el.addEventListener('click', () => {
            Storage.markNotificationRead(el.getAttribute('data-notif-id'));
            renderNotifications();
          });
        });
      }
      refreshIcons();
    }
  }

  function initNotifications() {
    const btn = document.getElementById('notifBtn');
    const dropdown = document.getElementById('notifDropdown');
    const markAll = document.getElementById('notifMarkAll');

    if (btn && dropdown) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
        renderNotifications();
      });

      document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
          dropdown.classList.remove('open');
        }
      });
    }

    if (markAll) {
      markAll.addEventListener('click', () => {
        Storage.markAllNotificationsRead();
        renderNotifications();
        toast('All notifications marked as read', 'info');
      });
    }

    renderNotifications();
  }

  // Logout helper across sidebar & profile
  function initLogoutButtons() {
    document.querySelectorAll('[data-logout-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        Storage.clearSession();
        toast('You have been logged out safely.', 'info');
        setTimeout(() => {
          window.location.href = pagePath('login.html');
        }, 450);
      });
    });
  }

  // Home dashboard preview mirrors the active user's real browser-stored data.
  let heroChartInstance = null;

  function renderHomePreviewData() {
    if (!Storage) return;
    const stats = Storage.getComputedStats();
    const state = Storage.getState();
    const setText = (id, value) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    };

    setText('homePreviewTotalTests', stats.totalTests);
    setText('homePreviewAverage', `${stats.avgScore}%`);
    setText('homePreviewStreak', `${stats.streak} Days`);

    const subjectWrap = document.getElementById('homeSubjectProgress');
    const subjectAverage = document.getElementById('homeSubjectAverage');
    if (subjectWrap) {
      const subjectOrder = [
        ['Reasoning', ''],
        ['English Language', 'blue'],
        ['Quantitative Aptitude', 'navy'],
        ['General Awareness', 'amber']
      ];
      const subjectStats = state.subjectStats || {};
      const rows = subjectOrder.map(([name, tone]) => {
        const aliases = name === 'English Language' ? ['English Language', 'English'] : [name];
        const values = aliases.map((key) => subjectStats[key]).filter(Boolean);
        const attempted = values.reduce((sum, item) => sum + (Number(item.attempted) || 0), 0);
        const correct = values.reduce((sum, item) => sum + (Number(item.correct) || 0), 0);
        if (!attempted) return null;
        const accuracy = Math.round((correct / attempted) * 100);
        return { name, tone, attempted, correct, accuracy };
      }).filter(Boolean);

      const totalAttempted = rows.reduce((sum, item) => sum + item.attempted, 0);
      const totalCorrect = rows.reduce((sum, item) => sum + item.correct, 0);
      if (subjectAverage) subjectAverage.textContent = totalAttempted ? `${Math.round((totalCorrect / totalAttempted) * 100)}% Avg` : '— Avg';
      subjectWrap.innerHTML = rows.length ? rows.map((item) => `
        <div class="progress-row">
          <div class="progress-label"><span>${escapeHtml(item.name)}</span><span>${item.accuracy}%</span></div>
          <div class="progress-track"><div class="progress-fill ${item.tone}" style="width:${item.accuracy}%;"></div></div>
        </div>`).join('') : '<p class="text-muted" style="font-size:0.84rem;line-height:1.6;">No subject attempts yet. Complete a mock test or daily practice question to build this breakdown.</p>';
    }

    const recentWrap = document.getElementById('homePreviewRecentTests');
    if (recentWrap) {
      const recent = [...state.testHistory].slice(-2).reverse();
      if (!recent.length) {
        recentWrap.innerHTML = `
          <div class="preview-mini-row">
            <div>
              <strong>No mock attempts yet</strong>
              <div class="text-muted" style="font-size:0.74rem;">Complete a mock test to build your history.</div>
            </div>
            <span class="badge badge-blue">Start</span>
          </div>`;
      } else {
        recentWrap.innerHTML = recent.map((item) => `
          <div class="preview-mini-row">
            <div>
              <strong>${escapeHtml(item.title || 'Completed mock test')}</strong>
              <div class="text-muted" style="font-size:0.74rem;">${Number(item.totalQuestions) || 0} questions • ${escapeHtml(Storage.formatDate(item.date))}</div>
            </div>
            <span class="badge ${Number(item.percentage) >= 75 ? 'badge-green' : 'badge-blue'}">${Number(item.percentage) || 0}%</span>
          </div>`).join('');
      }
    }
  }

  function initHomeHeroChart() {
    const canvas = document.getElementById('heroPreviewChart');
    if (!canvas) return;

    renderHomePreviewData();
    const state = Storage.getState();
    const history = [...state.testHistory].slice(-6);
    const empty = document.getElementById('heroPreviewEmpty');
    if (empty) empty.style.display = history.length ? 'none' : 'flex';
    if (typeof window.Chart === 'undefined') {
      canvas.style.display = 'none';
      if (empty) {
        empty.textContent = 'The score chart could not load. Connect to the internet and refresh to view it.';
        empty.style.display = 'flex';
      }
      return;
    }
    canvas.style.display = '';

    const isDark = Storage.getTheme() === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(7,27,73,0.07)';
    const textColor = isDark ? '#A1B2D1' : '#566789';
    if (heroChartInstance) heroChartInstance.destroy();

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 160);
    gradient.addColorStop(0, 'rgba(8, 166, 90, 0.32)');
    gradient.addColorStop(1, 'rgba(8, 166, 90, 0.02)');

    const labels = history.map((item, index) => {
      const date = Storage.formatDate(item.date);
      return date === '—' ? `Test ${index + 1}` : date.split(' ').slice(0, 2).join(' ');
    });

    heroChartInstance = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Mock Score %',
          data: history.map((item) => Number(item.percentage) || 0),
          borderColor: '#08A65A',
          backgroundColor: gradient,
          borderWidth: 2.8,
          tension: 0.42,
          fill: true,
          pointRadius: 3.5,
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: '#08A65A',
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: '#071B49', padding: 10, cornerRadius: 8 }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11, weight: '600' } } },
          y: {
            min: 0,
            max: 100,
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 11 }, callback: (value) => `${value}%` }
          }
        }
      }
    });
  }

  // Animated Stat Counters on Home Page
  function initCounters() {
    const counters = document.querySelectorAll('[data-count-to]');
    if (!counters.length) return;

    counters.forEach((el) => {
      const target = parseFloat(el.getAttribute('data-count-to'));
      const suffix = el.getAttribute('data-count-suffix') || '';
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        el.textContent = value.toLocaleString('en-IN') + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // Boot shared UI
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initPublicNavbar();
    initSidebar();
    initNotifications();
    initLogoutButtons();
    initHomeHeroChart();
    initCounters();
    refreshIcons();

    window.addEventListener('examcook:themechange', () => {
      updateThemeIcons();
      initHomeHeroChart();
    });
  });

  window.ExamCookUI = {
    toast,
    escapeHtml,
    getInitials,
    refreshIcons,
    downloadTextFile,
    renderNotifications,
    syncUserChrome,
    rootPath,
    pagePath
  };
})(window);
