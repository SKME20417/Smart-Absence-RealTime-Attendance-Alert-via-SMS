"use strict";

/**
 * GLOBAL STATE
 */
const state = {
  records: [], // normalized records from sample/uploaded CSV
  lastParsedSms: null, // last SMS-based absence record
};

/**
 * SAMPLE DATA (used by "Load Sample Data")
 * This simulates historical absences + metadata for queues/departments.
 */
const sampleRecords = [
  {
    employee_id: "EMP101",
    employee_name: "Amit Sharma",
    department: "Health Insurance",
    queue: "Claims",
    skill_group: "Claims_L1",
    shift_start: "2025-12-10T09:00",
    shift_end: "2025-12-10T18:00",
    scheduled_hours: 9,
    absence_date: "2025-12-10",
    is_absent: 1,
    absence_reason_text: "Not feeling well high fever",
    sms_text:
      "Hi this is EMP101 I am not feeling well today and have high fever. Wont be able to join my shift.",
    channel: "SMS",
  },
  {
    employee_id: "EMP102",
    employee_name: "Priya Verma",
    department: "Health Insurance",
    queue: "Customer Service",
    skill_group: "Voice_L1",
    shift_start: "2025-12-10T13:00",
    shift_end: "2025-12-10T22:00",
    scheduled_hours: 9,
    absence_date: "2025-12-10",
    is_absent: 1,
    absence_reason_text: "Family emergency at home",
    sms_text: "EMP102 here. Cant join my 1 PM shift due to a family emergency at home.",
    channel: "SMS",
  },
  {
    employee_id: "EMP103",
    employee_name: "Rahul Mehta",
    department: "Life Insurance",
    queue: "Renewals",
    skill_group: "Renewals_L2",
    shift_start: "2025-12-09T09:00",
    shift_end: "2025-12-09T18:00",
    scheduled_hours: 9,
    absence_date: "2025-12-09",
    is_absent: 1,
    absence_reason_text: "Stress and mental health",
    sms_text: "Hi I need a mental health break today. Wont be able to log in.",
    channel: "SMS",
  },
  {
    employee_id: "EMP104",
    employee_name: "Neha Singh",
    department: "P&C Insurance",
    queue: "Billing",
    skill_group: "Billing_L1",
    shift_start: "2025-12-08T10:00",
    shift_end: "2025-12-08T19:00",
    scheduled_hours: 9,
    absence_date: "2025-12-08",
    is_absent: 1,
    absence_reason_text: "Medical appointment with doctor",
    sms_text: "I have a doctors appointment today and will not be able to attend my shift.",
    channel: "SMS",
  },
  {
    employee_id: "EMP105",
    employee_name: "Rohan Gupta",
    department: "Health Insurance",
    queue: "Customer Service",
    skill_group: "Voice_L1",
    shift_start: "2025-12-07T09:00",
    shift_end: "2025-12-07T18:00",
    scheduled_hours: 9,
    absence_date: "2025-12-07",
    is_absent: 0,
    absence_reason_text: "",
    sms_text: "",
    channel: "SMS",
  },
  {
    employee_id: "EMP106",
    employee_name: "Anjali Nair",
    department: "Life Insurance",
    queue: "Claims",
    skill_group: "Claims_L2",
    shift_start: "2025-12-06T09:00",
    shift_end: "2025-12-06T18:00",
    scheduled_hours: 9,
    absence_date: "2025-12-06",
    is_absent: 1,
    absence_reason_text: "Food poisoning",
    sms_text: "Im down with food poisoning and wont join today.",
    channel: "SMS",
  },
  {
    employee_id: "EMP107",
    employee_name: "Kiran Rao",
    department: "P&C Insurance",
    queue: "Billing",
    skill_group: "Billing_L1",
    shift_start: "2025-12-05T13:00",
    shift_end: "2025-12-05T22:00",
    scheduled_hours: 9,
    absence_date: "2025-12-05",
    is_absent: 1,
    absence_reason_text: "Family function outside town",
    sms_text:
      "Need to attend a family function outside town and not available for the evening shift.",
    channel: "SMS",
  },
  {
    employee_id: "EMP108",
    employee_name: "Sneha Kulkarni",
    department: "Health Insurance",
    queue: "Customer Service",
    skill_group: "Chat_L1",
    shift_start: "2025-12-04T09:00",
    shift_end: "2025-12-04T18:00",
    scheduled_hours: 9,
    absence_date: "2025-12-04",
    is_absent: 1,
    absence_reason_text: "Cold and headache",
    sms_text: "Feeling unwell with cold and headache. Wont join today.",
    channel: "SMS",
  },
  {
    employee_id: "EMP109",
    employee_name: "Vikram Singh",
    department: "Health Insurance",
    queue: "Claims",
    skill_group: "Claims_L1",
    shift_start: "2025-12-03T09:00",
    shift_end: "2025-12-03T18:00",
    scheduled_hours: 9,
    absence_date: "2025-12-03",
    is_absent: 0,
    absence_reason_text: "",
    sms_text: "",
    channel: "SMS",
  },
  {
    employee_id: "EMP110",
    employee_name: "Alok Jain",
    department: "Life Insurance",
    queue: "Renewals",
    skill_group: "Renewals_L1",
    shift_start: "2025-12-02T09:00",
    shift_end: "2025-12-02T18:00",
    scheduled_hours: 9,
    absence_date: "2025-12-02",
    is_absent: 1,
    absence_reason_text: "Stress and burnout",
    sms_text: "Feeling very stressed and need a day off.",
    channel: "SMS",
  },
];

