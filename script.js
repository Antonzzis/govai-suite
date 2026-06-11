const STORAGE_KEY = "ai-governance-policy-studio-v2";
const MODULE_KEY = "ai-governance-policy-studio-module";



const steps = [
  {
    title: "Organisation Context",
    copy: "Establish the legal, operational, and organisational context for the policy."
  },
  {
    title: "AI Usage Description",
    copy: "Describe the toolset, use cases, and deployment footprint."
  },
  {
    title: "Data & Risk Inputs",
    copy: "Define data handling, criticality, and governance exposure."
  },
  {
    title: "Compliance Scope",
    copy: "Set the framework baseline, review expectations, and controls."
  },
  {
    title: "Review & Generate",
    copy: "Confirm inputs, review risk logic, and generate the boardroom policy."
  }
];

const templates = [
  {
    name: "Enterprise Internal Productivity",
    description: "Internal knowledge work, productivity, and drafting support.",
    data: {
      companyName: "Microsoft",
      industry: "Technology",
      companySize: "enterprise",
      region: "United States of America",
      governanceObjective: "Standardise responsible use, improve control visibility, and align governance across business units.",
      aiTools: "Internal knowledge assistant, ChatGPT Enterprise, workflow automation, model APIs",
      purpose: "Internal productivity, drafting, analytics, research support, decision support",
      deploymentModel: "hybrid",
      userBase: "internal",
      dataTypes: "personal",
      riskLevel: "high",
      decisionImpact: "material",
      crossBorder: "global",
      sensitivityNotes: "Includes employee workflows, productivity analytics, and some procurement or operational support signals.",
      frameworkScope: "global",
      oversightLevel: "control",
      auditMaturity: "structured",
      trainingLevel: "role",
      controlPriorities: "Human oversight, vendor due diligence, access control, audit logging, legal review."
    }
  },
  {
    name: "EU Regulated Operations",
    description: "EU-facing operations with stronger data and regulatory focus.",
    data: {
      companyName: "Continental Health Group",
      industry: "Healthcare",
      companySize: "enterprise",
      region: "Germany",
      governanceObjective: "Enable responsible AI deployment while preserving privacy, patient trust, and regulatory defensibility.",
      aiTools: "Clinical summarisation assistant, analytics tooling, approved vendor AI platform",
      purpose: "Summarisation, analytics, workflow support, limited decision support",
      deploymentModel: "vendor",
      userBase: "mixed",
      dataTypes: "sensitive",
      riskLevel: "high",
      decisionImpact: "rights",
      crossBorder: "regional",
      sensitivityNotes: "Potentially includes health data, workforce management, and service quality review.",
      frameworkScope: "eu",
      oversightLevel: "executive",
      auditMaturity: "evidenced",
      trainingLevel: "formal",
      controlPriorities: "DPIA review, human override, audit evidence, data minimisation, legal approval."
    }
  }
];

const SOURCE_LIBRARY = {
  euActOverview: {
    label: "EU AI Act",
    url: "https://eur-lex.europa.eu/eli/reg/2024/1689/oj"
  },
  euArticles: {
    label: "EU AI Act Articles 4, 5, 9, 10, 13, 14, 15, 26",
    url: "https://artificialintelligenceact.eu/article/9/"
  },
  nist: {
    label: "NIST AI RMF 1.0",
    url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-ai-rmf-10"
  },
  nistPlaybook: {
    label: "NIST AI RMF Playbook",
    url: "https://www.nist.gov/itl/ai-risk-management-framework/nist-ai-rmf-playbook"
  },
  nistGenAi: {
    label: "NIST Generative AI Profile",
    url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence"
  },
  iso42001: {
    label: "ISO/IEC 42001",
    url: "https://www.iso.org/standard/81230.html"
  },
  gdpr: {
    label: "GDPR",
    url: "https://eur-lex.europa.eu/eli/reg/2016/679/2016-05-04"
  }
};

let wizardForm = null;
let navLinks = null;
let moduleViews = null;
let stepViews = null;
let wizardSteps = null;
let wizardProgressBar = null;
let stepChip = null;
let workspaceTitle = null;
let workspaceCopy = null;
let nextButton = null;
let backButton = null;
let loadSampleButton = null;
let saveConfigButton = null;
let savePolicyButton = null;
let reviewSummary = null;
let policyCanvas = null;
let analysisLoader = null;
let loaderTitle = null;
let loaderMessage = null;
let riskScoreEl = null;
let riskBandEl = null;
let riskLabelPill = null;
let gaugeFill = null;
let signalCard = null;
let heroScaleLabel = null;
let heroScaleValue = null;
let riskBreakdown = null;
let riskFlags = null;
let frameworkMapping = null;
let templateList = null;
let versionList = null;
let diffPanel = null;
let auditMeta = null;
let criticList = null;
let copyButton = null;
let pdfButton = null;
let riskLibraryModule = null;
let frameworksModule = null;
let auditLogsModule = null;
let settingsModule = null;
let heroGaugeScore = null;

let currentStep = 0;
let currentPolicyText = "";
let currentPolicyTitle = "AI Governance Policy";
let latestGeneratedRecord = null;
let library = loadLibrary();
let currentModule = loadModule();
let outlineObserver = null;

// Set audit session start time
document.addEventListener('DOMContentLoaded', function() {
  // Assign all DOM references now that DOM is ready
  wizardForm = document.getElementById("wizardForm");
  navLinks = [...document.querySelectorAll(".nav-link")];
  moduleViews = [...document.querySelectorAll("[data-module-view]")];
  stepViews = [...document.querySelectorAll(".step-view")];
  wizardSteps = [...document.querySelectorAll(".wizard-step")];
  wizardProgressBar = document.getElementById("wizardProgressBar");
  stepChip = document.getElementById("stepChip");
  workspaceTitle = document.getElementById("workspaceTitle");
  workspaceCopy = document.getElementById("workspaceCopy");
  nextButton = document.getElementById("nextButton");
  backButton = document.getElementById("backButton");
  loadSampleButton = document.getElementById("loadSampleButton");
  saveConfigButton = document.getElementById("saveConfigButton");
  savePolicyButton = document.getElementById("savePolicyButton");
  reviewSummary = document.getElementById("reviewSummary");
  policyCanvas = document.getElementById("policyCanvas");
  analysisLoader = document.getElementById("analysisLoader");
  loaderTitle = document.getElementById("loaderTitle");
  loaderMessage = document.getElementById("loaderMessage");
  riskScoreEl = document.getElementById("riskScore");
  riskBandEl = document.getElementById("riskBand");
  riskLabelPill = document.getElementById("riskLabelPill");
  gaugeFill = document.getElementById("gaugeFill");
  signalCard = document.getElementById("signalCard"); // may be null — hero redesign
  heroScaleLabel = document.getElementById("heroScaleLabel") || { textContent: "" };
  heroScaleValue = document.getElementById("heroScaleValue") || { textContent: "" };
  riskBreakdown = document.getElementById("riskBreakdown");
  riskFlags = document.getElementById("riskFlags");
  frameworkMapping = document.getElementById("frameworkMapping");
  templateList = document.getElementById("templateList");
  versionList = document.getElementById("versionList");
  diffPanel = document.getElementById("diffPanel");
  auditMeta = document.getElementById("auditMeta");
  criticList = document.getElementById("criticList");
  copyButton = document.getElementById("copyButton");
  pdfButton = document.getElementById("pdfButton");
  riskLibraryModule = document.getElementById("riskLibraryModule");
  frameworksModule = document.getElementById("frameworksModule");
  auditLogsModule = document.getElementById("auditLogsModule");
  settingsModule = document.getElementById("settingsModule");
  heroGaugeScore = document.getElementById("heroGaugeScore") || { textContent: "" };

  // Set audit session start time
  var el = document.getElementById('sessionStartTime');
  if (el) el.textContent = new Date().toLocaleTimeString('en-GB', {hour:'2-digit',minute:'2-digit',second:'2-digit'});
  addAuditEntry('Studio session initialised', 'action');

  // Clear stale module state — always start on main wizard view
  localStorage.removeItem(MODULE_KEY);

  // Initialize everything after DOM is ready
  initialize();
  renderGaugeTicks();
  initCommandPalette();
  initStaggeredLoad();
  initRegTimeline();
});

// ─── Staggered Panel Load ──────────────────────────────────────────────────────
function initStaggeredLoad() {
  const panels = document.querySelectorAll(".rail-panel, .workspace-panel, .policy-stage, .hero-band, .topbar");
  panels.forEach((panel, i) => {
    panel.style.opacity = "0";
    panel.style.transform = "translateY(12px)";
    panel.style.transition = "opacity 400ms ease, transform 400ms cubic-bezier(0.22,1,0.36,1)";
    setTimeout(() => {
      panel.style.opacity = "";
      panel.style.transform = "";
    }, 80 + i * 55);
  });
}

// ─── Command Palette ───────────────────────────────────────────────────────────
const CMD_COMMANDS = [
  { label: "Go to Step 1 — Organisation Context",  icon: "→", group: "Navigate", action: () => { setModule("policies"); currentStep = 0; updateWorkflow(); } },
  { label: "Go to Step 2 — AI Usage Description",  icon: "→", group: "Navigate", action: () => { setModule("policies"); currentStep = 1; updateWorkflow(); } },
  { label: "Go to Step 3 — Data & Risk Inputs",    icon: "→", group: "Navigate", action: () => { setModule("policies"); currentStep = 2; updateWorkflow(); } },
  { label: "Go to Step 4 — Compliance Scope",      icon: "→", group: "Navigate", action: () => { setModule("policies"); currentStep = 3; updateWorkflow(); } },
  { label: "Go to Step 5 — Review & Generate",     icon: "→", group: "Navigate", action: () => { setModule("policies"); currentStep = 4; updateWorkflow(); } },
  { label: "Generate Policy",                       icon: "⚡", group: "Actions",  action: () => { if (validateStep(4, false)) generatePolicy(); } },
  { label: "Load Enterprise Sample",                icon: "⊞", group: "Templates", action: () => applyTemplate(templates[0].data, true) },
  { label: "Load EU Regulated Sample",              icon: "⊞", group: "Templates", action: () => applyTemplate(templates[1].data, true) },
  { label: "Save Draft Configuration",              icon: "↓", group: "Actions",  action: () => saveDraftConfig() },
  { label: "Save Generated Policy",                 icon: "↓", group: "Actions",  action: () => saveGeneratedPolicy() },
  { label: "Copy Policy Text",                      icon: "⎘", group: "Actions",  action: () => document.getElementById("copyButton")?.click() },
  { label: "Download Policy PDF",                   icon: "⤓", group: "Actions",  action: () => document.getElementById("pdfButton")?.click() },
  { label: "Open Risk Library",                     icon: "◈", group: "Navigate", action: () => setModule("risk-library") },
  { label: "Open Frameworks",                       icon: "◈", group: "Navigate", action: () => setModule("frameworks") },
  { label: "Open Audit Logs",                       icon: "◈", group: "Navigate", action: () => setModule("audit-logs") },
  { label: "Open Settings",                         icon: "◈", group: "Navigate", action: () => setModule("settings") },
];

let cmdOpen = false;
let cmdSelected = 0;
let cmdFiltered = [...CMD_COMMANDS];

function initCommandPalette() {
  const trigger   = document.getElementById("cmdTrigger");
  const overlay   = document.getElementById("cmdOverlay");
  const backdrop  = document.getElementById("cmdBackdrop");
  const input     = document.getElementById("cmdInput");
  const results   = document.getElementById("cmdResults");

  if (!overlay) return;

  trigger?.addEventListener("click", openCmd);
  backdrop?.addEventListener("click", closeCmd);

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      cmdOpen ? closeCmd() : openCmd();
      return;
    }
    if (!cmdOpen) return;
    if (e.key === "Escape") { closeCmd(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); moveCmdSelection(1); }
    if (e.key === "ArrowUp")   { e.preventDefault(); moveCmdSelection(-1); }
    if (e.key === "Enter")     { e.preventDefault(); executeCmdSelected(); }
  });

  input?.addEventListener("input", () => {
    const q = input.value.toLowerCase().trim();
    cmdFiltered = q
      ? CMD_COMMANDS.filter(c => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q))
      : [...CMD_COMMANDS];
    cmdSelected = 0;
    renderCmdResults(results);
  });
}

function openCmd() {
  const overlay = document.getElementById("cmdOverlay");
  const input   = document.getElementById("cmdInput");
  const results = document.getElementById("cmdResults");
  if (!overlay) return;
  cmdOpen = true;
  cmdFiltered = [...CMD_COMMANDS];
  cmdSelected = 0;
  overlay.classList.remove("hidden");
  requestAnimationFrame(() => overlay.classList.add("cmd-visible"));
  setTimeout(() => input?.focus(), 60);
  renderCmdResults(results);
}

function closeCmd() {
  const overlay = document.getElementById("cmdOverlay");
  const input   = document.getElementById("cmdInput");
  if (!overlay) return;
  cmdOpen = false;
  overlay.classList.remove("cmd-visible");
  setTimeout(() => overlay.classList.add("hidden"), 180);
  if (input) input.value = "";
  cmdFiltered = [...CMD_COMMANDS];
}

function moveCmdSelection(dir) {
  cmdSelected = Math.max(0, Math.min(cmdFiltered.length - 1, cmdSelected + dir));
  renderCmdResults(document.getElementById("cmdResults"));
}

function executeCmdSelected() {
  const cmd = cmdFiltered[cmdSelected];
  if (cmd) { closeCmd(); setTimeout(() => cmd.action(), 80); }
}

