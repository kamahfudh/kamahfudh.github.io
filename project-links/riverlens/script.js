const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme toggle (light/dark), persisted. Dark is the unconditional v2 default canvas - it does
// not follow system preference; only an explicit stored choice (via this toggle) opts into light.
function currentTheme() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}
function setTheme(next) {
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('rl-theme', next); } catch (e) {}
}
['themeToggle', 'themeToggleMobile'].forEach((id) => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', () => setTheme(currentTheme() === 'dark' ? 'light' : 'dark'));
});

// Mobile nav toggle
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.innerHTML = open
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  });
  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

// Scroll reveal (IntersectionObserver, not a scroll listener)
// .reveal-tight is a second, independently-observed marker for elements nested inside a much
// taller .reveal ancestor (e.g. a chart card inside a long dashboard section) — without it, the
// outer section's own 12% visibility threshold fires while the chart itself is still off-screen,
// so its grow-in animation finishes before the user actually scrolls it into view.
const revealEls = document.querySelectorAll('.reveal, .reveal-tight');
if ('IntersectionObserver' in window && revealEls.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('in'));
}

// FAQ accordion
document.querySelectorAll('.faq-item').forEach((item) => {
  const q = item.querySelector('.faq-q');
  if (!q) return;
  q.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    item.closest('.faq-list').querySelectorAll('.faq-item').forEach((other) => {
      other.classList.remove('open');
      other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      q.setAttribute('aria-expanded', 'true');

      // If this accordion sits next to a phone mockup (case study feature groups), swap its label
      const group = item.closest('.feature-group');
      const phoneLabel = group && group.querySelector('.phone-label');
      if (phoneLabel) {
        const text = q.querySelector('.q-text').textContent;
        const screen = group.querySelector('.phone-screen-inner');
        if (reduceMotion || !screen) {
          phoneLabel.textContent = text;
        } else {
          screen.classList.add('swap');
          setTimeout(() => {
            phoneLabel.textContent = text;
            screen.classList.remove('swap');
          }, 200);
        }
      }
    }
  });
});

// Nuzio Wi-Fi/offline widget toggle (case-study-nuzio.html)
document.querySelectorAll('.wifi-widget .wifi-track').forEach((btn) => {
  btn.addEventListener('click', () => {
    const widget = btn.closest('.wifi-widget');
    const isOffline = widget.classList.toggle('is-offline');
    btn.setAttribute('aria-pressed', String(isOffline));
    widget.querySelectorAll('[data-online]').forEach((el) => {
      el.textContent = isOffline ? el.dataset.offline : el.dataset.online;
    });
  });
});

// Nuzio hero "Narrating now" headline rotator (case-study-nuzio.html)
(() => {
  const el = document.getElementById('nuzioHeroHeadline');
  if (!el || reduceMotion) return;
  const headlines = [
    'Fusion startups raise a record quarter',
    'Council approves new downtown transit line',
    'Rate-cut talk returns to Jackson Hole',
    'Monsoon politics reshapes Delhi',
    'Transfer window enters its silliest week',
    'The chip supply chain, remapped',
  ];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % headlines.length;
    el.classList.add('swap');
    setTimeout(() => {
      el.textContent = headlines[i];
      el.classList.remove('swap');
    }, 300);
  }, 3200);
})();