/**
 * UTILITIES
 */
function $(selector) {
  return document.querySelector(selector);
}

function createEl(tag, opts = {}) {
  const el = document.createElement(tag);
  if (opts.className) el.className = opts.className;
  if (opts.text) el.textContent = opts.text;
  return el;
}

function formatPercent(value) {
  if (isNaN(value)) return "–";
  return `${value.toFixed(0)}%`;
}

/**
 * TAB NAVIGATION
 */
function setupNavigation() {
  const tabs = document.querySelectorAll(".nav-tab");
  const sections = document.querySelectorAll(".section");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const target = tab.getAttribute("data-section");
      sections.forEach((sec) => {
        sec.id === target
          ? sec.classList.add("section-active")
          : sec.classList.remove("section-active");
      });
    });
  });
}

/**
 * DATA LOADING
 */
function loadSampleData() {
  state.records = sampleRecords.map((r) => ({ ...r }));
  state.lastParsedSms = null;
  $("#uploadStatus").textContent = "Sample data loaded.";
  $("#dataSummary").textContent = `${state.records.length} records loaded from sample dataset.`;
  refreshAllViews();
}

function parseCsvText(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const header = lines[0].split(",").map((h) => h.trim());
  const records = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",").map((p) => p.trim());
    if (!parts.length || parts.length !== header.length) continue;
    const row = {};
    header.forEach((h, idx) => {
      row[h] = parts[idx];
    });

    records.push({
      employee_id: row.employee_id || "",
      employee_name: row.employee_name || "",
      department: row.department || "",
      queue: row.queue || "",
      skill_group: row.skill_group || "",
      shift_start: row.shift_start || "",
      shift_end: row.shift_end || "",
      scheduled_hours: Number(row.scheduled_hours || 0),
      absence_date: row.absence_date || "",
      is_absent: Number(row.is_absent || 0),
      absence_reason_text: row.absence_reason_text || "",
      sms_text: row.sms_text || "",
      channel: row.channel || "SMS",
    });
  }

  return records;
}

function setupCsvUpload() {
  const input = $("#csvUpload");
  input.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target.result;
        const records = parseCsvText(text);
        if (!records.length) {
          $("#uploadStatus").textContent = "CSV parsed but no valid records.";
          return;
        }
        state.records = records;
        state.lastParsedSms = null;
        $("#uploadStatus").textContent = `Loaded ${records.length} records from CSV.`;
        $("#dataSummary").textContent = `${records.length} records loaded from uploaded dataset.`;
        refreshAllViews();
      } catch (err) {
        console.error(err);
        $("#uploadStatus").textContent = "Error parsing CSV.";
      }
    };
    reader.readAsText(file);
  });
}

/**
 * AI / NLP ENGINE (SIMULATED)
 */