function renderCmdResults(container) {
  if (!container) return;
  if (!cmdFiltered.length) {
    container.innerHTML = `<div class="cmd-empty">No commands match</div>`;
    return;
  }

  let html = "";
  let lastGroup = "";
  cmdFiltered.forEach((cmd, i) => {
    if (cmd.group !== lastGroup) {
      html += `<div class="cmd-group-label">${escapeHtml(cmd.group)}</div>`;
      lastGroup = cmd.group;
    }
    html += `
      <div class="cmd-item ${i === cmdSelected ? "selected" : ""}" data-cmd-index="${i}" role="option" aria-selected="${i === cmdSelected}">
        <span class="cmd-item-icon">${escapeHtml(cmd.icon)}</span>
        <span class="cmd-item-label">${escapeHtml(cmd.label)}</span>
        <kbd class="cmd-item-hint">${escapeHtml(cmd.group)}</kbd>
      </div>
    `;
  });

  container.innerHTML = html;
  container.querySelectorAll("[data-cmd-index]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cmdSelected = Number(el.dataset.cmdIndex);
      renderCmdResults(container);
    });
    el.addEventListener("click", executeCmdSelected);
  });

  // Scroll selected into view
  const selected = container.querySelector(".cmd-item.selected");
  selected?.scrollIntoView({ block: "nearest" });
}

// ─── Generation Stream Overlay ────────────────────────────────────────────────
function showGenStream() {
  const overlay = document.getElementById("genStreamOverlay");
  const stepsEl = document.getElementById("genStreamSteps");
  const textEl  = document.getElementById("genStreamText");
  if (!overlay) return;
  if (stepsEl) stepsEl.innerHTML = "";
  if (textEl)  textEl.textContent = "";
  overlay.classList.remove("hidden");
  requestAnimationFrame(() => overlay.classList.add("gen-visible"));
}

function hideGenStream() {
  const overlay = document.getElementById("genStreamOverlay");
  if (!overlay) return;
  overlay.classList.remove("gen-visible");
  setTimeout(() => overlay.classList.add("hidden"), 320);
}

function addGenStreamStep(label, index, total) {
  const stepsEl = document.getElementById("genStreamSteps");
  if (!stepsEl) return;
  const div = document.createElement("div");
  div.className = "gen-step gen-step-active";
  div.id = `genStep${index}`;
  div.innerHTML = `
    <div class="gen-step-dot"></div>
    <span>${escapeHtml(label)}</span>
    <span class="gen-step-frac">${index + 1}/${total}</span>
  `;
  stepsEl.appendChild(div);
  div.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function completeGenStreamStep(index) {
  const div = document.getElementById(`genStep${index}`);
  if (!div) return;
  div.classList.remove("gen-step-active");
  div.classList.add("gen-step-done");
  div.querySelector(".gen-step-dot").innerHTML = `<svg width="10" height="10" viewBox="0 0 10 10"><polyline points="1.5 5.5 4 8 8.5 2.5" fill="none" stroke="rgba(58,158,114,0.9)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function streamToGenPanel(text) {
  const textEl = document.getElementById("genStreamText");
  if (!textEl || !text) return;
  textEl.textContent = "";
  let i = 0;
  const interval = setInterval(() => {
    textEl.textContent += text[i] || "";
    i++;
    if (i >= text.length) clearInterval(interval);
  }, 8);
}

function renderGaugeTicks() {
  const tickGroup = document.getElementById("gaugeTicks");
  if (!tickGroup) return;
  tickGroup.innerHTML = "";
  // cx=120, cy=140, r=95. Arc starts 170°, sweeps 200° to 370°
  const cx = 120, cy = 140, outerR = 103, innerMajor = 90, innerMinor = 97;
  const startDeg = 170, sweepDeg = 200, majorCount = 10;
  for (let i = 0; i <= majorCount; i++) {
    const frac = i / majorCount;
    const rad = (startDeg + frac * sweepDeg) * Math.PI / 180;
    const isMajor = (i % 5 === 0);
    const innerR = isMajor ? innerMajor : innerMinor;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", (cx + outerR * Math.cos(rad)).toFixed(2));
    line.setAttribute("y1", (cy + outerR * Math.sin(rad)).toFixed(2));
    line.setAttribute("x2", (cx + innerR * Math.cos(rad)).toFixed(2));
    line.setAttribute("y2", (cy + innerR * Math.sin(rad)).toFixed(2));
    line.setAttribute("stroke-width", isMajor ? "1.4" : "0.7");
    line.setAttribute("stroke", isMajor ? "rgba(196,169,118,0.62)" : "rgba(196,169,118,0.26)");
    line.setAttribute("stroke-linecap", "round");
    tickGroup.appendChild(line);
  }
  for (let i = 1; i < 50; i++) {
    if (i % 5 === 0) continue;
    const rad = (startDeg + (i / 50) * sweepDeg) * Math.PI / 180;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", (cx + outerR * Math.cos(rad)).toFixed(2));
    line.setAttribute("y1", (cy + outerR * Math.sin(rad)).toFixed(2));
    line.setAttribute("x2", (cx + 100 * Math.cos(rad)).toFixed(2));
    line.setAttribute("y2", (cy + 100 * Math.sin(rad)).toFixed(2));
    line.setAttribute("stroke-width", "0.4");
    line.setAttribute("stroke", "rgba(196,169,118,0.14)");
    line.setAttribute("stroke-linecap", "round");
    tickGroup.appendChild(line);
  }
}

function initialize() {
  renderTemplates();
  renderSystemModules();
  bindFormInputs();
  bindEvents();
  applyTemplate(templates[0].data, false);
  setModule(currentModule);
  updateHeroScale(0, "Low");
  updateWorkflow();
  updateInsights();
  renderLibrary();
  renderEmptyAudit();
}

function bindFormInputs() {
  if (!wizardForm) return;
  wizardForm.querySelectorAll("input, select, textarea").forEach((field) => {
    field.addEventListener("input", () => {
      updateInsights();
      if (currentStep === 4) {
        renderReviewSummary();
      }
    });
    field.addEventListener("change", () => {
      updateInsights();
      if (currentStep === 4) {
        renderReviewSummary();
      }
    });
  });
}

function bindEvents() {
  navLinks.forEach((button) => {
    button.addEventListener("click", () => {
      const mod = button.dataset.module;
      // If clicking the already-active panel, go back to studio
      if (mod === currentModule && (mod === 'policy-library' || mod === 'audit-logs')) {
        setModule('policies');
      } else {
        setModule(mod);
      }
    });
  });

  wizardSteps.forEach((button) => {
    button.addEventListener("click", () => {
      const requestedStep = Number(button.dataset.step);
      if (requestedStep <= maxAvailableStep()) {
        currentStep = requestedStep;
        updateWorkflow();
      }
    });
  });

  nextButton.addEventListener("click", async () => {
    if (currentStep < steps.length - 1) {
      if (!validateStep(currentStep)) {
        return;
      }
      currentStep += 1;
      updateWorkflow();
      return;
    }

    if (!validateStep(currentStep)) {
      return;
    }

    await generatePolicy();
  });

  backButton.addEventListener("click", () => {
    if (currentStep > 0) {
      currentStep -= 1;
      updateWorkflow();
    }
  });

  loadSampleButton.addEventListener("click", () => applyTemplate(templates[0].data, true));
  saveConfigButton.addEventListener("click", saveDraftConfig);
  savePolicyButton.addEventListener("click", saveGeneratedPolicy);

  copyButton.addEventListener("click", async () => {
    if (!currentPolicyText) {
      showNotification("Generate a policy before copying.");
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(currentPolicyText);
      } else {
        fallbackCopyText(currentPolicyText);
      }
      copyButton.textContent = "Copied";
      window.setTimeout(() => {
        copyButton.textContent = "Copy Text";
      }, 1500);
    } catch (error) {
      showNotification("Clipboard access is unavailable in this browser session.");
    }
  });

  pdfButton.addEventListener("click", () => {
    if (!currentPolicyText) {
      showNotification("Generate a policy before downloading the PDF.");
      return;
    }

    downloadPolicyPdf(currentPolicyTitle, currentPolicyText);
  });
}

function updateWorkflow() {
  if (stepViews) stepViews.forEach((view, index) => {
    view.classList.toggle("active", index === currentStep);
  });

  if (wizardSteps) wizardSteps.forEach((button, index) => {
    button.classList.toggle("active", index === currentStep);
    button.classList.toggle("complete", index < currentStep);
  });

  if (wizardProgressBar) wizardProgressBar.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
  stepChip.textContent = `Step ${currentStep + 1} of ${steps.length}`;
  workspaceTitle.textContent = steps[currentStep].title;
  workspaceCopy.textContent = steps[currentStep].copy;
  backButton.disabled = currentStep === 0;
  nextButton.textContent = currentStep === steps.length - 1 ? "Generate Policy" : "Continue";

  if (currentStep === 4) {
    renderReviewSummary();
  }
}

function setModule(moduleName) {
  currentModule = moduleName || "policies";
  localStorage.setItem(MODULE_KEY, currentModule);

  if (navLinks) navLinks.forEach((button) => {
    button.classList.toggle("active", button.dataset.module === currentModule);
  });

  // Hide/show main studio grid vs module panels
  const studioGrid = document.querySelector('.studio-grid');
  const regTimeline = document.querySelector('.reg-timeline-band');
  const panelPolicies  = document.getElementById('panel-policy-library');
  const panelAuditLogs = document.getElementById('panel-audit-logs');

  const isPolicyLibPanel  = currentModule === 'policy-library';
  const isAuditPanel     = currentModule === 'audit-logs';
  const isMainView       = !isPolicyLibPanel && !isAuditPanel;

  if (studioGrid)     studioGrid.style.display     = isMainView ? '' : 'none';
  if (regTimeline)    regTimeline.style.display     = isMainView ? '' : 'none';
  if (panelPolicies)  panelPolicies.classList.toggle('hidden', !isPolicyLibPanel);
  if (panelAuditLogs) panelAuditLogs.classList.toggle('hidden', !isAuditPanel);

  // Sync nav active state
  if (navLinks) navLinks.forEach((button) => {
    if (button.dataset.module === 'policy-library') {
      button.classList.toggle('active', isPolicyLibPanel);
    } else if (button.dataset.module === 'audit-logs') {
      button.classList.toggle('active', isAuditPanel);
    }
  });

  if (isPolicyLibPanel) renderPoliciesPanel();
  if (isAuditPanel)     renderAuditPanel();

  if (moduleViews) moduleViews.forEach((view) => {
    view.classList.toggle("active", view.dataset.moduleView === currentModule);
  });
}

function maxAvailableStep() {
  return steps.findLastIndex((_, index) => validateStep(index, true));
}

function validateStep(stepIndex, silent = false) {
  const fields = fieldsForStep(stepIndex);
  for (const field of fields) {
    if (!field.checkValidity()) {
      if (!silent) {
        field.reportValidity();
      }
      return false;
    }
  }
  return true;
}

function fieldsForStep(stepIndex) {
  const selectorsByStep = [
    ["companyName", "industry", "companySize", "region"],
    ["aiTools", "purpose"],
    ["dataTypes", "riskLevel"],
    [],
    []
  ];

  return selectorsByStep[stepIndex].map((name) => wizardForm.elements.namedItem(name));
}

function applyTemplate(templateData, moveToStart) {
  for (const [key, value] of Object.entries(templateData)) {
    const field = wizardForm.elements.namedItem(key);
    if (field) {
      field.value = value;
    }
  }

  if (moveToStart) {
    currentStep = 0;
  }

  updateWorkflow();
  updateInsights();
}

function getFormState() {
  const formData = new FormData(wizardForm);
  return Object.fromEntries(formData.entries());
}

function updateInsights() {
  const data = getFormState();
  const context = buildStudioContext(data);

  renderRiskSummary(context);
  renderRiskBreakdown(context);
  renderRiskFlags(context);
  renderFrameworkMapping(context);
  renderCritique(context);
  updateHeroScale(context.totalScore, context.riskLabel);
  updateMapMarker(data.region);
  updateSignalCardFrameworks(context);
  updateInstrumentGauges(context);
}

function buildStudioContext(data) {
  const tools = splitList(data.aiTools || "");
  const purposes = splitList(data.purpose || "");
  const purposeFlags = inferPurposeFlags(purposes, data.sensitivityNotes || "");
  const jurisdiction = buildJurisdictionProfile(data.region || "", data.crossBorder || "limited", data.frameworkScope || "global");

  const dataRisk = scoreDataRisk(data.dataTypes, data);
  const regulatoryExposure = scoreRegulatoryExposure(data, jurisdiction, purposeFlags);
  const useCaseSensitivity = scoreUseCaseSensitivity(data, purposeFlags);
  const crossBorderRisk = scoreCrossBorderRisk(data.crossBorder, jurisdiction);
  const governanceReadiness = scoreGovernanceReadiness(data);

  const totalScore = clamp(
    Math.round(dataRisk * 0.28 + regulatoryExposure * 0.24 + useCaseSensitivity * 0.24 + crossBorderRisk * 0.12 + governanceReadiness * 0.12),
    0,
    100
  );

  const riskLabel = totalScore >= 85 ? "Critical" : totalScore >= 65 ? "High" : totalScore >= 40 ? "Medium" : "Low";

  const flags = buildRiskFlags(data, purposeFlags, jurisdiction, {
    dataRisk,
    regulatoryExposure,
    useCaseSensitivity,
    crossBorderRisk,
    governanceReadiness
  });

  const frameworkCoverage = buildFrameworkCoverage(data, purposeFlags, totalScore);
  const requiredControls = buildRequiredControls(data, purposeFlags, totalScore);

  return {
    data,
    tools,
    purposes,
    purposeFlags,
    jurisdiction,
    totalScore,
    riskLabel,
    breakdown: {
      dataRisk,
      regulatoryExposure,
      useCaseSensitivity,
      crossBorderRisk,
      governanceReadiness
    },
    flags,
    frameworkCoverage,
    requiredControls
  };
}

function renderRiskSummary(context) {
  animateCounter(riskScoreEl, context.totalScore);
  riskBandEl.textContent = `${context.riskLabel} governance posture`;
  riskLabelPill.textContent = context.riskLabel;
  gaugeFill.style.width = `${context.totalScore}%`;
  riskLabelPill.style.background = pillBackground(context.riskLabel);
}

function animateCounter(el, target) {
  const start = parseInt(el.textContent, 10) || 0;
  if (start === target) return;
  const duration = 600;
  const startTime = performance.now();
  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (target - start) * eased);
    el.textContent = String(current).padStart(2, "0");
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function renderRiskBreakdown(context) {
  const entries = [
    ["Data Risk", context.breakdown.dataRisk],
    ["Regulatory Exposure", context.breakdown.regulatoryExposure],
    ["Use-case Sensitivity", context.breakdown.useCaseSensitivity],
    ["Cross-border Risk", context.breakdown.crossBorderRisk],
    ["Governance Readiness", context.breakdown.governanceReadiness]
  ];

  riskBreakdown.innerHTML = entries
    .map(
      ([label, value]) => `
        <div class="breakdown-item">
          <span>${escapeHtml(label)}</span>
          <strong>${value}</strong>
        </div>
      `
    )
    .join("");
}

function renderRiskFlags(context) {
  const flagData = buildIntelligentFlags(context);
  riskFlags.innerHTML = flagData.map((flag, i) => `
    <div class="flag-item ${flag.severity}" style="animation-delay:${i * 60}ms">
      <div class="flag-header" onclick="this.parentElement.classList.toggle('expanded')">
        <div class="flag-indicator ${flag.severity}"></div>
        <span class="flag-title">${escapeHtml(flag.title)}</span>
        <svg class="flag-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
      </div>
      <div class="flag-body">
        <p>${escapeHtml(flag.detail)}</p>
        ${flag.obligation ? `<div class="flag-obligation"><span class="flag-ref">${escapeHtml(flag.ref)}</span>${escapeHtml(flag.obligation)}</div>` : ""}
      </div>
    </div>
  `).join("");
}

function buildIntelligentFlags(context) {
  const flags = [];
  const { data, purposeFlags, jurisdiction, breakdown } = context;

  if (data.dataTypes === "sensitive") {
    flags.push({
      severity: "critical",
      title: "Sensitive data — heightened control threshold",
      detail: "Processing sensitive or special category data triggers mandatory privacy impact assessment requirements and significantly elevated security obligations.",
      ref: "EU AI Act Art. 10 · GDPR Art. 9",
      obligation: "A Data Protection Impact Assessment (DPIA) is required before deployment. Data minimisation, purpose limitation, and explicit access controls are non-negotiable."
    });
  } else if (data.dataTypes === "personal") {
    flags.push({
      severity: "high",
      title: "Personal data processing — compliance obligations active",
      detail: "Use of personal data in AI systems triggers legal basis requirements, data subject rights, and processor accountability.",
      ref: "GDPR Art. 6, 13–14 · EU AI Act Art. 10",
      obligation: "Confirm lawful basis, document processing activities, and ensure AI vendor contracts contain appropriate data processor clauses."
    });
  }

  if (purposeFlags.decisionSupport || purposeFlags.humanImpact) {
    flags.push({
      severity: "high",
      title: "Decision-support use — human oversight mandatory",
      detail: "AI that influences material decisions on individuals or operations requires explicit human review capability and cannot be treated as fully autonomous.",
      ref: "EU AI Act Art. 14 · NIST AI RMF Manage 1.3",
      obligation: "Designated human reviewers must have genuine ability to understand, challenge, and override AI outputs. Nominal review is insufficient."
    });
  }

  if (jurisdiction.euRelevant) {
    flags.push({
      severity: breakdown.regulatoryExposure >= 70 ? "high" : "medium",
      title: "EU AI Act jurisdiction — active obligations",
      detail: "EU or EEA operations bring active EU AI Act obligations. Literacy requirements and prohibited practice prohibitions are already in force from February 2025.",
      ref: "EU AI Act Art. 4, 5 · Recital 47",
      obligation: "All staff using AI must receive proportionate literacy training. Prohibited practices (subliminal manipulation, social scoring, real-time biometric surveillance in public) are prohibited without exception."
    });
  }

  if (data.crossBorder === "global") {
    flags.push({
      severity: "medium",
      title: "Cross-border processing — transfer obligations",
      detail: "Global AI processing involves multiple jurisdictions with differing data transfer, localisation, and model export requirements.",
      ref: "GDPR Art. 44–49 · EU AI Act Art. 26",
      obligation: "Map data flows across borders. Confirm Standard Contractual Clauses or adequacy decisions are in place for each non-adequate third country."
    });
  }

  if (breakdown.governanceReadiness >= 58) {
    flags.push({
      severity: "medium",
      title: "Governance maturity gap — evidence threshold not met",
      detail: "Current audit, oversight, and training settings fall short of evidence-grade governance required for regulated or high-risk environments.",
      ref: "ISO/IEC 42001 Cl. 9 · NIST AI RMF Govern 1.4",
      obligation: "Upgrade to structured audit logging minimum. Assign named AI system owners. Establish a documented review cadence before expanding deployment."
    });
  }

  if (!flags.length) {
    flags.push({
      severity: "low",
      title: "No critical flags detected",
      detail: "Current profile does not trigger major regulatory red flags. Baseline documentation and control ownership should still be maintained.",
      ref: "NIST AI RMF Govern 1.1",
      obligation: "Maintain policy version history, assign ownership for each AI use case, and schedule annual review."
    });
  }

  return flags.slice(0, 5);
}

function renderFrameworkMapping(context) {
  frameworkMapping.innerHTML = context.frameworkCoverage
    .map(
      (item) => `
        <div class="mapping-item">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(item.note)}</span>
          </div>
          <div>
            <div class="mapping-progress"><div style="width:${item.coverage}%"></div></div>
            <span>${item.coverage}%</span>
          </div>
        </div>
      `
    )
    .join("");
}

function renderSystemModules() {
  // These modules were removed from the UI — skip gracefully
  if (riskLibraryModule) {
    riskLibraryModule.innerHTML = '<p style="color:var(--text-muted);font-size:0.845rem;padding:12px;">Risk library coming soon.</p>';
  }
  if (frameworksModule) {
    frameworksModule.innerHTML = '<p style="color:var(--text-muted);font-size:0.845rem;padding:12px;">Framework links available in the nav.</p>';
  }
  if (settingsModule) {
    settingsModule.innerHTML = '<p style="color:var(--text-muted);font-size:0.845rem;padding:12px;">Settings coming soon.</p>';
  }
  if (auditLogsModule) {
    auditLogsModule.innerHTML = '<p style="color:var(--text-muted);font-size:0.845rem;padding:12px;">See Audit Logs tab above.</p>';
  }
}

function renderCritique(context) {
  const notes = [];

  if (context.totalScore >= 85) {
    notes.push("Critical posture detected. Legal, privacy, and executive review should precede deployment.");
  } else if (context.totalScore >= 65) {
    notes.push("High-risk posture detected. Formal approval workflows and evidence capture are recommended.");
  } else {
    notes.push("Governance posture is manageable, but control evidence and review boundaries should still be documented.");
  }

  if (context.data.dataTypes === "sensitive") {
    notes.push("Sensitive data use raises stronger privacy, security, and impact-assessment expectations.");
  }
  if (context.data.crossBorder === "global") {
    notes.push("Cross-border processing increases jurisdictional complexity and vendor review requirements.");
  }
  if (context.purposeFlags.decisionSupport || context.purposeFlags.humanImpact) {
    notes.push("Decision-influencing use cases require meaningful human oversight and override capability.");
  }
  if (context.data.auditMaturity !== "evidenced") {
    notes.push("Audit logging maturity is below evidentiary standard for high-control environments.");
  }

  criticList.innerHTML = notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("");
}

function renderReviewSummary() {
  const data = getFormState();
  const entries = [
    ["Company", data.companyName || "Not provided"],
    ["Industry", data.industry || "Not provided"],
    ["Region", data.region || "Not provided"],
    ["AI tools", data.aiTools || "Not provided"],
    ["Purpose", data.purpose || "Not provided"],
    ["Data profile", readableDataType(data.dataTypes || "none")],
    ["Declared risk", capitalize(data.riskLevel || "not set")],
    ["Framework scope", humanizeValue(data.frameworkScope || "global")]
  ];

  reviewSummary.innerHTML = entries
    .map(
      ([label, value]) => `
        <div class="review-item">
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(value)}</strong>
        </div>
      `
    )
    .join("");
}

async function generatePolicy() {
  const data = getFormState();
  const context = buildStudioContext(data);

  // Show the cinematic generation overlay
  showGenStream();

  const streamSteps = [
    { label: "Parsing organisational context", duration: 420 },
    { label: "Computing risk posture",         duration: 380 },
    { label: "Mapping EU AI Act obligations",  duration: 500 },
    { label: "Aligning NIST AI RMF controls",  duration: 360 },
    { label: "Structuring ISO/IEC 42001 coverage", duration: 320 },
    { label: "Generating boardroom policy",    duration: 600 }
  ];

  for (let i = 0; i < streamSteps.length; i++) {
    const step = streamSteps[i];
    addGenStreamStep(step.label, i, streamSteps.length);
    document.getElementById("genStreamTitle").textContent = step.label;
    await wait(step.duration);
    completeGenStreamStep(i);
  }

  // Attempt AI generation via Anthropic API, fall back to template if unavailable
  let policyHtml, policyText, policyTitle;
  try {
    const aiResult = await generateWithAI(data, context);
    policyTitle = aiResult.title;
    policyHtml  = aiResult.html;
    policyText  = aiResult.text;
    streamToGenPanel(policyText.slice(0, 280));
    await wait(400);
  } catch (err) {
    // Graceful fallback to template generation
    const generated = buildPolicyDocument(data, context);
    policyTitle = generated.title;
    policyHtml  = generated.html;
    policyText  = generated.text;
  }

  hideGenStream();

  currentPolicyTitle = policyTitle;
  currentPolicyText  = policyText;
  policyCanvas.classList.remove("empty");
  policyCanvas.innerHTML = policyHtml;
  setupPolicyDocumentNavigation();

  // Save to policy library and audit log
  addPolicyToLibrary(policyHtml, { companyName: data.companyName, industry: data.industry, region: data.region, riskScore: context.totalScore, riskLabel: context.riskLabel });
  addAuditEntry('Risk score calculated: ' + context.totalScore + '/100 (' + context.riskLabel + ')', 'risk');

  latestGeneratedRecord = buildVersionRecord(data, context, { title: policyTitle, html: policyHtml, text: policyText });
  renderAuditMeta(latestGeneratedRecord);
  renderDiffPanel(latestGeneratedRecord);
}

async function generateWithAI(data, context) {
  const systemPrompt = `You are a senior AI governance counsel at a Magic Circle law firm producing enterprise-grade AI governance policy documents. Your output must be authoritative, precise, comprehensive and legally-toned. 

