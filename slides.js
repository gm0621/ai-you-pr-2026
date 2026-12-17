const slides = [...document.querySelectorAll('.slide')];
const chapterLinks = [...document.querySelectorAll('.chapters a')];
const chapterStarts = chapterLinks.map(link => slides.findIndex(slide => '#' + slide.id === link.hash));
const storyLinks = [...document.querySelectorAll('.storyline a')];
const storyStarts = storyLinks.map(link => slides.findIndex(slide => '#' + slide.id === link.hash));
const storyChapters = [
  { name: 'past', year: '2025', label: '過去', summary: '回顧與承接：N-Ticket 與 ISO 27001' },
  { name: 'present', year: '2026', label: '現在', summary: '先說工作構思，再沿時間軸看交付' },
  { name: 'future', year: '2027', label: '未來', summary: '產品化、AI 架構重構與 N-Cloud 8 技術研究' }
];
const chapterJourneys = {
  'nticket-alert-handoff': { from: '2025', to: '2026', label: '工作構思' },
  'future-plans': { from: '2026', to: '2027', label: '未來規劃' }
};
const formerFuturePlanHashes = new Set([
  '#nticket-scope', '#launch-dependencies', '#product-roadmap', '#launch-acceptance', '#personal-growth'
]);
const formerAnnualDeliveryHashes = new Set([
  '#annual-gantt-details', '#timeline', '#annual', '#first-half', '#second-half', '#iso-goal', '#kickoff-follow-up'
]);
const presentation = document.querySelector('.presentation');
const storyTransition = document.querySelector('.story-transition');
const annualHandoff = document.querySelector('.annual-handoff');
const openingSlide = document.querySelector('#ai-opening');
const openingRobot = openingSlide.querySelector('.cover-robot');
const coverGatherArtwork = openingSlide.querySelector('.cover-gather-artwork');
const transitionYear = document.querySelector('#transition-year');
const transitionLabel = document.querySelector('#transition-label');
const transitionSummary = document.querySelector('#transition-summary');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('.okr-code-source').replaceChildren(
  document.querySelector('.okr-code-before code').cloneNode(true)
);
const slidePicker = document.querySelector('#slide-picker');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const progress = document.querySelector('#progress');
const chapterProgress = document.querySelector('#chapter-progress');
const fullscreen = document.querySelector('#fullscreen');
const speakerButton = document.querySelector('#speaker-notes');
const speakerDialog = document.querySelector('#speaker-dialog');
const speakerDialogTitle = document.querySelector('#speaker-dialog-title');
const speakerSlideTitle = document.querySelector('#speaker-slide-title');
const speakerContent = document.querySelector('#speaker-dialog-content');
const upgradePreflightLink = document.querySelector('.upgrade-preflight-link');
const moduleAuditDemo = document.querySelector('.module-audit-demo');
const moduleAuditDemoButton = moduleAuditDemo.querySelector('button');
const moduleAuditDemoAction = moduleAuditDemo.querySelector('.module-audit-demo-action');
const moduleAuditDemoIntro = moduleAuditDemo.querySelector('.module-audit-demo-intro');
const moduleAuditDemoView = moduleAuditDemo.querySelector('.module-audit-demo-view');
const moduleAuditDemoField = moduleAuditDemoView.querySelector('.module-audit-demo-field');
const moduleAuditDemoResult = { page: '表單設定', status: '繼續編輯', showField: true };
const revealSequences = {
  'ai-opening': {
    steps: [
      ['喚醒 AI', '圓形變成 AI 機器人'],
      ['展開三個年份', '2025 回顧、2026 成果、2027 計畫'],
      ['亮起 2025', '2025 已亮起，等你繼續']
    ],
    done: '進入 2025 回顧',
    nextSlide: 'past-2025'
  },
  'past-2025': {
    steps: [['連起兩個重點', '用 N-Ticket 把產品流程和風險管控接起來，支援派工、驗收、留證和追蹤改善']],
    done: '前往 2026'
  },
  'goal-review': {
    steps: [
      ['亮起 N-Ticket', 'N-Ticket 截至 12 月 6 日盤點 42 項功能開發成果，獨立版待驗收'],
      ['亮起 ISO 27001', '公司於 11 月 11 日取得 ISO 27001 證書'],
      ['匯成產品方案', '提出 N-Ticket 與 ISO 產品方案，接續 2027 年的產品化目標']
    ],
    done: '前往 2027'
  },
  'nticket-alert-handoff': {
    replay: replayIncidentStep,
    advanceWithFirstStep: true,
    pauseAtEnd: true,
    sequenceLength: 7,
    steps: [
      ['誰來處理？', '誰接手？幾點前回應？要做什麼？'],
      ['N-Ticket 接住告警', '告警展開為 N-Ticket 工單，狀態為待接單'],
      ['值班工程師接手', '網管值班工程師已接單，工單移到處理中'],
      ['驗收並結案', '09:26 服務恢復，09:30 主管驗收。服務恢復了，但備援真的有用嗎？']
    ],
    done: '進入 ISO 控制檢視'
  },
  'nticket-iso-controls': {
    replay: replayIncidentStep,
    render: renderIncidentEvidence,
    continueTo: playAnnualHandoff,
    stepOffset: 4,
    sequenceLength: 7,
    steps: [
      ['查看風險與控制', '主線中斷，分點無法登入總部系統。切到備援後，確認分點能否登入'],
      ['查看處置證據', '工單留有切換和登入測試紀錄。本次備援未保住服務，臨時處置後才恢復'],
      ['指派改善並複驗', '指派修正連線設定，並在演練中再次驗證總部系統可用']
    ],
    done: '進入年度轉場'
  },
  'annual-gantt': {
    replay: replayAnnualTrack,
    continueTo: openProductOverviewFromAnnualGantt,
    pauseAtEnd: true,
    steps: [
      ['亮起 N-APP', '1 至 2 月登入整合，7 至 8 月雙平台驗證，9 至 10 月改版上架'],
      ['亮起 N-Ticket', '2 月啟動 N-Ticket。截至 12 月 6 日盤點 42 項功能開發成果，12 月持續推進部署與測試'],
      ['亮起 ISO 27001', '4 月 22 日啟動，11 月 11 日取證，12 月持續維護 N-Ticket，辦理 ISO 文件簽核與留證'],
      ['亮起組織轉型／開發品質', '4 至 5 月制定 Coding Style 與 IDE 規範。4 至 6 月 Playwright 測試，7 至 10 月 AI 腳本測試，11 至 12 月整合上線、測試與還原演練']
    ]
  },
  'nticket-product-demo': {
    render: renderProductOverview,
    replay: replayProductOverview,
    continueTo: openRiskFollowThroughFromProductOverview,
    pauseAtSteps: [1, 2],
    pauseAtEnd: true,
    steps: [
      ['看告警派工', 'N-Cloud 告警轉成工單，經過接手、處理與驗收'],
      ['加入 ISO 文件', '加入 ISO 文件建檔、簽核與留證，兩種工作匯入場景機制，各自設定角色、流程與表單'],
      ['亮出產品賣點', '盤點 42 項功能開發成果，涵蓋多種工單流程、文件簽核與查找稽核證據']
    ],
    done: '看結案後怎麼管風險'
  },
  'nticket-iso-dispatch': {
    continueTo: openIsmsExamplesFromDispatch,
    pauseAtSteps: [0, 1],
    pauseAtEnd: true,
    steps: [
      ['播放自動派單', '先亮每季首月 1 日，再亮系統負責人與複查帳號權限，組成 N-Ticket 工單'],
      ['亮出執行證據', '第 4 階留下複查清冊、權限調整結果與完成日期']
    ],
    done: '看 A、B 兩家公司的做法'
  },
  'nticket-product-advantages': {
    replay: replaySceneMerge,
    pauseAtSteps: [1, 2],
    steps: [
      ['亮起 N-Cloud 告警', 'N-Cloud 偵測異常，通知 N-Ticket'],
      ['亮起 ISO 27001', 'ISO 27001 包含文件改版、簽核與例行留證'],
      ['匯入 N-Ticket 場景機制', '兩條工作線匯入 N-Ticket，決定什麼時候、什麼人、做什麼事']
    ],
    done: '查看已交付功能'
  },
  'nticket-completed': {
    continueTo: openFeatureUpgrade,
    pauseAtSteps: [2],
    pauseAtEnd: true,
    steps: [
      ['揭曉開發成果', '截至 2026 年 12 月 6 日，盤點 42 項功能開發成果'],
      ['展開六類功能', 'ISO 文件管理 10 項、ISO 執行紀錄 5 項、角色與權限 6 項、場景與工單操作 8 項、欄位與表單 7 項、流程與歷程 6 項'],
      ['亮出新增 7 項', '42 項中的 7 項新增功能已展開，依工單操作、欄位與表單、流程與歷程排列']
    ],
    done: '查看功能交付與升級準備'
  },
  'nticket-product-launch': {
    replay: replayRenewalStep,
    pauseAtEnd: true,
    steps: [
      ['看為什麼容易漏做', '取證後，季度帳號權限複核仍可能仰賴窗口記日期、開單與追進度，換人時容易漏做'],
      ['示意到期自動開單', '排程規劃示意，每季第一個月 1 日開出季度帳號權限複核工單'],
      ['亮出負責人', '由各系統指定負責人接手'],
      ['亮出完成期限', '開單後 14 日內完成'],
      ['亮出工作內容', '核對帳號、角色和權限，處理已無需要或過度授權的項目'],
      ['亮出證據與追蹤', '留下權限複核清單、處置結果與完成日期。試點要驗證能否減少催辦，形成可銷售的場景']
    ],
    done: '看客戶與市場需求'
  },
  'nticket-market-perspective': {
    continueTo: openBusinessFromMarket,
    pauseAtSteps: [0],
    pauseAtEnd: true,
    steps: [
      ['看未來市場需求', '依序亮出三個未來市場需求來源：納管機關的分級要求、政府標案的證書條件，以及上市櫃與供應商的採購條件'],
      ['看我怎麼用回饋改產品', '從 NP 業務帶回的案例找出卡點，評估設定或改版，再照客戶原本的做法試一次']
    ],
    done: '看商業切入視角'
  },
  'ai-precision': {
    render: renderAiPrecision,
    pauseAtSteps: [1],
    pauseAtEnd: true,
    steps: [
      ['看 Markdown 範例', '以工單編號搜尋為例，依序列出需求、可改範圍、保留的資料與權限，以及通過驗收的條件'],
      ['交給 AI 分段實作', '我確認 Markdown 的四項條件，再讓 AI 照範圍分段實作與測試'],
      ['看改動與驗收對照', 'AI 這輪新增工單編號搜尋。對照 Markdown，有權限查得到且無權限查不到才通過，無權限仍查得到就退回修正'],
      ['看修正重測與上線', '把無權限仍可查到工單的結果交回 AI 修正。用原本無權限的帳號重查 T-042，確認查不到，再由人決定何時上線']
    ],
    done: '看 AI 開發的限制'
  },
  'nticket-feature-comparison': {
    pauseAtEnd: true,
    steps: [
      ['亮出工時比較', '場景、流程與表單串接。AI 協作日誌記錄 2 小時 50 分，純人工事後估算 4 小時 30 分至 7 小時，推估省 1 小時 40 分至 4 小時 10 分']
    ],
    done: '看 2.86 隔離預演'
  },
  workflow: {
    continueTo: openWorkflowDelivery,
    steps: [
      ['看 AI 交出的腳本', 'AI 起草唯讀盤點腳本並整理待驗風險'],
      ['看我如何執行', '我選定 PostgreSQL 17，執行盤點、核對輸出並還原備份'],
      ['揭曉測試結果', '171 項腳本測試通過']
    ],
    done: '查看驗證明細'
  },
  'nticket-preflight-impact': {
    pauseAtEnd: true,
    steps: [
      ['看 AI 怎麼起草預檢', 'AI 把主機查核寫成唯讀腳本，定位可能影響查詢的舊時間型別'],
      ['看我怎麼到主機實跑', '我到目標主機實跑，確認沒有啟用主備或複寫，並另外核對查詢結果'],
      ['亮出上線判斷', '先採用查詢修正，正式升級暫緩，待 ISO 和上線條件確認']
    ],
    done: '看七個模組的開發工時'
  },
  'ai-collaboration-checks': {
    render: renderAiCollaborationChecks,
    continueTo: openOkrFromAiChecks,
    pauseAtSteps: [3],
    pauseAtEnd: true,
    steps: [
      ['看開發卡點', '找出反覆出現的 Bug 為什麼重現，再走完整段工單流程'],
      ['看完成度與需求', '實際驗收功能是否做完，確認客戶真正想解決的問題'],
      ['看維護與 UX', '由工程師規劃長期維護，再確認使用者操作時是否順手'],
      ['看品質結語', 'AI 能加快開發，品質仍要靠人介入，逐步測試、反覆確認']
    ],
    done: '前往組織轉型'
  },
  okr: {
    render: renderOkr,
    replay: replayOkr,
    continueTo: openOkrSummary,
    pauseAtSteps: [1],
    steps: [
      ['亮起規範與流程', '小組統一排版與命名以利維護。Pre-Commit 搭配 Lint 在本機提交前檢查，GitLab CI 在合併前檢查。VS Code 或以它為基底的編輯器皆可使用'],
      ['播放 PHP 排版示範', '本機 Pre-Commit 呼叫 PHP CS Fixer 自動排版，GitLab MR 另有排版、測試與 OpenAPI 契約檢查'],
      ['顯示兩項成效目標', '審查時間縮短 20%，格式退件重工減少 30%，兩項目標皆待實測']
    ],
    done: '看今年已交付的成果'
  },
  'nticket-isms-fit': {
    continueTo: openProductPlanningFromIsms,
    pauseAtSteps: [0],
    pauseAtEnd: true,
    steps: [
      ['上傳兩份原檔', 'A 公司的原檔先進入 A 公司設定，再播放 B 公司的原檔和設定，停住比較各自的 ISMS 做法']
    ],
    done: '看產品規劃'
  },
  'nticket-business': {
    continueTo: openAiFromMarket,
    pauseAtEnd: true,
    steps: [],
    done: '進入 AI 協作'
  },
  'nticket-gantt': {
    render: renderLaunchMilestone,
    continueTo: openCompanySuggestionsFromLaunch,
    pauseAtEnd: true,
    steps: [
      ['亮出 1 月底候選版', '1 月底交候選版，完成首發功能整合與自測後交版'],
      ['亮出 2 月下旬驗收', '2 月下旬完成驗收，先做整機回歸與還原演練'],
      ['亮出 3 月修正與補驗', '3 月預留修正、回歸測試與補驗']
    ],
    done: '看給公司的建議'
  },
  'future-plans': {
    pauseAtSteps: [1],
    pauseAtEnd: true,
    steps: [
      ['亮出全 AI 架構重構', '以全 AI 架構重構 N-Ticket，先確認重構範圍和驗證方式'],
      ['亮出 N-Cloud 8 技術研究', '研究 N-Cloud 8 所需技術，盤點需求與驗證可行性']
    ],
    done: '看 N-Ticket 首發時程'
  },
  'company-support': {
    pauseAtSteps: [1],
    pauseAtEnd: true,
    steps: [
      ['亮出固定學習時間', '保留固定學習時間，例如每月半天，讓同事在工作時間學習並實作'],
      ['亮出員工自辦交流', '支持員工自己提題辦交流活動，有興趣的同事可以自由參加']
    ],
    done: '前往結尾'
  }
};
let current = 0;
let revealed = 0;
let activeReveal;
let storyAnimation;
let yearCircleAnimations = [];
let openingRobotTravel;
let chapterJourneySource;
let incidentGuideTravel;
let incidentTicketTravel;
let annualHandoffTravel;
let annualHandoffSource;
let annualTrackHighlights = [];
let aiOkrHandoff;
let okrSummaryExit;
let marketAiHandoff;
let audienceHandoff;
let workflowCardHandoff;
let workflowResultExit;
let featureUpgradeHandoff;
let slideExitPulses;
let moduleAuditDemoAnimation;