function classifyReasonCategory(text) {
  if (!text) return "Other";
  const lower = text.toLowerCase();
  if (/(fever|flu|cold|doctor|sick|unwell|food poisoning|covid|appointment)/.test(lower)) {
    return "Medical";
  }
  if (/(family|emergency|function|relative|marriage|ceremony)/.test(lower)) {
    return "Family Emergency";
  }
  if (/(stress|mental|burnout|anxiety|overwhelmed)/.test(lower)) {
    return "Mental Health";
  }
  return "Other";
}

function analyzeSentiment(text) {
  if (!text) return "Neutral";

  const lower = text.toLowerCase();
  const negativeWords = [
    "not feeling well",
    "sick",
    "fever",
    "pain",
    "stress",
    "burnout",
    "emergency",
    "cant join",
    "can't join",
    "wont join",
    "won't join",
    "tired",
    "unwell",
  ];
  const positiveWords = ["thanks", "thank you", "appreciate", "sorry"];

  let score = 0;
  negativeWords.forEach((w) => {
    if (lower.includes(w)) score -= 1;
  });
  positiveWords.forEach((w) => {
    if (lower.includes(w)) score += 1;
  });

  if (score <= -2) return "Highly Negative";
  if (score === -1) return "Negative";
  if (score === 0) return "Neutral";
  if (score === 1) return "Positive";
  return "Highly Positive";
}

function extractEmployeeId(text) {
  if (!text) return "";
  const patterns = [
    /(emp|id)\s*[-:]?\s*(\d{2,6})/i,
    /\b(\d{3,6})\b/,
  ];
  for (const p of patterns) {
    const match = text.match(p);
    if (match) {
      const idNum = match[2] || match[1];
      return idNum.toString().startsWith("EMP") ? idNum : `EMP${idNum}`;
    }
  }
  return "";
}

function parseSmsToAbsence(smsText, receivedAt, channel) {
  const employee_id = extractEmployeeId(smsText);
  const reasonCategory = classifyReasonCategory(smsText);
  const sentiment = analyzeSentiment(smsText);

  let absence_date = "";
  if (receivedAt) {
    absence_date = receivedAt.slice(0, 10);
  }

  const matchedRecord =
    employee_id &&
    state.records.find(
      (r) => r.employee_id === employee_id && (!absence_date || r.absence_date === absence_date)
    );

  const employee_name = matchedRecord ? matchedRecord.employee_name : "";
  const department = matchedRecord ? matchedRecord.department : "";
  const queue = matchedRecord ? matchedRecord.queue : "";
  const skill_group = matchedRecord ? matchedRecord.skill_group : "";

  return {
    employee_id,
    employee_name,
    department,
    queue,
    skill_group,
    absence_date,
    reasonCategory,
    sentiment,
    channel,
    smsText,
    receivedAt,
  };
}

/**
 * DASHBOARD RENDERING
 */

function computeKpis(records) {
  const uniqueEmpIds = new Set(records.map((r) => r.employee_id));
  const today = new Date().toISOString().slice(0, 10);
  const absToday = records.filter(
    (r) => r.is_absent === 1 && r.absence_date === today
  ).length;

  const totalAbsences = records.filter((r) => r.is_absent === 1).length;
  const totalRecords = records.length || 1;
  const absenceRate = (totalAbsences / totalRecords) * 100;

  let riskLabel = "Low";
  let riskPillText = "Low Risk – Normal operations";
  if (absenceRate > 25) {
    riskLabel = "High";
    riskPillText = "High Risk – Heavy absenteeism across dataset";
  } else if (absenceRate > 15) {
    riskLabel = "Medium";
    riskPillText = "Medium Risk – Monitor staffing closely";
  }

  return {
    totalEmployees: uniqueEmpIds.size,
    absencesToday: absToday,
    riskLabel,
    riskPillText,
  };
}