// Dockpilot hero "server condition" rotator (case-study-dockpilot.html)
(() => {
  const host = document.getElementById('dockpilotHeroHost');
  if (!host || reduceMotion) return;
  const dot = document.getElementById('dockpilotHeroDot');
  const pill = document.getElementById('dockpilotHeroPill');
  const uptime = document.getElementById('dockpilotHeroUptime');
  const bars = document.getElementById('dockpilotHeroBars');
  const latency = document.getElementById('dockpilotHeroLatency');
  const check = document.getElementById('dockpilotHeroCheck');
  const card = host.closest('.dp-hero-widget');
  const servers = [
    { host: 'gajee.co', up: true, uptime: '99.98%', latency: '84ms', check: '12s', bars: [45,70,55,60,80,100,65,50,30,75], spike: 5 },
    { host: 'dockpilot-web', up: true, uptime: '100.00%', latency: '61ms', check: '4s', bars: [60,55,65,58,62,70,64,59,61,66] },
    { host: 'api.ommri.co', up: true, uptime: '98.40%', latency: '210ms', check: '19s', bars: [80,90,75,100,85,95,70,88,92,80], spike: 3 },
    { host: 'ommri.co', up: false, uptime: '0.00%', latency: 'n/a', check: '2s', bars: [10,8,12,6,9,7,11,5,8,6] },
  ];
  function render(s) {
    host.textContent = s.host;
    uptime.textContent = s.uptime;
    uptime.style.color = s.up ? 'var(--accent-2)' : '#E63A1E';
    latency.textContent = s.latency;
    check.textContent = s.check;
    dot.style.background = s.up ? 'var(--accent-2)' : '#E63A1E';
    pill.textContent = s.up ? 'Up' : 'Down';
    pill.style.cssText = s.up
      ? 'font-size:10px; padding:4px 11px; border-color:rgba(0,233,158,0.35); color:var(--accent-2); background:rgba(0,233,158,0.1);'
      : 'font-size:10px; padding:4px 11px; border-color:rgba(230,58,30,0.4); color:#E63A1E; background:rgba(230,58,30,0.1);';
    [...bars.children].forEach((bar, idx) => {
      bar.style.height = s.bars[idx] + '%';
      bar.style.background = idx === s.spike ? '#FFAD00' : s.up ? 'var(--accent-2)' : 'rgba(230,58,30,0.55)';
    });
  }
  let i = 0;
  render(servers[0]);
  setInterval(() => {
    i = (i + 1) % servers.length;
    card.style.transition = 'opacity 300ms ease';
    card.style.opacity = '0.4';
    setTimeout(() => {
      render(servers[i]);
      card.style.opacity = '1';
    }, 300);
  }, 3200);
})();

// Gajee.co hero "Pending approvals" ticker rotator (case-study-gajee.html)
(() => {
  const el = document.getElementById('gajeeHeroLine');
  if (!el || reduceMotion) return;
  const lines = [
    'Farid Rahman · Annual leave · 3 days',
    'Nurul Ashikin · Travel claim · RM 248',
    'Jason Cheong · Medical claim · RM 90',
    'Siti Hajar · Office claim · RM 134.50',
  ];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % lines.length;
    el.classList.add('swap');
    setTimeout(() => {
      el.textContent = lines[i];
      el.classList.remove('swap');
    }, 300);
  }, 3200);
})();

// Ommri "Badal in progress" live-tracking widget: cycles Tawaf -> Sa'i -> Tahalul -> certificate (case-study-ommri.html)
(() => {
  const card = document.getElementById('ommriBadalCard');
  if (!card || reduceMotion) return;
  const progressView = document.getElementById('ommriBadalProgress');
  const certView = document.getElementById('ommriBadalCert');
  const pct = document.getElementById('ommriBadalPct');
  const bar = document.getElementById('ommriBadalBar');
  const rows = [...progressView.querySelectorAll('[data-stage]')];
  const checkSvg = '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  const scenes = [
    { pct: 22, stages: [
      { state: 'active', status: 'In progress' },
      { state: 'todo', status: 'Pending' },
      { state: 'todo', status: 'Pending' },
    ] },
    { pct: 47, stages: [
      { state: 'done', status: '78m 23s' },
      { state: 'active', status: 'In progress' },
      { state: 'todo', status: 'Pending' },
    ] },
    { pct: 84, stages: [
      { state: 'done', status: '78m 23s' },
      { state: 'done', status: '64m 51s' },
      { state: 'active', status: 'In progress' },
    ] },
  ];
  function renderStage(row, stage, num) {
    const dot = row.querySelector('[data-dot]');
    const label = row.querySelector('[data-label]');
    const status = row.querySelector('[data-status]');
    dot.className = 'om-stage-dot' + (stage.state !== 'active' ? ' ' + stage.state : '');
    dot.innerHTML = stage.state === 'done' ? checkSvg : String(num);
    label.style.color = stage.state === 'todo' ? 'var(--muted)' : 'var(--text)';
    if (stage.state === 'active') {
      status.innerHTML = '<span class="om-pill" style="padding:3px 9px;">' + stage.status + '</span>';
    } else {
      status.innerHTML = '';
      status.textContent = stage.status;
      status.style.color = stage.state === 'done' ? 'var(--muted)' : 'var(--muted-3)';
    }
  }
  function renderScene(scene) {
    pct.textContent = scene.pct + '%';
    bar.style.width = scene.pct + '%';
    rows.forEach((row, i) => renderStage(row, scene.stages[i], i + 1));
  }
  renderScene(scenes[0]);
  let step = 0;
  setInterval(() => {
    step = (step + 1) % 4;
    const showCert = step === 3;
    const visible = showCert ? certView : progressView;
    const hidden = showCert ? progressView : certView;
    hidden.style.transition = 'opacity 300ms ease';
    hidden.style.opacity = '0';
    setTimeout(() => {
      hidden.style.display = 'none';
      if (!showCert) renderScene(scenes[step]);
      visible.style.display = 'block';
      visible.style.opacity = '0';
      visible.style.transition = 'opacity 300ms ease';
      requestAnimationFrame(() => { visible.style.opacity = '1'; });
    }, 300);
  }, 3200);
})();