function cancelAnnualTrackHighlights() {
  for (const animation of annualTrackHighlights) animation.cancel();
  annualTrackHighlights = [];
}

function cancelSlideExitPulse() {
  slideExitPulses?.forEach(animation => animation.cancel());
  slideExitPulses = undefined;
}

function resetOpeningRobot() {
  openingRobotTravel?.cancel();
  openingRobotTravel = undefined;
  openingSlide.removeAttribute('data-year-return');
  openingSlide.removeAttribute('data-year-paused');
  chapterJourneySource = undefined;
}

function openingRobotOffset(circle) {
  const robotBox = openingRobot.getBoundingClientRect();
  const circleBox = circle.getBoundingClientRect();
  return circleBox.left + circleBox.width / 2 - robotBox.left - robotBox.width / 2;
}

function getOpeningYearOrigin(circle) {
  const year = circle.querySelector('strong');
  return {
    circle: circle.getBoundingClientRect(),
    year: year.getBoundingClientRect(),
    fontSize: Number.parseFloat(getComputedStyle(year).fontSize)
  };
}

async function finishOpeningRobotTravel(travel) {
  openingRobotTravel = travel;
  try {
    await travel.finished;
  } catch (error) {
    if (error.name === 'AbortError') return false;
    throw error;
  }
  return openingRobotTravel === travel;
}

async function moveRobotTo2025() {
  if (reducedMotion.matches) return true;
  if (openingRobotTravel) return false;
  const circle = openingSlide.querySelector('.cover-years [data-year="2025"]');
  const distance = openingRobotOffset(circle);
  const travel = openingRobot.animate([
    { translate: '0 0' },
    { translate: `${distance * .76}px -5px`, offset: .72 },
    { translate: `${distance}px 0` }
  ], { duration: 530, easing: 'cubic-bezier(.35,.02,.25,1)', fill: 'forwards' });
  return finishOpeningRobotTravel(travel);
}

function getPausedYearCircle() {
  return openingSlide.querySelector(`.cover-years [data-year="${openingSlide.dataset.yearPaused}"]`);
}

function endStoryTransition() {
  for (const animation of yearCircleAnimations) animation.cancel();
  yearCircleAnimations = [];
  if (storyTransition.hasAttribute('data-year-circle')) {
    storyTransition.removeAttribute('data-year-circle');
    openingSlide.removeAttribute('data-year-transition-source');
    openingSlide.hidden = slides[current] !== openingSlide;
    openingSlide.inert = false;
    resetOpeningRobot();
  }
  annualHandoffTravel?.cancel();
  annualHandoffTravel = undefined;
  if (annualHandoffSource) {
    annualHandoffSource.inert = false;
    annualHandoffSource = undefined;
    annualHandoff.hidden = true;
    next.textContent = '下一頁';
  }
  storyAnimation?.cancel();
  storyAnimation = undefined;
  storyTransition.hidden = true;
}

function updateStory(chapter, openingOrigin) {
  const prior = presentation.dataset.story;
  presentation.dataset.story = chapter?.name ?? 'intro';
  endStoryTransition();
  if (!chapter || prior === chapter.name || reducedMotion.matches) return;

  transitionYear.textContent = chapter.year;
  transitionLabel.textContent = chapter.label;
  transitionSummary.textContent = chapter.summary;
  storyTransition.hidden = false;
  if (openingOrigin) {
    expandOpeningYear(openingOrigin);
    return;
  }
  storyAnimation = storyTransition.animate([
    { opacity: 1 },
    { opacity: 1, offset: .78 },
    { opacity: 0 }
  ], { duration: 1350, easing: 'ease-out', fill: 'forwards' });
  storyAnimation.onfinish = endStoryTransition;
}

function expandOpeningYear({ circle, year, fontSize }) {
  openingSlide.hidden = false;
  openingSlide.inert = true;
  openingSlide.setAttribute('data-year-transition-source', '');
  storyTransition.dataset.yearCircle = transitionYear.textContent;

  const panel = storyTransition.getBoundingClientRect();
  const target = transitionYear.getBoundingClientRect();
  const x = circle.left - panel.left + circle.width / 2;
  const y = circle.top - panel.top + circle.height / 2;
  const start = `circle(${circle.width / 2}px at ${x}px ${y}px)`;
  const finish = `circle(${Math.hypot(panel.width, panel.height) / 2 + 2}px at 50% 50%)`;
  const dx = year.left + year.width / 2 - target.left - target.width / 2;
  const dy = year.top + year.height / 2 - target.top - target.height / 2;
  const scale = fontSize / Number.parseFloat(getComputedStyle(transitionYear).fontSize);
  const entrance = { duration: 650, easing: 'cubic-bezier(.25,.72,.25,1)', fill: 'both' };
  yearCircleAnimations = [
    storyTransition.animate([{ clipPath: start }, { clipPath: finish }], entrance),
    transitionYear.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }, { transform: 'none' }], entrance),
    ...[transitionLabel, transitionSummary].map(element => element.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 280, delay: 330, fill: 'both'
    }))
  ];
  yearCircleAnimations[0].onfinish = () => { openingSlide.hidden = true; };
  storyAnimation = storyTransition.animate([
    { opacity: 1, offset: 0 },
    { opacity: 1, offset: .77 },
    { opacity: 0 }
  ], { duration: 1380, easing: 'ease-out', fill: 'both' });
  storyAnimation.onfinish = endStoryTransition;
}

function renderRevealItems(slide, position) {
  for (const item of slide.querySelectorAll('[data-reveal-from], [data-reveal-until]')) {
    item.hidden = position < Number(item.dataset.revealFrom ?? 0)
      || position >= Number(item.dataset.revealUntil ?? Infinity);
  }
  for (const step of slide.querySelectorAll('[data-reveal-step]')) {
    const start = Number(step.dataset.revealStep);
    const end = Number(step.dataset.revealStepEnd ?? start);
    if (position >= start && position <= end) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  }
}

function renderLaunchMilestone(slide, position) {
  for (const milestone of slide.querySelectorAll('[data-launch-milestone]')) {
    milestone.toggleAttribute('data-launch-active', Number(milestone.dataset.launchMilestone) === position);
  }
}

function nextSlideLabel() {
  const nextSlide = slides[current + 1];
  const journey = nextSlide && Object.hasOwn(chapterJourneys, nextSlide.id) ? chapterJourneys[nextSlide.id] : null;
  return journey ? `前往 ${journey.to}` : '下一頁';
}

function isUpgradeRehearsalEntry() {
  return slides[current].id === 'workflow' && history.state?.fromUpgradeCard === true;
}

function isOkrEntryFromAiChecks() {
  return slides[current].id === 'okr' && history.state?.fromAiChecks === true;
}

function isMarkdownEntryFromModuleAudit() {
  return slides[current].id === 'ai-precision' && history.state?.fromModuleAudit === true;
}

function isProductEntryFromAnnualGantt() {
  return slides[current].id === 'nticket-product-demo' && history.state?.fromAnnualGantt === true;
}

function renderReveal(incidentOrigin) {
  cancelAnnualTrackHighlights();
  const { steps, done, stepOffset = 0, sequenceLength = steps.length, render = renderRevealItems } = activeReveal;
  const slide = slides[current];
  const step = steps[revealed];
  const atEnd = current === slides.length - 1 && !step;
  const revealNext = slide.querySelector('.reveal-next');
  const advanceHadFocus = document.activeElement === next || document.activeElement === revealNext;
  render(slide, revealed, incidentOrigin);
  slide.querySelector('.reveal-count')?.replaceChildren(`${revealed + stepOffset} / ${sequenceLength}`);
  if (revealNext) {
    revealNext.hidden = atEnd;
    revealNext.replaceChildren(step?.[0] ?? done ?? '');
  }
  next.textContent = step ? '下一步' : nextSlideLabel();
  next.disabled = atEnd;
  previous.textContent = revealed > 0 ? '上一步' : '上一頁';
  if (revealed === 1 && isUpgradeRehearsalEntry()) previous.textContent = '回到升級準備';
  if (revealed === 1 && isOkrEntryFromAiChecks()) previous.textContent = '回到 AI 協作';
  if (revealed === 1 && isMarkdownEntryFromModuleAudit()) previous.textContent = '回到開發工時';
  if (revealed === 1 && isProductEntryFromAnnualGantt()) previous.textContent = '回到年度總表';
  previous.disabled = current === 0 && revealed === 0;
  if (atEnd && advanceHadFocus) slide.querySelector('h1, h2').focus({ preventScroll: true });
}

