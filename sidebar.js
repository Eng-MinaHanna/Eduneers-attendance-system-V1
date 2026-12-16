// Eduneers — shared sidebar. Styling lives in theme.css (.sb-* classes).
// renderSidebar(extraLinks) is called by every page; gotoView(), logout()
// and toggleSidebar() are provided by each page (index.js / grades.js /
// inline scripts) and must stay global.
function renderSidebar(extraLinks) {
  var sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  var currentPage = window.location.pathname.split('/').pop() || 'index.html';

  var role = (localStorage.getItem('userRole') || '').toUpperCase();
  var isAdmin = ['OWNER', 'CO-FOUNDER', 'TEAM MANAGER', 'ADMIN', 'CADRE LEADER'].includes(role);

  function esc(v) {
    return window.escapeHtml ? window.escapeHtml(v) : String(v == null ? '' : v);
  }

  function link(href, icon, label, cls, onclick) {
    // A link is "active" only when it points at the current page itself.
    // View-switch links (href="#") target a section, not a page, so they
    // must not all light up just because the page matches.
    var active = href !== '#' && href === currentPage;
    var classes = 'sb-link' + (active ? ' active' : '');
    var html = '<a href="' + esc(href) + '" class="' + classes + '"';
    if (active) html += ' aria-current="page"';
    if (onclick) html += ' onclick="' + onclick + '"';
    html += '><span class="sb-icon" aria-hidden="true">' + icon + '</span><span>' + esc(label) + '</span></a>';
    return html;
  }

  var sections = [
    {
      title: '📷 قسم الحضور',
      links: [
        ['#', '📷', 'مسح الـ QR', '', "gotoView('index.html','scanner');return false;"],
        ['#', '✍️', 'التسجيل اليدوي السريع', '', "gotoView('index.html','manual');return false;"],
        ['batch-attendance.html', '📋', 'تسجيل غياب/حضور شامل', '', ''],
        ['#', '📊', 'لوحة الحضور', '', "gotoView('index.html','dashboard');return false;"],
        ['#', '📈', 'إحصائيات الجروبات', '', "gotoView('index.html','analytics');return false;"],
        ['#', '📧', 'الإعلانات والبريد', '', "gotoView('index.html','mail');return false;"]
      ]
    },
    {
      title: '🎯 قسم الدرجات والتقييم',
      links: [
        ['#', '📊', 'لوحة درجات الطلاب', '', "gotoView('grades.html','studentDashboard');return false;"],
        ['#', '🔍', 'استعلام عن طالب', '', "gotoView('grades.html','searchView');return false;"],
        ['#', '🏆', 'لوحة الشرف Top 5', '', "gotoView('grades.html','topView');return false;"],
        ['feedback.html', '💬', 'Feedback شامل', '', ''],
        ['TasksForAll.html', '📋', 'Tasks للكل', '', ''],
        ['Quizes.html', '📝', 'Quizes', '', ''],
        ['BonusForAll.html', '🎁', 'بونص للكل', '', ''],
        ['#', '⚙️', 'إعدادات النظام', '', "gotoView('grades.html','settings');return false;"]
      ]
    },
    {
      title: '⚙️ الإدارة العليا',
      adminOnly: true,
      links: [
        ['#', '👥', 'إدارة المستخدمين', '', "gotoView('index.html','users');return false;"]
      ]
    }
  ];

  if (extraLinks) {
    for (var s = 0; s < extraLinks.length; s++) {
      var ext = extraLinks[s];
      var found = false;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].title === ext.title) { found = true; sections[i].links = sections[i].links.concat(ext.links); break; }
      }
      if (!found) sections.push(ext);
    }
  }

  var roleLabels = {
    'OWNER': 'المالك 👑',
    'CO-FOUNDER': 'CO-Founder 🌟',
    'TEAM MANAGER': 'Team Manager',
    'ADMIN': 'Team Manager',
    'CADRE LEADER': 'Cadre Leader 🌟',
    'QUALITY CONTROL': 'Quality Control 👁️',
    'COORDINATOR': 'Coordinator',
    'MANAGER': 'Coordinator'
  };

  var html = '<button class="close-btn" onclick="toggleSidebar()" aria-label="إغلاق القائمة">×</button>';
  html += '<div class="sb-brand"><div class="sb-brand-name">Eduneers System</div>'
        + '<div><span class="sb-role" id="sideRole">' + esc(roleLabels[role] || 'Cadre') + '</span></div></div>';

  for (var secIdx = 0; secIdx < sections.length; secIdx++) {
    var sec = sections[secIdx];
    if (sec.adminOnly && !isAdmin) continue;
    html += '<nav class="sb-section" aria-label="' + esc(sec.title) + '">'
          + '<div class="sb-section-title">' + esc(sec.title) + '</div><div class="sb-links">';
    for (var li = 0; li < sec.links.length; li++) {
      var l = sec.links[li];
      // Admin-only links are omitted entirely for non-admins (the old
      // code emitted a second style attribute, which browsers ignore,
      // so the link stayed visible).
      if (l[3] && l[3].indexOf('admin-only') !== -1 && !isAdmin) continue;
      html += link(l[0], l[1], l[2], l[3], l[4]);
    }
    html += '</div></nav>';
  }

  html += '<a href="#" class="sb-logout" onclick="logout();return false;"><span aria-hidden="true">🚪</span><span>تسجيل الخروج</span></a>';
  html += '<div style="height:60px; flex-shrink:0;"></div>';

  sidebar.innerHTML = html;
}