// Smart A+ live-class countdown, ticks a real countdown once a second (case-study-smart-a.html)
(() => {
  const h = document.getElementById('saCountdownH');
  const m = document.getElementById('saCountdownM');
  const s = document.getElementById('saCountdownS');
  if (!h || !m || !s) return;
  let total = 23 * 3600 + 20 * 60 + 51;
  function render() {
    const hh = Math.floor(total / 3600);
    const mm = Math.floor((total % 3600) / 60);
    const ss = total % 60;
    h.textContent = String(hh).padStart(2, '0');
    m.textContent = String(mm).padStart(2, '0');
    s.textContent = String(ss).padStart(2, '0');
  }
  render();
  if (reduceMotion) return;
  const timer = setInterval(() => {
    if (total <= 0) { clearInterval(timer); return; }
    total -= 1;
    render();
  }, 1000);
})();

// Stat count-up (Home + About): motivated as emphasis on first view, runs once
const countEls = document.querySelectorAll('.stat-num[data-count-to]');
if (countEls.length) {
  if (reduceMotion || !('IntersectionObserver' in window)) {
    countEls.forEach((el) => { el.textContent = el.dataset.countTo + (el.dataset.suffix || ''); });
  } else {
    const countIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.countTo);
        const suffix = el.dataset.suffix || '';
        const duration = 1100;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(eased * target) + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        countIo.unobserve(el);
      });
    }, { threshold: 0.6 });
    countEls.forEach((el) => countIo.observe(el));
  }
}

// Service widgets (Services page): stepper, system status, system map, design evolution

function applyStepperState(stepperEl, activeIndex) {
  const steps = Array.from(stepperEl.querySelectorAll('.step'));
  const lines = stepperEl.querySelectorAll('.step-line');
  steps.forEach((step, i) => {
    step.dataset.state = i < activeIndex ? 'done' : i === activeIndex ? 'current' : 'upcoming';
  });
  lines.forEach((line, i) => line.classList.toggle('filled', i < activeIndex));
}

function wireStepper(stepperEl, activeIndex, onChange) {
  const steps = Array.from(stepperEl.querySelectorAll('.step'));
  applyStepperState(stepperEl, activeIndex);
  onChange(activeIndex);
  steps.forEach((step) => {
    step.addEventListener('click', () => {
      activeIndex = Number(step.dataset.phase);
      applyStepperState(stepperEl, activeIndex);
      onChange(activeIndex);
      restartAutoplay();
    });
  });
  let timer = null;
  function restartAutoplay() {
    if (timer) clearInterval(timer);
    if (reduceMotion) return;
    timer = setInterval(() => {
      activeIndex = (activeIndex + 1) % steps.length;
      applyStepperState(stepperEl, activeIndex);
      onChange(activeIndex);
    }, 3400);
  }
  restartAutoplay();
}