function renderKpis() {
  const records = state.records;
  if (!records.length) {
    $("#kpiTotalEmployees").textContent = "–";
    $("#kpiAbsencesToday").textContent = "–";
    $("#kpiRiskSignal").textContent = "–";
    $("#kpiRiskPill").textContent = "No data";
    return;
  }

  const kpis = computeKpis(records);
  $("#kpiTotalEmployees").textContent = kpis.totalEmployees || "0";
  $("#kpiAbsencesToday").textContent = kpis.absencesToday || "0";
  $("#kpiRiskSignal").textContent = kpis.riskLabel + " Risk";
  $("#kpiRiskPill").textContent = kpis.riskPillText;
}

function buildQueueAggregates(records) {
  const requiredStaffDefaults = {
    Claims: 25,
    "Customer Service": 35,
    Billing: 15,
    Renewals: 20,
  };

  const grouped = {};
  records.forEach((r) => {
    const key = `${r.queue}__${r.skill_group || ""}__${r.department || ""}`;
    if (!grouped[key]) {
      grouped[key] = {
        queue: r.queue || "Unknown",
        skill_group: r.skill_group || "Unknown",
        department: r.department || "Unknown",
        requiredStaff: requiredStaffDefaults[r.queue] || 20,
        availableStaff: 0,
        absentCount: 0,
      };
    }
    const g = grouped[key];
    if (r.is_absent === 1) {
      g.absentCount += 1;
    } else {
      g.availableStaff += 1;
    }
  });

  Object.values(grouped).forEach((g) => {
    if (g.availableStaff === 0) {
      const diff = g.requiredStaff - g.absentCount;
      g.availableStaff = diff > 0 ? diff : 0;
    }
  });

  return Object.values(grouped);
}

function classifySlaRisk(coverage) {
  if (coverage >= 95) return { label: "Low", color: "#059669" };
  if (coverage >= 85) return { label: "Medium", color: "#d97706" };
  return { label: "High", color: "#b91c1c" };
}

