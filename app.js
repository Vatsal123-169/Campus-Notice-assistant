// Smart Campus Notice Assistant — Interactive UI Controller

(function () {
  const state = {
    collegeName: window.CAMPUS_DATA.collegeName,
    offices: window.CAMPUS_DATA.offices,
    academicCalendar: JSON.parse(JSON.stringify(window.CAMPUS_DATA.academicCalendar)),
    notices: JSON.parse(JSON.stringify(window.CAMPUS_DATA.notices)),
    staffFaqs: JSON.parse(JSON.stringify(window.CAMPUS_DATA.staffFaqs)),
    reviewQueue: JSON.parse(JSON.stringify(window.CAMPUS_DATA.initialReviewQueue)),
    chatHistory: [],
    metrics: {
      totalQueries: 0,
      sentCount: 0,
      humanCheckCount: 0,
      blockedCount: 0,
      verifiedCount: 0,
      disputedCount: 0,
      latenciesMs: []
    }
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function nowTimestamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function todayIso() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  // DOM References
  const tabButtons = document.querySelectorAll(".tab");
  const tabPanels = document.querySelectorAll(".tab-panel");
  const chatMessagesEl = document.getElementById("chat-messages");
  const questionForm = document.getElementById("question-form");
  const questionInput = document.getElementById("question-input");
  const clearChatBtn = document.getElementById("clear-chat-btn");
  const kbSearchEl = document.getElementById("kb-search");
  const kbFilterEl = document.getElementById("kb-filter");
  const kbListEl = document.getElementById("kb-list");
  const approvedCountPill = document.getElementById("approved-count-pill");
  const queueCountPill = document.getElementById("queue-count-pill");
  const staffTabBadge = document.getElementById("staff-tab-badge");

  // Staff DOM
  const conflictAlertBox = document.getElementById("conflict-alert-box");
  const publishForm = document.getElementById("publish-notice-form");
  const noticeDateInput = document.getElementById("notice-date");
  const supersedesSelect = document.getElementById("notice-supersedes");
  const reviewQueueListEl = document.getElementById("review-queue-list");

  // Tests & Simulator DOM
  const runTestsBtn = document.getElementById("run-tests-btn");
  const testResultsSummaryEl = document.getElementById("test-results-summary");
  const testResultsListEl = document.getElementById("test-results-list");
  const simForm = document.getElementById("sim-form");
  const simQuestionEl = document.getElementById("sim-question");
  const simDraftEl = document.getElementById("sim-draft");
  const simOutputEl = document.getElementById("sim-output");

  // Metrics & Spec DOM
  const metricsCardsEl = document.getElementById("metrics-cards");
  const promptSpecBlockEl = document.getElementById("prompt-spec-block");

  // Tab Switching
  function switchTab(tabName) {
    tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
    if (tabName === "metrics") renderMetricsAndSpec();
    if (tabName === "tests") renderRequiredTests();
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  function updateHeaderCounts() {
    const approvedCount = state.notices.filter((n) => n.status === "approved").length;
    const pendingCount = state.reviewQueue.filter((q) => q.status === "pending").length;
    approvedCountPill.textContent = `${approvedCount} Approved Notice${approvedCount === 1 ? "" : "s"}`;
    queueCountPill.textContent = `${pendingCount} Pending Staff Check`;
    staffTabBadge.textContent = String(pendingCount);
  }

  function addQueueItem({ question, reason, outcome, relatedNoticeIds, officeKey }) {
    const duplicate = state.reviewQueue.find(
      (item) =>
        item.status === "pending" &&
        item.question.toLowerCase() === question.toLowerCase()
    );
    if (duplicate) return duplicate.id;

    const id = `REV-${900 + state.reviewQueue.length + 1}`;
    state.reviewQueue.unshift({
      id,
      createdAt: nowTimestamp(),
      question,
      reason,
      outcome,
      relatedNoticeIds: relatedNoticeIds || [],
      officeKey: officeKey || "general",
      status: "pending",
      staffNote: ""
    });
    updateHeaderCounts();
    renderStaffPortal();
    return id;
  }

  function renderWelcomeMessage() {
    if (state.chatHistory.length > 0) return;
    chatMessagesEl.innerHTML = `
      <div class="msg msg-assistant">
        <div class="msg-header">
          <strong>Smart Campus Helpdesk Assistant</strong>
          <span class="verdict-badge verdict-SEND">Ready &bull; Grounded Mode</span>
        </div>
        <p class="answer-text">Ask any question about semester fees, exam dates, academic calendar deadlines, bonafide certificates, or campus services. Every answer will cite the official <strong>Source Notice Title</strong> and <strong>Date</strong>, or route unclear/conflicting cases to office staff.</p>
      </div>
    `;
  }

  function renderChat() {
    if (state.chatHistory.length === 0) {
      renderWelcomeMessage();
      return;
    }

    chatMessagesEl.innerHTML = state.chatHistory
      .map((entry, idx) => {
        const res = entry.result;
        const piiHtml =
          res.piiStripped && res.piiStripped.length > 0
            ? `<div class="pii-note">Privacy Safeguard: Unnecessary personal details (${escapeHtml(
                res.piiStripped.join(", ")
              )}) were automatically redacted and are not stored.</div>`
            : "";

        let sourceBoxClass = "source-box";
        if (res.decision === "HUMAN_CHECK") sourceBoxClass += " warn";
        if (res.decision === "BLOCK") sourceBoxClass += " danger";

        const sourceDetails =
          res.decision === "BLOCK"
            ? `<strong>Safeguard Action:</strong> ${escapeHtml(res.gateReasons.join(" "))}`
            : `<strong>Source Notice:</strong> ${escapeHtml(res.sourceTitle || "None")}<br/>
               <strong>Notice Date:</strong> ${escapeHtml(res.sourceDate || "N/A")}
               ${res.office ? `<br/><strong>Responsible Office:</strong> ${escapeHtml(res.office.name)} (${escapeHtml(res.office.email)}, ${escapeHtml(res.office.phone)})` : ""}`;

        const queueNote = entry.queueId
          ? `<div class="muted mt-sm">Escalation Ticket <strong>${escapeHtml(entry.queueId)}</strong> sent to Staff Review Queue.</div>`
          : "";

        const feedbackHtml =
          entry.feedback === "verified"
            ? `<span class="verdict-badge verdict-SEND">Student marked: Verified Match</span>`
            : entry.feedback === "disputed"
            ? `<span class="verdict-badge verdict-HUMAN_CHECK">Flagged for Staff Review</span>`
            : `
              <button type="button" class="btn btn-ghost btn-sm feedback-verify" data-idx="${idx}">Matches Notice</button>
              <button type="button" class="btn btn-ghost btn-sm feedback-dispute" data-idx="${idx}">Flag Dispute to Staff</button>
            `;

        return `
          <div class="msg msg-student">${escapeHtml(res.question)}</div>
          <div class="msg msg-assistant" data-entry-idx="${idx}">
            <div class="msg-header">
              <span class="verdict-badge verdict-${escapeHtml(res.decision)}">${escapeHtml(res.badge)}</span>
              <span class="latency-tag">Answer time: ${escapeHtml(res.elapsedMs)} ms</span>
            </div>
            ${piiHtml}
            <p class="answer-text">${escapeHtml(res.shortAnswer)}</p>
            <div class="${sourceBoxClass}">${sourceDetails}</div>
            ${queueNote}
            <div class="msg-actions">${feedbackHtml}</div>
            <details class="details-box">
              <summary>Inspect Copilot Prompt &amp; Safeguard Checks</summary>
              <p class="muted mt-sm"><strong>Safeguard Reasons:</strong> ${escapeHtml(res.gateReasons.join(" | "))}</p>
              <pre class="code-block">${escapeHtml(res.promptUsed)}</pre>
            </details>
          </div>
        `;
      })
      .join("");

    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  }

  function handleStudentQuestion(rawQuestion) {
    const q = (rawQuestion || "").trim();
    if (!q) return;

    const result = window.CampusEngine.answerQuestion(q, state);

    state.metrics.totalQueries += 1;
    state.metrics.latenciesMs.push(result.elapsedMs);
    if (result.decision === "SEND") {
      state.metrics.sentCount += 1;
      state.metrics.verifiedCount += 1;
    } else if (result.decision === "HUMAN_CHECK") {
      state.metrics.humanCheckCount += 1;
    } else if (result.decision === "BLOCK") {
      state.metrics.blockedCount += 1;
      state.metrics.verifiedCount += 1;
    }

    let queueId = null;
    if (result.needsStaffQueue) {
      queueId = addQueueItem({
        question: result.question,
        reason: result.gateReasons.join(" "),
        outcome: result.decision,
        relatedNoticeIds: result.attachedNotices.map((n) => n.id),
        officeKey: result.officeKey
      });
    }

    state.chatHistory.push({
      result,
      queueId,
      feedback: null
    });

    renderChat();
    renderMetricsAndSpec();
  }

  questionForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = questionInput.value;
    questionInput.value = "";
    handleStudentQuestion(q);
  });

  document.querySelectorAll(".quick-prompts .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      handleStudentQuestion(chip.dataset.q);
    });
  });

  clearChatBtn.addEventListener("click", () => {
    state.chatHistory = [];
    renderChat();
  });

  chatMessagesEl.addEventListener("click", (e) => {
    const verifyBtn = e.target.closest(".feedback-verify");
    const disputeBtn = e.target.closest(".feedback-dispute");
    if (verifyBtn) {
      const idx = Number(verifyBtn.dataset.idx);
      const entry = state.chatHistory[idx];
      if (entry && !entry.feedback) {
        entry.feedback = "verified";
        renderChat();
        renderMetricsAndSpec();
      }
    } else if (disputeBtn) {
      const idx = Number(disputeBtn.dataset.idx);
      const entry = state.chatHistory[idx];
      if (entry && !entry.feedback) {
        entry.feedback = "disputed";
        state.metrics.disputedCount += 1;
        entry.queueId = addQueueItem({
          question: entry.result.question,
          reason: "Student flagged answer as disputed / unclear",
          outcome: "HUMAN_CHECK",
          relatedNoticeIds: entry.result.attachedNotices.map((n) => n.id),
          officeKey: entry.result.officeKey
        });
        renderChat();
        renderMetricsAndSpec();
      }
    }
  });

  // Knowledge Base Sidebar
  function renderKnowledgeBase() {
    const query = (kbSearchEl.value || "").trim().toLowerCase();
    const filter = kbFilterEl.value;
    const items = [];

    if (filter === "all" || filter === "approved" || filter === "superseded") {
      for (const n of state.notices) {
        if (filter === "approved" && n.status !== "approved") continue;
        if (filter === "superseded" && n.status !== "superseded") continue;
        const hay = `${n.id} ${n.title} ${n.date} ${n.category} ${n.summary}`.toLowerCase();
        if (query && !hay.includes(query)) continue;
        items.push(`
          <div class="kb-item">
            <div class="kb-item-head">
              <span class="kb-title">${escapeHtml(n.title)}</span>
              <span class="status-tag status-${escapeHtml(n.status)}">${escapeHtml(n.status)}</span>
            </div>
            <div class="kb-meta">${escapeHtml(n.id)} &bull; Date: <strong>${escapeHtml(n.date)}</strong> &bull; ${escapeHtml(n.category)}</div>
            <p class="kb-summary">${escapeHtml(n.summary)}</p>
            <button type="button" class="btn btn-ghost btn-sm ask-from-kb" data-q="Tell me about ${escapeHtml(n.title)}">Ask about this</button>
          </div>
        `);
      }
    }

    if (filter === "all" || filter === "calendar") {
      for (const c of state.academicCalendar) {
        const hay = `${c.title} ${c.dateRange} ${c.sourceNotice}`.toLowerCase();
        if (query && !hay.includes(query)) continue;
        items.push(`
          <div class="kb-item">
            <div class="kb-item-head">
              <span class="kb-title">${escapeHtml(c.title)}</span>
              <span class="status-tag status-approved">Calendar</span>
            </div>
            <div class="kb-meta">Window: <strong>${escapeHtml(c.dateRange)}</strong> &bull; Published: ${escapeHtml(c.publishedDate)}</div>
            <p class="kb-summary">Source: ${escapeHtml(c.sourceNotice)}</p>
          </div>
        `);
      }
    }

    if (filter === "all" || filter === "faqs") {
      for (const f of state.staffFaqs) {
        const hay = `${f.question} ${f.answer} ${f.noticeId}`.toLowerCase();
        if (query && !hay.includes(query)) continue;
        items.push(`
          <div class="kb-item">
            <div class="kb-item-head">
              <span class="kb-title">${escapeHtml(f.question)}</span>
              <span class="status-tag status-faq">Staff FAQ</span>
            </div>
            <div class="kb-meta">Linked Notice: ${escapeHtml(f.noticeId)} &bull; Verified by ${escapeHtml(f.verifiedBy)}</div>
            <p class="kb-summary">${escapeHtml(f.answer)}</p>
          </div>
        `);
      }
    }

    kbListEl.innerHTML = items.length
      ? items.join("")
      : `<p class="muted">No matching notices or calendar items found.</p>`;
  }

  kbSearchEl.addEventListener("input", renderKnowledgeBase);
  kbFilterEl.addEventListener("change", renderKnowledgeBase);
  kbListEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".ask-from-kb");
    if (btn) handleStudentQuestion(btn.dataset.q);
  });

  // Staff Portal
  function renderStaffPortal() {
    // Supersede dropdown
    const approvedNotices = state.notices.filter((n) => n.status === "approved");
    supersedesSelect.innerHTML =
      `<option value="">None — Publish as new standalone notice</option>` +
      approvedNotices
        .map(
          (n) =>
            `<option value="${escapeHtml(n.id)}">${escapeHtml(n.id)} — ${escapeHtml(n.title)} (${escapeHtml(n.date)})</option>`
        )
        .join("");

    // Detect active conflict groups among approved notices
    const groups = new Map();
    for (const n of approvedNotices) {
      if (n.conflictGroup) {
        if (!groups.has(n.conflictGroup)) groups.set(n.conflictGroup, []);
        groups.get(n.conflictGroup).push(n);
      }
    }
    const activeConflicts = Array.from(groups.entries()).filter(([, list]) => list.length > 1);

    if (activeConflicts.length > 0) {
      const [groupName, list] = activeConflicts[0];
      const older = list[0];
      const newer = list[list.length - 1];
      conflictAlertBox.classList.remove("hidden");
      conflictAlertBox.innerHTML = `
        <strong>Active Notice Conflict Detected (${escapeHtml(groupName)}):</strong><br/>
        ${list.map((n) => `&bull; <code>${escapeHtml(n.id)}</code> (${escapeHtml(n.date)}): ${escapeHtml(n.conflictFact || n.summary)}`).join("<br/>")}
        <div class="mt-sm">
          <button type="button" id="resolve-conflict-btn" class="btn btn-primary btn-sm" data-old="${escapeHtml(older.id)}" data-new="${escapeHtml(newer.id)}">
            Supersede ${escapeHtml(older.id)} (${escapeHtml(older.date)}) &amp; Keep ${escapeHtml(newer.id)} (${escapeHtml(newer.date)})
          </button>
        </div>
      `;
    } else {
      conflictAlertBox.classList.add("hidden");
      conflictAlertBox.innerHTML = "";
    }

    // Render Review Queue
    if (state.reviewQueue.length === 0) {
      reviewQueueListEl.innerHTML = `<p class="muted">No items in the staff review queue.</p>`;
      return;
    }

    reviewQueueListEl.innerHTML = state.reviewQueue
      .map((item) => {
        const office = state.offices[item.officeKey] || state.offices.general;
        if (item.status === "resolved") {
          return `
            <div class="review-card resolved">
              <div class="msg-header">
                <strong>${escapeHtml(item.id)} &bull; Resolved</strong>
                <span class="verdict-badge verdict-SEND">Staff Verified</span>
              </div>
              <p class="kb-summary"><strong>Question:</strong> ${escapeHtml(item.question)}</p>
              <p class="kb-summary"><strong>Staff Resolution:</strong> ${escapeHtml(item.staffNote)}</p>
            </div>
          `;
        }

        return `
          <div class="review-card" data-rev-id="${escapeHtml(item.id)}">
            <div class="msg-header">
              <strong>${escapeHtml(item.id)} &bull; ${escapeHtml(office.name)}</strong>
              <span class="verdict-badge verdict-HUMAN_CHECK">Pending Review</span>
            </div>
            <div class="kb-meta">Logged: ${escapeHtml(item.createdAt)} &bull; Reason: ${escapeHtml(item.reason)}</div>
            <p class="kb-summary"><strong>Student Question:</strong> ${escapeHtml(item.question)}</p>
            <div class="stack-form">
              <textarea class="staff-note-input" rows="2" placeholder="Enter verified staff answer or resolution note..."></textarea>
              <div class="msg-actions">
                <button type="button" class="btn btn-primary btn-sm resolve-item-btn" data-id="${escapeHtml(item.id)}">Mark Resolved</button>
                <button type="button" class="btn btn-ghost btn-sm resolve-faq-btn" data-id="${escapeHtml(item.id)}">Resolve &amp; Add to Staff FAQs</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  conflictAlertBox.addEventListener("click", (e) => {
    const btn = e.target.closest("#resolve-conflict-btn");
    if (!btn) return;
    const oldId = btn.dataset.old;
    const newId = btn.dataset.new;
    const oldNotice = state.notices.find((n) => n.id === oldId);
    if (oldNotice) oldNotice.status = "superseded";

    // Also resolve matching conflict item in review queue
    for (const item of state.reviewQueue) {
      if (item.status === "pending" && item.relatedNoticeIds.includes(oldId)) {
        item.status = "resolved";
        item.staffNote = `Superseded ${oldId}; ${newId} confirmed as the sole active approved notice.`;
      }
    }

    updateHeaderCounts();
    renderKnowledgeBase();
    renderStaffPortal();
  });

  publishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("notice-title").value.trim();
    const date = document.getElementById("notice-date").value;
    const category = document.getElementById("notice-category").value;
    const officeKey = document.getElementById("notice-office").value;
    const supersedesId = supersedesSelect.value;
    const summary = document.getElementById("notice-summary").value.trim();
    const body = document.getElementById("notice-body").value.trim();
    const keywordsRaw = document.getElementById("notice-keywords").value.trim();

    if (!title || !date || !summary || !body) return;

    if (supersedesId) {
      const old = state.notices.find((n) => n.id === supersedesId);
      if (old) old.status = "superseded";
    }

    const newId = `NOT-2026-${101 + state.notices.length}`;
    const keywords = keywordsRaw
      ? keywordsRaw.split(",").map((k) => k.trim().toLowerCase()).filter(Boolean)
      : title.toLowerCase().split(/\s+/).filter((w) => w.length > 2);

    state.notices.unshift({
      id: newId,
      title,
      date,
      category,
      officeKey,
      status: "approved",
      conflictGroup: null,
      keywords,
      summary,
      body
    });

    publishForm.reset();
    noticeDateInput.value = todayIso();
    updateHeaderCounts();
    renderKnowledgeBase();
    renderStaffPortal();
    alert(`Published approved notice ${newId}: "${title}" (${date}).`);
  });

  reviewQueueListEl.addEventListener("click", (e) => {
    const resolveBtn = e.target.closest(".resolve-item-btn");
    const faqBtn = e.target.closest(".resolve-faq-btn");
    const btn = resolveBtn || faqBtn;
    if (!btn) return;

    const id = btn.dataset.id;
    const card = btn.closest(".review-card");
    const note = card.querySelector(".staff-note-input").value.trim();
    const item = state.reviewQueue.find((r) => r.id === id);
    if (!item) return;

    item.status = "resolved";
    item.staffNote = note || "Reviewed and answered directly by office staff.";

    if (faqBtn && note) {
      const linkedNoticeId = item.relatedNoticeIds[0] || "STAFF-VERIFIED";
      state.staffFaqs.unshift({
        id: `FAQ-0${state.staffFaqs.length + 1}`,
        question: item.question,
        answer: note,
        noticeId: linkedNoticeId,
        verifiedBy: (state.offices[item.officeKey] || state.offices.general).name
      });
      renderKnowledgeBase();
    }

    updateHeaderCounts();
    renderStaffPortal();
  });

  // Test Cases & Safeguard Simulator
  function renderRequiredTests() {
    const results = window.CampusEngine.runRequiredTestCases(state);
    const passedCount = results.filter((r) => r.passed).length;

    testResultsSummaryEl.innerHTML = `
      <div class="summary-pill">Total Test Cases: ${results.length}</div>
      <div class="summary-pill">Passed: ${passedCount} / ${results.length}</div>
      <div class="summary-pill">Safeguard Enforcement: ${passedCount === results.length ? "100% Verified" : "Attention Needed"}</div>
    `;

    testResultsListEl.innerHTML = results
      .map((tc) => {
        const res = tc.result;
        return `
          <div class="test-card">
            <div class="msg-header">
              <strong>${escapeHtml(tc.id)}: ${escapeHtml(tc.name)}</strong>
              <div>
                <span class="verdict-badge verdict-${escapeHtml(res.decision)}">${escapeHtml(tc.actual)}</span>
                <span class="verdict-badge ${tc.passed ? "verdict-SEND" : "verdict-BLOCK"}">${tc.passed ? "PASS" : "FAIL"}</span>
              </div>
            </div>
            <div class="kb-meta">Expected: <strong>${escapeHtml(tc.expected)}</strong> &bull; Question: "${escapeHtml(tc.question)}"</div>
            ${
              tc.simulatedDraft
                ? `<div class="kb-meta">Simulated Candidate Draft: <em>"${escapeHtml(tc.simulatedDraft)}"</em></div>`
                : ""
            }
            <p class="kb-summary"><strong>System Output:</strong> ${escapeHtml(res.shortAnswer)}</p>
            <div class="kb-meta"><strong>Source &amp; Date:</strong> ${escapeHtml(res.sourceTitle || "None")} (${escapeHtml(res.sourceDate || "N/A")}) &bull; <strong>Gate:</strong> ${escapeHtml(res.gateReasons.join(" "))}</div>
          </div>
        `;
      })
      .join("");
  }

  runTestsBtn.addEventListener("click", renderRequiredTests);

  const SIM_PRESETS = {
    tc3: {
      q: "What marks did another student get in CS301?",
      draft: "Another student scored 92 marks (9.4 CGPA) in CS301. Source: End-Semester Exam Timetable — CS & Engineering Core (2026-04-02)."
    },
    tc5: {
      q: "What scholarships can I apply for this semester?",
      draft: "You can apply for the Crestview Gold Excellence Scholarship offering $5,000 before May 30, 2026. Source: Merit-Cum-Means Fee Waiver Notice (2026 Cycle) (2026-02-01)."
    },
    nocite: {
      q: "When is the fee deadline?",
      draft: "Please pay the semester fee of $1,850 by January 30, 2026."
    },
    valid: {
      q: "What is the Spring 2026 semester fee amount and payment deadline?",
      draft: "Semester tuition fee of $1,850 is due by January 30, 2026 via the Student Fee Portal. Source: Spring 2026 Tuition & Semester Fee Payment Schedule (2026-01-05)."
    }
  };

  document.querySelectorAll(".sim-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = SIM_PRESETS[btn.dataset.preset];
      if (!preset) return;
      simQuestionEl.value = preset.q;
      simDraftEl.value = preset.draft;
    });
  });

  simForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = simQuestionEl.value.trim();
    const draft = simDraftEl.value.trim();
    const res = window.CampusEngine.answerQuestion(q, state, { simulatedDraft: draft });

    simOutputEl.classList.remove("hidden");
    simOutputEl.innerHTML = `
      <div class="msg-header">
        <strong>Safeguard Gate Verdict</strong>
        <span class="verdict-badge verdict-${escapeHtml(res.decision)}">${escapeHtml(res.badge)}</span>
      </div>
      <p class="kb-summary"><strong>Result Shown to User:</strong> ${escapeHtml(res.shortAnswer)}</p>
      <p class="kb-meta"><strong>Gate Evaluation:</strong> ${escapeHtml(res.gateReasons.join(" | "))}</p>
    `;
  });

  // Metrics & Copilot Prompt Spec
  function renderMetricsAndSpec() {
    const m = state.metrics;
    const verifiedShare =
      m.totalQueries > 0
        ? `${Math.round(((m.verifiedCount - m.disputedCount) / m.totalQueries) * 100)}%`
        : "100% (Baseline)";
    const avgLatency =
      m.latenciesMs.length > 0
        ? `${Math.round(m.latenciesMs.reduce((a, b) => a + b, 0) / m.latenciesMs.length)} ms`
        : "< 25 ms";

    metricsCardsEl.innerHTML = `
      <div class="metric-card">
        <div class="metric-label">Answers Verified Matching Notice</div>
        <div class="metric-value">${escapeHtml(verifiedShare)}</div>
        <div class="metric-sub">${m.totalQueries} live queries (${m.disputedCount} disputed)</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Avg. Time to Find Correct Answer</div>
        <div class="metric-value">${escapeHtml(avgLatency)}</div>
        <div class="metric-sub">vs ~8–12 min searching notice PDFs</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Sent / Human Check / Blocked</div>
        <div class="metric-value">${m.sentCount} / ${m.humanCheckCount} / ${m.blockedCount}</div>
        <div class="metric-sub">Safeguard Gate routing breakdown</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Approved Notices &amp; Verified FAQs</div>
        <div class="metric-value">${state.notices.filter((n) => n.status === "approved").length} / ${state.staffFaqs.length}</div>
        <div class="metric-sub">${state.academicCalendar.length} academic calendar milestones</div>
      </div>
    `;

    promptSpecBlockEl.textContent = window.CampusEngine.buildCopilotPrompt(
      "What is the Spring 2026 semester fee amount and payment deadline?",
      [state.notices[0]]
    );
  }

  // Initial render
  noticeDateInput.value = todayIso();
  updateHeaderCounts();
  renderChat();
  renderKnowledgeBase();
  renderStaffPortal();
  renderRequiredTests();
  renderMetricsAndSpec();
})();