// Pipeline widget (Mobile Apps)
const pipelineStepper = document.getElementById('pipelineStepper');
if (pipelineStepper) {
  const phases = [
    { pct: 100, headline: 'Requirements locked', caption: 'Requirements and technical scope signed off.' },
    { pct: 100, headline: 'UI kit approved', caption: 'UI kit and interactive prototype approved.' },
    { pct: 64, headline: 'Sprint 4 of 6', caption: 'Sprint 4 of 6, payment integration underway.' },
    { pct: 22, headline: 'Device lab QA', caption: 'Device lab QA across 14 handset models.' },
    { pct: 0, headline: 'Store review queued', caption: 'App Store submission queued for review.' }
  ];
  const fill = document.getElementById('pipelineFill');
  const pct = document.getElementById('pipelinePct');
  const headline = document.getElementById('pipelineHeadline');
  const caption = document.getElementById('pipelineCaption');
  wireStepper(pipelineStepper, 2, (i) => {
    const p = phases[i];
    fill.style.width = p.pct + '%';
    pct.textContent = p.pct + '%';
    headline.textContent = p.headline;
    caption.textContent = p.caption;
  });
}

// Architecture widget (Consulting & Strategy)
const archStepper = document.getElementById('archStepper');
if (archStepper) {
  const captions = [
    'Audit legacy systems and integration points before committing to a plan.',
    'Target architecture and migration sequencing mapped with stakeholders.',
    'Services moved in controlled phases, legacy system stays live throughout.',
    'Autoscaling and monitoring tuned once the new platform carries full load.'
  ];
  const captionEl = document.getElementById('archCaption');
  wireStepper(archStepper, 1, (i) => { captionEl.textContent = captions[i]; });
}

// System status widget (Web & Enterprise Software): ping a service on click
document.querySelectorAll('.ent-row').forEach((row) => {
  row.addEventListener('click', () => {
    if (row.classList.contains('pinging')) return;
    const figure = row.querySelector('.latency-figure');
    const base = Number(row.dataset.latency);
    const original = figure.textContent;
    row.classList.add('pinging');
    figure.textContent = '...';
    setTimeout(() => {
      figure.textContent = String(Math.max(3, base + Math.round((Math.random() - 0.5) * 6)));
      row.classList.remove('pinging');
    }, 550);
  });
});

// Design evolution widget (UI/UX & Product Design): stage tabs
const designMock = document.getElementById('designMock');
if (designMock) {
  const captions = {
    wireframe: 'Structure and flow validated before any visual design begins.',
    prototype: 'Clickable prototype tested with real users for comprehension and flow.',
    polished: 'Final UI refined and handed off ready for engineering.'
  };
  const captionEl = document.getElementById('designCaption');
  document.querySelectorAll('.stage-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.stage-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const stage = tab.dataset.stage;
      designMock.dataset.stage = stage;
      captionEl.textContent = captions[stage];
    });
  });
}

// Studio feed widget (Home hero): rotating activity log, motivated as "always shipping" proof
const studioLog = document.getElementById('studioLog');
if (studioLog && !reduceMotion) {
  const messages = [
    'Release deployed to production',
    'QA sign-off on the latest mobile build',
    'Sprint review completed with the client team',
    'New API endpoint shipped to staging',
    'Design handoff completed for onboarding flow',
    'Monitoring dashboards green across all services',
    'Code review completed, merged to main',
    'Accessibility audit passed for latest release'
  ];
  const rows = [document.getElementById('logText0'), document.getElementById('logText1'), document.getElementById('logText2')];
  let cursor = 3;
  setInterval(() => {
    rows.forEach((row) => row.parentElement.parentElement.classList.add('fading'));
    setTimeout(() => {
      rows[0].textContent = messages[cursor % messages.length];
      rows[1].textContent = messages[(cursor - 1) % messages.length];
      rows[2].textContent = messages[(cursor - 2 + messages.length) % messages.length];
      cursor = (cursor + 1) % messages.length;
      rows.forEach((row) => row.parentElement.parentElement.classList.remove('fading'));
    }, 220);
  }, 3600);
}