CRITICAL RULES:
- Never use markdown, asterisks, or hash symbols
- Only return raw HTML starting with <article class="policy-document">
- Every section must contain real, substantive content — no placeholders
- All tables must use proper HTML <table><thead><tbody> structure
- Definitions must use <dl><dt><dd> structure
- Reference specific EU AI Act articles, NIST subcategories, ISO clauses throughout
- Minimum 1800 words of policy content
- The document must read as if written by a qualified lawyer, not an AI`;

  const userPrompt = buildAIPrompt(data, context);

  // Try local proxy first (for local file:// usage), then direct API
  const body = JSON.stringify({
    model: "claude-sonnet-4-5",
    max_tokens: 4000,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }]
  });

  let result;
  try {
    const proxyResp = await fetch("/api/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: AbortSignal.timeout(5000)
    });
    if (proxyResp.ok) {
      const d = await proxyResp.json();
      result = { content: [{ text: d.text }] };
    } else { throw new Error("proxy failed"); }
  } catch {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body
    });
    if (!response.ok) throw new Error(`API ${response.status}`);
    result = await response.json();
  }

  const rawHtml = result.content?.[0]?.text || "";

  // Extract the article block
  const articleMatch = rawHtml.match(/<article[\s\S]*<\/article>/i);
  const finalHtml = articleMatch ? articleMatch[0] : rawHtml;

  const title = `${data.companyName} AI Governance Policy`;
  const text = finalHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  return { title, html: finalHtml, text };
}

function buildAIPrompt(data, context) {
  return `Generate a complete, professional AI Governance Policy document for the organisation below. This must read as a real enterprise policy document — the kind produced by a top-tier law firm or Big 4 consulting practice. Be specific, authoritative, and legally precise. Reference actual EU AI Act articles, NIST AI RMF functions (GOVERN/MAP/MEASURE/MANAGE), and ISO/IEC 42001 clauses throughout.

ORGANISATION PROFILE:
- Company: ${data.companyName}
- Industry: ${data.industry}
- Size: ${data.companySize}
- Region / Jurisdiction: ${data.region}
- Governance objective: ${data.governanceObjective || "Establish comprehensive AI governance framework"}

AI DEPLOYMENT:
- Tools in use: ${data.aiTools}
- Purposes: ${data.purpose}
- Deployment model: ${data.deploymentModel}
- User base: ${data.userBase}

RISK PROFILE:
- Data types: ${data.dataTypes}
- Declared risk level: ${data.riskLevel}
- Decision impact: ${data.decisionImpact}
- Cross-border operations: ${data.crossBorder}
- Computed risk score: ${context.totalScore}/100 (${context.riskLabel})
- Jurisdiction compliance lens: ${context.jurisdiction.complianceLens}

COMPLIANCE SCOPE:
- Framework scope: ${data.frameworkScope}
- Oversight level: ${data.oversightLevel}
- Audit maturity: ${data.auditMaturity}
- Training level: ${data.trainingLevel}

REQUIRED DOCUMENT STRUCTURE — use these exact HTML classes, expand each section with substantive content:

