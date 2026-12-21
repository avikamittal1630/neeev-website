/* =========================================================
   VichaarLok by SixGen — Friendly Interactive Scripts
   Zero external dependencies. Pure Vanilla JS.
   ========================================================= */

(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- 1. Hero Launchpad Card Hover & Tilt ---------- */
  const launchpadCard = $('#launchpad-card');
  const floatBadges = $$('.float-badge');
  const launchpadTip = $('#launchpad-tip');
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (launchpadCard && hasFinePointer) {
    launchpadCard.addEventListener('mousemove', (e) => {
      const rect = launchpadCard.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      launchpadCard.style.transform = `rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`;
    });

    launchpadCard.addEventListener('mouseleave', () => {
      launchpadCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  floatBadges.forEach((badge) => {
    const highlight = () => {
      floatBadges.forEach((b) => b.classList.remove('is-highlighted'));
      badge.classList.add('is-highlighted');
      if (launchpadTip) {
        launchpadTip.textContent = badge.dataset.tip || '';
      }
    };
    badge.addEventListener('mouseenter', highlight);
    badge.addEventListener('click', highlight);
  });

  /* ---------- 2. "How Can VichaarLok Help You?" Switcher ---------- */
  const pathways = {
    idea: [
      {
        title: 'Protect Your Idea First',
        desc: 'Follow our easy patent guide and keep your secret project details behind a digital privacy agreement.'
      },
      {
        title: 'Find Free Government Grants',
        desc: 'Answer 3 quick questions to discover Indian student schemes that can fund your project without taking ownership.'
      },
      {
        title: 'Build With a Safe Team',
        desc: 'Match with trustworthy student teammates and sign a fair agreement so everyone knows their role.'
      }
    ],
    team: [
      {
        title: 'Pick Skills You Love',
        desc: 'Share whether you build websites, design posters, edit videos, or talk to customers.'
      },
      {
        title: 'Meet Serious Student Founders',
        desc: 'Match with verified students from other schools and colleges who are actively building real projects.'
      },
      {
        title: 'Lock In a Fair Agreement',
        desc: 'Agree clearly on your role and ownership share before starting so nobody gets cheated later.'
      }
    ],
    earn: [
      {
        title: 'Choose a 30-Day Student Project',
        desc: 'Pick short, clear tasks from startups—like making a logo, testing an app, or building a landing page.'
      },
      {
        title: 'Payment Is Held Safely Upfront',
        desc: 'The startup deposits your payment before you start working, so you never have to chase anyone.'
      },
      {
        title: 'Finish Work & Get Paid on Time',
        desc: 'Submit your project after 30 days, receive your money right away, and earn 1-on-1 mentorship hours.'
      }
    ]
  };

  $$('.pathway-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.path;
      $$('.pathway-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      const steps = pathways[key];
      if (!steps) return;
      $('#road-title-1').textContent = steps[0].title;
      $('#road-desc-1').textContent = steps[0].desc;
      $('#road-title-2').textContent = steps[1].title;
      $('#road-desc-2').textContent = steps[1].desc;
      $('#road-title-3').textContent = steps[2].title;
      $('#road-desc-3').textContent = steps[2].desc;
    });
  });

  /* ---------- 3. Friendly Interactive Feature Demos & Early Access Modal ---------- */
  const modalBackdrop = $('#modal-backdrop');
  const modalTag = $('#modal-tag');
  const modalTitle = $('#modal-title');
  const modalBody = $('#modal-body');
  const modalCloseBtn = $('#modal-close');

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  function openModal(kind) {
    if (!modalBackdrop || !modalBody) return;

    if (kind === 'pitch') {
      modalTag.textContent = 'FEATURE 01 // EASY DEMO';
      modalTitle.textContent = 'Safe Investor Pitching';
      modalBody.innerHTML = `
        <p>Investors see your short summary first. Your private project numbers stay hidden until they sign a digital privacy agreement.</p>
        <div class="demo-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <strong>Example: EcoBottle Student Project</strong>
            <button id="demo-privacy-btn" class="btn btn-primary btn-sm" type="button">Sign Digital Privacy Agreement →</button>
          </div>
          <div id="demo-secret-box" class="demo-metrics is-hidden-secret">
            <div class="metric-pill"><span>Monthly Sales</span><strong>₹42,000 / month</strong></div>
            <div class="metric-pill"><span>Design &amp; Patent ID</span><strong>Application #2026-8412</strong></div>
          </div>
          <p id="demo-privacy-note" style="font-size:14px;color:rgba(10,7,8,0.72);">Hidden right now so nobody can copy your secret details.</p>
        </div>
      `;
      let signed = false;
      $('#demo-privacy-btn').addEventListener('click', (e) => {
        signed = !signed;
        $('#demo-secret-box').classList.toggle('is-hidden-secret', !signed);
        e.currentTarget.textContent = signed ? 'Hide Secret Details Again' : 'Sign Digital Privacy Agreement →';
        $('#demo-privacy-note').textContent = signed
          ? 'Agreement Signed ✓ — Now the investor can safely view your private details.'
          : 'Hidden right now so nobody can copy your secret details.';
      });
    } else if (kind === 'team') {
      modalTag.textContent = 'FEATURE 02 // EASY DEMO';
      modalTitle.textContent = 'Find Teammates & Fair Agreements';
      modalBody.innerHTML = `
        <p>Move the slider to decide how two student teammates share ownership, and see a clear written agreement immediately.</p>
        <div class="demo-box">
          <div style="display:flex;justify-content:space-between;font-weight:700;">
            <span>Teammate 1 (Builder): <strong id="t1-pct">50%</strong></span>
            <span>Teammate 2 (Marketing): <strong id="t2-pct">50%</strong></span>
          </div>
          <input id="team-split-slider" class="demo-slider" type="range" min="10" max="90" step="5" value="50" aria-label="Ownership split slider" />
          <div id="team-agreement-box" class="demo-receipt">
            <strong>Simple Team Agreement ✓</strong><br />
            Teammate 1 owns <strong>50%</strong> (Product &amp; Tech) • Teammate 2 owns <strong>50%</strong> (Design &amp; Marketing)<br />
            Includes parent/guardian approval option for school students.
          </div>
        </div>
      `;
      $('#team-split-slider').addEventListener('input', (e) => {
        const a = Number(e.target.value);
        const b = 100 - a;
        $('#t1-pct').textContent = `${a}%`;
        $('#t2-pct').textContent = `${b}%`;
        $('#team-agreement-box').innerHTML = `
          <strong>Simple Team Agreement ✓</strong><br />
          Teammate 1 owns <strong>${a}%</strong> (Product &amp; Tech) • Teammate 2 owns <strong>${b}%</strong> (Design &amp; Marketing)<br />
          Includes parent/guardian approval option for school students.
        `;
      });
    } else if (kind === 'gigs') {
      modalTag.textContent = 'FEATURE 03 // EASY DEMO';
      modalTitle.textContent = 'Paid 30-Day Student Gigs';
      modalBody.innerHTML = `
        <p>Click each step below to see how we make sure students always get paid on time for 30-day projects.</p>
        <div class="demo-box">
          <div class="step-buttons">
            <button class="step-tab-btn is-active" data-gig="1" type="button">1. Money Held</button>
            <button class="step-tab-btn" data-gig="2" type="button">2. Work Done</button>
            <button class="step-tab-btn" data-gig="3" type="button">3. Paid ✓</button>
          </div>
          <div class="progress-bar-bg"><div id="gig-bar" class="progress-bar-fill" style="width:33.33%"></div></div>
          <p id="gig-note" class="demo-receipt"><strong>Step 1 — ₹3,000 Held Safely:</strong> The startup deposits your payment before you begin, so you know the money is real.</p>
        </div>
      `;
      const gigNotes = {
        1: ['33.33%', '<strong>Step 1 — ₹3,000 Held Safely:</strong> The startup deposits your payment before you begin, so you know the money is real.'],
        2: ['66.66%', '<strong>Step 2 — 30-Day Project Submitted:</strong> You upload your finished poster, website, or research inside VichaarLok.'],
        3: ['100%', '<strong>Step 3 — Paid on Time ✓:</strong> Your ₹3,000 is released straight to you (or your parent’s account) along with a project certificate.']
      };
      $$('.step-tab-btn', modalBody).forEach((btn) => {
        btn.addEventListener('click', () => {
          $$('.step-tab-btn', modalBody).forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const [w, html] = gigNotes[btn.dataset.gig];
          $('#gig-bar').style.width = w;
          $('#gig-note').innerHTML = html;
        });
      });
    } else if (kind === 'grants') {
      modalTag.textContent = 'FEATURE 04 // EASY DEMO';
      modalTitle.textContent = 'Free Government Grant Finder';
      modalBody.innerHTML = `
        <p>Many Indian government programs give free funding to student ideas without taking away any ownership of your startup.</p>
        <div class="demo-box">
          <p><strong>Examples included:</strong> SISFS, NIDHI-PRAYAS, Atal Student Innovator Program, State Student Grants, and PM Mudra.</p>
          <button id="go-grants-btn" class="btn btn-primary" type="button">Open Grant Finder Below →</button>
        </div>
      `;
      $('#go-grants-btn').addEventListener('click', () => {
        closeModal();
        $('#grant-finder')?.scrollIntoView({ behavior: 'smooth' });
      });
    } else if (kind === 'swap') {
      modalTag.textContent = 'FEATURE 05 // EASY DEMO';
      modalTitle.textContent = '1-on-1 Skill Swap & Mentorship';
      modalBody.innerHTML = `
        <p>No budget? Trade 1 hour of something you are good at for 1 hour of help you need.</p>
        <div class="demo-box">
          <label class="field-group">
            <span>Hours you want to help another student: <strong id="swap-hrs-lbl">1 hour</strong></span>
            <input id="swap-slider" class="demo-slider" type="range" min="1" max="4" step="1" value="1" />
          </label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <select id="swap-give" class="form-input" aria-label="Skill you give">
              <option>Poster &amp; Slide Design</option>
              <option>Website Coding</option>
              <option>Video Editing</option>
            </select>
            <select id="swap-get" class="form-input" aria-label="Help you receive">
              <option>Pitch Practice</option>
              <option>Coding Help</option>
              <option>Grant Form Review</option>
            </select>
          </div>
          <p id="swap-preview" class="demo-receipt">Help for <strong>1 hour</strong> with <em>Poster &amp; Slide Design</em> → Get <strong>1 hour</strong> of <em>Pitch Practice</em> free!</p>
        </div>
      `;
      const refreshSwap = () => {
        const h = $('#swap-slider').value;
        const unit = h === '1' ? 'hour' : 'hours';
        $('#swap-hrs-lbl').textContent = `${h} ${unit}`;
        $('#swap-preview').innerHTML = `Help for <strong>${h} ${unit}</strong> with <em>${$('#swap-give').value}</em> → Get <strong>${h} ${unit}</strong> of <em>${$('#swap-get').value}</em> free!`;
      };
      $('#swap-slider').addEventListener('input', refreshSwap);
      $('#swap-give').addEventListener('change', refreshSwap);
      $('#swap-get').addEventListener('change', refreshSwap);
    } else if (kind === 'patent') {
      modalTag.textContent = 'FEATURE 06 // EASY DEMO';
      modalTitle.textContent = 'Protect Your Idea (Patent Help)';
      modalBody.innerHTML = `
        <p>Click through the simple 12-month steps to see how students protect an invention before showing it to the world.</p>
        <div class="demo-box">
          <div class="timeline-tabs">
            <button class="step-tab-btn is-active" data-m="0" type="button">Start</button>
            <button class="step-tab-btn" data-m="1" type="button">Month 1</button>
            <button class="step-tab-btn" data-m="6" type="button">Month 6</button>
            <button class="step-tab-btn" data-m="12" type="button">Month 12</button>
          </div>
          <p id="patent-note" class="demo-receipt"><strong>Start — Quick Check:</strong> We check if a similar idea already exists so you don't waste time or money.</p>
        </div>
      `;
      const patentSteps = {
        0: '<strong>Start — Quick Check:</strong> We check if a similar idea already exists so you don\'t waste time or money.',
        1: '<strong>Month 1 — Basic Patent Filed:</strong> File a simple 12-month basic patent to reserve your ownership date right away.',
        6: '<strong>Month 6 — Share Safely:</strong> Enter competitions and show investors while your idea carries "Patent Pending" protection.',
        12: '<strong>Month 12 — Full Protection:</strong> Connect with a government-approved patent lawyer at low student fees to finalize everything.'
      };
      $$('.step-tab-btn', modalBody).forEach((btn) => {
        btn.addEventListener('click', () => {
          $$('.step-tab-btn', modalBody).forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          $('#patent-note').innerHTML = patentSteps[btn.dataset.m];
        });
      });
    } else if (kind === 'join') {
      modalTag.textContent = 'EARLY ACCESS // VICHAARLOK BY SIXGEN';
      modalTitle.textContent = 'Join VichaarLok Early Access';
      modalBody.innerHTML = `
        <p>Enter your name and email below. We will send your early-access invite as soon as the next student cohort opens.</p>
        <form id="modal-join-form" class="modal-form">
          <label class="field-group">
            <span>Your Name</span>
            <input id="m-name" class="form-input" type="text" placeholder="e.g. Rohan (Class 11)" required />
          </label>
          <label class="field-group">
            <span>Your Email</span>
            <input id="m-email" class="form-input" type="email" placeholder="you@example.com" required />
          </label>
          <button class="btn btn-primary" type="submit">Join VichaarLok →</button>
        </form>
        <p id="modal-join-msg" class="copy-feedback" aria-live="polite"></p>
      `;
      $('#modal-join-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#m-name').value.trim();
        const email = $('#m-email').value.trim();
        $('#modal-join-msg').textContent = `Welcome aboard, ${name}! We saved your spot for ${email}.`;
        e.target.reset();
      });
    }

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    modalCloseBtn?.focus();
  }

  $$('.feature-card').forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.demo));
  });

  $('#header-join-btn')?.addEventListener('click', () => openModal('join'));
  modalCloseBtn?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) {
      closeModal();
    }
  });

  /* ---------- 4. Simple Government Grant Finder ---------- */
  const schemes = [
    {
      name: 'State Student & Youth Innovation Grants',
      amount: '₹1 Lakh – ₹5 Lakhs (Free Grant)',
      stages: ['Just an Idea', 'Built a Working Sample', 'Already Earning'],
      money: ['Under ₹2 Lakhs', '₹2 Lakhs – ₹10 Lakhs'],
      studentFriendly: true,
      desc: 'Gives free funding to school and college students with new ideas—no company registration needed at the start.'
    },
    {
      name: 'Atal Student Innovator Program',
      amount: '₹50,000 – ₹2 Lakhs (Free Grant)',
      stages: ['Just an Idea', 'Built a Working Sample'],
      money: ['Under ₹2 Lakhs'],
      studentFriendly: true,
      desc: 'Made specially for Class 9–12 and school tinkerers building useful science or tech projects.'
    },
    {
      name: 'NIDHI-PRAYAS (Govt. of India)',
      amount: 'Up to ₹10 Lakhs (Free Grant)',
      stages: ['Just an Idea', 'Built a Working Sample'],
      money: ['Under ₹2 Lakhs', '₹2 Lakhs – ₹10 Lakhs'],
      studentFriendly: true,
      desc: 'Helps young inventors turn a drawing or idea into a working physical product through a college incubator.'
    },
    {
      name: 'Startup India Seed Fund Scheme (SISFS)',
      amount: 'Up to ₹20 Lakhs (Grant)',
      stages: ['Built a Working Sample', 'Already Earning'],
      money: ['₹2 Lakhs – ₹10 Lakhs', '₹10 Lakhs – ₹50 Lakhs'],
      studentFriendly: true,
      desc: 'Funds early startups to test and launch their product (school students under 18 apply with a parent or adult partner).'
    },
    {
      name: 'PM Mudra Yojana',
      amount: '₹50,000 – ₹5 Lakhs (Easy Business Loan)',
      stages: ['Built a Working Sample', 'Already Earning'],
      money: ['Under ₹2 Lakhs', '₹2 Lakhs – ₹10 Lakhs'],
      studentFriendly: false,
      desc: 'Low-interest support for small businesses already making sales (students under 18 apply through an adult co-applicant).'
    }
  ];

  const grantState = {
    stage: 'Just an Idea',
    money: 'Under ₹2 Lakhs',
    student: true
  };

  let currentGrants = [];

  function updateGrantFinder() {
    const scored = schemes.map((s) => {
      let points = 0;
      if (s.stages.includes(grantState.stage)) points += 2;
      if (s.money.includes(grantState.money)) points += 2;
      if (grantState.student && s.studentFriendly) points += 1;
      return { ...s, points };
    });

    currentGrants = scored.filter((s) => s.points >= 3).sort((a, b) => b.points - a.points);
    if (!currentGrants.length) {
      currentGrants = scored.sort((a, b) => b.points - a.points).slice(0, 2);
    }

    $('#grant-count-title').textContent = `${currentGrants.length} Matching Scheme${currentGrants.length === 1 ? '' : 's'} Found`;
    $('#grant-list').innerHTML = currentGrants
      .map((g) => {
        const tag = grantState.student
          ? g.studentFriendly
            ? ' • Great for students'
            : ' • Needs parent/adult co-applicant'
          : '';
        return `<li><strong>${g.name} (${g.amount}):</strong> <span>${g.desc}${tag}</span></li>`;
      })
      .join('');
  }

  $$('.choice-grid').forEach((grid) => {
    const key = grid.dataset.choice;
    grid.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        grantState[key] = btn.dataset.val;
        updateGrantFinder();
      });
    });
  });

  $('#student-toggle')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    grantState.student = !grantState.student;
    btn.classList.toggle('is-on', grantState.student);
    btn.setAttribute('aria-checked', String(grantState.student));
    updateGrantFinder();
  });

  $('#copy-grants-btn')?.addEventListener('click', async () => {
    const feedback = $('#copy-feedback');
    const summary = [
      'My VichaarLok Government Grant Result',
      `Project Stage: ${grantState.stage} | Money Needed: ${grantState.money} | Student: ${grantState.student ? 'Yes' : 'No'}`,
      ...currentGrants.map((g, i) => `${i + 1}. ${g.name} (${g.amount}) — ${g.desc}`)
    ].join('\n');

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(summary);
      } else {
        const ta = document.createElement('textarea');
        ta.value = summary;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      if (feedback) feedback.textContent = 'Copied your matching grants! Paste them anywhere to save.';
    } catch {
      if (feedback) feedback.textContent = 'Could not copy automatically — please select and copy the list above.';
    }
    setTimeout(() => {
      if (feedback) feedback.textContent = '';
    }, 2800);
  });

  updateGrantFinder();

  /* ---------- 5. Launch-Ready Footer Early Access Form ---------- */
  $('#footer-signup-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#footer-name').value.trim();
    const email = $('#footer-email').value.trim();
    const msg = $('#footer-signup-msg');
    if (!name || !email) return;
    if (msg) {
      msg.textContent = `Thank you, ${name}! We’ve reserved your early access spot for ${email}.`;
    }
    e.target.reset();
  });
})();