// Live ops feed widget (KienkoPet case study hero): same rotating-log pattern as the homepage,
// with operations-platform messages instead of "always shipping" engineering ones
const kpStudioLog = document.getElementById('kpStudioLog');
if (kpStudioLog && !reduceMotion) {
  const kpMessages = [
    'Order #128 confirmed',
    'Stock synced from TikTok Shop',
    'Coupon WELCOME5 redeemed',
    'Production run completed, +300 units',
    'Shopee order marked delivered',
    'New customer message received',
    'Bill of Materials updated for KienkoPet Essence',
    'Low-stock alert cleared after restock'
  ];
  const kpRows = [document.getElementById('kpLogText0'), document.getElementById('kpLogText1'), document.getElementById('kpLogText2')];
  let kpCursor = 3;
  setInterval(() => {
    kpRows.forEach((row) => row.parentElement.parentElement.classList.add('fading'));
    setTimeout(() => {
      kpRows[0].textContent = kpMessages[kpCursor % kpMessages.length];
      kpRows[1].textContent = kpMessages[(kpCursor - 1) % kpMessages.length];
      kpRows[2].textContent = kpMessages[(kpCursor - 2 + kpMessages.length) % kpMessages.length];
      kpCursor = (kpCursor + 1) % kpMessages.length;
      kpRows.forEach((row) => row.parentElement.parentElement.classList.remove('fading'));
    }, 220);
  }, 3600);
}

// Process loop widget (Services page): continuous cycle, not a done/upcoming pipeline
const loopRow = document.getElementById('loopRow');
if (loopRow) {
  const stages = [
    {
      num: '01', title: 'Discover', duration: '1-2 weeks',
      desc: "We start with the business problem, not the technology. Stakeholder interviews and structured workshops uncover what's actually slowing the team down before a single wireframe gets drawn.",
      list: ['Stakeholder interviews and workshops', 'Competitive and technical audit', 'Success metrics defined upfront']
    },
    {
      num: '02', title: 'Design', duration: '2-3 weeks',
      desc: 'Wireframes turn into clickable prototypes fast, and we test them with real users before any production code gets written. Nothing reaches engineering until it has been validated.',
      list: ['Low-fidelity wireframes reviewed with stakeholders', 'Interactive prototype tested with real users', 'Design system components locked in']
    },
    {
      num: '03', title: 'Build', duration: '6-12 weeks',
      desc: 'Development runs in focused sprints with a demo at the end of every one, so progress is visible every week instead of disappearing into a black box until launch day.',
      list: ['Weekly sprint demos and staging releases', 'Automated testing on every merge', 'Continuous stakeholder check-ins']
    },
    {
      num: '04', title: 'Grow', duration: 'Ongoing',
      desc: 'Launch is the start of the relationship, not the end. We monitor real usage data and feed what we learn straight back into the next planning cycle.',
      list: ['Production monitoring and support', 'Usage data reviewed against original goals', 'Findings feed the next Discover phase']
    }
  ];
  const nodes = Array.from(loopRow.querySelectorAll('.loop-node'));
  const body = document.getElementById('loopCaptionBody');
  const numEl = document.getElementById('loopCaptionNum');
  const titleEl = document.getElementById('loopCaptionTitle');
  const descEl = document.getElementById('loopCaptionDesc');
  const listEl = document.getElementById('loopCaptionList');
  const durationEl = document.getElementById('loopCaptionDuration');
  let active = 0;
  let loopTimer = null;

  function renderStage(i) {
    const s = stages[i];
    numEl.textContent = s.num;
    titleEl.textContent = s.title;
    descEl.textContent = s.desc;
    durationEl.textContent = s.duration;
    listEl.innerHTML = s.list.map((item) => '<li>' + item + '</li>').join('');
  }

  function setActive(i) {
    active = i;
    nodes.forEach((n, idx) => n.classList.toggle('active', idx === i));
    if (reduceMotion) {
      renderStage(i);
      return;
    }
    body.classList.add('fading');
    setTimeout(() => {
      renderStage(i);
      body.classList.remove('fading');
    }, 200);
  }
  function restartLoopAutoplay() {
    if (loopTimer) clearInterval(loopTimer);
    if (reduceMotion) return;
    loopTimer = setInterval(() => setActive((active + 1) % nodes.length), 4200);
  }
  nodes.forEach((node) => {
    node.addEventListener('click', () => {
      setActive(Number(node.dataset.phase));
      restartLoopAutoplay();
    });
  });
  renderStage(0);
  restartLoopAutoplay();

  // Traveling dot along the "Grow feeds the next Discover" return path (native SMIL, skipped under reduced motion)
  const dot = document.getElementById('loopReturnDot');
  if (dot && !reduceMotion) {
    const anim = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
    anim.setAttribute('dur', '3.8s');
    anim.setAttribute('repeatCount', 'indefinite');
    const mpath = document.createElementNS('http://www.w3.org/2000/svg', 'mpath');
    mpath.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#loopReturnPath');
    anim.appendChild(mpath);
    dot.appendChild(anim);
  } else if (dot) {
    dot.setAttribute('cx', '940');
    dot.setAttribute('cy', '4');
  }
}