<article class="policy-document">

  <header class="policy-header">
    <div class="policy-header-top">
      <p class="eyebrow">AI Governance Policy</p>
      <div class="policy-status-row">
        <span class="policy-status-badge">OFFICIAL</span>
        <span class="policy-doc-id">DOC-[RANDOM 4 DIGITS]-AI-GOV</span>
      </div>
    </div>
    <h3>[SPECIFIC POLICY TITLE — e.g. "Artificial Intelligence Governance and Risk Management Policy"]</h3>
    <p class="policy-intro">[2-3 sentence introduction specific to this organisation, industry, and jurisdiction]</p>
    <div class="policy-header-meta">
      <div class="policy-meta-item"><span class="meta-label">Organisation</span><span class="meta-value">${data.companyName}</span></div>
      <div class="policy-meta-item"><span class="meta-label">Version</span><span class="meta-value">1.0</span></div>
      <div class="policy-meta-item"><span class="meta-label">Classification</span><span class="meta-value">Internal — Confidential</span></div>
      <div class="policy-meta-item"><span class="meta-label">Risk Rating</span><span class="meta-value">${context.riskLabel} (${context.totalScore}/100)</span></div>
      <div class="policy-meta-item"><span class="meta-label">Jurisdiction</span><span class="meta-value">${data.region}</span></div>
      <div class="policy-meta-item"><span class="meta-label">Review Date</span><span class="meta-value">[DATE 12 MONTHS FROM NOW]</span></div>
    </div>
  </header>

  <section class="policy-toc">
    <h4>Table of Contents</h4>
    <ol class="toc-list">
      <li><a href="#purpose">Purpose and Scope</a></li>
      <li><a href="#definitions">Definitions</a></li>
      <li><a href="#principles">Governing Principles</a></li>
      <li><a href="#risk">Risk Classification and Management</a></li>
      <li><a href="#obligations">Regulatory Obligations</a></li>
      <li><a href="#roles">Roles and Responsibilities</a></li>
      <li><a href="#controls">Controls and Requirements</a></li>
      <li><a href="#monitoring">Monitoring and Audit</a></li>
      <li><a href="#review">Policy Review</a></li>
    </ol>
  </section>

  <section class="policy-section" id="purpose">
    <h4>1. Purpose and Scope</h4>
    <p>[Detailed purpose — specific to ${data.industry} sector and ${data.region} jurisdiction]</p>
    <p>[Scope — what AI systems, what organisational units, what geographies this policy covers]</p>
    <p>[What is explicitly out of scope]</p>
  </section>

  <section class="policy-section" id="definitions">
    <h4>2. Definitions</h4>
    <p class="policy-clause-intro">The following definitions apply throughout this policy:</p>
    <div class="definitions-grid">
      [6-8 key definitions relevant to this organisation — AI System, High-Risk AI, Provider, Deployer, Risk Management System, Post-Market Monitoring, Conformity Assessment, Human Oversight — each with precise definition referencing EU AI Act Article 3 where applicable]
    </div>
  </section>

  <section class="policy-section" id="principles">
    <h4>3. Governing Principles</h4>
    <p>[Intro sentence]</p>
    <div class="principles-list">
      [5-7 principles numbered — Human Oversight, Transparency, Accountability, Data Quality, Risk Proportionality, Non-Discrimination, Security — each with 2 sentences explaining what it means for this organisation]
    </div>
  </section>

  <section class="policy-section" id="risk">
    <h4>4. Risk Classification and Management</h4>
    <h5>4.1 EU AI Act Risk Classification</h5>
    <p>[Explain this organisation's classification under EU AI Act — Prohibited/High-Risk/Limited/Minimal — with specific article references]</p>
    <h5>4.2 Risk Score</h5>
    <div class="risk-indicator risk-${context.riskLabel.toLowerCase()}">
      <span class="risk-score-large">${context.totalScore}/100</span>
      <span class="risk-label-text">${context.riskLabel} Risk Profile</span>
    </div>
    <p>[What this score means and what it requires of the organisation]</p>
    <h5>4.3 Risk Management System</h5>
    <p>[Requirements per EU AI Act Article 9 and NIST AI RMF MAP function — specific obligations for this risk level]</p>
  </section>

  <section class="policy-section" id="obligations">
    <h4>5. Regulatory Obligations</h4>
    <h5>5.1 EU AI Act (Reg. 2024/1689)</h5>
    <div class="obligations-table">
      [Table of 4-6 specific obligations with Article reference, Description, Deadline, Responsible Party]
    </div>
    <h5>5.2 NIST AI Risk Management Framework</h5>
    <p>[GOVERN, MAP, MEASURE, MANAGE — specific subcategory requirements for this organisation]</p>
    <h5>5.3 ISO/IEC 42001:2023</h5>
    <p>[Relevant clauses 4-10, Annex A controls applicable to this deployment context]</p>
  </section>

  <section class="policy-section" id="roles">
    <h4>6. Roles and Responsibilities</h4>
    <div class="roles-grid">
      [Table: Role | Responsibilities | Accountability. Include: Board/Senior Management, AI Governance Lead, Data Protection Officer, IT/Engineering, Business Unit Owners, All Staff]
    </div>
  </section>

  <section class="policy-section" id="controls">
    <h4>7. Controls and Requirements</h4>
    <h5>7.1 Technical Controls</h5>
    [4-5 specific technical requirements for this deployment context]
    <h5>7.2 Operational Controls</h5>
    [4-5 operational requirements — human oversight, documentation, logging, incident response]
    <h5>7.3 Data Governance Controls</h5>
    [Requirements for training data quality, bias testing, data minimisation — referencing EU AI Act Art. 10]
  </section>

  <section class="policy-section" id="monitoring">
    <h4>8. Monitoring, Audit and Reporting</h4>
    <p>[Monitoring requirements — post-market monitoring per EU AI Act Art. 72, NIST MANAGE function]</p>
    <p>[Audit frequency and scope]</p>
    <p>[Incident reporting — thresholds, timelines, notification requirements per EU AI Act Art. 73]</p>
    <p>[Board reporting requirements]</p>
  </section>

  <section class="policy-section" id="review">
    <h4>9. Policy Review and Maintenance</h4>
    <p>[Review cycle — minimum annual, triggered by regulatory change or material AI deployment change]</p>
    <p>[Version control and approval process]</p>
    <p>[Exceptions process]</p>
  </section>

  <footer class="policy-footer">
    <div class="policy-footer-grid">
      <div class="policy-sign-block">
        <p class="sign-label">Prepared by</p>
        <div class="sign-line"></div>
        <p class="sign-name">AI Governance Function</p>
      </div>
      <div class="policy-sign-block">
        <p class="sign-label">Reviewed by</p>
        <div class="sign-line"></div>
        <p class="sign-name">Legal &amp; Compliance</p>
      </div>
      <div class="policy-sign-block">
        <p class="sign-label">Approved by</p>
        <div class="sign-line"></div>
        <p class="sign-name">Board / Senior Leadership</p>
      </div>
    </div>
    <div class="policy-footer-meta">
      <p>Generated by GovAI Suite AI Policy Studio · ${new Date().toLocaleDateString('en-GB', {day:'2-digit',month:'long',year:'numeric'})}</p>
      <p class="disclaimer-small">This document was generated with AI assistance and requires review by qualified legal counsel before formal adoption. It does not constitute legal advice.</p>
    </div>
  </footer>

</article>

Fill every section with substantive, organisation-specific content. Never use placeholder text like "[INSERT...]" in the final output. Every section must have real content. Tables should be rendered as proper HTML tables with thead and tbody. The definitions grid should be a dl element with dt/dd pairs. Be thorough — this should be 1,500-2,500 words of policy content.`;
}


function buildPolicyDocument(data, context) {
  const title = `${data.companyName} AI Governance Policy`;
  const executiveActions = buildExecutiveActions(context);
  const bodySections = buildPolicySections(data, context);
  const sources = buildSourceList(data);
  const controls = context.requiredControls;
  const timestamp = new Date().toLocaleString();

  const html = `
    <article class="policy-document">
      <header class="policy-header">
        <p class="eyebrow">Policy Document</p>
        <h3>${escapeHtml(title)}</h3>
        <p>
          Prepared for enterprise governance teams to support responsible AI use, structured oversight,
          and defensible alignment to major governance frameworks and regulatory obligations.
        </p>
        <div class="policy-header-meta">
          <span>${escapeHtml(data.industry || "Industry not set")}</span>
          <span>${escapeHtml(data.region || "Region not set")}</span>
          <span>${escapeHtml(context.riskLabel)} risk / ${context.totalScore}</span>
          <span>${escapeHtml(context.jurisdiction.complianceLens)}</span>
        </div>
      </header>

      <section class="executive-summary">
        <div class="summary-panel">
          <p class="eyebrow">Executive Summary</p>
          <div class="summary-metric">
            <strong>${context.totalScore}</strong>
            <span>${escapeHtml(context.riskLabel)} governance posture</span>
          </div>
          <p>
            The current posture indicates ${escapeHtml(context.riskLabel.toLowerCase())} governance intensity
            driven by ${escapeHtml(buildRiskNarrative(context))}.
          </p>
        </div>
        <div class="summary-actions">
          <p class="eyebrow">Required Actions</p>
          <ul>
            ${executiveActions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </div>
      </section>

      <section class="control-panel">
        <p class="eyebrow">Control Requirements</p>
        <div class="control-grid">
          ${controls
            .map(
              (control) => `
                <div class="control-tile">
                  <strong>${escapeHtml(control.name)}</strong>
                  <p>${escapeHtml(control.description)}</p>
                </div>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="policy-body-shell">
        <aside class="policy-outline">
          <p class="eyebrow">Policy Outline</p>
          ${bodySections.map((section, index) => `<a class="outline-item" href="#${section.id}" data-outline-anchor="${section.id}">${index + 1}. ${escapeHtml(section.title)}</a>`).join("")}
        </aside>
        <div>
          ${bodySections
            .map(
              (section) => `
                <section class="policy-section" id="${section.id}" data-policy-section="${section.id}">
                  <p class="section-meta">${escapeHtml(section.meta)}</p>
                  <h4>${escapeHtml(section.title)}</h4>
                  ${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
                  ${section.bullets.length ? `<ul>${section.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>` : ""}
                  ${section.warning ? `<div class="highlight-warning">${escapeHtml(section.warning)}</div>` : ""}
                </section>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="audit-shell">
        <p class="eyebrow">Audit Trail Module</p>
        <p><strong>Generation timestamp:</strong> ${escapeHtml(timestamp)}</p>
        <p><strong>Input summary:</strong> ${escapeHtml(buildInputSummary(data))}</p>
        <p><strong>Risk logic:</strong> ${escapeHtml(buildRiskLogicExplanation(context))}</p>
      </section>

      <section class="source-shell">
        <p class="eyebrow">Framework References</p>
        <ul>
          ${sources.map((source) => `<li>${escapeHtml(source.note)}</li>`).join("")}
        </ul>
        <div class="source-tags">
          ${sources.map((source) => `<a class="source-tag" href="${source.url}" target="_blank" rel="noreferrer">${escapeHtml(source.label)}</a>`).join("")}
        </div>
      </section>

      <p class="footer-note">This is a general guidance document and not legal advice.</p>
    </article>
  `;

  const text = serializePolicyText(title, context, executiveActions, controls, bodySections, sources, timestamp, data);
  return { title, html, text };
}

function buildExecutiveActions(context) {
  const actions = [];

  if (context.totalScore >= 85) {
    actions.push("Escalate the active AI use case portfolio to legal, privacy, and executive governance review.");
  } else if (context.totalScore >= 65) {
    actions.push("Require formal control sign-off before expanding deployment or onboarding new model capabilities.");
  } else {
    actions.push("Document baseline controls and assign business ownership for each material use case.");
  }

  if (context.data.dataTypes === "sensitive") {
    actions.push("Confirm privacy impact analysis, stricter access controls, and retention boundaries for sensitive data use.");
  }
  if (context.purposeFlags.decisionSupport || context.purposeFlags.humanImpact) {
    actions.push("Implement meaningful human review, override rights, and explicit accountability for consequential outputs.");
  }
  if (context.data.crossBorder === "global") {
    actions.push("Review regional transfer, vendor, and localisation obligations for cross-border AI processing.");
  }

  actions.push("Maintain versioned audit evidence of policy generation, framework mapping, and governance rationale.");
  return actions;
}

function buildPolicySections(data, context) {
  const toolsText = joinNatural(context.tools);
  const purposeText = joinNatural(context.purposes);
  const privacyWarning = data.dataTypes === "sensitive"
    ? "Sensitive data use should be treated as a heightened control trigger and should not proceed on informal assumptions."
    : data.dataTypes === "personal"
      ? "Personal data use increases privacy, security, and records-management obligations."
      : "";

  return [
    {
      id: "purpose-and-scope",
      title: "Purpose and Scope",
      meta: "Why this policy exists and who it covers",
      paragraphs: [
        `${data.companyName} adopts this AI Governance Policy to support structured, accountable, and defensible use of artificial intelligence across the organisation.`,
        `This policy applies to employees, contractors, and service providers using ${toolsText || "approved AI tooling"} for ${purposeText || "business activity"} within ${data.companyName}'s ${data.industry || "business"} operations in ${data.region || "the stated operating region"}.`,
        "The policy is intended to guide assessment, approval, deployment, monitoring, and review rather than function as a one-time drafting artifact."
      ],
      bullets: [
        `Current governance posture: ${context.riskLabel} (${context.totalScore}/100).`,
        "Material changes to tools, data, model capabilities, or use-case scope should trigger policy review.",
        "This policy complements security, privacy, records, and sector control requirements."
      ],
      warning: ""
    },
    {
      id: "definitions",
      title: "Definitions",
      meta: "Key operating terms",
      paragraphs: [
        "AI means software systems that generate content, support decisions, classify information, or automate tasks using machine learning, large language models, rules, or related computational methods.",
        "High-impact use means any use case that can materially affect customers, workers, legal rights, service access, safety, financial treatment, or regulatory obligations."
      ],
      bullets: [
        "Human oversight means a natural person is able to review, challenge, override, or stop AI-supported activity where required.",
        "Deployer refers to the organisational function using AI in operational practice.",
        "Sensitive data includes confidential, regulated, special category, or security-critical information."
      ],
      warning: ""
    },
    {
      id: "acceptable-use",
      title: "Acceptable Use of AI",
      meta: "Permitted use conditions",
      paragraphs: [
        `${data.companyName} permits AI use where it improves efficiency, quality, consistency, or analysis and where the associated risk remains proportionate to the task.`,
        "Acceptable use depends on clear business purpose, approved tooling, documented data boundaries, and review controls that match the consequences of error or misuse."
      ],
      bullets: [
        `Current declared use profile includes ${purposeText || "AI-assisted business support"} .`,
        "Users must validate material factual, numerical, legal, and customer-facing outputs before reliance.",
        "Approved enterprise or contractually governed services should be preferred over unmanaged public tools."
      ],
      warning: ""
    },
    {
      id: "prohibited-use",
      title: "Prohibited Use",
      meta: "Uses that are not allowed",
      paragraphs: [
        `${data.companyName} prohibits AI use that is unlawful, deceptive, discriminatory, manipulative, or inconsistent with professional obligations and organisational accountability.`,
        "No user may rely on AI to conceal responsibility, circumvent approval paths, or misrepresent unreviewed machine output as verified human analysis."
      ],
      bullets: [
        "Fully automated final decisions on consequential matters are not permitted without documented human accountability.",
        "AI must not be used for fabricated evidence, impersonation, misleading communications, or prohibited profiling practices.",
        "Where the EU AI Act's prohibited-practices regime could be implicated, those uses are out of bounds."
      ],
      warning: ""
    },
    {
      id: "data-privacy-and-security",
      title: "Data Privacy and Security",
      meta: "Data handling and security expectations",
      paragraphs: [
        `The declared data profile for this policy is ${readableDataType(data.dataTypes)}. Controls should reflect confidentiality, lawful processing expectations, and security exposure.`,
        "All AI-enabled processing should observe minimum-necessary-data principles, access restrictions, output handling controls, and appropriate vendor safeguards."
      ],
      bullets: [
        "Prompts and downstream workflows should avoid avoidable personal or confidential data exposure.",
        "Access, logging, retention, and third-party processor controls should be documented for material use cases.",
        "Privacy, legal, and security review should occur before materially expanding into new data domains."
      ],
      warning: privacyWarning
    },
    {
      id: "risk-management-and-governance",
      title: "Risk Management and Governance",
      meta: "Lifecycle controls and ownership",
      paragraphs: [
        `${data.companyName} should manage AI through a lifecycle process that includes intake, risk classification, review, approval, deployment, monitoring, and retirement.`,
        `The current posture indicates heightened attention is required for ${buildRiskNarrative(context)}.`
      ],
      bullets: [
        "Each material AI use case should have a named owner, approved purpose, control boundary, and review cadence.",
        "Risk review should address legal exposure, bias, explainability, resilience, vendor dependency, and misuse scenarios.",
        "Change approval should be required before materially expanding deployment or model capability."
      ],
      warning: ""
    },
    {
      id: "human-oversight",
      title: "Human Oversight",
      meta: "Review and intervention model",
      paragraphs: [
        "Human oversight is required wherever AI affects regulated tasks, consequential internal decisions, external communications, or individual outcomes.",
        "Reviewers must understand the capability and the limitation of the systems they supervise and retain authority to override outputs."
      ],
      bullets: [
        "Meaningful review must be feasible in practice and not merely nominal.",
        "Escalation routes should exist for uncertain outputs, incidents, and model failure modes.",
        "Training should address automation bias and over-reliance on generated output."
      ],
      warning: context.purposeFlags.decisionSupport || context.purposeFlags.humanImpact
        ? "Decision-support and rights-relevant uses require explicit human accountability."
        : ""
    },
    {
      id: "transparency-and-accountability",
      title: "Transparency and Accountability",
      meta: "Traceability, roles, and stakeholder clarity",
      paragraphs: [
        `${data.companyName} should maintain clear records of what systems are used, why they are used, what controls apply, and who owns the outcome.`,
        "Material use cases should be documented in a way that allows governance teams, reviewers, and auditors to understand their scope and control environment."
      ],
      bullets: [
        "Instruction sets, approval records, and operating limits should be accessible to relevant users.",
        "Outputs used in consequential workflows should be traceable to systems, prompts, configurations, or workflow logic.",
        "Material incidents and control exceptions should be documented and reviewed."
      ],
      warning: ""
    },
    {
      id: "compliance-mapping",
      title: "Compliance with Regulations and Frameworks",
      meta: "Framework and regulatory alignment",
      paragraphs: [
        `This policy is designed to align with a ${context.jurisdiction.complianceLens.toLowerCase()} governance view and to support enterprise use of the EU AI Act, NIST AI RMF, ISO/IEC 42001, and privacy-law style controls as framing mechanisms.`,
        "As of April 27, 2026, the EU AI Act provisions on AI literacy and prohibited practices are already in force from February 2, 2025, while many high-risk system requirements apply from August 2, 2026."
      ],
      bullets: [
        "AI literacy should be role-based and proportionate to exposure.",
        "Higher-risk systems should receive stronger evidence, review, and control documentation.",
        "Generative AI controls should address security, misuse, factuality, and human review."
      ],
      warning: context.totalScore >= 85
        ? "Critical risk posture means framework alignment should be supplemented with direct legal and privacy review."
        : ""
    },
    {
      id: "monitoring-and-review",
      title: "Monitoring and Review",
      meta: "Ongoing assurance and policy refresh",
      paragraphs: [
        `${data.companyName} should review this policy at least annually and earlier when tools, risk exposure, laws, or incidents materially change.`,
        "Monitoring should include adherence, incident reporting, vendor changes, performance issues, and governance exceptions."
      ],
      bullets: [
        "Versioned policy history should be retained for review and accountability.",
        "Material systems should have retirement or rollback options where risk becomes unacceptable.",
        "Lessons learned should feed back into training, thresholds, and approval criteria."
      ],
      warning: ""
    }
  ];
}

function buildSourceList(data) {
  const sources = [
    {
      label: SOURCE_LIBRARY.euActOverview.label,
      url: SOURCE_LIBRARY.euActOverview.url,
      note: "Official legal text for Regulation (EU) 2024/1689, used for regulatory timing and control themes."
    },
    {
      label: SOURCE_LIBRARY.euArticles.label,
      url: SOURCE_LIBRARY.euArticles.url,
      note: "Used as drafting anchors for literacy, prohibited uses, risk systems, data governance, transparency, oversight, robustness, and deployer obligations."
    },
    {
      label: SOURCE_LIBRARY.nist.label,
      url: SOURCE_LIBRARY.nist.url,
      note: "Used for the enterprise governance structure and overall risk-management posture."
    },
    {
      label: SOURCE_LIBRARY.nistPlaybook.label,
      url: SOURCE_LIBRARY.nistPlaybook.url,
      note: "Used for practical lifecycle actions under Govern, Map, Measure, and Manage."
    },
    {
      label: SOURCE_LIBRARY.iso42001.label,
      url: SOURCE_LIBRARY.iso42001.url,
      note: "Used as a management-system reference point for structured AI governance."
    }
  ];

  if (data.dataTypes && data.dataTypes !== "none") {
    sources.push({
      label: SOURCE_LIBRARY.gdpr.label,
      url: SOURCE_LIBRARY.gdpr.url,
      note: "Used as the privacy baseline for data minimisation, security, and impact-assessment style language."
    });
  }

  return sources;
}

function saveDraftConfig() {
  const data = getFormState();
  const record = {
    id: cryptoRandomId(),
    type: "draft",
    companyName: data.companyName || "Untitled draft",
    createdAt: new Date().toISOString(),
    description: data.governanceObjective || "Saved governance configuration.",
    data
  };

  library.drafts.unshift(record);
  persistLibrary();
  renderLibrary();
}

function saveGeneratedPolicy() {
  if (!latestGeneratedRecord) {
    showNotification("Generate a policy before saving it to the policy library.");
    return;
  }

  const existing = library.policies.filter((item) => item.companyName === latestGeneratedRecord.companyName);
  const nextVersion = existing.length + 1;
  const record = { ...latestGeneratedRecord, version: nextVersion, id: cryptoRandomId() };
  library.policies.unshift(record);
  persistLibrary();
  renderLibrary();
  renderAuditMeta(record);
  renderDiffPanel(record);
}

function buildVersionRecord(data, context, generated) {
  return {
    companyName: data.companyName || "Untitled organisation",
    createdAt: new Date().toISOString(),
    riskScore: context.totalScore,
    riskLabel: context.riskLabel,
    inputSummary: buildInputSummary(data),
    riskLogic: buildRiskLogicExplanation(context),
    data,
    html: generated.html,
    text: generated.text
  };
}

function renderTemplates() {
  templateList.innerHTML = templates
    .map(
      (template, index) => `
        <button class="template-item" type="button" data-template-index="${index}">
          <strong>${escapeHtml(template.name)}</strong>
          <span>${escapeHtml(template.description)}</span>
        </button>
      `
    )
    .join("");

  templateList.querySelectorAll("[data-template-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.templateIndex);
      applyTemplate(templates[index].data, true);
    });
  });
}

