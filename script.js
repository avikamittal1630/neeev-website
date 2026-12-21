/* =========================================================
   VichaarLok OS — Interactive Launchpad Logic (by SixGen)
   Zero external dependencies. Pure Vanilla JS.
   ========================================================= */

(() => {
  'use strict';

  /* ---------- Utilities ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function getISTTimestamp(withDate = false) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    if (!withDate) return `${timeStr} IST`;
    const dateStr = now.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    return `${dateStr} · ${timeStr} IST`;
  }

  function makeShortHash(seedText) {
    let h = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      h ^= seedText.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = $('#os-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast('Copy failed — select text manually');
    }
  }

  /* ---------- 1. Boot Sequence ---------- */
  const bootScreen = $('#boot-screen');
  const bootBar = $('#boot-progress-bar');
  const bootSkipBtn = $('#boot-skip-btn');
  let bootDone = false;

  function dismissBoot() {
    if (bootDone) return;
    bootDone = true;
    bootBar.style.width = '100%';
    bootScreen.classList.add('is-hidden');
  }

  if (bootScreen && bootBar) {
    const start = performance.now();
    const duration = 1500;
    function tickBoot(now) {
      if (bootDone) return;
      const pct = Math.min(100, ((now - start) / duration) * 100);
      bootBar.style.width = `${pct.toFixed(1)}%`;
      if (pct < 100) {
        requestAnimationFrame(tickBoot);
      } else {
        setTimeout(dismissBoot, 160);
      }
    }
    requestAnimationFrame(tickBoot);
    bootSkipBtn?.addEventListener('click', dismissBoot);
  }

  /* ---------- 2. Live IST Clock ---------- */
  const clockEl = $('#ist-time');
  function updateClock() {
    if (clockEl) clockEl.textContent = getISTTimestamp(false);
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ---------- 3. Window Manager (Drag, Focus, Dock, Reset) ---------- */
  const windows = $$('.os-window');
  const dockItems = $$('.dock-item');
  let topZ = 30;

  const defaultPositions = {
    'win-hero': { xRatio: 0.5, y: 38, centered: true },
    'win-pitch': { x: 130, y: 34 },
    'win-contracts': { x: 185, y: 64 },
    'win-escrow': { x: 240, y: 94 },
    'win-grants': { x: 155, y: 42 },
    'win-timebank': { x: 270, y: 74 },
    'win-ip': { x: 215, y: 108 },
    'win-sixgen': { x: 170, y: 52 }
  };

  function isDesktopSpatial() {
    return window.innerWidth > 900 && !document.body.classList.contains('view-classic');
  }

  function clampWindowPosition(win, x, y) {
    const ws = $('#workspace');
    const wsWidth = ws ? ws.clientWidth : window.innerWidth;
    const winW = win.offsetWidth || 600;
    const maxX = Math.max(12, wsWidth - winW - 12);
    const maxY = Math.max(12, window.innerHeight - 210);
    return {
      x: Math.min(Math.max(12, x), maxX),
      y: Math.min(Math.max(12, y), maxY)
    };
  }

  function positionWindow(win, customX, customY) {
    if (!isDesktopSpatial()) return;
    const cfg = defaultPositions[win.id] || { x: 160, y: 50 };
    const ws = $('#workspace');
    const wsWidth = ws ? ws.clientWidth : window.innerWidth;
    let x = customX;
    let y = customY;

    if (x === undefined || y === undefined) {
      if (cfg.centered) {
        const w = Math.min(610, wsWidth - 32);
        x = (wsWidth - w) / 2;
        y = cfg.y;
      } else {
        x = cfg.x;
        y = cfg.y;
      }
    }

    const clamped = clampWindowPosition(win, x, y);
    win.style.left = `${Math.round(clamped.x)}px`;
    win.style.top = `${Math.round(clamped.y)}px`;
    win.dataset.positioned = '1';
  }

  function syncDockState() {
    dockItems.forEach((btn) => {
      const target = document.getElementById(btn.dataset.win);
      if (!target) return;
      const open = target.classList.contains('is-open');
      btn.classList.toggle('is-open', open);
    });
  }

  function focusWindow(win) {
    if (!win) return;
    windows.forEach((w) => w.classList.remove('is-focused'));
    topZ += 1;
    win.style.zIndex = String(topZ);
    win.classList.add('is-focused');
  }

  function openWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;
    win.classList.add('is-open');
    win.classList.remove('is-minimized');
    if (!win.dataset.positioned) {
      positionWindow(win);
    }
    focusWindow(win);
    syncDockState();
    if (!isDesktopSpatial()) {
      win.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function closeWindow(win) {
    if (!win) return;
    win.classList.remove('is-open', 'is-minimized', 'is-expanded', 'is-focused');
    syncDockState();
    const remaining = windows.filter(
      (w) => w.classList.contains('is-open') && !w.classList.contains('is-minimized')
    );
    if (remaining.length) {
      remaining.sort((a, b) => Number(b.style.zIndex || 0) - Number(a.style.zIndex || 0));
      focusWindow(remaining[0]);
    }
  }

  function toggleMinimize(win) {
    if (!win) return;
    const isMin = win.classList.toggle('is-minimized');
    if (!isMin) {
      focusWindow(win);
    } else {
      win.classList.remove('is-focused');
    }
    syncDockState();
  }

  function toggleExpand(win) {
    if (!win) return;
    win.classList.toggle('is-expanded');
    focusWindow(win);
  }

  // Initialize Hero Window position
  const heroWin = $('#win-hero');
  if (heroWin) {
    positionWindow(heroWin);
    focusWindow(heroWin);
  }
  syncDockState();

  // Window control dots & click-to-focus
  windows.forEach((win) => {
    win.addEventListener('mousedown', () => focusWindow(win));
    win.addEventListener('touchstart', () => focusWindow(win), { passive: true });

    win.querySelectorAll('.win-dot').forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = dot.dataset.action;
        if (action === 'close') closeWindow(win);
        if (action === 'minimize') toggleMinimize(win);
        if (action === 'expand') toggleExpand(win);
      });
    });

    // Dragging via title bar
    const handle = win.querySelector('[data-drag-handle]');
    if (handle) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;

      handle.addEventListener('mousedown', (e) => {
        if (e.target.closest('.win-dot') || !isDesktopSpatial() || win.classList.contains('is-expanded')) {
          return;
        }
        dragging = true;
        focusWindow(win);
        win.classList.add('is-dragging');
        startX = e.clientX;
        startY = e.clientY;
        origLeft = parseFloat(win.style.left) || win.offsetLeft;
        origTop = parseFloat(win.style.top) || win.offsetTop;
        e.preventDefault();
      });

      window.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const clamped = clampWindowPosition(win, origLeft + dx, origTop + dy);
        win.style.left = `${Math.round(clamped.x)}px`;
        win.style.top = `${Math.round(clamped.y)}px`;
      });

      window.addEventListener('mouseup', () => {
        if (!dragging) return;
        dragging = false;
        win.classList.remove('is-dragging');
      });
    }
  });

  // Dock button interactions
  dockItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const winId = btn.dataset.win;
      const win = document.getElementById(winId);
      if (!win) return;

      if (!win.classList.contains('is-open')) {
        openWindow(winId);
      } else if (win.classList.contains('is-minimized')) {
        win.classList.remove('is-minimized');
        focusWindow(win);
      } else if (win.classList.contains('is-focused') && isDesktopSpatial()) {
        toggleMinimize(win);
      } else {
        focusWindow(win);
      }
      syncDockState();
    });
  });

  // Desktop shortcuts & HUD widgets
  $$('.shortcut-icon').forEach((sc) => {
    sc.addEventListener('click', () => openWindow(sc.dataset.open));
  });

  $$('.hud-widget').forEach((widget) => {
    widget.addEventListener('click', () => openWindow(widget.dataset.targetWin));
  });

  $('#brand-home-btn')?.addEventListener('click', () => openWindow('win-hero'));

  // Hero action buttons
  $('#launch-pillars-btn')?.addEventListener('click', () => {
    const pillarIds = ['win-pitch', 'win-contracts', 'win-escrow', 'win-grants', 'win-timebank', 'win-ip'];
    const baseX = Math.max(125, Math.round((window.innerWidth - 650) / 2) - 70);
    pillarIds.forEach((id, idx) => {
      const w = document.getElementById(id);
      if (!w) return;
      w.classList.add('is-open');
      w.classList.remove('is-minimized', 'is-expanded');
      if (isDesktopSpatial()) {
        positionWindow(w, baseX + idx * 32, 24 + idx * 24);
      }
      focusWindow(w);
    });
    syncDockState();
    showToast('All 6 VichaarLok Pillars launched');
  });

  $('#open-grants-hero-btn')?.addEventListener('click', () => {
    openWindow('win-grants');
  });

  // Reset Workspace button
  $('#reset-workspace-btn')?.addEventListener('click', () => {
    let openWins = windows.filter((w) => w.classList.contains('is-open'));
    if (!openWins.length) {
      openWindow('win-hero');
      openWins = [heroWin];
    }
    openWins.forEach((w, idx) => {
      w.classList.remove('is-minimized', 'is-expanded');
      if (w.id === 'win-hero' && openWins.length === 1) {
        positionWindow(w);
      } else {
        positionWindow(w, 130 + idx * 34, 24 + idx * 26);
      }
      focusWindow(w);
    });
    syncDockState();
    showToast('Workspace arranged neatly');
  });

  // Re-clamp windows on resize
  window.addEventListener('resize', () => {
    if (!isDesktopSpatial()) return;
    windows.forEach((w) => {
      if (w.classList.contains('is-open') && w.dataset.positioned) {
        const curX = parseFloat(w.style.left) || 120;
        const curY = parseFloat(w.style.top) || 30;
        positionWindow(w, curX, curY);
      }
    });
  });

  /* ---------- 4. Founder Mode Switcher ---------- */
  const modeMeta = {
    idea: 'IDEA MODE // Grant Eligibility + IP Lock-In Ready',
    cofounder: 'CO-FOUNDER MODE // Equity Split + NDA Vault Active',
    gig: 'PAID GIG MODE // ₹2,500 Escrow + Time-Bank Live'
  };

  function setFounderMode(mode) {
    document.body.classList.remove('mode-idea', 'mode-cofounder', 'mode-gig');
    document.body.classList.add(`mode-${mode}`);

    $$('.mode-btn').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const ticker = $('#live-ticker-text');
    if (ticker) ticker.textContent = modeMeta[mode] || modeMeta.idea;

    $$('.hud-widget, .dock-item').forEach((el) => {
      const modes = (el.dataset.modes || '').split(/\s+/);
      el.classList.toggle('is-mode-highlight', modes.includes(mode));
    });
  }

  $$('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => setFounderMode(btn.dataset.mode));
  });
  setFounderMode('idea');

  /* ---------- 5. View Mode Toggle (OS Desktop vs Classic Page) ---------- */
  const viewToggleBtn = $('#view-toggle-btn');
  const viewModeLabel = $('#view-mode-label');

  viewToggleBtn?.addEventListener('click', () => {
    const isClassic = document.body.classList.toggle('view-classic');
    viewToggleBtn.setAttribute('aria-pressed', String(isClassic));
    if (viewModeLabel) {
      viewModeLabel.textContent = isClassic ? 'Classic Page' : 'OS Desktop';
    }
    showToast(isClassic ? 'Switched to Clean Scroll View' : 'Switched to VichaarLok OS Desktop');
  });

  /* ---------- 6. Pillar 1: Pitch Vault ---------- */
  const pitches = {
    kisan: {
      name: 'KisanPulse AI',
      tag: 'Soil spectroscopy + vernacular advisory for smallholders · Class 11–12 Team, Pune',
      ask: 'ASK: ₹8L Pre-Seed',
      problem: '42% fertilizer overuse from delayed lab soil testing.',
      traction: '140 pilot farms · 92% retention over 2 crop cycles.',
      financials: '₹68,400 MRR · 64% Gross Margin',
      ip: 'App #202621048192 · 3 Founders (33.3% eq.)',
      secret: 'Calibration dataset & hardware BOM unlocked for verified counterparty inspection.',
      signed: false,
      hash: '',
      time: ''
    },
    braille: {
      name: 'Sparsh Tactile',
      tag: 'Refreshable 6-cell Braille slate under ₹4,500 · Class 11 Team, Bengaluru',
      ask: 'ASK: ₹12L Seed Grant',
      problem: 'Imported Braille displays cost ₹1.2L+, pricing out 96% of Indian students.',
      traction: '18 school NGOs waitlisted · 24 hardware prototypes field-tested.',
      financials: '₹1,45,000 Pre-Orders · BOM ₹2,180/unit',
      ip: 'App #202641019804 · 2 Founders (50/50 eq.)',
      secret: 'Piezo-actuator driver schematics & school MoU terms unlocked.',
      signed: false,
      hash: '',
      time: ''
    }
  };

  let activePitchKey = 'kisan';
  let pitchViewFull = false;

  function renderPitch() {
    const p = pitches[activePitchKey];
    $('#pitch-startup-name').textContent = p.name;
    $('#pitch-startup-tag').textContent = p.tag;
    $('#pitch-ask-badge').textContent = p.ask;
    $('#pitch-problem').textContent = p.problem;
    $('#pitch-traction').textContent = p.traction;
    $('#pitch-financials').textContent = p.financials;
    $('#pitch-ip').textContent = p.ip;
    $('#pitch-secret-note').textContent = p.secret;

    const zone = $('#pitch-protected-zone');
    const toggle = $('#pitch-mode-toggle');
    const badge = $('#pitch-status-badge');
    const receipt = $('#nda-receipt');

    const unlocked = pitchViewFull && p.signed;
    zone.classList.toggle('is-locked', !unlocked);
    toggle.classList.toggle('is-on', unlocked);
    toggle.setAttribute('aria-checked', String(unlocked));
    badge.textContent = unlocked ? 'FULL PITCH UNLOCKED' : 'TEASER LOCKED';

    if (p.signed && unlocked) {
      receipt.hidden = false;
      $('#nda-hash-val').textContent = p.hash;
      $('#nda-time-val').textContent = p.time;
    } else {
      receipt.hidden = true;
    }
  }

  function signCurrentNDA() {
    const p = pitches[activePitchKey];
    if (!p.signed) {
      const ts = getISTTimestamp(true);
      p.signed = true;
      p.time = ts;
      p.hash = `VL-NDA-${makeShortHash(p.name + ts)}`;
    }
    pitchViewFull = true;
    renderPitch();
    showToast(`Digital NDA signed for ${p.name}`);
  }

  $$('.mini-tab[data-pitch]').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.mini-tab[data-pitch]').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      activePitchKey = tab.dataset.pitch;
      pitchViewFull = pitches[activePitchKey].signed;
      renderPitch();
    });
  });

  $('#sign-nda-btn')?.addEventListener('click', signCurrentNDA);

  $('#pitch-mode-toggle')?.addEventListener('click', () => {
    const p = pitches[activePitchKey];
    if (!pitchViewFull) {
      if (!p.signed) {
        signCurrentNDA();
      } else {
        pitchViewFull = true;
        renderPitch();
      }
    } else {
      pitchViewFull = false;
      renderPitch();
    }
  });

  renderPitch();

  /* ---------- 7. Pillar 2: Team Matchmaker & Contracts ---------- */
  const sliderA = $('#slider-founder-a');
  const sliderB = $('#slider-founder-b');
  const roleA = $('#founder-a-role');
  const roleB = $('#founder-b-role');
  const vestingCheck = $('#vesting-check');
  const guardianCheck = $('#guardian-check');

  function updateContractReceipt(source) {
    let valA = Number(sliderA.value);
    let valB = Number(sliderB.value);
    if (source === 'a') {
      valB = 100 - valA;
      sliderB.value = String(valB);
    } else if (source === 'b') {
      valA = 100 - valB;
      sliderA.value = String(valA);
    }

    $('#founder-a-pct').textContent = `${valA}%`;
    $('#founder-b-pct').textContent = `${valB}%`;
    $('#equity-bar-a').style.width = `${valA}%`;
    $('#equity-bar-b').style.width = `${valB}%`;

    const ts = getISTTimestamp(true);
    const payload = `${valA}:${roleA.value}|${valB}:${roleB.value}|${vestingCheck.checked}|${guardianCheck.checked}`;
    const receiptHash = `VL-PACT-${makeShortHash(payload)}`;

    $('#contract-receipt-pre').textContent = [
      `VICHAARLOK STUDENT FOUNDER PACT // ${receiptHash}`,
      `TIMESTAMP  : ${ts} (New Delhi, IN)`,
      `FOUNDER A  : ${valA}% Equity — ${roleA.value}`,
      `FOUNDER B  : ${valB}% Equity — ${roleB.value}`,
      `VESTING    : ${vestingCheck.checked ? '4-Year Standard / 1-Year Cliff' : 'Immediate Allocation (No Cliff)'}`,
      `U-18 CLAUSE: ${guardianCheck.checked ? 'Parent/Guardian Co-Signatory Required' : 'Standard Adult Execution'}`,
      `STATUS     : READY FOR DIGITAL COUNTER-SIGNATURE`
    ].join('\n');
  }

  sliderA?.addEventListener('input', () => updateContractReceipt('a'));
  sliderB?.addEventListener('input', () => updateContractReceipt('b'));
  roleA?.addEventListener('change', () => updateContractReceipt());
  roleB?.addEventListener('change', () => updateContractReceipt());
  vestingCheck?.addEventListener('change', () => updateContractReceipt());
  guardianCheck?.addEventListener('change', () => updateContractReceipt());

  $('#copy-contract-btn')?.addEventListener('click', () => {
    copyText($('#contract-receipt-pre').textContent, 'Digital Contract Receipt copied');
  });

  updateContractReceipt();

  /* ---------- 8. Pillar 3: Micro-Internship Escrow ---------- */
  const escrowStages = {
    1: {
      tag: 'STAGE 1 / 3',
      ledger: 'LOCKED IN ESCROW',
      progress: '33.33%',
      headline: 'Stipend Secured: ₹2,500 Held Safely',
      desc: 'Startup founder has deposited ₹2,500 into VichaarLok Escrow. Intern can now begin the 30-day sprint with guaranteed payout protection.'
    },
    2: {
      tag: 'STAGE 2 / 3',
      ledger: 'DELIVERABLE SUBMITTED',
      progress: '66.66%',
      headline: '30-Day Sprint Deliverables Uploaded',
      desc: 'Student intern submitted PR #14 & Figma handoff inside workspace. 48-hour founder verification window is active before automatic release.'
    },
    3: {
      tag: 'STAGE 3 / 3',
      ledger: 'FUNDS RELEASED TO INTERN',
      progress: '100%',
      headline: '₹2,500 Released + Verified Proof-of-Work',
      desc: 'Milestone approved! ₹2,500 transferred to student/guardian UPI and a cryptographically signed internship certificate issued.'
    }
  };

  let currentEscrowStage = 1;

  function renderEscrow(stage) {
    currentEscrowStage = stage;
    const data = escrowStages[stage];
    $$('.escrow-step').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.stage) === stage);
    });
    $('#escrow-stage-tag').textContent = data.tag;
    $('#escrow-ledger-status').textContent = data.ledger;
    $('#escrow-progress').style.width = data.progress;
    $('#escrow-headline').textContent = data.headline;
    $('#escrow-desc').textContent = data.desc;

    const advBtn = $('#escrow-advance-btn');
    if (advBtn) {
      advBtn.textContent = stage === 3 ? 'Cycle Complete (Restart)' : 'Advance to Next Stage';
    }
  }

  $$('.escrow-step').forEach((btn) => {
    btn.addEventListener('click', () => renderEscrow(Number(btn.dataset.stage)));
  });

  $('#escrow-advance-btn')?.addEventListener('click', () => {
    const next = currentEscrowStage < 3 ? currentEscrowStage + 1 : 1;
    renderEscrow(next);
  });

  $('#escrow-reset-btn')?.addEventListener('click', () => {
    renderEscrow(1);
    showToast('Escrow simulator reset to Stage 1');
  });

  renderEscrow(1);

  /* ---------- 9. Pillar 4: Govt. Scheme Calculator (Flagship) ---------- */
  const schemeCatalog = [
    {
      name: 'Startup India Seed Fund Scheme (SISFS)',
      ticket: 'Up to ₹20L Grant / ₹50L Debt',
      stages: ['Prototype', 'Early Revenue'],
      funding: ['2L-10L', '10L-50L'],
      sectors: ['DeepTech', 'Software', 'Impact', 'Commerce'],
      u18Friendly: true,
      note: 'Requires DPIIT-recognized entity via incubator; Under-18 teams apply with adult co-founder or guardian director.'
    },
    {
      name: 'NIDHI-PRAYAS (DST)',
      ticket: 'Up to ₹10L Prototype Grant',
      stages: ['Idea', 'Prototype'],
      funding: ['<2L', '2L-10L'],
      sectors: ['DeepTech', 'Impact'],
      u18Friendly: true,
      note: 'Ideal for hardware/physical prototypes at university TBIs; open to student innovators with mentor endorsement.'
    },
    {
      name: 'State Innovation & Student Youth Grants',
      ticket: '₹1L – ₹5L Equity-Free Grant',
      stages: ['Idea', 'Prototype', 'Early Revenue'],
      funding: ['<2L', '2L-10L'],
      sectors: ['DeepTech', 'Software', 'Impact', 'Commerce'],
      u18Friendly: true,
      note: 'Programs across Delhi, Karnataka & Maharashtra that fund school/college prototypes without requiring prior revenue.'
    },
    {
      name: 'Atal Innovation / AIM Student Innovator Program',
      ticket: '₹50K – ₹2L Micro-Grant + Lab Access',
      stages: ['Idea', 'Prototype'],
      funding: ['<2L'],
      sectors: ['DeepTech', 'Software', 'Impact'],
      u18Friendly: true,
      note: 'Designed specifically for Class 9–12 & ATL student builders with zero company incorporation hurdle at Idea stage.'
    },
    {
      name: 'PM Mudra Yojana (Shishu / Kishore)',
      ticket: '₹50K – ₹5L Collateral-Free Loan',
      stages: ['Prototype', 'Early Revenue'],
      funding: ['<2L', '2L-10L'],
      sectors: ['Commerce', 'Impact', 'Software'],
      u18Friendly: false,
      note: 'Working-capital debt for revenue-generating micro-businesses; Under-18 founders must apply via an 18+ co-applicant.'
    },
    {
      name: 'MeitY TIDE 2.0 Incubation Grant',
      ticket: '₹4L – ₹7L EiR / Prototype Support',
      stages: ['Idea', 'Prototype'],
      funding: ['2L-10L'],
      sectors: ['Software', 'DeepTech'],
      u18Friendly: true,
      note: 'Supports ICT, AI, and SaaS entrepreneurs-in-residence hosted at MeitY-empanelled academic incubators.'
    }
  ];

  const grantFilters = {
    stage: 'Idea',
    funding: '<2L',
    sector: 'All',
    u18: true
  };

  function evaluateSchemes() {
    const scored = schemeCatalog.map((s) => {
      let score = 40;
      if (s.stages.includes(grantFilters.stage)) score += 26;
      if (s.funding.includes(grantFilters.funding)) score += 22;
      if (grantFilters.sector === 'All' || s.sectors.includes(grantFilters.sector)) score += 12;
      if (grantFilters.u18 && !s.u18Friendly) score -= 22;
      return { ...s, score: Math.min(99, Math.max(32, score)) };
    });

    const filtered = scored
      .filter((s) => s.score >= 58)
      .sort((a, b) => b.score - a.score);

    const listEl = $('#grant-results-list');
    const badgeEl = $('#grant-count-badge');
    const noteEl = $('#grant-u18-note');

    badgeEl.textContent = `${filtered.length} MATCHES`;
    noteEl.textContent = grantFilters.u18
      ? 'U-18 Filter Active: Prioritizing minor-friendly incubators & guardian co-sign routes.'
      : 'Adult (18+) Mode: Showing all grant, incubation, and Mudra credit routes.';

    listEl.innerHTML = filtered
      .map(
        (g) => `
      <article class="grant-card">
        <div class="grant-top">
          <h3 class="grant-name">${g.name}</h3>
          <span class="grant-match mono">${g.score}% MATCH</span>
        </div>
        <div class="grant-meta mono">
          <span>${g.ticket}</span>
          <span>·</span>
          <span>${grantFilters.u18 ? (g.u18Friendly ? 'Student / U-18 Friendly' : 'Needs 18+ Co-Applicant') : 'Direct Eligibility'}</span>
        </div>
        <p class="grant-note">${g.note}</p>
      </article>`
      )
      .join('');

    return filtered;
  }

  $$('.seg-group').forEach((group) => {
    const key = group.dataset.filter;
    group.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        grantFilters[key] = btn.dataset.val;
        evaluateSchemes();
      });
    });
  });

  $('#grant-sector-select')?.addEventListener('change', (e) => {
    grantFilters.sector = e.target.value;
    evaluateSchemes();
  });

  $('#u18-toggle')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    grantFilters.u18 = !grantFilters.u18;
    btn.classList.toggle('is-on', grantFilters.u18);
    btn.setAttribute('aria-checked', String(grantFilters.u18));
    evaluateSchemes();
  });

  $('#copy-grant-brief-btn')?.addEventListener('click', () => {
    const matches = evaluateSchemes();
    const lines = [
      `VICHAARLOK GOVT. SCHEME ELIGIBILITY BRIEF (${getISTTimestamp(true)})`,
      `Profile: Stage=${grantFilters.stage} | Need=${grantFilters.funding} | Sector=${grantFilters.sector} | Under-18=${grantFilters.u18 ? 'Yes' : 'No'}`,
      `Top Matching Schemes (${matches.length}):`,
      ...matches.map((m, i) => `${i + 1}. ${m.name} (${m.score}% match) — ${m.ticket}`)
    ];
    copyText(lines.join('\n'), 'Eligibility Brief copied to clipboard');
  });

  evaluateSchemes();

  /* ---------- 10. Pillar 5: Time-Bank Mentorship ---------- */
  let tcBalance = 4.0;
  const offerSlider = $('#tb-offer-hours');
  const redeemSelect = $('#tb-redeem-mentor');
  const ledgerList = $('#tb-ledger-list');

  function updateTimeBankDisplay() {
    $('#tb-balance-val').textContent = tcBalance.toFixed(1);
    $('#tb-balance-pill').textContent = `${tcBalance.toFixed(1)} TC`;
  }

  function addLedgerRow(label, deltaStr) {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = label;
    const strong = document.createElement('strong');
    strong.textContent = deltaStr;
    li.append(span, strong);
    ledgerList.prepend(li);
  }

  offerSlider?.addEventListener('input', () => {
    const hrs = offerSlider.value;
    $('#tb-offer-hours-lbl').textContent = hrs;
    $('#tb-offer-btn-hrs').textContent = hrs;
    $('#tb-offer-btn-tc').textContent = hrs;
  });

  redeemSelect?.addEventListener('change', () => {
    const [, cost] = redeemSelect.value.split('|');
    $('#tb-redeem-btn').textContent = `Redeem ${cost} Time-Credit${cost === '1' ? '' : 's'}`;
  });

  $('#tb-offer-btn')?.addEventListener('click', () => {
    const hrs = Number(offerSlider.value);
    const skill = $('#tb-offer-skill').value;
    tcBalance += hrs;
    updateTimeBankDisplay();
    addLedgerRow(`[OFFER] ${hrs}h ${skill}`, `+${hrs.toFixed(1)} TC`);
    showToast(`Earned +${hrs} Time-Credits for ${skill}`);
  });

  $('#tb-redeem-btn')?.addEventListener('click', () => {
    const [session, costStr] = redeemSelect.value.split('|');
    const cost = Number(costStr);
    if (tcBalance < cost) {
      showToast(`Need ${cost} TC — offer a skill hour first`);
      return;
    }
    tcBalance -= cost;
    updateTimeBankDisplay();
    addLedgerRow(`[REDEEM] ${session}`, `-${cost.toFixed(1)} TC`);
    showToast(`Booked ${session} (-${cost} TC)`);
  });

  /* ---------- 11. Pillar 6: IP & Patent Help Desk ---------- */
  const timelineNotes = {
    0: 'Month 0: Run Indian Patent Office (InPASS) & Google Patents sweep before sharing prototypes publicly.',
    1: 'Month 1: File Form 1 + Provisional Specification to lock priority date for 12 months while building.',
    6: 'Month 6: Demo safely to investors & pilot customers under "Patent Pending" + Pitch Vault NDA.',
    12: 'Month 12: Submit Complete Specification (Form 2) via SIPP-empanelled facilitator before deadline.'
  };

  $$('.tl-node').forEach((node) => {
    node.addEventListener('click', () => {
      $$('.tl-node').forEach((n) => n.classList.remove('is-active'));
      node.classList.add('is-active');
      $('#ip-timeline-desc').textContent = timelineNotes[node.dataset.tl] || '';
    });
  });

  function updateIPChecklist() {
    const boxes = $$('#ip-checklist input[type="checkbox"]');
    const checked = boxes.filter((b) => b.checked).length;
    const pct = Math.round((checked / boxes.length) * 100);
    $('#ip-pct-text').textContent = `${pct}% Complete`;
    $('#ip-progress-bar').style.width = `${pct}%`;
    $('#ip-readiness-badge').textContent = pct === 100 ? 'SIPP READY' : `${pct}% READY`;
  }

  $$('#ip-checklist input[type="checkbox"]').forEach((box) => {
    box.addEventListener('change', updateIPChecklist);
  });
  updateIPChecklist();

  /* ---------- 12. Window 7: About SixGen & Waitlist ---------- */
  const sixgenFounders = [
    {
      role: 'CLASS 11 // OS & SYSTEMS ARCHITECT',
      quote: '“Student founders don’t need hype decks—they need clean contracts, locked escrow, and real timelines.”'
    },
    {
      role: 'CLASS 11 // HEAD OF PRODUCT & UX',
      quote: '“Every window in VichaarLok is built to feel tactile, calm, and legible—never cluttered like legacy portals.”'
    },
    {
      role: 'CLASS 11 // LEGAL & ESCROW LEAD',
      quote: '“Zero unpaid \'exposure\' sprints. Stipends lock before code ships, and co-founder splits stay transparent.”'
    },
    {
      role: 'CLASS 11 // GRANTS & POLICY LEAD',
      quote: '“SISFS and NIDHI-PRAYAS shouldn’t require a CA to decode. Our calculator translates them in 10 seconds.”'
    },
    {
      role: 'CLASS 11 // GROWTH & TIME-BANK',
      quote: '“When you have zero funding, your skills are currency. Two hours of frontend gets your pitch deck reviewed.”'
    },
    {
      role: 'CLASS 11 // IP & RESEARCH LEAD',
      quote: '“A provisional filing at Month 1 turns nervous teen builders into confident founders who can pitch openly.”'
    }
  ];

  $$('.founder-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('.founder-chip').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      const data = sixgenFounders[Number(chip.dataset.founder)];
      if (data) {
        $('#spotlight-role').textContent = data.role;
        $('#spotlight-quote').textContent = data.quote;
      }
    });
  });

  $('#sixgen-waitlist-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#sixgen-email').value.trim();
    if (!email) return;
    $('#sixgen-waitlist-msg').textContent = `WAITLIST LOCKED // ${email} · Cohort ID #SG-${makeShortHash(email).slice(0, 4)}`;
    $('#sixgen-email').value = '';
    showToast('Waitlist seat reserved with SixGen');
  });

  /* ---------- 13. Waitlist Modal & Global Keyboard Shortcuts ---------- */
  const waitlistModal = $('#waitlist-modal');

  function openWaitlistModal() {
    waitlistModal.hidden = false;
    $('#modal-name')?.focus();
  }

  function closeWaitlistModal() {
    waitlistModal.hidden = true;
  }

  $('#open-waitlist-btn')?.addEventListener('click', openWaitlistModal);
  $('#close-modal-dot')?.addEventListener('click', closeWaitlistModal);
  $('#cancel-modal-btn')?.addEventListener('click', closeWaitlistModal);

  waitlistModal?.addEventListener('click', (e) => {
    if (e.target === waitlistModal) closeWaitlistModal();
  });

  $('#modal-waitlist-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#modal-name').value.trim();
    const email = $('#modal-email').value.trim();
    const track = $('#modal-track').value;
    if (!name || !email) return;
    const token = makeShortHash(name + email).slice(0, 5);
    $('#modal-feedback').textContent = `CONFIRMED // ${name} (${track}) · Pass #VL-${token}`;
    showToast(`Welcome to VichaarLok, ${name}!`);
    e.target.reset();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!bootDone) {
      dismissBoot();
      return;
    }
    if (!waitlistModal.hidden) {
      closeWaitlistModal();
      return;
    }
    if (!document.body.classList.contains('view-classic')) {
      const focused = $('.os-window.is-open.is-focused:not(.is-minimized)');
      if (focused) {
        closeWindow(focused);
      }
    }
  });
})();