function showSlide(focusHeading = false, startingStep, openingOrigin) {
  slides[current].removeAttribute('data-audience-arrival');
  slides[current].removeAttribute('data-feature-upgrade-arrival');
  slides[current].removeAttribute('data-iso-evidence-return');
  slides[current].removeAttribute('data-okr-checkpoint-arrival');
  slides[current].removeAttribute('data-okr-step-handoff');
  cancelWorkflowCardHandoff();
  cancelAiOkrHandoff();
  cancelOkrSummaryExit();
  cancelMarketAiHandoff();
  cancelAudienceHandoff();
  cancelWorkflowResultExit();
  cancelFeatureUpgrade();
  cancelSlideExitPulse();
  if (slides[current].id === 'nticket-module-audit') resetModuleAuditDemo();
  cancelAnnualTrackHighlights();
  incidentTicketTravel?.cancel();
  incidentGuideTravel?.cancel();
  openingSlide.removeAttribute('data-cover-gathering');
  if (!openingOrigin) resetOpeningRobot();
  if (speakerDialog.open) speakerDialog.close();
  if (formerAnnualDeliveryHashes.has(location.hash)) history.replaceState(history.state, '', '#annual-gantt');
  if (formerFuturePlanHashes.has(location.hash)) history.replaceState(history.state, '', '#future-plans');
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  current = Math.max(0, index);
  const returnedFromOkr = slides[current].id === 'ai-collaboration-checks' && history.state?.fromOkr === true;
  const returnedFromMarkdown = slides[current].id === 'nticket-module-audit' && history.state?.fromMarkdown === true;
  slides[current].toggleAttribute('data-okr-return', returnedFromOkr);
  slides[current].toggleAttribute('data-markdown-return', returnedFromMarkdown);
  if (slides[current].id === 'nticket-isms-fit') {
    slides[current].toggleAttribute('data-iso-evidence-arrival', history.state?.fromDispatchEvidence === true);
  }
  if (returnedFromMarkdown) finishModuleAuditDemo();
  slides.forEach((slide, slideIndex) => {
    slide.hidden = slideIndex !== current;
    slide.toggleAttribute('data-active', slideIndex === current);
  });
  const chapter = Math.max(0, chapterStarts.findLastIndex(start => start <= current));
  const story = storyStarts.findLastIndex(start => start <= current);
  updateStory(storyChapters[story], openingOrigin);
  storyLinks.forEach((link, index) => {
    if (index === story) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
  const chapterStart = chapter === 0 ? 0 : chapterStarts[chapter];
  const chapterEnd = chapterStarts[chapter + 1] ?? slides.length;
  const chapterTotal = chapterEnd - chapterStart;
  const chapterPage = current - chapterStart + 1;
  chapterLinks.forEach((link, linkIndex) => {
    if (linkIndex === chapter) {
      link.setAttribute('aria-current', 'location');
      link.style.setProperty('--chapter-progress', `${chapterPage / chapterTotal * 100}%`);
    } else {
      link.removeAttribute('aria-current');
    }
  });
  slidePicker.value = slides[current].id;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  activeReveal = revealSequences[slides[current].id];
  if (startingStep === undefined && returnedFromOkr) startingStep = activeReveal.steps.length;
  const startsWithFirstStep = isUpgradeRehearsalEntry() || isOkrEntryFromAiChecks()
    || isMarkdownEntryFromModuleAudit() || isProductEntryFromAnnualGantt();
  revealed = startingStep ?? (startsWithFirstStep ? 1 : 0);
  if (activeReveal) {
    slides[current].querySelector('.reveal-status').textContent = activeReveal.steps[revealed - 1]?.[1] ?? '';
    renderReveal();
  } else {
    previous.textContent = '上一頁';
    next.textContent = nextSlideLabel();
  }
  progress.textContent = `${current + 1} / ${slides.length}`;
  progress.setAttribute('aria-label', `${chapterLinks[chapter].textContent}，本章第 ${chapterPage} 頁，共 ${chapterTotal} 頁。簡報第 ${current + 1} 頁，共 ${slides.length} 頁。`);
  chapterProgress.textContent = `本章 ${chapterPage} / ${chapterTotal}`;
  if (focusHeading) slides[current].querySelector('h1, h2').focus({ preventScroll: true });
}

async function navigate(index, focusHeading = false, startingStep = 0, entryState = null) {
  if (index < 0 || index >= slides.length || index === current) return;
  const destination = slides[index];
  if (slides[current] === openingSlide && getPausedYearCircle()?.querySelector('a').hash === '#' + destination.id) {
    expandPausedYear();
    return;
  }
  if (openingSlide.hasAttribute('data-year-return')) resetOpeningRobot();
  const from = slides[current];
  const playCoverTransition = from.id === 'cover' && destination === openingSlide && !reducedMotion.matches;
  const incidentOrigin = from.id === 'nticket-alert-handoff' && destination.id === 'nticket-iso-controls'
    && startingStep === 1 && !reducedMotion.matches ? getIncidentTransferOrigin(from) : undefined;
  let openingOrigin;
  if (from === openingSlide && destination.id === 'past-2025' && revealed >= 2 && !reducedMotion.matches) {
    if (!await moveRobotTo2025()) return;
    setRevealStep(3, activeReveal.steps[2][1]);
    openingOrigin = getOpeningYearOrigin(openingSlide.querySelector('.cover-years [data-year="2025"]'));
  }
  history.pushState(entryState, '', '#' + destination.id);
  showSlide(focusHeading, incidentOrigin ? 0 : startingStep, openingOrigin);
  if (incidentOrigin) setRevealStep(startingStep, activeReveal.steps[0][1], incidentOrigin);
  if (playCoverTransition) openingSlide.setAttribute('data-cover-gathering', '');
  if (previous.disabled && document.activeElement === previous) next.focus();
  if (next.disabled && document.activeElement === next) previous.focus();
}

async function openChapterJourney({ from, to, label }) {
  const source = slides[current].id;
  history.pushState(null, '', '#ai-opening');
  showSlide(true, 2);
  chapterJourneySource = source;
  openingSlide.dataset.yearReturn = to;
  openingSlide.querySelector('.reveal-next').textContent = `前往 ${to}`;
  next.textContent = `前往 ${to}`;
  const arrivalCircle = openingSlide.querySelector(`.cover-years li[data-year="${to}"]`);
  const origin = openingRobotOffset(openingSlide.querySelector(`.cover-years li[data-year="${from}"]`));
  const target = openingRobotOffset(arrivalCircle);
  const frames = [
    { translate: `${origin}px 0`, offset: 0 },
    { translate: `${origin}px 0`, offset: .30, easing: 'cubic-bezier(.32,0,.25,1)' },
    { translate: `${target}px 0`, offset: .74 },
    { translate: `${target}px 0`, offset: 1 }
  ];
  if (!reducedMotion.matches) {
    const travel = openingRobot.animate(frames, { duration: 1400, fill: 'both' });
    if (!await finishOpeningRobotTravel(travel)) return;
  }
  pauseOpeningYear(to, label);
}

async function start2025Pause() {
  if (!await moveRobotTo2025()) return;
  setRevealStep(3, activeReveal.steps[2][1]);
  pauseOpeningYear('2025', '年度回顧');
}

function pauseOpeningYear(year, label) {
  openingSlide.dataset.yearPaused = year;
  openingRobotTravel?.cancel();
  openingRobotTravel = undefined;
  const continueLabel = `展開 ${year} ${label}`;
  openingSlide.querySelector('.reveal-next').textContent = continueLabel;
  next.textContent = continueLabel;
  openingSlide.querySelector('.reveal-status').textContent = `${year} 已亮起。點一下或按右方向鍵展開${label}。`;
}

function expandPausedYear() {
  if (slides[current] !== openingSlide || !openingSlide.hasAttribute('data-year-paused')) return;
  const circle = getPausedYearCircle();
  const openingOrigin = reducedMotion.matches ? undefined : getOpeningYearOrigin(circle);
  const hash = circle.querySelector('a').hash;
  if (chapterJourneySource) history.replaceState(null, '', hash);
  else history.pushState(null, '', hash);
  showSlide(true, 0, openingOrigin);
}

function setRevealStep(step, status, incidentOrigin) {
  cancelSlideExitPulse();
  cancelAiOkrHandoff();
  slides[current].removeAttribute('data-okr-return');
  if (step === 0) slides[current].removeAttribute('data-iso-evidence-return');
  cancelMarketAiHandoff();
  cancelAudienceHandoff();
  cancelWorkflowResultExit();
  cancelFeatureUpgrade();
  revealed = step;
  renderReveal(incidentOrigin);
  slides[current].querySelector('.reveal-status').textContent = status;
}

function selectRevealStep(step) {
  if (!annualHandoff.hidden) endStoryTransition();
  if (step === revealed) {
    if (!reducedMotion.matches) activeReveal.replay?.(slides[current], step);
    return;
  }
  endStoryTransition();
  if (slides[current].id === 'nticket-product-advantages' && revealed === 1 && step === 2) {
    revealIsoFromAlert();
    return;
  }
  if (slides[current].id === 'nticket-product-advantages' && revealed === 2 && step === 1) {
    returnToAlertFromIso();
    return;
  }
  if (slides[current].id === 'nticket-product-demo' && step === revealed + 1) {
    if (step === 2) {
      openProductOverviewScene();
      return;
    }
    if (step === 3) {
      openProductOverviewBenefits();
      return;
    }
  }
  setRevealStep(step, activeReveal.steps[step - 1]?.[1] ?? '回到 N-Cloud 告警起點');
  if (step === 0 && !reducedMotion.matches) activeReveal.replay?.(slides[current], step);
}

function renderProductOverview(slide, step) {
  const iso = slide.querySelector('.product-overview-iso');
  const cloud = slide.querySelector('.product-overview-ticket');
  const origin = step === 2 && !cloud.hidden && iso.hidden && !reducedMotion.matches
    ? cloud.getBoundingClientRect()
    : null;
  renderRevealItems(slide, step);
  slide.querySelector('.product-overview-question').hidden = step !== 1 || !isProductEntryFromAnnualGantt();
  if (origin) {
    const destination = cloud.getBoundingClientRect();
    const x = origin.left + origin.width / 2 - destination.left - destination.width / 2;
    const y = origin.top - destination.top;
    cloud.animate([
      { translate: `${x}px ${y}px` },
      { translate: '0 0' }
    ], { duration: 340, easing: 'cubic-bezier(.2,.75,.3,1)' });
  }
}

function replayProductOverview(slide, step) {
  const group = slide.querySelector([
    '.product-overview-ticket', '.product-overview-convergence', '.product-overview-outcomes'
  ][step - 1]);
  for (const animation of group?.getAnimations({ subtree: true }) ?? []) {
    animation.currentTime = 0;
    animation.play();
  }
}

function cancelAudienceHandoff() {
  audienceHandoff?.animations.forEach(animation => animation.cancel());
  audienceHandoff?.flights.forEach(flight => flight.remove());
  audienceHandoff = undefined;
}

async function openBusinessFromMarket() {
  if (audienceHandoff) return;
  const destination = current + 1;
  const target = slides[destination];
  if (target?.id !== 'nticket-business' || reducedMotion.matches) {
    await navigate(destination, true);
    return;
  }

  const source = slides[current];
  const routes = [...source.querySelectorAll('[data-product-audience]')].map(card => {
    const salesRoute = target.querySelector(`[data-market-route="${card.dataset.productAudience}"]`);
    const color = getComputedStyle(card).getPropertyValue('--market-accent').trim();
    return { card, salesRoute, color };
  });
  const pulse = {
    flights: [],
    animations: routes.map(({ card, color }) => card.animate([
      { boxShadow: '0 0 0 transparent' },
      { boxShadow: `0 0 0 2px ${color}, 0 0 18px ${color}`, offset: .65 },
      { boxShadow: `0 0 0 1px ${color}` }
    ], { duration: 390, easing: 'ease-out', fill: 'forwards' }))
  };
  audienceHandoff = pulse;
  await Promise.allSettled(pulse.animations.map(animation => animation.finished));
  if (audienceHandoff !== pulse) return;

  const origins = routes.map(({ card }) => card.querySelector('.market-entry-point').getBoundingClientRect());
  await navigate(destination, true);
  if (slides[current] !== target) return;

  target.setAttribute('data-audience-arrival', '');
  const arrival = { animations: [], flights: [] };
  audienceHandoff = arrival;
  routes.forEach(({ card, salesRoute, color }, index) => {
    const origin = origins[index];
    const destination = salesRoute.querySelector('strong').getBoundingClientRect();
    const flight = document.createElement('span');
    flight.className = 'product-audience-flight';
    flight.setAttribute('aria-hidden', 'true');
    flight.textContent = card.querySelector('.market-entry-point').textContent;
    const left = origin.left + origin.width / 2;
    const top = origin.top + origin.height / 2;
    const dx = destination.left + destination.width / 2 - left;
    const dy = destination.top + destination.height / 2 - top;
    Object.assign(flight.style, { left: `${left}px`, top: `${top}px`, color });
    presentation.append(flight);
    arrival.flights.push(flight);
    const delay = index * 90;
    arrival.animations.push(
      flight.animate([
        { transform: 'translate(-50%, -50%)', opacity: 1 },
        { opacity: 1, offset: .72 },
        { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(.86)`, opacity: 0 }
      ], { duration: 540, delay, easing: 'cubic-bezier(.22,.68,.25,1)', fill: 'both' }),
      salesRoute.animate([
        { opacity: .22, boxShadow: '0 0 0 transparent' },
        { opacity: .22, boxShadow: '0 0 0 transparent', offset: .44 },
        { opacity: 1, boxShadow: `0 0 0 2px ${color}, 0 0 15px ${color}85`, offset: .78 },
        { opacity: 1, boxShadow: 'none' }
      ], { duration: 750, delay, easing: 'ease-out', fill: 'both' })
    );
  });
  await Promise.allSettled(arrival.animations.map(animation => animation.finished));
  if (audienceHandoff === arrival) cancelAudienceHandoff();
}

function replayAnnualTrack(slide, step) {
  const card = slide.querySelector(`.annual-track-results > button[data-reveal-step="${step}"]`);
  if (!card) return;
  const bars = slide.querySelectorAll(`tbody[data-reveal-step="${step}"] .gantt-bar`);
  return highlightAnnualElements([card, ...bars]);
}

function highlightAnnualElements(elements) {
  cancelAnnualTrackHighlights();
  annualTrackHighlights = Array.from(elements, element => {
    const accent = getComputedStyle(element).getPropertyValue('--track-accent').trim();
    return element.animate([
      { boxShadow: 'inset 0 0 0 0 transparent' },
      { offset: .3, boxShadow: `inset 0 0 0 4px ${accent}` },
      { boxShadow: 'inset 0 0 0 0 transparent' }
    ], { duration: 480, easing: 'ease-out' });
  });
  return annualTrackHighlights;
}

function replaySceneMerge(slide, step) {
  if (step !== 3) return;
  const groups = Array.from(slide.querySelectorAll('.product-scenes-merge, .product-scenes-actions'));
  const animations = groups.flatMap(group => group.getAnimations({ subtree: true }));
  for (const animation of animations) {
    animation.currentTime = 0;
    animation.play();
  }
}

function replayRenewalStep(slide, step) {
  const animations = step === 2
    ? slide.querySelector('.renewal-workflow').getAnimations({ subtree: true })
    : [...slide.querySelectorAll(`.renewal-stage [data-reveal-from="${step}"]`)].flatMap(item => item.getAnimations());
  for (const animation of animations) {
    animation.currentTime = 0;
    animation.play();
  }
}

function renderAiPrecision(slide, step) {
  renderRevealItems(slide, step);
  slide.toggleAttribute('data-markdown-scope-focus', step === 1 && isMarkdownEntryFromModuleAudit());
}

async function advanceAfterReveal(step, selector, animationName) {
  const slide = slides[current];
  const item = slide.querySelector(selector);
  const reveal = item.getAnimations().find(animation => animation.animationName === animationName);
  try {
    await reveal?.finished;
  } catch (error) {
    if (error.name !== 'AbortError') throw error;
    return;
  }
  if (slides[current] !== slide || revealed !== step - 1 || speakerDialog.open) return;
  setRevealStep(step, activeReveal.steps[step - 1][1]);
}

async function pulseBeforeSlideAdvance(target, keyframes, duration, { stagger = 0, fill = 'none' } = {}) {
  if (slideExitPulses) return false;
  if (reducedMotion.matches) return true;
  const elements = Array.isArray(target) ? target : [target];
  const pulses = elements.map((element, index) => element.animate(keyframes, {
    duration, delay: index * stagger, easing: 'ease-in-out', fill
  }));
  slideExitPulses = pulses;
  await Promise.allSettled(pulses.map(animation => animation.finished));
  if (slideExitPulses !== pulses) return false;
  cancelSlideExitPulse();
  return !speakerDialog.open;
}

async function openMarkdownFromModuleAudit(destination) {
  const row = slides[current].querySelector('.module-audit-example');
  const ready = await pulseBeforeSlideAdvance(row, [
    { outlineColor: '#8c79ad', outlineWidth: '2px', outlineOffset: '-2px' },
    { outlineColor: '#7855af', outlineWidth: '4px', outlineOffset: '-4px', offset: .45 },
    { outlineColor: '#8c79ad', outlineWidth: '2px', outlineOffset: '-2px' }
  ], 510);
  if (ready) await navigate(destination, true, 1, { fromModuleAudit: true });
}

async function openProductOverviewFromAnnualGantt() {
  const destination = current + 1;
  const ticket = slides[current].querySelector('.annual-track-results .track-ticket');
  const ready = await pulseBeforeSlideAdvance(ticket, [
    { boxShadow: 'inset 0 0 0 0 #825dbd00' },
    { boxShadow: 'inset 0 0 0 3px #825dbd, 0 0 18px #825dbd55', backgroundColor: '#e9ddfb', offset: .45 },
    { boxShadow: 'inset 0 0 0 2px #825dbd', backgroundColor: '#e9ddfb' }
  ], 500);
  if (ready) await navigate(destination, true, 1, { fromAnnualGantt: true });
}

async function openProductOverviewScene() {
  const cloud = slides[current].querySelector('.product-overview-ticket');
  const ready = await pulseBeforeSlideAdvance(cloud, [
    { boxShadow: '0 0 0 0 #bc9cff00' },
    { boxShadow: '0 0 0 2px #bc9cff, 0 0 22px #bc9cff55', offset: .5 },
    { boxShadow: '0 0 0 0 #bc9cff00' }
  ], 440);
  if (ready) setRevealStep(2, activeReveal.steps[1][1]);
}

async function openProductOverviewBenefits() {
  const hub = slides[current].querySelector('.product-overview-hub');
  if (hub.getAnimations().some(animation => animation.playState === 'running')) return;
  const ready = await pulseBeforeSlideAdvance(hub, [
    { boxShadow: 'inset 0 0 20px #a5b4f21f, 0 0 0 0 #b7b1ff00' },
    { boxShadow: 'inset 0 0 20px #a5b4f255, 0 0 0 2px #b7b1ff, 0 0 18px #b7b1ff55', offset: .5 },
    { boxShadow: 'inset 0 0 20px #a5b4f21f, 0 0 0 0 #b7b1ff00' }
  ], 420);
  if (ready) setRevealStep(3, activeReveal.steps[2][1]);
}

async function openRiskFollowThroughFromProductOverview() {
  const destination = current + 1;
  const documentBenefit = slides[current].querySelector('.product-benefit-document');
  const ready = await pulseBeforeSlideAdvance(documentBenefit, [
    { boxShadow: '0 0 0 0 #abc7ff00' },
    { boxShadow: '0 0 0 2px #abc7ff, 0 0 18px #abc7ff55', offset: .5 },
    { boxShadow: '0 0 0 0 #abc7ff00' }
  ], 440);
  if (ready) await navigate(destination, true);
}

function pulseDispatchChecklist(slide) {
  const checklist = slide.querySelector('.iso-dispatch-checklist');
  return pulseBeforeSlideAdvance(checklist, [
    { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' },
    { backgroundColor: '#d3eee1', boxShadow: '0 0 0 4px #84bdac, 0 0 14px #84bdac66', offset: .48 },
    { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' }
  ], 460);
}

async function openIsmsExamplesFromDispatch() {
  const destination = current + 1;
  const ready = await pulseDispatchChecklist(slides[current]);
  if (ready) await navigate(destination, true, 0, { fromDispatchEvidence: true });
}

async function returnToDispatchEvidence() {
  const destination = current - 1;
  const examples = [...slides[current].querySelectorAll('.iso-file-example')].reverse();
  const ready = await pulseBeforeSlideAdvance(examples, [
    { opacity: 1, transform: 'none' },
    { opacity: 0, transform: 'translateY(10px) scale(.91)' }
  ], 340, { stagger: 160, fill: 'forwards' });
  if (!ready) return;

  const slide = slides[destination];
  slide.setAttribute('data-iso-evidence-return', '');
  await navigate(destination, true, revealSequences[slide.id].steps.length);
  if (slides[current] === slide) await pulseDispatchChecklist(slide);
}

function isIsmsFileHandoffPlaying(handoff) {
  return handoff.getAnimations({ subtree: true }).some(animation =>
    animation.playState === 'running' && animation.id !== 'iso-file-setting-return');
}

async function returnIsmsFilesToExamples() {
  const handoff = slides[current].querySelector('.iso-file-handoff');
  if (isIsmsFileHandoffPlaying(handoff)) return;
  const files = [...handoff.querySelectorAll('.iso-file-packet')].reverse();
  const ready = await pulseBeforeSlideAdvance(files, [
    { top: '100%', opacity: 1, transform: 'translate(-50%, calc(-100% - 4px))' },
    { opacity: 1, offset: .82 },
    { top: '0%', opacity: 0, transform: 'translate(-50%, -65%) scale(.88)' }
  ], 530, { stagger: 650, fill: 'forwards' });
  if (ready) setRevealStep(0, 'B 與 A 的原檔已依序回到各自的文件卡');
}

const ismsSettingsPulse = [
  { boxShadow: 'inset 0 0 0 0 #d1eee600' },
  { boxShadow: 'inset 0 0 0 2px #d1eee6', filter: 'brightness(1.16)', offset: .5 },
  { boxShadow: 'inset 0 0 0 0 #d1eee600' }
];

async function openProductPlanningFromIsms() {
  const destination = current + 1;
  const handoff = slides[current].querySelector('.iso-file-handoff');
  if (isIsmsFileHandoffPlaying(handoff)) return;
  const settings = [...handoff.querySelectorAll('.iso-file-org')];
  const ready = await pulseBeforeSlideAdvance(settings, ismsSettingsPulse, 450);
  if (ready) await navigate(destination, true);
}

const productCardRetraction = [
  { opacity: 1, transform: 'none' },
  { opacity: 0, transform: 'translateY(8px) scale(.96)' }
];

async function returnToIsmsSettings(destination) {
  const cards = [...slides[current].querySelectorAll('.key-cards > article')];
  const ready = await pulseBeforeSlideAdvance(cards, productCardRetraction, 340, { fill: 'forwards' });
  if (!ready) return;

  const slide = slides[destination];
  await navigate(destination, true, revealSequences[slide.id].steps.length);
  if (slides[current] !== slide) return;

  slide.querySelector('.reveal-status').textContent = '已回到兩份原檔都已上傳的畫面，A、B 各自的設定已顯示';
  if (reducedMotion.matches) return;
  const demo = slide.querySelector('.iso-file-demo');
  for (const animation of demo.getAnimations({ subtree: true })) animation.finish();
  for (const setting of demo.querySelectorAll('.iso-file-org')) {
    const highlight = setting.animate(ismsSettingsPulse, { duration: 450, easing: 'ease-in-out' });
    highlight.id = 'iso-file-setting-return';
  }
}

const firstLineTakeawayPulse = [
  { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' },
  { backgroundColor: '#dceef9', boxShadow: '0 0 0 4px #bcdef0, 0 0 14px #bcdef088', offset: .48 },
  { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' }
];

async function openProductScenesFromPlanning(destination) {
  const takeaway = slides[current].querySelector('.first-line-takeaway');
  const ready = await pulseBeforeSlideAdvance(takeaway, firstLineTakeawayPulse, 460);
  if (ready) await navigate(destination, true, 1);
}

async function returnToPlanningFromAlert() {
  const destination = current - 1;
  const alert = slides[current].querySelector('.product-scenes-alert');
  const ready = await pulseBeforeSlideAdvance(alert, productCardRetraction, 340, { fill: 'forwards' });
  if (!ready) return;

  await navigate(destination, true, 0, { fromSceneAlert: true });
  if (current === destination && !reducedMotion.matches) {
    slides[current].querySelector('.first-line-takeaway')
      .animate(firstLineTakeawayPulse, { duration: 460, easing: 'ease-in-out' });
  }
}

const sceneAlertPulse = [
  { boxShadow: '0 0 0 0 transparent' },
  { backgroundColor: '#deecfb', boxShadow: '0 0 0 2px #87a9db, 0 0 15px #87a9db66', offset: .5 },
  { boxShadow: '0 0 0 0 transparent' }
];

async function revealIsoFromAlert() {
  const alert = slides[current].querySelector('.product-scenes-alert');
  const ready = await pulseBeforeSlideAdvance(alert, sceneAlertPulse, 440);
  if (ready) setRevealStep(2, activeReveal.steps[1][1]);
}

async function returnToAlertFromIso() {
  const slide = slides[current];
  const iso = slide.querySelector('.product-scenes-iso');
  const ready = await pulseBeforeSlideAdvance(iso, productCardRetraction, 340, { fill: 'forwards' });
  if (!ready) return;

  setRevealStep(1, activeReveal.steps[0][1]);
  if (!reducedMotion.matches) {
    slide.querySelector('.product-scenes-alert')
      .animate(sceneAlertPulse, { duration: 440, easing: 'ease-in-out' });
  }
}

async function openCompanySuggestionsFromLaunch() {
  const destination = current + 1;
  const march = slides[current].querySelector('.gantt-bar[data-launch-milestone="3"]');
  const ready = await pulseBeforeSlideAdvance(march, [
    { filter: 'brightness(1)', boxShadow: '0 0 0 0 #8dd8bb00' },
    { filter: 'brightness(1.26)', boxShadow: '0 0 0 3px #8dd8bb', offset: .45 },
    { filter: 'brightness(1)', boxShadow: '0 0 0 0 #8dd8bb00' }
  ], 540);
  if (ready) await navigate(destination, true);
}

function resetModuleAuditDemo() {
  moduleAuditDemoAnimation?.cancel();
  moduleAuditDemoAnimation = undefined;
  moduleAuditDemoIntro.hidden = false;
  moduleAuditDemoView.hidden = true;
  moduleAuditDemoField.removeAttribute('data-returned');
  moduleAuditDemoButton.removeAttribute('aria-disabled');
  moduleAuditDemoAction.textContent = '播放示範';
}

function renderModuleAuditDemoScreen({ page, status, showField }) {
  moduleAuditDemoView.querySelector('strong').textContent = page;
  moduleAuditDemoView.querySelector('.module-audit-demo-status').textContent = status;
  moduleAuditDemoField.hidden = !showField;
  moduleAuditDemoView.hidden = false;
}

function finishModuleAuditDemo() {
  moduleAuditDemoIntro.hidden = true;
  renderModuleAuditDemoScreen(moduleAuditDemoResult);
  moduleAuditDemoField.setAttribute('data-returned', '');
  moduleAuditDemoButton.removeAttribute('aria-disabled');
  moduleAuditDemoAction.textContent = '重播';
}

async function playModuleAuditDemo() {
  if (moduleAuditDemoAnimation) return;

  const screens = [
    { page: '表單設定', status: '編輯中', showField: true, offset: 0, duration: 700 },
    { page: '簽核流程', status: '修改中', offset: 14, duration: 740 },
    { page: '簽核流程', status: '已儲存', offset: 0, duration: 560 },
    { ...moduleAuditDemoResult, offset: -14, duration: 370 }
  ];
  moduleAuditDemoField.removeAttribute('data-returned');
  moduleAuditDemoButton.setAttribute('aria-disabled', 'true');
  moduleAuditDemoAction.textContent = '播放中';
  moduleAuditDemoIntro.hidden = true;

  for (const screen of screens) {
    const { offset, duration } = screen;
    renderModuleAuditDemoScreen(screen);
    const frames = reducedMotion.matches
      ? [{ opacity: 1 }, { opacity: 1 }]
      : [
          { opacity: .55, transform: `translateX(${offset}px)` },
          { opacity: 1, transform: 'none', offset: .35 },
          { opacity: 1, transform: 'none' }
        ];
    const animation = moduleAuditDemoView.animate(frames, { duration, easing: 'ease-out' });
    moduleAuditDemoAnimation = animation;
    await animation.finished.catch(() => {});
    if (moduleAuditDemoAnimation !== animation) return;
  }

  moduleAuditDemoAnimation = undefined;
  finishModuleAuditDemo();
}

function renderAiCollaborationChecks(slide, step) {
  renderRevealItems(slide, step);
  for (const pair of slide.querySelectorAll('.ai-check-pair')) {
    pair.toggleAttribute('data-ai-current', Number(pair.dataset.revealFrom) === step);
  }
}

function cancelAiOkrHandoff() {
  if (!aiOkrHandoff) return;
  aiOkrHandoff.source.removeAttribute('data-okr-handoff');
  aiOkrHandoff.animation.cancel();
  aiOkrHandoff = undefined;
}

const okrQualityArrival = [
  { opacity: .35, transform: 'translateY(7px)' },
  { opacity: 1, transform: 'none' }
];

async function openOkrFromAiChecks() {
  const source = slides[current];
  const destination = current + 1;
  const target = slides[destination];
  if (target?.id !== 'okr') return;
  const entry = { fromAiChecks: true };
  if (reducedMotion.matches) {
    await navigate(destination, true, 1, entry);
    return;
  }

  const takeaway = source.querySelector('.ai-quality-takeaway');
  source.setAttribute('data-okr-handoff', '');
  const animation = takeaway.animate([
    { backgroundColor: '#292042', boxShadow: '0 0 0 0 #a281ec00' },
    { backgroundColor: '#4d2e80', boxShadow: '0 0 0 2px #ac8ff0, 0 0 18px #a281ec70', offset: .45 },
    { backgroundColor: '#41296a', boxShadow: '0 0 0 1px #ac8ff0, 0 0 8px #a281ec40' }
  ], { duration: 620, easing: 'ease-out', fill: 'forwards' });
  aiOkrHandoff = { source, animation };
  await animation.finished.catch(() => {});
  if (aiOkrHandoff?.animation !== animation) return;

  await navigate(destination, true, 1, entry);
  if (slides[current] !== target) return;
  target.querySelector('.okr-standards').animate(okrQualityArrival, { duration: 370, easing: 'ease-out' });
  target.setAttribute('data-okr-checkpoint-arrival', '');
}

async function returnToAiChecksFromOkr() {
  const source = slides[current];
  const destination = current - 1;
  const target = slides[destination];
  const finalStep = revealSequences[target.id].steps.length;
  source.removeAttribute('data-okr-checkpoint-arrival');
  source.removeAttribute('data-okr-step-handoff');
  if (!reducedMotion.matches) {
    const animation = source.querySelector('.okr-standards').animate(okrQualityArrival, {
      duration: 250, direction: 'reverse', easing: 'ease-in', fill: 'forwards'
    });
    aiOkrHandoff = { source, animation, returning: true };
    await animation.finished.catch(() => {});
    if (aiOkrHandoff?.animation !== animation) return;
  }

  await navigate(destination, true, finalStep, { fromOkr: true });
  if (reducedMotion.matches || slides[current] !== target) return;
  target.querySelector('.ai-quality-takeaway').animate([
    { backgroundColor: '#292042', boxShadow: '0 0 0 0 #a281ec00' },
    { backgroundColor: '#41306a', boxShadow: '0 0 0 2px #b89cf78c, 0 0 15px #a281ec59', offset: .4 },
    { backgroundColor: '#292042', boxShadow: '0 0 0 0 #a281ec00' }
  ], { id: 'ai-quality-return', duration: 560, easing: 'ease-in-out' });
}

async function openOkrStep(step) {
  const slide = slides[current];
  if (slide.hasAttribute('data-okr-step-handoff')) return;
  if (!reducedMotion.matches) {
    const openingDemo = step === 2;
    const cue = openingDemo ? 'php' : 'goals';
    const pulseTarget = slide.querySelector(openingDemo ? '.okr-flow-local' : '.okr-ci ul');
    const pulseName = openingDemo ? 'okr-checkpoint-pulse' : 'okr-ci-focus';
    slide.dataset.okrStepHandoff = 'waiting';
    try {
      if (openingDemo) {
        slide.removeAttribute('data-okr-checkpoint-arrival');
        // Resolve the previous animation's removal before starting the same pulse again.
        pulseTarget.getAnimations();
      } else {
        const checks = slide.querySelector('.okr-ci');
        const reveal = checks.getAnimations().find(animation => animation.animationName === 'okr-code-reveal');
        // A key press during the scan still waits for GitLab to become visible.
        await reveal?.finished;
      }
      if (slides[current] !== slide || slide.dataset.okrStepHandoff !== 'waiting') return;
      slide.dataset.okrStepHandoff = cue;
      const pulse = pulseTarget.getAnimations().find(animation => animation.animationName === pulseName);
      await pulse?.finished;
    } catch (error) {
      if (error.name !== 'AbortError') throw error;
      return;
    }
    if (slides[current] !== slide || slide.dataset.okrStepHandoff !== cue) return;
  }
  setRevealStep(step, activeReveal.steps[step - 1][1]);
}

function renderOkr(slide, step) {
  cancelOkrSummaryExit();
  slide.removeAttribute('data-okr-checkpoint-arrival');
  slide.removeAttribute('data-okr-step-handoff');
  const checks = slide.querySelector('.okr-ci');
  checks.getAnimations().find(animation => animation.id === 'okr-checks-handoff')?.cancel();
  const fromFormatting = step === 3 && !slide.querySelector('.okr-demo').hidden && !reducedMotion.matches;
  const origin = fromFormatting && getComputedStyle(checks).visibility === 'visible'
    ? checks.getBoundingClientRect().top : null;
  renderRevealItems(slide, step);
  if (origin !== null) {
    checks.animate([
      { transform: `translateY(${origin - checks.getBoundingClientRect().top}px)` },
      { transform: 'translateY(0)' }
    ], { id: 'okr-checks-handoff', duration: 320, easing: 'ease-out' });
  }
}

function replayOkr(slide, step) {
  if (step !== 2 && step !== 3) return;
  slide.removeAttribute('data-okr-step-handoff');
  cancelOkrSummaryExit();
  const groups = slide.querySelectorAll(step === 2 ? '.okr-demo, .okr-ci' : '.okr-goals');
  for (const animation of [...groups].flatMap(group => group.getAnimations({ subtree: true }))) {
    animation.currentTime = 0;
    animation.play();
  }
}

function cancelMarketAiHandoff() {
  if (!marketAiHandoff) return;
  const { animation, question, flight, landingElement } = marketAiHandoff;
  animation.cancel();
  if (question) question.hidden = true;
  flight?.remove();
  landingElement?.classList.remove('market-ai-subtitle-waiting');
  marketAiHandoff = undefined;
}

function marketSubtitleFrame(element) {
  const { left, top, width } = element.getBoundingClientRect();
  const { fontSize, fontWeight, lineHeight, color, textAlign } = getComputedStyle(element);
  return { left: `${left}px`, top: `${top}px`, width: `${width}px`, fontSize, fontWeight, lineHeight, color, textAlign };
}

async function openAiFromMarket() {
  if (marketAiHandoff) return;
  const destination = current + 1;
  const target = slides[destination];
  if (target?.id !== 'ai-work-overview' || reducedMotion.matches) {
    await navigate(destination, true);
    return;
  }

  const question = slides[current].querySelector('.market-ai-question');
  const validation = question.parentElement;
  const line = question.querySelector('span');
  const subtitle = target.querySelector('.ai-work-bridge');
  const handoff = { question, animation: validation.animate([
    { boxShadow: '0 0 0 0 #318f7600' },
    { boxShadow: '0 0 0 3px #318f768c, 0 0 22px #50b59870', backgroundColor: '#cbf0e1', offset: .58 },
    { boxShadow: '0 0 0 2px #318f766b', backgroundColor: '#def5eb' }
  ], { duration: 400, easing: 'ease-out', fill: 'forwards' }) };
  marketAiHandoff = handoff;
  await handoff.animation.finished.catch(() => {});
  if (marketAiHandoff !== handoff) return;

  handoff.animation.cancel();
  question.hidden = false;
  line.textContent = subtitle.textContent;
  handoff.animation = question.animate([
    { opacity: 0 },
    { opacity: 1, offset: .26 },
    { opacity: 1 }
  ], { duration: 1000, easing: 'linear', fill: 'both' });
  await handoff.animation.finished.catch(() => {});
  if (marketAiHandoff === handoff) await transferMarketSubtitle(destination, question, subtitle);
}

async function transferMarketSubtitle(destination, question, subtitle, returning = false) {
  const target = slides[destination];
  const startingStep = returning ? revealSequences[target.id].steps.length : 0;
  if (reducedMotion.matches) {
    await navigate(destination, true, startingStep);
    return;
  }

  const line = question.querySelector('span');
  const origin = marketSubtitleFrame(returning ? subtitle : line);
  const flight = document.createElement('span');
  flight.textContent = subtitle.textContent;
  flight.className = 'market-ai-question-flight';
  flight.setAttribute('aria-hidden', 'true');
  Object.assign(flight.style, origin);
  presentation.append(flight);
  await navigate(destination, true, startingStep);
  if (slides[current] !== target) {
    flight.remove();
    return;
  }

  const landingElement = returning ? question : subtitle;
  landingElement.classList.add('market-ai-subtitle-waiting');
  if (returning) {
    line.textContent = subtitle.textContent;
    question.hidden = false;
  }
  const landing = marketSubtitleFrame(returning ? line : subtitle);
  // Measure the final position without the containing element's entrance offset.
  const transform = getComputedStyle(landingElement.parentElement).transform;
  if (transform !== 'none') landing.top = `${parseFloat(landing.top) - new DOMMatrixReadOnly(transform).m42}px`;
  const market = returning ? landing : origin;
  const ai = returning ? origin : landing;
  const arrival = { flight, question, landingElement, returning, animation: flight.animate([
    { ...market, backgroundColor: '#302953', boxShadow: '0 0 0 7px #302953' },
    { color: ai.color, backgroundColor: '#f4f7fc', boxShadow: '0 0 0 4px #f4f7fc', offset: .54 },
    { ...ai, backgroundColor: 'transparent', boxShadow: '0 0 0 0 #f4f7fc00' }
  ], { duration: 700, direction: returning ? 'reverse' : 'normal', easing: 'cubic-bezier(.24,.72,.24,1)', fill: 'both' }) };
  marketAiHandoff = arrival;
  await arrival.animation.finished.catch(() => {});
  if (marketAiHandoff !== arrival) return;
  if (returning) {
    arrival.animation.cancel();
    flight.remove();
    question.classList.remove('market-ai-subtitle-waiting');
    arrival.animation = question.animate([
      { opacity: 1 },
      { opacity: 1, offset: .3 },
      { opacity: 0 }
    ], { duration: 430, easing: 'ease-out', fill: 'both' });
    await arrival.animation.finished.catch(() => {});
    if (marketAiHandoff !== arrival) return;
    arrival.animation.cancel();
    question.hidden = true;
    arrival.animation = question.parentElement.animate([
      { boxShadow: '0 0 0 0 #318f7600' },
      { boxShadow: '0 0 0 2px #318f7675, 0 0 14px #50b59848', backgroundColor: '#dcf3e9', offset: .4 },
      { boxShadow: '0 0 0 0 #318f7600' }
    ], { id: 'market-validation-return', duration: 520, easing: 'ease-in-out' });
    await arrival.animation.finished.catch(() => {});
  }
  if (marketAiHandoff === arrival) cancelMarketAiHandoff();
}

function cancelOkrSummaryExit() {
  okrSummaryExit?.cancel();
  okrSummaryExit = undefined;
}

async function openOkrSummary() {
  if (okrSummaryExit) return;
  const source = slides[current];
  const destination = current + 1;
  const target = slides[destination];
  if (!target) return;
  if (!reducedMotion.matches) {
    const exit = source.querySelector('.okr-stage').animate([
      { opacity: 1 },
      { opacity: .16, transform: 'translateY(-6px)' }
    ], { duration: 210, easing: 'ease-in', fill: 'forwards' });
    okrSummaryExit = exit;
    await exit.finished.catch(() => {});
    if (okrSummaryExit !== exit) return;
    if (speakerDialog.open) {
      cancelOkrSummaryExit();
      return;
    }
  }
  await navigate(destination, true);
  if (reducedMotion.matches || slides[current] !== target) return;
  target.querySelector('.slide-content').animate([
    { opacity: 0, transform: 'translateY(6px)' },
    { opacity: 1, transform: 'none' }
  ], { duration: 330, easing: 'ease-out' });
}

function cancelWorkflowCardHandoff() {
  workflowCardHandoff?.animation.cancel();
  workflowCardHandoff?.flight?.remove();
  workflowCardHandoff = undefined;
}

async function openSlideFromCard(destination, card, startingStep = 0) {
  if (workflowCardHandoff) return;
  const entryState = card.contains(upgradePreflightLink) ? { fromUpgradeCard: true } : null;
  if (reducedMotion.matches) {
    await navigate(destination, true, startingStep, entryState);
    return;
  }

  const source = slides[current];
  const grid = card.parentElement;
  const handoff = {
    animation: card.animate([
      { filter: 'brightness(1)', boxShadow: '0 0 0 0 #ac91ff80' },
      { filter: 'brightness(1.24)', boxShadow: '0 0 0 3px #ac91ffda, 0 0 24px #9576f9a0', offset: .65 },
      { filter: 'brightness(1.12)', boxShadow: '0 0 0 2px #ac91ffb0' }
    ], { duration: 350, easing: 'ease-out', fill: 'forwards' })
  };
  workflowCardHandoff = handoff;
  await handoff.animation.finished.catch(() => {});
  if (workflowCardHandoff !== handoff) return;

  const gridBounds = grid.getBoundingClientRect();
  const keyframe = element => {
    const bounds = element.getBoundingClientRect();
    return {
      top: `${bounds.top - gridBounds.top}px`,
      left: `${bounds.left - gridBounds.left}px`,
      width: `${bounds.width}px`,
      height: `${bounds.height}px`
    };
  };
  const flight = card.cloneNode(true);
  flight.classList.add('workflow-card-flight');
  flight.inert = true;
  flight.setAttribute('aria-hidden', 'true');
  handoff.flight = flight;
  grid.append(flight);
  handoff.animation.cancel();
  handoff.animation = flight.animate([
    { ...keyframe(card), borderRadius: '10px', filter: 'brightness(1.12)' },
    { ...keyframe(source.querySelector('.slide-content')), borderRadius: '0', filter: 'brightness(1)' }
  ], { duration: 460, easing: 'cubic-bezier(.24,.76,.28,1)', fill: 'both' });
  await handoff.animation.finished.catch(() => {});
  if (workflowCardHandoff !== handoff) return;
  await navigate(destination, true, startingStep, entryState);
  if (slides[current] !== slides[destination] || reducedMotion.matches) return;
  slides[destination].querySelector('.slide-content').animate([
    { opacity: .4 },
    { opacity: 1 }
  ], { duration: 250, easing: 'ease-out' });
}

async function returnToUpgradeCard() {
  const slide = upgradePreflightLink.closest('.slide');
  const card = upgradePreflightLink.closest('.upgrade-preparation');
  let flight;
  let origin;
  if (!reducedMotion.matches) {
    const content = slides[current].querySelector('.slide-content');
    const style = getComputedStyle(content);
    origin = content.getBoundingClientRect();
    flight = content.cloneNode(true);
    flight.classList.add('workflow-return-flight');
    flight.inert = true;
    flight.setAttribute('aria-hidden', 'true');
    for (const element of flight.querySelectorAll('[id]')) element.removeAttribute('id');
    Object.assign(flight.style, {
      top: `${origin.top}px`,
      left: `${origin.left}px`,
      width: `${origin.width}px`,
      height: `${origin.height}px`,
      padding: style.padding,
      background: style.background
    });
    presentation.append(flight);
    flight.scrollTop = content.scrollTop;
  }

  await navigate(slides.indexOf(slide));
  if (slides[current] !== slide) {
    flight?.remove();
    return;
  }
  if (flight) {
    const grid = card.parentElement.getBoundingClientRect();
    // Measure the card's layout before its slide-entry animation finishes.
    const x = grid.left + card.offsetLeft - origin.left;
    const y = grid.top + card.offsetTop - origin.top;
    const handoff = { flight, returning: true };
    handoff.animation = flight.animate([
      { transform: 'none', opacity: 1, borderRadius: '0' },
      { opacity: 1, offset: .65 },
      {
        transform: `translate(${x}px, ${y}px) scale(${card.offsetWidth / origin.width}, ${card.offsetHeight / origin.height})`,
        opacity: 0,
        borderRadius: '12px'
      }
    ], { duration: 530, easing: 'cubic-bezier(.25,.7,.3,1)', fill: 'both' });
    workflowCardHandoff = handoff;
    await handoff.animation.finished.catch(() => {});
    if (workflowCardHandoff !== handoff) return;
    cancelWorkflowCardHandoff();
  }

  slide.setAttribute('data-feature-upgrade-arrival', '');
  upgradePreflightLink.focus({ preventScroll: true });
  if (flight) {
    card.animate([
      { boxShadow: '0 0 0 2px #9070ca' },
      { boxShadow: '0 0 0 3px #8858da, 0 0 30px #a77bf3b0', offset: .4 },
      { boxShadow: '0 0 0 2px #9070ca, 0 0 20px #9973d75c' }
    ], { duration: 430, easing: 'ease-out' });
  }
}

function cancelWorkflowResultExit() {
  workflowResultExit?.cancel();
  workflowResultExit = undefined;
}

async function openWorkflowDelivery() {
  if (workflowResultExit) return;
  const destination = current + 1;
  const target = slides[destination];
  if (target?.id !== 'delivery' || reducedMotion.matches) {
    await navigate(destination, true);
    return;
  }

  const result = slides[current].querySelector('.reveal-result');
  const pulse = result.animate([
    { boxShadow: '0 0 0 0 #38a77b00' },
    { boxShadow: '0 0 0 3px #38a77bc2, 0 0 26px #38a77b6b', backgroundColor: '#cef2df', offset: .6 },
    { boxShadow: '0 0 0 2px #38a77b80', backgroundColor: '#ddf5e8' }
  ], { id: 'workflow-result-spotlight', duration: 430, easing: 'ease-out', fill: 'forwards' });
  workflowResultExit = pulse;
  await pulse.finished.catch(() => {});
  if (workflowResultExit !== pulse) return;

  const origin = result.querySelector('strong').getBoundingClientRect();
  await navigate(destination, true);
  if (slides[current] !== target || reducedMotion.matches) return;

  const total = target.querySelector('.delivery-test-total');
  const landing = total.getBoundingClientRect();
  const scale = origin.height / landing.height;
  total.animate([
    { transform: `translate(${origin.left - landing.left}px, ${origin.top - landing.top}px) scale(${scale})`, color: '#176348' },
    { transform: 'none' }
  ], { id: 'workflow-result-landing', duration: 450, easing: 'cubic-bezier(.25,.75,.25,1)' });
  target.querySelector('.slide-header').animate([
    { opacity: .25, transform: 'translateY(5px)' },
    { opacity: 1, transform: 'none' }
  ], { duration: 360, easing: 'ease-out' });
}

function cancelFeatureUpgrade() {
  if (!featureUpgradeHandoff) return;
  for (const animation of featureUpgradeHandoff.animations) animation.cancel();
  featureUpgradeHandoff.light.remove();
  featureUpgradeHandoff = undefined;
}

async function openFeatureUpgrade() {
  const destination = current + 1;
  const target = slides[destination];
  if (target?.id !== 'nticket-product-verification') {
    await navigate(destination, true);
    return;
  }
  if (reducedMotion.matches) {
    await navigate(destination, true);
    target.setAttribute('data-feature-upgrade-arrival', '');
    return;
  }

  const grid = slides[current].querySelector('.feature-additions-grid');
  const center = element => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2 };
  };
  const hub = center(grid);
  const light = document.createElement('span');
  light.className = 'feature-upgrade-light';
  light.setAttribute('aria-hidden', 'true');
  light.style.left = `${hub.x}px`;
  light.style.top = `${hub.y}px`;
  presentation.append(light);
  const cards = [...grid.querySelectorAll('li')];
  const animations = cards.map((card, index) => {
    const start = center(card);
    return card.animate([
      { transform: 'none', opacity: 1 },
      { opacity: .85, backgroundColor: '#ded0fc', offset: .55 },
      { transform: `translate(${hub.x - start.x}px, ${hub.y - start.y}px) scale(.08)`, opacity: 0 }
    ], { duration: 470, delay: 35 * index, easing: 'cubic-bezier(.35,.05,.42,1)', fill: 'both' });
  });
  animations.push(light.animate([
    { opacity: 0, scale: .55 },
    { opacity: 1, scale: 1.18, offset: .7 },
    { opacity: 1, scale: 1 }
  ], { delay: 350, duration: 350, fill: 'both' }));
  const departure = { light, animations };
  featureUpgradeHandoff = departure;
  await Promise.allSettled(animations.map(animation => animation.finished));
  if (featureUpgradeHandoff !== departure) return;

  await navigate(destination, true);
  if (slides[current] !== target) return;
  const landing = center(target.querySelector('.upgrade-preparation'));
  presentation.append(light);
  const flight = light.animate([
    { transform: 'translate(-50%, -50%)', opacity: 1 },
    { transform: `translate(-50%, -50%) translate(${landing.x - hub.x}px, ${landing.y - hub.y}px) scale(.6)`, opacity: .8 }
  ], { duration: 370, easing: 'cubic-bezier(.22,.7,.23,1)', fill: 'both' });
  const arrival = { light, animations: [flight] };
  featureUpgradeHandoff = arrival;
  await flight.finished.catch(() => {});
  if (featureUpgradeHandoff !== arrival) return;
  cancelFeatureUpgrade();
  target.setAttribute('data-feature-upgrade-arrival', '');
}

function replayIncidentStep(slide, step) {
  if (activeReveal.render && step > 0) {
    activeReveal.render(slide, step);
    return;
  }
  slide.classList.add('incident-rewind');
  renderRevealItems(slide, Math.max(0, step - 1));
  // Commit the starting layout so the card can animate forward to the same step again.
  slide.getBoundingClientRect();
  slide.classList.remove('incident-rewind');
  (activeReveal.render ?? renderRevealItems)(slide, step);
}

function incidentPointerPosition(pointer, target, shift = 0) {
  const element = target instanceof Element ? target : null;
  const bounds = element?.getBoundingClientRect() ?? target;
  const panel = pointer.parentElement;
  const panelBounds = panel.getBoundingClientRect();
  const dock = !element || element.matches('.incident-risk-dock, .incident-ticket-dock, .incident-risk-ticket-dock');
  const scale = dock ? 1.35 : 1;
  const right = dock ? bounds.left + (bounds.width + pointer.lastElementChild.offsetWidth * scale) / 2 : bounds.right - 6;
  const x = right - panelBounds.left - panel.clientLeft - pointer.offsetWidth - shift;
  const y = bounds.top - panelBounds.top - panel.clientTop + (bounds.height - pointer.offsetHeight) / 2;
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

function incidentGuideTarget(slide, step) {
  const targets = ['.incident-risk-dock', '.incident-proof-focus', '.incident-improvement-verify h4'];
  return slide.querySelector(targets[step - 1]);
}

function getIncidentTransferOrigin(slide) {
  return {
    card: slide.querySelector('.incident-card').getBoundingClientRect(),
    robot: slide.querySelector('.incident-bridge-guide img, .incident-ticket-dock').getBoundingClientRect()
  };
}

function animateIncidentTransfer(slide, pointer, origin, destination) {
  const ticket = slide.querySelector('.incident-risk-ticket');
  const dock = slide.querySelector('.incident-risk-ticket-dock');
  const card = ticket.getBoundingClientRect();
  const parked = incidentPointerPosition(pointer, dock);
  const x = origin.card.left + (origin.card.width - card.width) / 2 - card.left;
  const y = origin.card.top + (origin.card.height - card.height) / 2 - card.top;
  const easing = 'cubic-bezier(.24,.75,.3,1)';
  const duration = 1480;
  const landing = .31;
  incidentTicketTravel = ticket.animate([
    { transform: `translate(${x}px, ${y}px)` },
    { transform: 'translate(0, 0)' }
  ], { duration: duration * landing, easing });
  return pointer.animate([
    { transform: incidentPointerPosition(pointer, origin.robot), easing },
    { offset: landing, transform: parked },
    { offset: .66, transform: parked, easing: 'ease-in-out' },
    { transform: destination }
  ], { duration });
}

function renderIncidentEvidence(slide, step, incidentOrigin) {
  incidentTicketTravel?.cancel();
  incidentGuideTravel?.cancel();
  const pointer = slide.querySelector('.incident-proof-pointer');
  const target = step > 0 ? incidentGuideTarget(slide, step) : null;
  if (!target) {
    renderRevealItems(slide, step);
    return;
  }

  const animate = !reducedMotion.matches;
  let origin;
  if (animate && !incidentOrigin) {
    slide.classList.add('incident-rewind');
    renderRevealItems(slide, step - 1);
    if (step === 1) {
      incidentOrigin = getIncidentTransferOrigin(slide);
    } else {
      origin = incidentPointerPosition(pointer, incidentGuideTarget(slide, step - 1));
      pointer.style.transform = origin;
    }
    slide.classList.remove('incident-rewind');
  }
  renderRevealItems(slide, step);
  let shift = 0;
  if (step === 3) {
    const verdict = slide.querySelector('.incident-proof-verdict');
    // The improvement fields already use their final width while the card slides left.
    shift = verdict.getBoundingClientRect().left - verdict.parentElement.getBoundingClientRect().left;
  }
  const destination = incidentPointerPosition(pointer, target, shift);
  pointer.style.transform = destination;
  if (incidentOrigin) {
    incidentGuideTravel = animateIncidentTransfer(slide, pointer, incidentOrigin, destination);
  } else if (origin) {
    const frames = [{ transform: origin }];
    if (step === 3) {
      const assignment = incidentPointerPosition(pointer, slide.querySelector('.incident-improvement-owner h4'), shift);
      frames.push(
        { offset: .13, transform: origin },
        { offset: .43, transform: assignment },
        { offset: .67, transform: assignment }
      );
    }
    frames.push({ transform: destination });
    incidentGuideTravel = pointer.animate(frames, { duration: step === 3 ? 1460 : 650, easing: 'ease-in-out' });
  }
  if (incidentOrigin || origin) {
    incidentGuideTravel.onfinish = () => {
      if (!slide.hidden && revealed === step) {
        pointer.style.transform = incidentPointerPosition(pointer, target);
      }
    };
  }
}

window.addEventListener('resize', () => {
  const slide = slides[current];
  const pointer = slide.querySelector('.incident-proof-pointer');
  if (!pointer || pointer.hidden || incidentGuideTravel?.playState === 'running') return;
  const target = incidentGuideTarget(slide, revealed);
  pointer.style.transform = incidentPointerPosition(pointer, target);
});

function playAnnualHandoff() {
  const slide = slides[current];
  const origin = slide.querySelector('.incident-proof-pointer img').getBoundingClientRect();
  const mascot = annualHandoff.querySelector('img');
  annualHandoffSource = slide;
  annualHandoff.hidden = false;
  slide.inert = true;
  next.textContent = '展開年度甘特圖';
  annualHandoff.focus({ preventScroll: true });
  if (!reducedMotion.matches) {
    const destination = mascot.getBoundingClientRect();
    const x = origin.left + origin.width / 2 - (destination.left + destination.width / 2);
    const y = origin.top + origin.height / 2 - (destination.top + destination.height / 2);
    annualHandoffTravel = mascot.animate([
      { transform: `translate(${x}px, ${y}px) scale(${origin.width / destination.width})` },
      { transform: 'none' }
    ], { duration: 620, easing: 'cubic-bezier(.2,.7,.25,1)' });
  }
}

async function openAnnualTimeline() {
  if (annualHandoff.hidden) return;
  const destination = slides.findIndex(slide => slide.id === 'annual-gantt');
  await navigate(destination, true);
  if (reducedMotion.matches) return;
  const timeline = slides[destination].querySelector('.gantt-scroll');
  timeline.animate([
    { clipPath: 'inset(0 100% 0 0)', opacity: .4 },
    { clipPath: 'inset(0 0 0 0)', opacity: 1 }
  ], { duration: 560, easing: 'cubic-bezier(.2,.7,.25,1)' });
}

function move(direction, focusHeading = false) {
  if (workflowCardHandoff?.returning || marketAiHandoff?.returning || aiOkrHandoff?.returning) return;
  if (direction > 0 && (featureUpgradeHandoff || marketAiHandoff || audienceHandoff || aiOkrHandoff)) return;
  if (direction > 0 && storyTransition.hasAttribute('data-year-circle')) return;
  if (slides[current] === openingSlide && (chapterJourneySource || openingSlide.hasAttribute('data-year-paused'))) {
    if (direction < 0) {
      if (chapterJourneySource) {
        history.replaceState(null, '', '#' + chapterJourneySource);
        showSlide(true);
      } else {
        resetOpeningRobot();
        setRevealStep(2, activeReveal.steps[1][1]);
      }
    } else {
      expandPausedYear();
    }
    return;
  }
  if (openingRobotTravel?.playState === 'running') {
    if (direction > 0) return;
    resetOpeningRobot();
  }
  openingSlide.removeAttribute('data-cover-gathering');
  if (!annualHandoff.hidden) {
    if (direction > 0) {
      openAnnualTimeline();
    } else {
      endStoryTransition();
      slides[current].querySelector('.reveal-next').focus({ preventScroll: true });
    }
    return;
  }
  endStoryTransition();
  if (activeReveal) {
    if (revealed === 1 && slides[current].id === 'nticket-product-advantages') {
      if (direction < 0) returnToPlanningFromAlert();
      else selectRevealStep(2);
      return;
    }
    if (direction < 0 && revealed === 2 && slides[current].id === 'nticket-product-advantages') {
      selectRevealStep(1);
      return;
    }
    if (direction < 0 && revealed === 1 && slides[current].id === 'nticket-isms-fit') {
      returnIsmsFilesToExamples();
      return;
    }
    if (direction < 0 && revealed === 0 && slides[current].id === 'nticket-isms-fit') {
      returnToDispatchEvidence();
      return;
    }
    if (direction < 0 && revealed === 1 && isUpgradeRehearsalEntry()) {
      returnToUpgradeCard();
      return;
    }
    if (direction < 0 && revealed === 1 && isOkrEntryFromAiChecks()) {
      returnToAiChecksFromOkr();
      return;
    }
    if (direction < 0 && revealed === 1 && isMarkdownEntryFromModuleAudit()) {
      navigate(current - 1, true, 0, { fromMarkdown: true });
      return;
    }
    if (direction < 0 && revealed === 1 && isProductEntryFromAnnualGantt()) {
      navigate(current - 1, true, revealSequences['annual-gantt'].steps.length);
      return;
    }
    if (direction > 0 && revealed > 0 && slides[current].id === 'nticket-product-demo') {
      if (revealed < activeReveal.steps.length) {
        selectRevealStep(revealed + 1);
        return;
      }
      const benefits = slides[current].querySelector('.product-overview-benefits');
      if (benefits.getAnimations({ subtree: true }).some(animation => animation.playState === 'running')) return;
    }
    if (direction > 0 && (revealed === 1 || revealed === 2) && slides[current].id === 'okr') {
      openOkrStep(revealed + 1);
      return;
    }
    if (direction > 0 && revealed === 1 && slides[current].id === 'nticket-iso-dispatch') {
      advanceAfterReveal(2, '.iso-dispatch-ticket', 'iso-dispatch-assemble');
      return;
    }
    if (direction > 0 && revealed === 1 && slides[current].id === 'ai-precision') {
      advanceAfterReveal(2, '.ai-precision-spec pre span:last-child', 'ai-precision-item-reveal');
      return;
    }
    if (direction > 0 && revealed === 3 && slides[current].id === 'ai-precision') {
      advanceAfterReveal(4, '.ai-precision-retry', 'ai-precision-item-reveal');
      return;
    }
    const { steps, nextSlide, continueTo } = activeReveal;
    const step = revealed + direction;
    if (step >= 0 && step <= steps.length) {
      if (nextSlide && step === steps.length) {
        start2025Pause();
      } else {
        setRevealStep(step, direction > 0 ? steps[step - 1][1] : `已揭曉 ${step} / ${steps.length}`);
      }
      return;
    }
    if (nextSlide && direction > 0) {
      navigate(slides.findIndex(slide => slide.id === nextSlide), true);
      return;
    }
    if (continueTo && direction > 0) {
      continueTo();
      return;
    }
  }
  const startingStep = direction > 0 && activeReveal?.advanceWithFirstStep ? 1 : 0;
  const destination = current + direction;
  const target = slides[destination];
  const returnQuestion = direction < 0 && slides[current].id === 'ai-work-overview'
    ? target?.querySelector('.market-ai-question')
    : null;
  if (direction < 0 && slides[current].id === 'nticket-product' && target?.id === 'nticket-isms-fit') {
    returnToIsmsSettings(destination);
  } else if (direction > 0 && slides[current].id === 'nticket-product' && target?.id === 'nticket-product-advantages') {
    openProductScenesFromPlanning(destination);
  } else if (direction > 0 && slides[current].id === 'ai-work-overview' && target?.id === 'nticket-feature-comparison') {
    openSlideFromCard(destination, slides[current].querySelector('.ai-work-development'));
  } else if (direction > 0 && slides[current].id === 'nticket-module-audit' && target?.id === 'ai-precision') {
    openMarkdownFromModuleAudit(destination);
  } else if (returnQuestion) {
    transferMarketSubtitle(destination, returnQuestion, slides[current].querySelector('.ai-work-bridge'), true);
  } else if (direction > 0 && target && Object.hasOwn(chapterJourneys, target.id)) {
    openChapterJourney(chapterJourneys[target.id]);
  } else {
    navigate(destination, focusHeading, startingStep);
  }
}

previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
moduleAuditDemoButton.addEventListener('click', playModuleAuditDemo);
coverGatherArtwork.addEventListener('animationend', () => openingSlide.removeAttribute('data-cover-gathering'));
openingSlide.querySelector('.cover-brand').addEventListener('click', event => {
  if (!event.target.closest('a')) expandPausedYear();
});
annualHandoff.addEventListener('click', openAnnualTimeline);
for (const button of document.querySelectorAll('button[data-reveal-step]')) {
  button.addEventListener('click', () => selectRevealStep(Number(button.dataset.revealStep)));
}
for (const button of document.querySelectorAll('button[data-overview-step]')) {
  button.addEventListener('click', () => {
    endStoryTransition();
    setRevealStep(Number(button.dataset.overviewStep), '已顯示四條主線與成果');
    if (!reducedMotion.matches) {
      const elements = slides[current].querySelectorAll('.annual-track-results > button, .gantt-table .gantt-bar');
      highlightAnnualElements(elements);
    }
  });
}
for (const button of document.querySelectorAll('.reveal-next')) {
  button.addEventListener('click', () => move(1, true));
}
for (const link of document.querySelectorAll('.storyline a, .chapters a, .agenda-list a, .product-launch-link a, .cover-start, .cover-years a, .incident-restart')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(slides.findIndex(slide => '#' + slide.id === link.hash), true);
  });
}
upgradePreflightLink.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const link = event.currentTarget;
  cancelFeatureUpgrade();
  openSlideFromCard(slides.findIndex(slide => '#' + slide.id === link.hash), link.closest('article'), 1);
});
slidePicker.addEventListener('change', () => {
  navigate(slides.findIndex(slide => slide.id === slidePicker.value), true);
});
window.addEventListener('hashchange', () => showSlide());
window.addEventListener('keydown', event => {
  if (speakerDialog.open) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('input, textarea, select, [contenteditable]')) return;

  if (fullscreen.getAttribute('aria-pressed') === 'true' && /^[0-9]$/.test(event.key)) {
    const shortcut = slides[current].querySelector(`[data-reveal-key="${event.key}"]`);
    const step = slides[current].querySelector(`button[data-reveal-step="${event.key}"]:not([data-reveal-key])`);
    const yearIsHidden = shortcut?.closest('.cover-years[hidden]');
    const control = (yearIsHidden ? null : shortcut) ?? (step?.closest('[hidden]') ? null : step);
    if (control) {
      event.preventDefault();
      if (!event.repeat && !event.isComposing) control.click();
      return;
    }
  }

  if (target?.closest('.timeline-scroll')) return;
  if (['ArrowLeft', 'PageUp', 'ArrowRight', 'PageDown'].includes(event.key)) {
    event.preventDefault();
    if (event.repeat && slides[current] === openingSlide && revealed === 0) return;
    if (event.repeat && openingSlide.hasAttribute('data-year-paused')) return;
    if (event.repeat && activeReveal?.pauseAtSteps?.includes(revealed)) return;
    if (event.repeat && slides[current].id === 'nticket-product' && history.state?.fromSceneAlert) return;
    if (event.repeat && slides[current].id === 'ai-precision' && revealed === 3) return;
    if (event.repeat && slides[current].id === 'okr' && revealed === 2) return;
    if (event.repeat && (activeReveal?.continueTo || activeReveal?.pauseAtEnd) && revealed === activeReveal.steps.length) return;
    move(['ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 1, true);
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    navigate(event.key === 'Home' ? 0 : slides.length - 1, true);
  }
});

const documentRoot = document.documentElement;

function showSpeakerDialog(title, subtitle, ...content) {
  speakerDialogTitle.textContent = title;
  speakerSlideTitle.textContent = subtitle;
  speakerContent.replaceChildren(...content);
  speakerDialog.showModal();
  speakerDialog.scrollTop = 0;
}

document.querySelector('#nticket-completed').addEventListener('click', event => {
  const opener = event.target.closest('#open-feature-guide, button[data-feature-category], button[data-feature-item]');
  if (!opener || featureUpgradeHandoff) return;

  const slide = event.currentTarget;
  const inventory = slide.querySelector('.speaker-reference').content.querySelector('.feature-inventory');
  const groups = [...inventory.children];
  const guide = slide.querySelector('.feature-guide-layout').content.cloneNode(true);
  const panel = guide.querySelector('.feature-guide-panel');
  const buttons = groups.map(group => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = group.querySelector('h3').textContent.trim();
    button.setAttribute('aria-controls', panel.id);
    return button;
  });

  function selectGroup(index) {
    panel.replaceChildren(groups[index].cloneNode(true));
    for (const [position, button] of buttons.entries()) {
      button.setAttribute('aria-pressed', String(position === index));
    }
  }

  for (const [index, button] of buttons.entries()) {
    button.addEventListener('click', () => selectGroup(index));
  }
  guide.querySelector('.feature-guide-nav').append(...buttons);
  const itemSelector = opener.hasAttribute('data-feature-item')
    ? `[data-feature-item="${CSS.escape(opener.dataset.featureItem)}"]`
    : null;
  const groupIndex = groups.findIndex(group => itemSelector
    ? group.querySelector(itemSelector)
    : group.dataset.featureGroup === opener.dataset.featureCategory);
  selectGroup(Math.max(0, groupIndex));
  const item = itemSelector ? panel.querySelector(itemSelector) : null;
  if (item) {
    item.classList.add('feature-guide-target');
    item.tabIndex = -1;
  }
  showSpeakerDialog('42 項功能簡介', 'N-Ticket · 六個分類', guide);
  item?.focus();
});

speakerButton.hidden = false;
speakerButton.addEventListener('click', () => {
  cancelWorkflowCardHandoff();
  cancelAiOkrHandoff();
  slides[current].removeAttribute('data-okr-step-handoff');
  cancelMarketAiHandoff();
  cancelAudienceHandoff();
  cancelWorkflowResultExit();
  cancelFeatureUpgrade();
  if (slides[current] === openingSlide && !openingSlide.matches('[data-year-return], [data-year-paused]')) resetOpeningRobot();
  if (annualHandoff.hidden) endStoryTransition();
  const slide = slides[current];
  const script = slide === openingSlide && openingSlide.hasAttribute('data-year-paused')
    ? slide.querySelector(`.speaker-year-pause[data-year="${openingSlide.dataset.yearPaused}"]`)
    : slide.querySelector('.speaker-script');
  const reference = slide.querySelector('.speaker-reference');
  const notes = script.content.cloneNode(true);
  if (reference) notes.append(reference.content.cloneNode(true));
  showSpeakerDialog('講者備忘錄', `${progress.textContent} · ${slide.querySelector('h1, h2').innerText}`, notes);
});

function updateFullscreenButton() {
  const active = !!document.fullscreenElement || documentRoot.classList.contains('presentation-fullscreen');
  fullscreen.textContent = active ? '退出全螢幕' : '全螢幕';
  fullscreen.setAttribute('aria-pressed', String(active));
}

fullscreen.hidden = false;
fullscreen.addEventListener('click', async () => {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
  } else if (documentRoot.classList.contains('presentation-fullscreen')) {
    documentRoot.classList.remove('presentation-fullscreen');
  } else {
    try {
      await documentRoot.requestFullscreen();
    } catch {
      documentRoot.classList.add('presentation-fullscreen');
    }
  }
  updateFullscreenButton();
});
document.addEventListener('fullscreenchange', updateFullscreenButton);
window.addEventListener('keydown', event => {
  if (speakerDialog.open || event.key !== 'Escape' || !documentRoot.classList.contains('presentation-fullscreen')) return;
  documentRoot.classList.remove('presentation-fullscreen');
  updateFullscreenButton();
});
showSlide();