function renderLibrary() {
  const savedDrafts = library.drafts.slice(0, 3);
  const savedPolicies = library.policies.slice(0, 4);

  const templateMarkup = [
    ...savedDrafts.map((draft) => `
      <button class="template-item" type="button" data-draft-id="${draft.id}">
        <strong>${escapeHtml(draft.companyName)}</strong>
        <span>Draft configuration · ${formatTimestamp(draft.createdAt)}</span>
      </button>
    `),
    ...templates.map((template, index) => `
      <button class="template-item" type="button" data-template-index="${index}">
        <strong>${escapeHtml(template.name)}</strong>
        <span>${escapeHtml(template.description)}</span>
      </button>
    `)
  ].join("");

  templateList.innerHTML = templateMarkup;
  templateList.querySelectorAll("[data-template-index]").forEach((button) => {
    button.addEventListener("click", () => {
      applyTemplate(templates[Number(button.dataset.templateIndex)].data, true);
    });
  });
  templateList.querySelectorAll("[data-draft-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const draft = library.drafts.find((item) => item.id === button.dataset.draftId);
      if (draft) {
        applyTemplate(draft.data, true);
      }
    });
  });

  versionList.innerHTML = savedPolicies.length
    ? savedPolicies
        .map(
          (policy) => `
            <button class="version-item" type="button" data-policy-id="${policy.id}">
              <strong>${escapeHtml(policy.companyName)} · v${policy.version}</strong>
              <span>${escapeHtml(policy.riskLabel)} risk · ${policy.riskScore}/100 · ${formatTimestamp(policy.createdAt)}</span>
            </button>
          `
        )
        .join("")
    : `<div class="version-item"><strong>No saved policies</strong><span>Generate and save a policy to begin version tracking.</span></div>`;

  versionList.querySelectorAll("[data-policy-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const record = library.policies.find((item) => item.id === button.dataset.policyId);
      if (record) {
        applyTemplate(record.data, false);
        currentPolicyText = record.text;
        currentPolicyTitle = `${record.companyName} AI Governance Policy`;
        policyCanvas.classList.remove("empty");
        policyCanvas.innerHTML = record.html;
        setupPolicyDocumentNavigation();
        latestGeneratedRecord = record;
        renderAuditMeta(record);
        renderDiffPanel(record);
      }
    });
  });
}

function renderAuditMeta(record) {
  auditMeta.innerHTML = `
    <p><strong>Latest generation:</strong> ${escapeHtml(formatTimestamp(record.createdAt))}</p>
    <p><strong>Input summary:</strong> ${escapeHtml(record.inputSummary)}</p>
    <p><strong>Risk logic:</strong> ${escapeHtml(record.riskLogic)}</p>
  `;
}

function renderEmptyAudit() {
  auditMeta.innerHTML = `
    <p><strong>Latest generation:</strong> Not yet generated</p>
    <p><strong>Input summary:</strong> Complete the guided workflow to build the first policy.</p>
    <p><strong>Risk logic:</strong> The platform will explain how the final score was constructed.</p>
  `;
  diffPanel.innerHTML = `<p>No policy versions to compare yet.</p>`;
}

function renderDiffPanel(record) {
  const previous = library.policies.find(
    (item) => item.companyName === record.companyName && item.id !== record.id && item.version === record.version - 1
  );

  if (!previous) {
    diffPanel.innerHTML = `<p>No prior saved version available for comparison.</p>`;
    return;
  }

  const differences = buildDiffSummary(previous.data, record.data);
  const delta = record.riskScore - previous.riskScore;
  diffPanel.innerHTML = `
    <p><strong>Diff vs v${previous.version}</strong></p>
    <p>Risk delta: ${delta >= 0 ? "+" : ""}${delta}</p>
    <p>${escapeHtml(differences)}</p>
  `;
}

function showLoader(title, message) {
  analysisLoader.classList.remove("hidden");
  loaderTitle.textContent = title;
  loaderMessage.textContent = message;
}

function hideLoader() {
  analysisLoader.classList.add("hidden");
}

function scoreDataRisk(dataType, data) {
  // Base score by data type — EU AI Act Art. 10, GDPR Art. 9
  let score = dataType === "sensitive" ? 68
            : dataType === "personal"  ? 42
            : 14; // anonymous / non-personal

  // Scale: external or global user base amplifies exposure
  if ((data.userBase || "") === "external") score += 14;
  if ((data.userBase || "") === "global")   score += 10;

  // Special category data — GDPR Art. 9 + EU AI Act Art. 10(5)
  const notes = (data.sensitivityNotes || "").toLowerCase();
  if (dataType === "sensitive" &&
      /health|medical|biometric|racial|ethnic|political|religion|sexual/.test(notes)) {
    score += 18;
  }

  // Children or vulnerable groups — EU AI Act Art. 5 concern
  if (/child|minor|vulnerable|disabilit/.test(notes)) score += 14;

  // Automated consequential decisions — GDPR Art. 22 + EU AI Act Art. 86
  const purposes = (data.purpose || "").toLowerCase();
  if (/decision|score|triage|eligib|hire|credit|insurance|sanction/.test(purposes)) score += 10;

  // Cross-border transfer risk — GDPR Chapter V
  if ((data.crossBorder || "") === "global")   score += 8;
  if ((data.crossBorder || "") === "regional") score += 4;

  return clamp(score, 0, 100);
}

function scoreRegulatoryExposure(data, jurisdiction, flags) {
  let score = 28;
  if (jurisdiction.euRelevant) score += 22;
  if (data.userBase === "external") score += 16;
  if (flags.decisionSupport) score += 12;
  if (flags.humanImpact) score += 16;
  if (data.frameworkScope === "eu") score += 10;
  return clamp(score, 0, 100);
}