function renderQueueImpact() {
  const tbody = $("#queueImpactTable tbody");
  tbody.innerHTML = "";

  if (!state.records.length) {
    const tr = createEl("tr");
    const td = createEl("td", { text: "Load data to view queue impact." });
    td.colSpan = 7;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  const aggregates = buildQueueAggregates(state.records);
  aggregates.forEach((g) => {
    const coverage = g.requiredStaff ? (g.availableStaff / g.requiredStaff) * 100 : 0;
    const risk = classifySlaRisk(coverage);

    const tr = createEl("tr");
    tr.appendChild(createEl("td", { text: g.queue }));
    tr.appendChild(createEl("td", { text: g.skill_group }));
    tr.appendChild(createEl("td", { text: g.department }));
    tr.appendChild(createEl("td", { text: g.requiredStaff.toString() }));
    tr.appendChild(createEl("td", { text: g.availableStaff.toString() }));
    tr.appendChild(createEl("td", { text: formatPercent(coverage) }));

    const riskTd = createEl("td");
    const pill = createEl("span");
    pill.textContent = risk.label;
    pill.style.padding = "2px 8px";
    pill.style.borderRadius = "999px";
    pill.style.fontSize = "0.7rem";
    pill.style.color = "#ffffff";
    pill.style.background = risk.color;
    riskTd.appendChild(pill);
    tr.appendChild(riskTd);

    tbody.appendChild(tr);
  });
}

function renderRecentAbsences() {
  const tbody = $("#recentAbsenceTable tbody");
  tbody.innerHTML = "";

  const absences = state.records.filter((r) => r.is_absent === 1);
  if (!absences.length) {
    const tr = createEl("tr");
    const td = createEl("td", { text: "No absence records available." });
    td.colSpan = 7;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  absences.slice(-10).forEach((r) => {
    const reasonCategory = classifyReasonCategory(r.absence_reason_text);
    const sentiment = analyzeSentiment(r.sms_text || r.absence_reason_text);

    const tr = createEl("tr");
    tr.appendChild(createEl("td", { text: r.employee_id }));
    tr.appendChild(createEl("td", { text: r.employee_name }));
    tr.appendChild(createEl("td", { text: r.department }));
    tr.appendChild(createEl("td", { text: reasonCategory }));
    tr.appendChild(createEl("td", { text: sentiment }));
    tr.appendChild(createEl("td", { text: r.channel || "SMS" }));
    tr.appendChild(createEl("td", { text: r.absence_date || "-" }));
    tbody.appendChild(tr);
  });
}

/**
 * AI WFM SUGGESTIONS
 */
function renderSuggestions() {
  const list = $("#suggestionsList");
  list.innerHTML = "";

  if (!state.records.length) {
    const li = createEl("li", {
      text: "Load sample data or upload your own dataset to see AI-driven WFM optimization suggestions.",
    });
    li.className = "suggestion-placeholder";
    list.appendChild(li);
    return;
  }

  const aggregates = buildQueueAggregates(state.records).sort((a, b) => {
    const covA = a.requiredStaff ? a.availableStaff / a.requiredStaff : 0;
    const covB = b.requiredStaff ? b.availableStaff / b.requiredStaff : 0;
    return covA - covB;
  });

  const top = aggregates.slice(0, 3);
  if (!top.length) return;

  top.forEach((g) => {
    const coverage = g.requiredStaff ? (g.availableStaff / g.requiredStaff) * 100 : 0;
    const risk = classifySlaRisk(coverage);
    const li = createEl("li");
    li.innerHTML = `
      <strong>${g.queue} – ${g.skill_group}</strong><br />
      Coverage: <strong>${formatPercent(coverage)}</strong> (${risk.label} SLA risk).<br />
      Recommendation: 
      ${
        coverage < 85
          ? "Trigger overtime or move 1–2 multi-skilled agents from lower-risk queues. Consider deferring non-critical back-office work."
          : coverage < 95
          ? "Monitor intraday volume; queue is slightly under-covered. Keep 1–2 backup agents on standby."
          : "Coverage is healthy. This queue can supply 1 agent to support high-risk queues if needed."
      }
    `;
    list.appendChild(li);
  });
}

/**
 * ANALYTICS & CHARTS
 */
function countByDayOfWeek(records) {
  const map = {
    Sun: 0,
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
  };

  records
    .filter((r) => r.is_absent === 1 && r.absence_date)
    .forEach((r) => {
      const d = new Date(r.absence_date);
      if (isNaN(d)) return;
      const idx = d.getDay();
      const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      map[labels[idx]] += 1;
    });

  return map;
}

function renderDowChart() {
  const container = $("#dowChart");
  container.innerHTML = "";

  if (!state.records.length) {
    container.textContent = "Load data to view day-of-week absence pattern.";
    return;
  }

  const counts = countByDayOfWeek(state.records);
  const maxVal = Math.max(...Object.values(counts), 1);

  Object.entries(counts).forEach(([day, count]) => {
    const bar = createEl("div", { className: "chart-bar" });
    const value = createEl("div", { className: "chart-bar-value", text: count.toString() });
    const fill = createEl("div", { className: "chart-bar-fill" });
    fill.style.height = `${(count / maxVal) * 100 || 5}%`;
    const label = createEl("div", { className: "chart-bar-label", text: day });
    bar.appendChild(value);
    bar.appendChild(fill);
    bar.appendChild(label);
    container.appendChild(bar);
  });
}

function countByReason(records) {
  const map = {
    Medical: 0,
    "Family Emergency": 0,
    "Mental Health": 0,
    Other: 0,
  };

  records
    .filter((r) => r.is_absent === 1)
    .forEach((r) => {
      const cat = classifyReasonCategory(r.absence_reason_text);
      map[cat] = (map[cat] || 0) + 1;
    });

  return map;
}

function renderReasonChart() {
  const container = $("#reasonChart");
  container.innerHTML = "";

  if (!state.records.length) {
    container.textContent = "Load data to view reason distribution.";
    return;
  }

  const counts = countByReason(state.records);
  const maxVal = Math.max(...Object.values(counts), 1);

  Object.entries(counts).forEach(([reason, count]) => {
    const bar = createEl("div", { className: "chart-bar" });
    const value = createEl("div", { className: "chart-bar-value", text: count.toString() });
    const fill = createEl("div", { className: "chart-bar-fill" });
    fill.style.height = `${(count / maxVal) * 100 || 5}%`;
    const label = createEl("div", { className: "chart-bar-label", text: reason });
    bar.appendChild(value);
    bar.appendChild(fill);
    bar.appendChild(label);
    container.appendChild(bar);
  });
}

function renderAiInsights() {
  const list = $("#aiInsightsList");
  list.innerHTML = "";

  if (!state.records.length) {
    const li = createEl("li", {
      text: "No dataset loaded. Load sample data or upload your own to see AI-style insights.",
    });
    list.appendChild(li);
    return;
  }

  const totalAbsences = state.records.filter((r) => r.is_absent === 1).length;
  const totalRecords = state.records.length || 1;
  const rate = (totalAbsences / totalRecords) * 100;

  const byReason = countByReason(state.records);

  const li1 = createEl("li");
  li1.textContent = `Overall absence rate across dataset is approximately ${rate.toFixed(
    1
  )}%. WFM should use this as a baseline for forecasting and buffer planning.`;
  list.appendChild(li1);

  const sortedReasons = Object.entries(byReason).sort((a, b) => b[1] - a[1]);
  if (sortedReasons[0]) {
    const [topReason, count] = sortedReasons[0];
    const li2 = createEl("li");
    li2.textContent = `${topReason} is the most common absence category (${count} records). Consider targeted programs for this pattern.`;
    list.appendChild(li2);
  }

  const dow = countByDayOfWeek(state.records);
  const peakDay = Object.entries(dow).sort((a, b) => b[1] - a[1])[0];
  if (peakDay) {
    const [day, cnt] = peakDay;
    const li3 = createEl("li");
    li3.textContent = `Peak absenteeism appears on ${day} (${cnt} cases). WFM can pre-plan higher buffer staffing on this day.`;
    list.appendChild(li3);
  }

  const li4 = createEl("li");
  li4.textContent =
    "These insights can feed into a more advanced ML model for forecasting staffing needs by department, queue, and skill group.";
  list.appendChild(li4);
}

/**
 * SMS ENGINE UI BINDING
 */
function setupSmsEngine() {
  const btn = $("#runNlpBtn");
  btn.addEventListener("click", () => {
    const smsText = $("#smsInput").value.trim();
    const receivedAt =
      $("#smsReceivedAt").value || new Date().toISOString().slice(0, 16);
    const channel = $("#smsChannel").value;

    if (!smsText) {
      $("#smsStatus").textContent = "Please enter SMS text.";
      return;
    }

    const abs = parseSmsToAbsence(smsText, receivedAt, channel);
    state.lastParsedSms = abs;
    $("#smsStatus").textContent = "AI parsing completed.";

    renderSmsInterpretation();
    renderEmailPreview();
    updateDatasetWithSms(abs);
    renderSmsImpact(abs);
    refreshDashboardOnly();
  });
}

function renderSmsInterpretation() {
  const abs = state.lastParsedSms;
  if (!abs) return;

  $("#aiEmpId").textContent = abs.employee_id || "Not detected";
  $("#aiEmpName").textContent = abs.employee_name || "Not mapped (new or unknown employee)";
  $("#aiReasonCategory").textContent = abs.reasonCategory;
  $("#aiSentiment").textContent = abs.sentiment;
  $("#aiAbsenceDate").textContent = abs.absence_date || "Derived from timestamp";
  $("#aiChannel").textContent = abs.channel || "SMS";

  $("#normEmpId").textContent = abs.employee_id || "Unknown";
  $("#normType").textContent = "Unplanned Absence";
  $("#normReason").textContent = abs.reasonCategory;
  $("#normSentiment").textContent = abs.sentiment;
  $("#normTimestamp").textContent = abs.receivedAt || "-";
}

function renderEmailPreview() {
  const abs = state.lastParsedSms;
  if (!abs) return;

  const empLabel = abs.employee_id || "Unknown ID";
  const dateLabel = abs.absence_date || abs.receivedAt?.slice(0, 10) || "Unknown Date";

  const subject = `[ABSENCE ALERT] – ${empLabel} – ${dateLabel}`;
  const body = `
Dear WFM & Supervisor,

This is an automated absence notification generated by the Smart Absence AI engine.

Employee ID : ${empLabel}
Employee Name : ${abs.employee_name || "Not mapped"}
Department : ${abs.department || "Unknown"}
Queue / Skill : ${abs.queue || "Unknown"} / ${abs.skill_group || "Unknown"}

Absence Type : Unplanned
Reason Category : ${abs.reasonCategory}
Sentiment : ${abs.sentiment}
Channel : ${abs.channel || "SMS"}
Received At : ${abs.receivedAt || "-"}

Raw Message:
"${abs.smsText}"

Action:
- Please review the impact on staffing and SLAs.
- Consider backup staffing, overtime, or queue rebalancing as needed.

Regards,
Smart Absence – AI Attendance Engine
  `.trim();

  $("#emailSubject").textContent = subject;
  $("#emailBody").textContent = body;
}

/**
 * Once an SMS is parsed, push / update into dataset to keep dashboard and analytics aligned.
 */
function updateDatasetWithSms(abs) {
  if (!abs.employee_id || !abs.absence_date) return;

  const existing = state.records.find(
    (r) => r.employee_id === abs.employee_id && r.absence_date === abs.absence_date
  );
  if (existing) {
    existing.is_absent = 1;
    existing.absence_reason_text = abs.smsText;
    existing.sms_text = abs.smsText;
    existing.channel = abs.channel || "SMS";
  } else {
    state.records.push({
      employee_id: abs.employee_id,
      employee_name: abs.employee_name || "",
      department: abs.department || "Unknown",
      queue: abs.queue || "Unknown",
      skill_group: abs.skill_group || "Unknown",
      shift_start: abs.absence_date + "T09:00",
      shift_end: abs.absence_date + "T18:00",
      scheduled_hours: 9,
      absence_date: abs.absence_date,
      is_absent: 1,
      absence_reason_text: abs.smsText,
      sms_text: abs.smsText,
      channel: abs.channel || "SMS",
    });
    $("#dataSummary").textContent = `${state.records.length} records (including latest SMS) in dataset.`;
  }
}

/**
 * PER-SMS IMPACT SIMULATION
 */
function renderSmsImpact(abs) {
  const aggregates = buildQueueAggregates(state.records);
  let impacted = aggregates.find(
    (g) => g.queue === abs.queue && g.skill_group === abs.skill_group
  );
  if (!impacted && aggregates.length) {
    impacted = aggregates[0];
  }

  if (!impacted) {
    $("#impactQueue").textContent = "Unknown";
    $("#impactCoverage").textContent = "–";
    $("#impactRisk").textContent = "–";
    $("#impactRecommendation").textContent =
      "Unable to compute impact because the SMS could not be mapped to any queue in the dataset.";
    return;
  }

  const coverage = impacted.requiredStaff
    ? (impacted.availableStaff / impacted.requiredStaff) * 100
    : 0;
  const risk = classifySlaRisk(coverage);

  $("#impactQueue").textContent = `${impacted.queue} – ${impacted.skill_group}`;
  $("#impactCoverage").textContent = formatPercent(coverage);
  $("#impactRisk").textContent = `${risk.label} SLA Risk`;

  const rec =
    coverage < 85
      ? "High SLA risk detected. Suggest moving at least 1 multi-skilled FTE into this queue immediately, and trigger overtime for peak intervals."
      : coverage < 95
      ? "Moderate impact. Monitor live volumes and consider short-term cross-skilling or split shifts."
      : "Minimal impact. Current coverage is sufficient; no immediate action required.";
  $("#impactRecommendation").textContent = rec;
}

/**
 * REFRESH HELPERS
 */
function refreshDashboardOnly() {
  renderKpis();
  renderQueueImpact();
  renderRecentAbsences();
  renderSuggestions();
}

function refreshAnalytics() {
  renderDowChart();
  renderReasonChart();
  renderAiInsights();
}

function refreshAllViews() {
  refreshDashboardOnly();
  refreshAnalytics();
}

/**
 * INIT
 */
document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupCsvUpload();
  setupSmsEngine();

  // Set default datetime-local value to "now" for SMS
  const now = new Date();
  const isoLocal = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  const smsReceivedAt = document.getElementById("smsReceivedAt");
  if (smsReceivedAt) smsReceivedAt.value = isoLocal;

  // Bind sample data button
  const sampleBtn = $("#loadSampleBtn");
  sampleBtn.addEventListener("click", loadSampleData);
});