// Works page: category filter
const workFilters = document.getElementById('workFilters');
if (workFilters) {
  const cards = Array.from(document.querySelectorAll('.work-card'));
  const empty = document.getElementById('worksEmpty');
  workFilters.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      workFilters.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;
      let visible = 0;
      cards.forEach((card) => {
        const match = filter === 'All' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
        if (match) visible++;
      });
      empty.hidden = visible > 0;
    });
  });
}

// Scroll progress bar (case study pages): tracks read depth, rAF-throttled
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
  let raf = null;
  const update = () => {
    raf = null;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? h.scrollTop / max : 0;
    scrollProgress.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
  };
  update();
  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(update);
  }, { passive: true });
}

// Nuzio pipeline widget (case study): linear six-stage read pipeline, not a cycle
const nuzioLoopRow = document.getElementById('nuzioLoopRow');
if (nuzioLoopRow) {
  const stages = [
    { num: '01', title: 'Fetch', desc: '69 curated feeds, plus anything a reader follows themselves.' },
    { num: '02', title: 'Resolve', desc: 'Feed-less sites are turned into clean, readable RSS automatically.' },
    { num: '03', title: 'Clean', desc: 'Every story is parsed, normalised and de-duplicated across sources.' },
    { num: '04', title: 'Extract', desc: 'Reader mode pulls the full article text, free of clutter.' },
    { num: '05', title: 'Rank', desc: "The on-device model scores every story against a reader's own taste." },
    { num: '06', title: 'Compose', desc: 'The layout engine sets the covers, briefings and spreads for the page.' }
  ];
  const nodes = Array.from(nuzioLoopRow.querySelectorAll('.loop-node'));
  const numEl = document.getElementById('nuzioCaptionNum');
  const titleEl = document.getElementById('nuzioCaptionTitle');
  const descEl = document.getElementById('nuzioCaptionDesc');
  const body = document.getElementById('nuzioCaptionBody');
  let active = 0;
  let timer = null;

  function renderStage(i) {
    const s = stages[i];
    numEl.textContent = s.num;
    titleEl.textContent = s.title;
    descEl.textContent = s.desc;
  }
  function setActive(i) {
    active = i;
    nodes.forEach((n, idx) => n.classList.toggle('active', idx === i));
    if (reduceMotion) { renderStage(i); return; }
    body.classList.add('fading');
    setTimeout(() => { renderStage(i); body.classList.remove('fading'); }, 200);
  }
  function restartAutoplay() {
    if (timer) clearInterval(timer);
    if (reduceMotion) return;
    timer = setInterval(() => setActive((active + 1) % nodes.length), 3400);
  }
  nodes.forEach((node) => {
    node.addEventListener('click', () => {
      setActive(Number(node.dataset.phase));
      restartAutoplay();
    });
  });
  renderStage(0);
  restartAutoplay();
}

// Contact form -> mailto (static site, no backend)
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const formStatus = document.getElementById('formStatus');
  let statusTimer = null;
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }
    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const company = contactForm.company.value.trim();
    const phone = contactForm.phone.value.trim();
    const message = contactForm.message.value.trim();
    const subject = encodeURIComponent(`Project enquiry from ${name || 'website'}`);
    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      company ? `Company: ${company}` : null,
      phone ? `Phone: ${phone}` : null,
      '',
      message
    ].filter((line) => line !== null);
    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.href = `mailto:hello@riverlens.co?subject=${subject}&body=${body}`;
    if (formStatus) {
      formStatus.classList.add('is-visible');
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => formStatus.classList.remove('is-visible'), 4000);
    }
  });
}