function scoreUseCaseSensitivity(data, flags) {
  let score = data.riskLevel === "high" ? 76 : data.riskLevel === "medium" ? 54 : 24;
  if (flags.generative) score += 8;
  if (flags.analytics) score += 8;
  if (flags.decisionSupport) score += 14;
  if (flags.humanImpact) score += 18;
  return clamp(score, 0, 100);
}

function scoreCrossBorderRisk(crossBorder, jurisdiction) {
  let score = crossBorder === "global" ? 88 : crossBorder === "regional" ? 58 : 24;
  if (jurisdiction.euRelevant && crossBorder !== "limited") score += 8;
  return clamp(score, 0, 100);
}

function scoreGovernanceReadiness(data) {
  let score = 40;
  if (data.oversightLevel === "executive") score += 18;
  else if (data.oversightLevel === "control") score += 12;
  else score += 4;

  if (data.auditMaturity === "evidenced") score += 18;
  else if (data.auditMaturity === "structured") score += 10;
  else score += 2;

  if (data.trainingLevel === "formal") score += 14;
  else if (data.trainingLevel === "role") score += 9;
  else score += 4;

  return clamp(100 - score, 12, 82);
}

function inferPurposeFlags(purposes, notes) {
  const merged = `${purposes.join(" ")} ${notes}`.toLowerCase();
  return {
    generative: /text|draft|content|generation|summar|research|knowledge/.test(merged),
    analytics: /analytics|analysis|forecast|report|insight/.test(merged),
    decisionSupport: /decision|recommend|score|triage|ranking|review/.test(merged),
    humanImpact: /employee|hiring|customer|credit|insurance|health|medical|biometric|fraud|eligibility|rights/.test(merged)
  };
}

function buildJurisdictionProfile(region, crossBorder, frameworkScope) {
  const value = (region || "").toLowerCase();
  const euTerms = [
    "eu", "european union", "eea", "austria", "belgium", "bulgaria", "croatia", "cyprus",
    "czech", "denmark", "estonia", "finland", "france", "germany", "greece", "hungary",
    "ireland", "italy", "latvia", "lithuania", "luxembourg", "malta", "netherlands",
    "poland", "portugal", "romania", "slovakia", "slovenia", "spain", "sweden", "norway",
    "iceland", "liechtenstein"
  ];
  const euRelevant = euTerms.some((term) => value.includes(term)) || frameworkScope === "eu";
  const ukRelevant = /united kingdom|uk|england|britain/.test(value) || frameworkScope === "uk";
  const global = crossBorder === "global";

  return {
    euRelevant,
    ukRelevant,
    complianceLens: euRelevant
      ? "EU AI Act + GDPR likely relevant"
      : ukRelevant
        ? "UK data protection + EU market exposure check"
        : global
          ? "Cross-border law + market exposure check"
          : "Local law + enterprise governance baseline"
  };
}

function buildRiskFlags(data, purposeFlags, jurisdiction, breakdown) {
  const flags = [];

  if (data.dataTypes === "personal") {
    flags.push("Use of personal data increases compliance obligations and requires stronger data handling controls.");
  }
  if (data.dataTypes === "sensitive") {
    flags.push("Sensitive data use triggers heightened privacy, security, and approval expectations.");
  }
  if (purposeFlags.decisionSupport) {
    flags.push("Decision-support use should not be treated as determinative and must remain subject to accountable human review.");
  }
  if (purposeFlags.humanImpact) {
    flags.push("Potentially rights-relevant or human-impacting use requires formal oversight and clearer accountability.");
  }
  if (data.crossBorder === "global") {
    flags.push("Cross-border processing triggers additional localisation, vendor, and transfer considerations.");
  }
  if (jurisdiction.euRelevant) {
    flags.push("EU or EEA exposure suggests stronger relevance for EU AI Act literacy, transparency, oversight, and control evidence.");
  }
  if (breakdown.governanceReadiness >= 58) {
    flags.push("Current governance readiness appears below enterprise-evidence standard and should be strengthened before scale-up.");
  }
  if (!flags.length) {
    flags.push("No major red flags detected, but baseline governance documentation should still be maintained.");
  }

  return flags.slice(0, 5);
}

function buildFrameworkCoverage(data, purposeFlags, totalScore) {
  const euCoverage = clamp(
    42 + (data.frameworkScope === "eu" ? 18 : 8) + (purposeFlags.decisionSupport ? 10 : 0) + (data.dataTypes !== "none" ? 10 : 0),
    0,
    100
  );
  const nistCoverage = clamp(
    58 + (data.auditMaturity === "evidenced" ? 16 : data.auditMaturity === "structured" ? 10 : 4) + (data.oversightLevel === "executive" ? 8 : 4),
    0,
    100
  );
  const isoCoverage = clamp(
    48 + (data.trainingLevel === "formal" ? 16 : data.trainingLevel === "role" ? 10 : 4) + (totalScore >= 65 ? 8 : 4),
    0,
    100
  );

  return [
    {
      name: "EU AI Act",
      coverage: euCoverage,
      note: euCoverage >= 80 ? "High relevance / mapped" : "Baseline mapped"
    },
    {
      name: "NIST AI RMF",
      coverage: nistCoverage,
      note: nistCoverage >= 80 ? "Strong operational alignment" : "Core governance alignment"
    },
    {
      name: "ISO/IEC 42001",
      coverage: isoCoverage,
      note: isoCoverage >= 80 ? "Management-system ready" : "Partial management alignment"
    }
  ];
}

function buildRequiredControls(data, purposeFlags, totalScore) {
  return [
    {
      name: "Access Control Required",
      description: data.dataTypes === "none"
        ? "Maintain role-based access for approved tools and outputs."
        : "Restrict access to approved users, prompts, outputs, and connected datasets."
    },
    {
      name: "Audit Logging Required",
      description: data.auditMaturity === "evidenced"
        ? "Current target is evidence-grade logging with reviewability."
        : "Increase event, workflow, and approval logging for material AI use cases."
    },
    {
      name: "Human Oversight Required",
      description: purposeFlags.decisionSupport || purposeFlags.humanImpact || totalScore >= 65
        ? "Mandatory reviewer accountability, challenge rights, and escalation paths."
        : "Manager review remains recommended for material outputs."
    }
  ];
}

function buildRiskNarrative(context) {
  const drivers = [];
  if (context.breakdown.dataRisk >= 70) drivers.push("elevated data sensitivity");
  if (context.breakdown.regulatoryExposure >= 70) drivers.push("regulatory exposure");
  if (context.breakdown.useCaseSensitivity >= 70) drivers.push("sensitive or consequential use cases");
  if (context.breakdown.crossBorderRisk >= 70) drivers.push("cross-border complexity");
  if (context.breakdown.governanceReadiness >= 55) drivers.push("governance maturity gaps");
  return drivers.join(", ") || "baseline operational exposure";
}

function buildRiskLogicExplanation(context) {
  return `Score ${context.totalScore}/100 derived from data risk ${context.breakdown.dataRisk}, regulatory exposure ${context.breakdown.regulatoryExposure}, use-case sensitivity ${context.breakdown.useCaseSensitivity}, cross-border risk ${context.breakdown.crossBorderRisk}, and governance readiness ${context.breakdown.governanceReadiness}.`;
}

function buildInputSummary(data) {
  return `${data.companyName || "Organisation"} in ${data.region || "the stated region"} using ${data.aiTools || "AI tools"} for ${data.purpose || "AI-supported work"} with ${readableDataType(data.dataTypes || "none").toLowerCase()} and ${data.crossBorder || "limited"} cross-border processing.`;
}

function buildDiffSummary(previous, current) {
  const changed = [];
  Object.keys(current).forEach((key) => {
    if ((previous[key] || "") !== (current[key] || "")) {
      changed.push(humanizeValue(key));
    }
  });

  if (!changed.length) {
    return "No material input changes detected.";
  }

  return `Changed inputs: ${changed.slice(0, 6).join(", ")}${changed.length > 6 ? ", and additional fields" : ""}.`;
}

function renderEmptyCanvas() {
  policyCanvas.classList.add("empty");
  policyCanvas.innerHTML = `
    <div class="empty-state">
      <p class="eyebrow">No document yet</p>
      <h3>Run the guided flow to generate the active governance policy.</h3>
      <p>
        The final output will include an executive summary, control requirements,
        framework mapping, audit evidence, and structured policy sections.
      </p>
    </div>
  `;
}

