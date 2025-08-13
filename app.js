// app.js
// PathCode SPA: Hash router + pages + simple data rendering

(function(){
  // ---------- Data ----------
  /** Sample problems to populate the list */
  const problems = [
    {
      id: 'two-sum',
      title: 'Two Sum',
      difficulty: 'Easy',
      status: 'Solved',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.'
    },
    {
      id: 'reverse-linked-list',
      title: 'Reverse Linked List',
      difficulty: 'Easy',
      status: 'Attempted',
      description: 'Reverse a singly linked list and return the reversed list.'
    },
    {
      id: 'longest-substring',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      status: 'Unsolved',
      description: 'Given a string s, find the length of the longest substring without repeating characters.'
    },
    {
      id: 'merge-intervals',
      title: 'Merge Intervals',
      difficulty: 'Medium',
      status: 'Unsolved',
      description: 'Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals.'
    },
    {
      id: 'trapping-rain-water',
      title: 'Trapping Rain Water',
      difficulty: 'Hard',
      status: 'Unsolved',
      description: 'Given n non-negative integers representing an elevation map, compute how much water it can trap after raining.'
    },
    {
      id: 'word-ladder',
      title: 'Word Ladder',
      difficulty: 'Hard',
      status: 'Attempted',
      description: 'Given two words and a dictionary, find the length of shortest transformation sequence from beginWord to endWord.'
    }
  ];

  // ---------- State ----------
  let currentProblemId = null;

  // ---------- DOM ----------
  const yearEl = document.getElementById('year');
  const sections = {
    home: document.getElementById('home'),
    problems: document.getElementById('problems'),
    details: document.getElementById('problem-details'),
    editor: document.getElementById('editor'),
    about: document.getElementById('about'),
    future: document.getElementById('future')
  };

  // Problems list elements
  const tbody = document.getElementById('problems-tbody');
  const searchInput = document.getElementById('search');
  const filterDifficulty = document.getElementById('filter-difficulty');
  const filterStatus = document.getElementById('filter-status');

  // Details elements
  const detailsName = document.getElementById('details-name');
  const detailsDifficulty = document.getElementById('details-difficulty');
  const detailsStatus = document.getElementById('details-status');
  const detailsDesc = document.getElementById('details-description');
  const solveNowBtn = document.getElementById('solve-now');

  // Editor elements
  const editorProblemName = document.getElementById('editor-problem-name');
  const editorProblemDifficulty = document.getElementById('editor-problem-difficulty');
  const codeArea = document.getElementById('code');
  const stdinArea = document.getElementById('stdin');
  const stdoutPre = document.getElementById('stdout');
  const runBtn = document.getElementById('run-code');
  const submitBtn = document.getElementById('submit-code');

  // Nav elements
  const headerEl = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  // Toast
  const toastEl = document.getElementById('toast');

  // ---------- Utilities ----------
  function setYear(){ if(yearEl){ yearEl.textContent = String(new Date().getFullYear()); } }

  function showToast(message){
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(()=> toastEl.classList.add('show'));
    setTimeout(()=>{
      toastEl.classList.remove('show');
      setTimeout(()=> toastEl.hidden = true, 250);
    }, 1600);
  }

  function badgeClassByDifficulty(d){
    if(d === 'Easy') return 'easy';
    if(d === 'Medium') return 'medium';
    if(d === 'Hard') return 'hard';
    return '';
  }

  function setActiveNav(path){
    navLinks.forEach(a => {
      const isActive = a.getAttribute('href') === `#${path}`;
      a.classList.toggle('active', isActive);
    });
  }

  function closeMobileNav(){
    headerEl.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  // ---------- Problems List Rendering ----------
  function getFilteredProblems(){
    const q = (searchInput.value || '').toLowerCase().trim();
    const d = filterDifficulty.value;
    const s = filterStatus.value;
    return problems.filter(p => {
      const passQ = !q || p.title.toLowerCase().includes(q);
      const passD = !d || p.difficulty === d;
      const passS = !s || p.status === s;
      return passQ && passD && passS;
    });
  }

  function renderProblems(){
    const data = getFilteredProblems();
    tbody.innerHTML = '';
    if(data.length === 0){
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 3;
      td.textContent = 'No problems found.';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    for(const p of data){
      const tr = document.createElement('tr');

      const tdTitle = document.createElement('td');
      const a = document.createElement('a');
      a.href = `#/problem/${p.id}`;
      a.textContent = p.title;
      tdTitle.appendChild(a);

      const tdDiff = document.createElement('td');
      const diff = document.createElement('span');
      diff.className = `badge ${badgeClassByDifficulty(p.difficulty)}`;
      diff.textContent = p.difficulty;
      tdDiff.appendChild(diff);

      const tdStatus = document.createElement('td');
      tdStatus.textContent = p.status;

      tr.appendChild(tdTitle);
      tr.appendChild(tdDiff);
      tr.appendChild(tdStatus);
      tbody.appendChild(tr);
    }
  }

  // ---------- Details Rendering ----------
  function renderProblemDetails(problemId){
    const p = problems.find(x => x.id === problemId);
    if(!p){
      detailsName.textContent = 'Problem Not Found';
      detailsDifficulty.textContent = '—';
      detailsDifficulty.className = 'badge';
      detailsStatus.textContent = '—';
      detailsDesc.textContent = 'The selected problem could not be found.';
      solveNowBtn.href = '#/problems';
      currentProblemId = null;
      return;
    }
    currentProblemId = p.id;
    detailsName.textContent = p.title;
    detailsDifficulty.textContent = p.difficulty;
    detailsDifficulty.className = `badge ${badgeClassByDifficulty(p.difficulty)}`;
    detailsStatus.textContent = p.status;
    detailsDesc.textContent = p.description;
    solveNowBtn.href = `#/editor/${p.id}`;
  }

  // ---------- Editor Rendering ----------
  function renderEditor(problemId){
    const p = problems.find(x => x.id === problemId);
    if(!p){
      editorProblemName.textContent = 'Select a problem';
      editorProblemDifficulty.textContent = '—';
      editorProblemDifficulty.className = 'badge';
      codeArea.value = defaultTemplate('');
      currentProblemId = null;
      return;
    }
    currentProblemId = p.id;
    editorProblemName.textContent = p.title;
    editorProblemDifficulty.textContent = p.difficulty;
    editorProblemDifficulty.className = `badge ${badgeClassByDifficulty(p.difficulty)}`;
    codeArea.value = defaultTemplate(p.title);
  }

  function defaultTemplate(title){
    return `// ${title ? `Problem: ${title}` : 'PathCode'}\n// Language: JavaScript\n// Write your solution below. Input from the left panel will be available in the 'input' variable when run fully.\n\nfunction solve(input) {\n  // TODO: implement\n  return '';\n}\n\n// You can test locally by calling:\n// console.log(solve('sample input'));\n`;
  }

  // ---------- Router ----------
  const routes = {
    '/home': () => {
      activate('home');
      setActiveNav('/home');
    },
    '/problems': () => {
      activate('problems');
      setActiveNav('/problems');
      renderProblems();
    },
    '/problem': (id) => {
      activate('details');
      setActiveNav('/problems');
      renderProblemDetails(id);
    },
    '/editor': (id) => {
      activate('editor');
      setActiveNav('/problems');
      renderEditor(id);
    },
    '/about': () => {
      activate('about');
      setActiveNav('/about');
    },
    '/future': () => {
      activate('future');
      setActiveNav('/future');
    }
  };

  function activate(sectionKey){
    Object.values(sections).forEach(sec => sec.classList.remove('is-active'));
    switch(sectionKey){
      case 'home': sections.home.classList.add('is-active'); break;
      case 'problems': sections.problems.classList.add('is-active'); break;
      case 'details': sections.details.classList.add('is-active'); break;
      case 'editor': sections.editor.classList.add('is-active'); break;
      case 'about': sections.about.classList.add('is-active'); break;
      case 'future': sections.future.classList.add('is-active'); break;
      default: sections.home.classList.add('is-active');
    }
    closeMobileNav();
  }

  function parseHash(){
    const raw = location.hash || '#/home';
    // Format: #/route or #/route/id
    const parts = raw.slice(1).split('/').filter(Boolean);
    const base = `/${parts[0] || 'home'}`;
    const arg = parts[1];
    return { base, arg };
  }

  function onRouteChange(){
    const { base, arg } = parseHash();
    if(base in routes){
      routes[base](arg);
    } else {
      location.hash = '#/home';
    }
  }

  // ---------- Events ----------
  window.addEventListener('hashchange', onRouteChange);
  document.addEventListener('DOMContentLoaded', () => {
    setYear();
    onRouteChange();

    searchInput.addEventListener('input', renderProblems);
    filterDifficulty.addEventListener('change', renderProblems);
    filterStatus.addEventListener('change', renderProblems);

    navToggle.addEventListener('click', () => {
      const open = !headerEl.classList.contains('open');
      headerEl.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.forEach(a => a.addEventListener('click', closeMobileNav));

    runBtn.addEventListener('click', () => {
      showToast('Run coming soon');
      // Placeholder output to demonstrate flow
      const sample = (stdinArea.value || '').trim();
      stdoutPre.textContent = sample ? `> ${sample}\n[Execution simulated]` : '[Execution simulated]';
    });
    submitBtn.addEventListener('click', () => {
      showToast('Submit coming soon');
    });
  });
})();