function setupPolicyDocumentNavigation() {
  const anchors = [...policyCanvas.querySelectorAll("[data-outline-anchor]")];
  const sections = [...policyCanvas.querySelectorAll("[data-policy-section]")];
  if (!anchors.length || !sections.length) {
    return;
  }

  anchors.forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      event.preventDefault();
      const id = anchor.dataset.outlineAnchor;
      const target = policyCanvas.querySelector(`#${CSS.escape(id)}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveOutlineAnchor(id);
      }
    });
  });

  if (outlineObserver) {
    outlineObserver.disconnect();
  }

  outlineObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) {
        setActiveOutlineAnchor(visible.target.dataset.policySection);
      }
    },
    {
      root: policyCanvas,
      rootMargin: "-8% 0px -62% 0px",
      threshold: [0.15, 0.4, 0.7]
    }
  );

  sections.forEach((section) => outlineObserver.observe(section));
  setActiveOutlineAnchor(sections[0].dataset.policySection);
}

function setActiveOutlineAnchor(id) {
  policyCanvas.querySelectorAll("[data-outline-anchor]").forEach((anchor) => {
    anchor.classList.toggle("active", anchor.dataset.outlineAnchor === id);
  });
}

function updateHeroScale(score, label) {
  const normalized = clamp(score, 0, 100) / 100;

  // Gauge needle: cx=120, cy=140, arc start=170°, sweep=200°
  // Needle UP = 270°. score=0 → rot=-100, score=100 → rot=+100
  const needleRotation = -100 + normalized * 200;
  const needle = document.getElementById("gaugeNeedle");
  if (needle) needle.setAttribute("transform", `rotate(${needleRotation.toFixed(2)}, 120, 140)`);

  // Arc: r=95, 200° → 331.6px
  const arcProgress = document.getElementById("gaugeArcProgress");
  if (arcProgress) arcProgress.style.strokeDashoffset = (331.6 * (1 - normalized)).toFixed(2);

  // Score counter
  animateCounter(heroGaugeScore, score);

  // Status dot
  const dot = document.getElementById("signalStatusDot");
  const lbl = document.getElementById("signalStatusLabel");
  const dotColors = { Low: "#3a9e72", Medium: "#c4a136", High: "#c45a22", Critical: "#b02030" };
  if (dot && lbl && score > 0) {
    dot.style.background = dotColors[label] || dotColors.Medium;
    lbl.textContent = `${label} Risk · ${score}/100`;
  }

  if (score === 0) {
    heroScaleLabel.textContent = "Complete the workflow to generate a live governance narrative for your organisation.";
    heroScaleValue.textContent = "Score 00";
    return;
  }

  const data = getFormState();
  const parts = [];
  if (data.companyName) parts.push(data.companyName);
  if (data.industry)    parts.push(`${data.industry.toLowerCase()} sector`);
  if (data.region)      parts.push(`operating in ${data.region}`);
  const dataDesc = { personal: "processing personal data", sensitive: "handling sensitive data", none: "" };
  if (dataDesc[data.dataTypes]) parts.push(dataDesc[data.dataTypes]);
  if (data.crossBorder === "global") parts.push("with global cross-border exposure");

  const verdict = normalized >= 0.85 ? "Critical — immediate legal and executive escalation required." :
                  normalized >= 0.65 ? "High-risk — formal oversight and evidence controls are overdue." :
                  normalized >= 0.40 ? "Managed risk — controls in place, ongoing review needed." :
                                       "Lower-risk profile — maintain baseline governance documentation.";
  heroScaleLabel.textContent = (parts.length ? parts.join(", ") + ". " : "") + verdict;
  heroScaleValue.textContent = `${label} · ${score}/100`;
}


// ── World Map ─────────────────────────────────────────────────────────────────
// Pre-projected SVG coordinates (Miller cylindrical, viewBox 0 0 960 400)
// No D3 needed for lookup — coords computed offline and embedded

const COUNTRY_SVG_COORDS = {
  "united states": [218.7, 137.7],
  "usa": [218.7, 137.7],
  "us": [218.7, 137.7],
  "america": [218.7, 137.7],
  "united states of america": [218.7, 137.7],
  "canada": [224.0, 104.9],
  "mexico": [208.0, 162.9],
  "brazil": [344.0, 215.2],
  "argentina": [309.3, 253.6],
  "colombia": [282.7, 193.9],
  "chile": [290.7, 246.9],
  "peru": [277.3, 215.2],
  "venezuela": [304.0, 187.8],
  "united kingdom": [474.7, 109.1],
  "uk": [474.7, 109.1],
  "england": [477.3, 113.2],
  "britain": [474.7, 109.1],
  "scotland": [469.3, 102.7],
  "wales": [472.0, 113.2],
  "france": [485.3, 124.9],
  "germany": [506.7, 115.2],
  "spain": [469.3, 135.9],
  "italy": [512.0, 130.5],
  "netherlands": [493.3, 113.2],
  "belgium": [490.7, 117.2],
  "switzerland": [501.3, 123.0],
  "austria": [517.3, 123.0],
  "poland": [533.3, 113.2],
  "sweden": [528.0, 91.5],
  "norway": [506.7, 91.5],
  "denmark": [506.7, 104.9],
  "finland": [549.3, 91.5],
  "portugal": [458.7, 137.7],
  "ireland": [458.7, 111.1],
  "czech republic": [522.7, 117.2],
  "czechia": [522.7, 117.2],
  "romania": [546.7, 124.9],
  "hungary": [530.7, 123.0],
  "greece": [538.7, 137.7],
  "ukraine": [565.3, 119.2],
  "russia": [760.0, 91.5],
  "eu": [506.7, 115.2],
  "europe": [506.7, 115.2],
  "european union": [506.7, 115.2],
  "eea": [506.7, 115.2],
  "china": [757.3, 144.7],
  "japan": [848.0, 141.2],
  "south korea": [821.3, 143.0],
  "korea": [821.3, 143.0],
  "india": [690.7, 166.1],
  "pakistan": [666.7, 153.1],
  "bangladesh": [720.0, 162.9],
  "indonesia": [794.7, 207.6],
  "malaysia": [773.3, 195.5],
  "singapore": [757.3, 198.5],
  "thailand": [749.3, 180.2],
  "vietnam": [762.7, 175.5],
  "philippines": [805.3, 180.2],
  "australia": [837.3, 240.3],
  "new zealand": [938.7, 267.7],
  "south africa": [546.7, 245.2],
  "nigeria": [501.3, 184.8],
  "kenya": [581.3, 201.5],
  "egypt": [560.0, 158.1],
  "ethiopia": [586.7, 186.3],
  "ghana": [477.3, 187.8],
  "saudi arabia": [600.0, 161.3],
  "uae": [624.0, 162.9],
  "united arab emirates": [624.0, 162.9],
  "israel": [573.3, 151.5],
  "turkey": [573.3, 137.7],
  "iran": [621.3, 148.1],
  "qatar": [616.0, 161.3],
  "kuwait": [608.0, 154.8],
  "iraq": [597.3, 148.1],
};

function getCountrySVGPos(region) {
  if (!region) return null;
  const key = region.toLowerCase().trim();
  // Exact match
  if (COUNTRY_SVG_COORDS[key]) return COUNTRY_SVG_COORDS[key];
  // Partial match — find first key that the input contains or vice versa
  for (const [name, pos] of Object.entries(COUNTRY_SVG_COORDS)) {
    if (key.includes(name) || name.includes(key)) return pos;
  }
  return null;
}

function updateMapMarker(region) {
  const markerGroup  = document.getElementById("mapMarkerGroup");
  const regionLabel  = document.getElementById("mapRegionLabel");
  if (!markerGroup && !regionLabel) return; // signal card not in DOM
  if (regionLabel) {
    regionLabel.textContent = region || "No region selected";
  }
  if (!markerGroup) return;

  const pos = getCountrySVGPos(region);
  if (!pos) {
    markerGroup.innerHTML = "";
    if (regionLabel && region) regionLabel.textContent = region + " — region not mapped";
    return;
  }

  const [x, y] = pos;
  markerGroup.innerHTML = `
    <circle cx="${x}" cy="${y}" r="20" fill="url(#markerGlow)" opacity="0">
      <animate attributeName="r"       from="6"   to="26"  dur="2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" from="0.75" to="0"   dur="2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${x}" cy="${y}" r="8" fill="none" stroke="rgba(196,169,118,0.38)" stroke-width="1"/>
    <circle cx="${x}" cy="${y}" r="4.5" fill="rgba(196,169,118,0.88)" filter="url(#mapGlowFilter)"/>
    <circle cx="${x}" cy="${y}" r="1.8" fill="rgba(255,247,215,0.98)"/>
    <line x1="${x-12}" y1="${y}"     x2="${x-5}"  y2="${y}"     stroke="rgba(196,169,118,0.38)" stroke-width="0.8"/>
    <line x1="${x+5}"  y1="${y}"     x2="${x+12}" y2="${y}"     stroke="rgba(196,169,118,0.38)" stroke-width="0.8"/>
    <line x1="${x}"    y1="${y-12}"  x2="${x}"    y2="${y-5}"   stroke="rgba(196,169,118,0.38)" stroke-width="0.8"/>
    <line x1="${x}"    y1="${y+5}"   x2="${x}"    y2="${y+12}"  stroke="rgba(196,169,118,0.38)" stroke-width="0.8"/>
  `;
}


function updateSignalCardFrameworks(context) {
  const fw = context.frameworkCoverage;
  if (!fw || !fw.length) return;
  const sets = [
    { fill: document.getElementById("fwFillEU"),   pct: document.getElementById("fwPctEU"),   value: fw[0]?.coverage },
    { fill: document.getElementById("fwFillNIST"), pct: document.getElementById("fwPctNIST"), value: fw[1]?.coverage },
    { fill: document.getElementById("fwFillISO"),  pct: document.getElementById("fwPctISO"),  value: fw[2]?.coverage },
  ];
  sets.forEach(({ fill, pct, value }) => {
    if (fill && value !== undefined) fill.style.width = `${value}%`;
    if (pct  && value !== undefined) pct.textContent  = `${value}%`;
  });
}
function updateInstrumentGauges(context) {
  const fw = context.frameworkCoverage;
  if (!fw || !fw.length) return;

  const gauges = [
    { fill: document.getElementById("igFill1"), val: document.getElementById("igVal1"), desc: document.getElementById("igDesc1"), cov: fw[0]?.coverage },
    { fill: document.getElementById("igFill2"), val: document.getElementById("igVal2"), desc: document.getElementById("igDesc2"), cov: fw[1]?.coverage },
    { fill: document.getElementById("igFill3"), val: document.getElementById("igVal3"), desc: document.getElementById("igDesc3"), cov: fw[2]?.coverage },
  ];

  // Arc: half-circle, r=40, centre x=50 y=52 in 100x60 viewBox
  // Path from (12,52) to (88,52) — semicircle
  // Arc length for r=40 semicircle = π×40 = 125.7
  const arcLen = 125.7;

  const descs = [
    { low: "Limited EU AI Act alignment detected. High-risk obligations may apply.", mid: "Partial EU AI Act coverage. Review data, oversight and transparency requirements.", high: "Strong EU AI Act alignment across key obligation areas." },
    { low: "NIST AI RMF functions partially addressed. Govern and Map require attention.", mid: "Moderate NIST RMF coverage. Measure and Manage functions need strengthening.", high: "Solid NIST AI RMF alignment across all four core functions." },
    { low: "ISO 42001 clauses partially covered. Leadership and operations gaps present.", mid: "Growing ISO 42001 maturity. Planning and support clauses need documentation.", high: "Strong ISO 42001 management system coverage across clauses 4–10." },
  ];

  let total = 0;
  gauges.forEach(({ fill, val, desc }, i) => {
    const cov = gauges[i].cov ?? 0;
    total += cov;
    if (fill) {
      const offset = arcLen * (1 - cov / 100);
      fill.style.strokeDashoffset = offset.toFixed(1);
    }
    if (val) val.textContent = cov > 0 ? cov + "%" : "—";
    if (desc && cov > 0) {
      const d = descs[i];
      desc.textContent = cov >= 70 ? d.high : cov >= 40 ? d.mid : d.low;
    }
  });

  // Overall readiness
  const overall = Math.round(total / 3);
  const fillEl = document.getElementById("instrOverallFill");
  const pctEl  = document.getElementById("instrOverallPct");
  const ctaEl  = document.getElementById("instrCta");
  const dot    = document.getElementById("instrDot");
  const lbl    = document.getElementById("instrLabel");

  if (fillEl) fillEl.style.width = overall + "%";
  if (pctEl)  pctEl.textContent  = overall + "%";

  if (overall > 0) {
    const dotColors = { 0: "#b02030", 40: "#c45a22", 70: "#3a9e72" };
    const color = overall >= 70 ? "#3a9e72" : overall >= 40 ? "#c45a22" : "#b02030";
    if (dot) dot.style.background = color;
    if (lbl) lbl.textContent = overall >= 70 ? "Strong readiness posture" : overall >= 40 ? "Partial readiness — gaps identified" : "Low readiness — action required";
    if (ctaEl) ctaEl.textContent = overall >= 70
      ? "Ready to generate. Click Generate Policy to produce boardroom-ready documentation."
      : "Continue completing the wizard to improve framework coverage scores.";
  }
}



function loadLibrary() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return parsed || { drafts: [], policies: [] };
  } catch (error) {
    return { drafts: [], policies: [] };
  }
}

function loadModule() {
  // Always start on the main wizard view, not a panel overlay
  return localStorage.getItem(MODULE_KEY) || "policies";
}

function persistLibrary() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
}

function serializePolicyText(title, context, executiveActions, controls, sections, sources, timestamp, data) {
  const lines = [
    title,
    "",
    `Risk score: ${context.totalScore}/100 (${context.riskLabel})`,
    `Compliance lens: ${context.jurisdiction.complianceLens}`,
    `Generated: ${timestamp}`,
    "",
    "Executive Summary",
    ""
  ];

  executiveActions.forEach((action) => lines.push(`- ${action}`));
  lines.push("");
  lines.push("Control Requirements");
  controls.forEach((control) => lines.push(`- ${control.name}: ${control.description}`));
  lines.push("");

  sections.forEach((section) => {
    lines.push(section.title);
    lines.push(section.meta);
    lines.push("");
    section.paragraphs.forEach((paragraph) => {
      lines.push(paragraph);
      lines.push("");
    });
    section.bullets.forEach((bullet) => lines.push(`- ${bullet}`));
    if (section.warning) {
      lines.push(`Warning: ${section.warning}`);
    }
    lines.push("");
  });

  lines.push("Audit Trail");
  lines.push(`Input summary: ${buildInputSummary(data)}`);
  lines.push(`Risk logic: ${buildRiskLogicExplanation(context)}`);
  lines.push("");
  lines.push("Framework References");
  sources.forEach((source) => lines.push(`- ${source.label}: ${source.note} ${source.url}`));
  lines.push("");
  lines.push("Disclaimer: This is a general guidance document and not legal advice.");

  return lines.join("\n").trim();
}

function readableDataType(value) {
  const labels = {
    none: "No personal or regulated data",
    personal: "Personal data",
    sensitive: "Sensitive data"
  };
  return labels[value] || "Operational data";
}

function splitList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function joinNatural(values) {
  if (!values.length) return "";
  if (values.length === 1) return values[0];
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return `${values.slice(0, -1).join(", ")}, and ${values.at(-1)}`;
}

function capitalize(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function humanizeValue(value) {
  return String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function pillBackground(label) {
  if (label === "Critical") return "rgba(241, 86, 77, 0.14)";
  if (label === "High") return "rgba(143, 52, 59, 0.16)";
  if (label === "Medium") return "rgba(241, 180, 81, 0.14)";
  return "rgba(75, 150, 115, 0.16)";
}

function formatTimestamp(value) {
  return new Date(value).toLocaleString();
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function cryptoRandomId() {
  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function downloadPolicyPdf(title, text) {
  // Build a fully styled standalone HTML document for printing
  const policyHtml = policyCanvas ? policyCanvas.innerHTML : '';
  
  const printDoc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(title)}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@400;500&family=DM+Mono:wght@400;500&display=swap');
  
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  body {
    font-family: 'DM Sans', Georgia, sans-serif;
    font-size: 10.5pt;
    line-height: 1.65;
    color: #1a1a1a;
    background: white;
    padding: 0;
    margin: 0;
  }
  
  @page {
    size: A4;
    margin: 22mm 18mm 22mm 18mm;
  }
  
  /* ── Cover watermark strip ── */
  .policy-cover-strip {
    background: #060d0b;
    color: #c4a976;
    padding: 14px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
    page-break-after: avoid;
  }
  .cover-brand { font-family: 'DM Mono', monospace; font-size: 8pt; letter-spacing: 0.12em; text-transform: uppercase; }
  .cover-badge { font-family: 'DM Mono', monospace; font-size: 7.5pt; letter-spacing: 0.10em; padding: 3px 10px; border: 1px solid rgba(196,169,118,0.40); border-radius: 20px; }

  article { max-width: 100%; }

  /* ── Header ── */
  .policy-header { margin-bottom: 24pt; padding-bottom: 16pt; border-bottom: 2pt solid #1a1a1a; }
  .policy-header-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10pt; }
  .eyebrow { font-family: 'DM Mono', monospace; font-size: 7.5pt; letter-spacing: 0.12em; text-transform: uppercase; color: #666; margin-bottom: 6pt; }
  .policy-status-row { display: flex; gap: 8pt; align-items: center; }
  .policy-status-badge { font-family: 'DM Mono', monospace; font-size: 7pt; letter-spacing: 0.10em; padding: 2pt 8pt; border: 1pt solid #2d6a4a; color: #2d6a4a; border-radius: 12pt; }
  .policy-doc-id { font-family: 'DM Mono', monospace; font-size: 7.5pt; color: #888; }
  .policy-header h3 { font-family: 'Playfair Display', Georgia, serif; font-size: 20pt; font-weight: 500; line-height: 1.2; margin: 8pt 0 10pt; color: #0a0f0d; }
  .policy-intro { font-size: 10pt; color: #444; line-height: 1.65; margin-bottom: 14pt; }
  
  .policy-header-meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6pt; margin-top: 14pt; padding-top: 12pt; border-top: 0.5pt solid #ddd; }
  .policy-meta-item { padding: 7pt 10pt; background: #f8f8f8; border: 0.5pt solid #e8e8e8; border-radius: 4pt; }
  .meta-label { font-family: 'DM Mono', monospace; font-size: 6.5pt; letter-spacing: 0.10em; text-transform: uppercase; color: #888; display: block; margin-bottom: 2pt; }
  .meta-value { font-size: 9pt; font-weight: 600; color: #1a1a1a; }

  /* ── TOC ── */
  .policy-toc { background: #f8f8f8; border: 0.5pt solid #e0e0e0; border-radius: 4pt; padding: 14pt 18pt; margin: 18pt 0; page-break-after: avoid; }
  .policy-toc h4 { font-family: 'DM Mono', monospace; font-size: 7pt; letter-spacing: 0.12em; text-transform: uppercase; color: #888; margin-bottom: 10pt; }
  .toc-list { list-style: none; padding: 0; columns: 2; gap: 12pt; }
  .toc-list li { padding: 2.5pt 0; font-size: 9pt; color: #333; border-bottom: 0.3pt solid #eee; }
  .toc-list a { color: #1a4a2e; text-decoration: none; }

  /* ── Sections ── */
  .policy-section { margin: 20pt 0; padding-top: 16pt; border-top: 0.5pt solid #ddd; page-break-inside: avoid; }
  .policy-section h4 { font-family: 'Playfair Display', Georgia, serif; font-size: 13pt; font-weight: 500; color: #0a0f0d; margin-bottom: 10pt; }
  .policy-section h5 { font-size: 10pt; font-weight: 600; color: #1a1a1a; margin: 12pt 0 6pt; padding-left: 10pt; border-left: 2pt solid #c4a976; }
  .policy-section p { font-size: 10pt; color: #333; line-height: 1.70; margin-bottom: 8pt; }
  
  /* ── Definitions ── */
  dl { display: grid; grid-template-columns: auto 1fr; gap: 0; }
  dt { font-family: 'DM Mono', monospace; font-size: 8.5pt; font-weight: 500; color: #1a4a2e; padding: 6pt 12pt 6pt 0; border-bottom: 0.3pt solid #eee; white-space: nowrap; }
  dd { font-size: 9.5pt; color: #333; line-height: 1.60; padding: 6pt 0; border-bottom: 0.3pt solid #eee; margin: 0; }

  /* ── Tables ── */
  table { width: 100%; border-collapse: collapse; font-size: 9pt; margin: 10pt 0; page-break-inside: avoid; }
  thead tr { background: #0a0f0d; }
  thead th { padding: 7pt 10pt; text-align: left; font-family: 'DM Mono', monospace; font-size: 7pt; letter-spacing: 0.08em; text-transform: uppercase; color: #c4a976; font-weight: 500; white-space: nowrap; }
  tbody tr { border-bottom: 0.3pt solid #e8e8e8; }
  tbody tr:nth-child(even) { background: #f9f9f9; }
  tbody td { padding: 8pt 10pt; vertical-align: top; line-height: 1.50; color: #333; }
  tbody td:first-child { font-weight: 500; color: #0a0f0d; }

  /* ── Risk indicator ── */
  .risk-indicator { display: inline-flex; align-items: center; gap: 12pt; padding: 10pt 16pt; border-radius: 4pt; margin: 8pt 0; border: 0.5pt solid; }
  .risk-high, .risk-critical { background: #fff5f5; border-color: #e57373; }
  .risk-medium { background: #fffbf0; border-color: #c4a976; }
  .risk-low { background: #f0fff8; border-color: #66bb6a; }
  .risk-score-large { font-family: 'Playfair Display', serif; font-size: 22pt; font-weight: 400; color: #1a1a1a; line-height: 1; }
  .risk-label-text { font-size: 10pt; font-weight: 500; color: #444; }

  /* ── Principles ── */
  .principles-list ol, ol { list-style: none; padding: 0; }
  li { padding: 7pt 0 7pt 12pt; border-left: 2pt solid #e0e0e0; margin-bottom: 6pt; font-size: 10pt; color: #333; line-height: 1.60; }
  li strong { color: #0a0f0d; display: block; font-weight: 600; margin-bottom: 2pt; }

  /* ── Footer ── */
  .policy-footer { margin-top: 28pt; padding-top: 20pt; border-top: 1.5pt solid #1a1a1a; page-break-inside: avoid; }
  .policy-footer-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20pt; margin-bottom: 20pt; }
  .sign-label { font-family: 'DM Mono', monospace; font-size: 7pt; letter-spacing: 0.10em; text-transform: uppercase; color: #888; margin-bottom: 20pt; display: block; }
  .sign-line { height: 0.5pt; background: #999; margin-bottom: 4pt; }
  .sign-name { font-size: 9pt; color: #444; }
  .policy-footer-meta { padding-top: 12pt; border-top: 0.3pt solid #ddd; }
  .policy-footer-meta p { font-family: 'DM Mono', monospace; font-size: 7pt; color: #999; letter-spacing: 0.04em; margin-bottom: 3pt; }
  .disclaimer-small { font-style: italic; color: #bbb; }
  
  @media print { .policy-cover-strip { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
  <div class="policy-cover-strip">
    <span class="cover-brand">GovAI Suite — AI Policy Studio</span>
    <span class="cover-badge">GOVERNANCE DOCUMENT</span>
  </div>
  ${policyHtml}
</body>
</html>`;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    showNotification('Pop-up blocked. Please allow pop-ups for this site.', 'error');
    return;
  }
  printWindow.document.write(printDoc);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 800);
  addAuditEntry('Policy exported as PDF — ' + title, 'export');
}

function buildSimplePdf(text) {
  const maxCharsPerLine = 88;
  const lines = wrapPdfLines(text.split("\n"), maxCharsPerLine);
  const pageHeight = 792;
  const topMargin = 740;
  const lineHeight = 16;
  const linesPerPage = 42;
  const pages = [];

  for (let index = 0; index < lines.length; index += linesPerPage) {
    pages.push(lines.slice(index, index + linesPerPage));
  }

  const objects = [];
  const addObject = (body) => {
    objects.push(body);
    return objects.length;
  };

  const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const pageIds = [];

  pages.forEach((pageLines) => {
    const content = createPdfContent(pageLines, topMargin, lineHeight);
    const contentId = addObject(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    const pageId = addObject(
      `<< /Type /Page /Parent 0 0 R /MediaBox [0 0 612 ${pageHeight}] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  });

  const pagesId = addObject(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`);
  const catalogId = addObject(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  pageIds.forEach((pageId) => {
    objects[pageId - 1] = objects[pageId - 1].replace("/Parent 0 0 R", `/Parent ${pagesId} 0 R`);
  });

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

function createPdfContent(lines, topMargin, lineHeight) {
  const commands = ["BT", "/F1 11 Tf", "50 0 0 50 50 50 Tm"];
  let y = topMargin;

  lines.forEach((line, index) => {
    const safeLine = escapePdfText(line);
    const fontSize = index === 0 ? 16 : 11;
    commands.push(`/F1 ${fontSize} Tf`);
    commands.push(`1 0 0 1 50 ${y} Tm`);
    commands.push(`(${safeLine}) Tj`);
    y -= index === 0 ? lineHeight + 8 : lineHeight;
  });

  commands.push("ET");
  return commands.join("\n");
}

function wrapPdfLines(lines, maxChars) {
  const wrapped = [];
  lines.forEach((line) => {
    if (!line) {
      wrapped.push("");
      return;
    }

    const words = line.split(/\s+/);
    let current = "";

    words.forEach((word) => {
      const proposal = current ? `${current} ${word}` : word;
      if (proposal.length > maxChars) {
        if (current) wrapped.push(current);
        current = word;
      } else {
        current = proposal;
      }
    });

    if (current) wrapped.push(current);
  });
  return wrapped;
}

function escapePdfText(value) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function fallbackCopyText(text) {
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "absolute";
  helper.style.left = "-9999px";
  document.body.appendChild(helper);
  helper.select();
  document.execCommand("copy");
  document.body.removeChild(helper);
}

// ─── Regulatory Timeline ────────────────────────────────────────────────────
function initRegTimeline() {
  updateCountdowns();
}

function updateCountdowns() {
  const now = new Date();
  const aug2026 = new Date("2027-12-02");
  const daysTo2026 = Math.ceil((aug2026 - now) / (1000 * 60 * 60 * 24));
  const deadlineEl = document.getElementById("daysToDeadline");
  if (deadlineEl) {
    deadlineEl.textContent = daysTo2026 > 0 ? daysTo2026.toLocaleString() : "In force";
  }

  function fmt(targetDate) {
    const diff = targetDate - now;
    if (diff <= 0) return "In force";
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 365 ? Math.round(days / 30.4) + " months" : days + " days";
  }

  const c2026 = document.getElementById("countdownAug2026");
  const c2027 = document.getElementById("countdownAug2027");
  if (c2026) c2026.textContent = fmt(new Date("2027-12-02"));
  if (c2027) c2027.textContent = fmt(new Date("2027-08-02"));
}

// ─── Policy Library ────────────────────────────────────────────────────────
const policyLibrary = [];

function addPolicyToLibrary(html, context) {
  const entry = {
    id: 'POL-' + Date.now().toString(36).toUpperCase().slice(-6),
    name: (context.companyName || 'Organisation') + ' — AI Governance Policy',
    company: context.companyName || 'Organisation',
    sector: context.industry || 'General',
    region: context.region || '—',
    riskScore: context.riskScore || 0,
    riskLabel: context.riskLabel || 'Unknown',
    html: html,
    timestamp: new Date().toISOString(),
    ts: new Date().toLocaleString('en-GB', {day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
  };
  policyLibrary.unshift(entry);
  addAuditEntry('Policy generated — ' + entry.name, 'generate');
  document.getElementById('exportAllBtn') && (document.getElementById('exportAllBtn').style.display = '');
  return entry;
}

function renderPoliciesPanel() {
  const empty = document.getElementById('policiesEmpty');
  const list  = document.getElementById('policiesList');
  if (!empty || !list) return;

  if (!policyLibrary.length) {
    empty.style.display = 'flex';
    list.innerHTML = '';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = policyLibrary.map(function(p, i) {
    return '<div class="policy-card">'
      + '<div class="policy-card-head">'
      + '<div>'
      + '<div class="policy-card-name">' + escapeHtml(p.name) + '</div>'
      + '<div class="policy-card-meta">' + escapeHtml(p.ts) + ' · ' + escapeHtml(p.sector) + ' · Risk: ' + p.riskScore + '/100</div>'
      + '</div>'
      + '<div class="policy-card-actions">'
      + '<button class="ghost-button" onclick="reopenPolicy(' + i + ')" title="Open policy">'
      + '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
      + '</button>'
      + '<button class="ghost-button" onclick="downloadPolicyFromLib(' + i + ')" title="Download PDF">'
      + '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
      + '</button>'
      + '</div>'
      + '</div>'
      + '<div class="policy-card-body">ID: <strong>' + escapeHtml(p.id) + '</strong> · '
      + escapeHtml(p.company) + ' · ' + escapeHtml(p.region)
      + '</div>'
      + '</div>';
  }).join('');
}

function reopenPolicy(i) {
  const p = policyLibrary[i];
  if (!p) return;
  setModule('policy-library'); // stay on policies but show in canvas
  // Switch to main view and populate canvas
  setModule('policy-library');
  if (policyCanvas) policyCanvas.innerHTML = p.html;
  addAuditEntry('Policy reopened — ' + p.name, 'action');
}

function downloadPolicyFromLib(i) {
  const p = policyLibrary[i];
  if (!p) return;
  if (policyCanvas) policyCanvas.innerHTML = p.html;
  setTimeout(() => window.print(), 100);
  addAuditEntry('Policy exported — ' + p.name, 'export');
}

function exportAllPolicies() {
  if (!policyLibrary.length) return;
  const lines = policyLibrary.map(function(p) {
    return '='.repeat(60) + '\n' + p.name + '\n' + p.ts + '\n' + '='.repeat(60) + '\n' + p.html.replace(/<[^>]+>/g,'') + '\n';
  });
  const blob = new Blob([lines.join('\n')], {type:'text/plain'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'GovAI-All-Policies-' + new Date().toISOString().slice(0,10) + '.txt';
  a.click();
  addAuditEntry('All policies exported (' + policyLibrary.length + ')', 'export');
}

// ─── Audit Log ─────────────────────────────────────────────────────────────
const auditLog = [];

function addAuditEntry(message, type) {
  type = type || 'action';
  const entry = {
    ts: new Date().toLocaleTimeString('en-GB', {hour:'2-digit',minute:'2-digit',second:'2-digit'}),
    message: message,
    type: type
  };
  auditLog.push(entry);
}

function renderAuditPanel() {
  const list = document.getElementById('auditLogList');
  if (!list) return;

  const badgeClass = { action:'badge-action', generate:'badge-generate', export:'badge-export', risk:'badge-risk' };
  const badgeLabel = { action:'Action', generate:'Generated', export:'Export', risk:'Risk' };

  const startEntry = '<div class="audit-log-entry">'
    + '<span class="audit-log-time" id="sessionStartTime">' + (list.querySelector('#sessionStartTime') ? list.querySelector('#sessionStartTime').textContent : '--:--:--') + '</span>'
    + '<span class="audit-log-msg"><strong>Session started</strong></span>'
    + '<span class="audit-log-badge badge-action">Session</span>'
    + '</div>';

  const entries = auditLog.map(function(e) {
    const bc = badgeClass[e.type] || 'badge-action';
    const bl = badgeLabel[e.type] || 'Action';
    return '<div class="audit-log-entry">'
      + '<span class="audit-log-time">' + escapeHtml(e.ts) + '</span>'
      + '<span class="audit-log-msg">' + escapeHtml(e.message) + '</span>'
      + '<span class="audit-log-badge ' + bc + '">' + bl + '</span>'
      + '</div>';
  }).reverse();

  list.innerHTML = startEntry + entries.join('');
}

function exportAuditLog() {
  const lines = [
    'GOVAI SUITE — SESSION AUDIT LOG',
    'Exported: ' + new Date().toISOString(),
    '='.repeat(50),
    '',
    'Session start: ' + (document.getElementById('sessionStartTime') ? document.getElementById('sessionStartTime').textContent : '—'),
    '',
    ...auditLog.map(function(e) { return '[' + e.ts + '] [' + e.type.toUpperCase() + '] ' + e.message; })
  ];
  const blob = new Blob([lines.join('\n')], {type:'text/plain'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'GovAI-Audit-Log-' + new Date().toISOString().slice(0,10) + '.txt';
  a.click();
}

// ─── Frameworks Dropdown ───────────────────────────────────────────────────
let _fwCloseTimer;

function openFwDrop() {
  const drop = document.getElementById('fwDrop');
  const btn  = document.getElementById('fwDropBtn');
  const chevron = document.getElementById('fwChevron');
  if (drop && btn) {
    const rect = btn.getBoundingClientRect();
    drop.style.top  = (rect.bottom + 6) + 'px';
    drop.style.left = (rect.left + rect.width/2 - 140) + 'px';
    drop.classList.add('open');
  }
  if (chevron) chevron.style.transform = 'rotate(180deg)';
  clearTimeout(_fwCloseTimer);
}

function scheduleFwClose() {
  _fwCloseTimer = setTimeout(closeFwDrop, 180);
}

function cancelFwClose() {
  clearTimeout(_fwCloseTimer);
}

function closeFwDrop() {
  const drop = document.getElementById('fwDrop');
  const chevron = document.getElementById('fwChevron');
  if (drop) drop.classList.remove('open');
  if (chevron) chevron.style.transform = '';
}

document.addEventListener('click', function(e) {
  if (!e.target.closest('#fwDropWrap')) closeFwDrop();
});
