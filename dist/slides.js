const slides = [...document.querySelectorAll('.slide')];
// Lettered insertions participate in navigation and preserve the following page numbers.
const mainSlideEnd = slides.filter(slide => !slide.dataset.backupReturn).length;
const mainPageCount = end => slides.slice(0, Math.min(end, mainSlideEnd)).filter(slide => !slide.dataset.pageSuffix).length;
const mainPageTotal = mainPageCount(mainSlideEnd);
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
const productAgenda = document.querySelector('.product-agenda');
const productTicket = productAgenda.closest('.product-ticket');
const productTicketCount = productTicket.querySelector('.product-ticket-count');
const productTopicLinks = [...productAgenda.querySelectorAll('a')];
const featureTotalNumber = document.querySelector('#nticket-completed .feature-total strong');
const featureTotalValue = Number(featureTotalNumber.textContent);
const productDemo = { alert: 4, scene: 5, benefits: 6, agenda: 7 };
const incidentThreeP = { people: 2, alert: 3 };
const marketSteps = { consultant: 1, signals: 2, feedback: 3 };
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
      ['亮起 N-Ticket', 'N-Ticket 共盤點 48 項功能開發成果，獨立版待驗收'],
      ['亮起 ISO 27001', '公司於 11 月 11 日取得 ISO 27001 證書'],
      ['匯成產品方案', '提出 N-Ticket 與 ISO 產品方案，接續 2027 年的產品化目標']
    ],
    done: '前往 2027'
  },
  'nticket-alert-handoff': {
    render: renderIncidentHandoff,
    replay: replayIncidentStep,
    advanceWithFirstStep: true,
    pauseAtSteps: [0, 1, 2, 3],
    pauseAtEnd: true,
    initialStatus: 'Product：N-Cloud 看見異常',
    stepOffset: -incidentThreeP.alert,
    sequenceLength: 6,
    steps: [
      ['亮出 Process', 'Process：N-Ticket 定義處理步驟'],
      ['亮出 People', 'People：在 N-Ticket 接手並驗收'],
      ['看 09:10 告警', '3P 已收到底部。09:10，N-Cloud 發現分點對外線路中斷'],
      ['誰來處理？', '誰接手？幾點前回應？要做什麼？'],
      ['N-Ticket 接住告警', '告警展開為 N-Ticket 工單，狀態為待接單'],
      ['值班工程師接手', '網管值班工程師已接單，工單移到處理中'],
      ['驗收並結案', '09:26 服務恢復，09:30 主管驗收。服務恢復了，但備援真的有用嗎？']
    ],
    done: '進入 ISO 控制檢視'
  },
  'nticket-iso-controls': {
    replay: replayIncidentStep,
    render: renderIncidentControls,
    continueTo: openAnnualTimeline,
    minimumStep: 1,
    pauseAtSteps: [1],
    stepOffset: 4,
    sequenceLength: 6,
    steps: [
      ['這次怎麼救回來', '09:12 切到備援，09:14 分點仍無法登入。09:26 工程師臨時處置後，才恢復登入。'],
      ['看改善工單與複驗', '指派修正連線設定。切到備援後，不用工程師臨時處置，分點同仁就能登入總部系統，才算通過。']
    ],
    done: '前往年度總表'
  },
  'annual-gantt': {
    replay: replayAnnualTrack,
    continueTo: openProductOverviewFromAnnualGantt,
    pauseAtEnd: true,
    steps: [
      ['亮起 N-APP', '1 至 2 月登入整合，7 至 8 月雙平台驗證，9 至 10 月改版上架'],
      ['亮起 N-Ticket', '2 月啟動 N-Ticket。截至 12 月 21 日盤點 48 項功能開發成果'],
      ['亮起 ISO 27001', '4 月 22 日啟動，11 月 11 日取證，12 月持續維護 N-Ticket，辦理 ISO 文件簽核與留證'],
      ['亮起組織轉型／開發品質', '4 至 5 月制定 Coding Style 與 IDE 規範。4 至 6 月 Playwright 測試，7 至 10 月 AI 腳本測試，11 至 12 月整合上線、測試與還原演練']
    ]
  },
  'nticket-product-demo': {
    render: renderProductOverview,
    replay: replayProductOverview,
    continueTo: openSelectedProductTopic,
    stepOffset: 1 - productDemo.alert,
    sequenceLength: 3,
    pauseAtSteps: [0, 1, 2, 3, productDemo.alert, productDemo.scene, productDemo.benefits],
    pauseAtEnd: true,
    steps: [
      ['亮起 ISO 日常維運', '第二個面向，ISO 27001 日常維運'],
      ['亮起開發成果與交付', '第三個面向，開發成果與交付'],
      ['亮起客群與市場', '第四個面向，客群與市場。四個面向已拼成一張工單'],
      ['看告警派工', 'N-Cloud 告警轉成工單，經過接手、處理與驗收'],
      ['加入 ISO 文件', '加入 ISO 文件建檔、簽核與留證，兩種工作匯入場景機制，各自設定角色、流程與表單'],
      ['亮出產品賣點', '一套工單支援多種流程，文件版本和簽核可追蹤，稽核證據找得到來源'],
      ['回到四個面向', '回到四個面向的工單總覽']
    ],
    done: productAgendaNextLabel
  },
  'nticket-risk-follow-through': {
    render: renderRiskFollowThrough,
    continueTo: openDispatchFromRiskFollowThrough,
    minimumStep: 1,
    pauseAtSteps: [1, 2, 3],
    steps: [
      ['看告警怎麼處理', 'N-Cloud 發出告警，N-Ticket 把工單交給負責人處理和驗收'],
      ['看結案後要追什麼', '事件結案後，仍要有人追蹤風險並確認改善是否有效'],
      ['看 ISO 場景怎麼接手', '指派改善、安排複查、留下證據，支援結案後風險管理和日常資安營運']
    ],
    done: '看 ISO 自動化派單'
  },
  'nticket-iso-dispatch': {
    render: renderIsoDispatch,
    continueTo: openIsmsExamplesFromDispatch,
    stepOffset: 1,
    sequenceLength: 3,
    pauseAtSteps: [0, 1, 2],
    pauseAtEnd: true,
    steps: [
      ['播放自動派單', '先亮每季首月 1 日，再亮系統負責人與複查帳號權限，組成 N-Ticket 工單'],
      ['看第 4 階留證', '第 4 階依序亮出複查清冊、權限調整結果與完成日期']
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
    done: '回到產品規劃'
  },
  'nticket-product': {
    continueTo: openProductResultsFromPlanning,
    minimumStep: 1,
    pauseAtSteps: [1, 2],
    pauseAtEnd: true,
    steps: [
      ['看第一線的做法', '從公司自己導入 ISO 27001 的經驗找出卡住和重複的步驟'],
      ['看顧問觀察', '對照 ISO 顧問看過的企業案例，找出容易漏做的工作和證據缺口'],
      ['亮出設計標準', '兩條經驗匯合，讓第一線容易上手、看得懂下一步，少做重複的事']
    ],
    done: '看 N-Ticket 功能盤點'
  },
  'nticket-completed': {
    continueTo: openFeatureUpgrade,
    minimumStep: 1,
    pauseAtSteps: [1, 2],
    pauseAtEnd: true,
    steps: [
      ['揭曉開發成果', '盤點 48 項功能開發成果'],
      ['展開六類功能', 'ISO 文件管理 10 項、ISO 執行紀錄 6 項、角色與權限 7 項、場景與工單操作 10 項、欄位與表單 7 項、流程與歷程 8 項'],
      ['亮出三項特色', '三項特色已展開：舊單保留原表單、ISO 文件三方簽章、工單異動前後可比對']
    ],
    done: '看 6.69 部署查核'
  },
  'nticket-product-verification': {
    continueTo: openMarketAgendaFromVerification,
    initialStatus: '6.69 部署查核已顯示',
    pauseAtSteps: [0],
    pauseAtEnd: true,
    steps: [['看 2.86 升級準備', '2.86 依序亮出隔離還原、資料比對和腳本測試']],
    done: '回到總覽 · 客群與市場'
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
    done: '回到客戶與市場需求'
  },
  'nticket-market-perspective': {
    continueTo: openBusinessFromMarket,
    initialStatus: 'N-Cloud 既有客戶已顯示',
    pauseAtSteps: [0, 1, 2],
    pauseAtEnd: true,
    steps: [
      ['看 ISO 顧問公司', '請 ISO 27001 顧問引介有相同問題的企業，確認不同公司是否也能採用這套做法'],
      ['看未來市場需求', '依序亮出三個未來市場需求來源：納管機關的分級要求、政府標案的證書條件，以及上市櫃與供應商的採購條件'],
      ['看我怎麼用回饋改產品', '依序亮出釐清客戶卡點、決定先改什麼、確認修改有用']
    ],
    done: '優先向誰推廣？'
  },
  'ai-precision': {
    render: renderAiPrecision,
    continueTo: openAiChecksFromPrecision,
    pauseAtSteps: [1, 2],
    pauseAtEnd: true,
    steps: [
      ['看 Markdown 範例', '以工單編號搜尋為例，依序列出需求、可改範圍、保留的資料與權限，以及通過驗收的條件'],
      ['交給 AI 分段實作', '我確認 Markdown 的四項條件，再讓 AI 照範圍分段實作與測試'],
      ['看驗收與上線決定', '依工單搜尋規格驗收改動，再由人決定何時上線']
    ],
    done: '看 AI 開發的限制'
  },
  'ai-work-overview': {
    continueTo: openAiDevelopmentFromRobot,
    initialStatus: '胸口：2.86 升級預演',
    pauseAtSteps: [0, 1, 2, 3, 4],
    pauseAtEnd: true,
    steps: [
      ['組裝頭部', '頭部：會議與方案規劃'],
      ['組裝左臂', '左臂：程式開發'],
      ['組裝右臂', '右臂：測試與結果比對'],
      ['組裝左腳', '左腳：文件與交接'],
      ['組裝右腳', '右腳：簡報與講稿。機器人組裝完成，我來驗證']
    ]
  },
  'nticket-feature-comparison': {
    continueTo: openRehearsalFromDevelopment,
    pauseAtEnd: true,
    steps: [
      ['亮出工時比較', '場景、流程與表單串接。AI 協作日誌記錄 2 小時 50 分，純人工採含一輪局部修正與複驗的事後估算 7 小時，推估省下 4 小時 10 分']
    ],
    done: '看 2.86 隔離預演'
  },
  workflow: {
    continueTo: openWorkflowDelivery,
    pauseAtSteps: [0, 1, 2],
    pauseAtEnd: true,
    steps: [
      ['看 AI 交出的腳本', 'AI 起草唯讀盤點腳本並整理待驗風險'],
      ['看我如何執行', '我選定 PostgreSQL 17，執行盤點、核對輸出並還原備份'],
      ['揭曉測試結果', '171 項腳本測試通過']
    ],
    done: '查看驗證明細'
  },
  'nticket-preflight-impact': {
    continueTo: openModuleAuditFromPreflight,
    pauseAtSteps: [0, 1, 2],
    pauseAtEnd: true,
    steps: [
      ['看資料驗證', '核對升級前後的資料結構、筆數和權限'],
      ['看功能驗收', '工單查詢、ISO 使用者權限及實單流程須通過驗收'],
      ['看正式切換驗收', '備份與回復腳本備妥，完成演練與簽核後切換，並通過正式站複驗']
    ],
    done: '看七個模組的開發工時'
  },
  'ai-collaboration-checks': {
    render: renderAiCollaborationChecks,
    continueTo: openOkrFromAiChecks,
    pauseAtSteps: [1, 3],
    pauseAtEnd: true,
    steps: [
      ['看除錯與流程', '找出反覆出現的 Bug 為什麼重現，再走完整段工單流程'],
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
    continueTo: openDevelopmentAgenda,
    pauseAtSteps: [0],
    pauseAtEnd: true,
    steps: [
      ['上傳兩份原檔', 'A 公司的原檔先進入 A 公司設定，再播放 B 公司的原檔和設定，停住比較各自的 ISMS 做法']
    ],
    done: '回到總覽 · 開發成果與交付'
  },
  'nticket-business': {
    continueTo: openAiFromMarket,
    initialStatus: '優先向誰推廣？',
    pauseAtSteps: [0],
    pauseAtEnd: true,
    steps: [
      ['看試用成效怎麼量', '若業務安排試用，先比較人工催辦工時，再比較到期工作未執行的比例']
    ],
    done: '進入 AI 與驗證'
  },
  'nticket-gantt': {
    render: renderLaunchMilestone,
    initialStatus: '12/14 至 12/18 啟動與定案',
    continueTo: openCompanySuggestionsFromLaunch,
    pauseAtSteps: [0],
    pauseAtEnd: true,
    steps: [
      ['亮出 1 月底候選版', '1 月底交候選版，完成首發功能整合與自測後交版'],
      ['亮出 2 月下旬驗收', '2 月下旬完成驗收，先做整機回歸與還原演練'],
      ['亮出 3 月修正與補驗', '3 月預留修正、回歸測試與補驗']
    ],
    done: '看給公司的建議'
  },
  'future-plans': {
    continueTo: openLaunchTimelineFromFuturePlans,
    pauseAtSteps: [1],
    pauseAtEnd: true,
    steps: [
      ['亮出全 AI 架構重構', '以全 AI 架構重構 N-Ticket，先確認重構範圍和驗證方式'],
      ['亮出 N-Cloud 8 技術研究', '研究 N-Cloud 8 所需技術，盤點需求與驗證可行性']
    ],
    done: '看 N-Ticket 首發時程'
  },
  'company-support': {
    continueTo: openClosingFromCompanySupport,
    pauseAtSteps: [0],
    pauseAtEnd: true,
    steps: [
      ['亮出員工自辦交流', '同事可提案、自辦交流活動並自由參加，也可邀請外部人士交流']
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
let annualTrackHighlights = [];
let aiOkrHandoff;
let okrSummaryExit;
let marketAiHandoff;
let workflowCardHandoff;
let featureUpgradeHandoff;
let featureTotalFrame;
let slideExitPulses;
let productCardMorph;
let productSceneMotion;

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

function renderRiskFollowThrough(slide, step) {
  renderRevealItems(slide, step);
  slide.querySelector('.iso-risk-board').dataset.riskStep = step;
}

function renderIsoDispatch(slide, step) {
  renderRevealItems(slide, step);
  slide.querySelector('.iso-dispatch-studio').dataset.dispatchStep = step;
}

function renderLaunchMilestone(slide, position) {
  for (const milestone of slide.querySelectorAll('[data-launch-milestone]')) {
    const active = Number(milestone.dataset.launchMilestone) === position;
    milestone.toggleAttribute('data-launch-active', active);
    if (milestone.matches('.launch-station')) {
      if (active) milestone.setAttribute('aria-current', 'step');
      else milestone.removeAttribute('aria-current');
    }
  }
}

function nextSlideLabel() {
  if (slides[current].dataset.backupReturn) return '回主線';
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

function isDeliveryEntryFromFeatures() {
  return slides[current].id === 'nticket-product-verification' && history.state?.fromFeatureHighlights === true;
}

function renderReveal(incidentOrigin) {
  cancelAnnualTrackHighlights();
  const { steps, done, stepOffset = 0, sequenceLength = steps.length, render = renderRevealItems } = activeReveal;
  const slide = slides[current];
  const step = steps[revealed];
  const atEnd = current === mainSlideEnd - 1 && !step;
  const advanceHadFocus = document.activeElement === next;
  render(slide, revealed, incidentOrigin);
  slide.querySelector('.reveal-count')?.replaceChildren(`${revealed + stepOffset} / ${sequenceLength}`);
  next.textContent = step ? '下一步' : nextSlideLabel();
  const nextDescription = step?.[0] ?? (typeof done === 'function' ? done() : done);
  if (nextDescription) next.setAttribute('aria-description', nextDescription);
  else next.removeAttribute('aria-description');
  next.disabled = atEnd;
  previous.textContent = revealed > (activeReveal.minimumStep ?? 0) ? '上一步'
    : slide.dataset.backupReturn ? '回主線' : '上一頁';
  if (revealed === 0 && slide.id === 'workflow') previous.textContent = '回到工時比較';
  if (revealed === 0 && slide.id === 'nticket-gantt') previous.textContent = '回到三個目標';
  if (revealed === 0 && slide.id === 'company-support') previous.textContent = '回到 3 月修正與補驗';
  if (revealed === 1 && isUpgradeRehearsalEntry()) previous.textContent = '回到升級準備';
  if (revealed === 1 && isOkrEntryFromAiChecks()) previous.textContent = '回到 AI 協作';
  if (revealed === 1 && isMarkdownEntryFromModuleAudit()) previous.textContent = '回到開發工時';
  if (revealed === 0 && isProductEntryFromAnnualGantt()) previous.textContent = '回到年度總表';
  if (revealed === 1 && slide.id === 'nticket-completed' && history.state?.fromProductPlanning) previous.textContent = '回到產品規劃';
  if (revealed === 0 && isDeliveryEntryFromFeatures()) previous.textContent = '回到三項特色';
  if (slide.id === 'nticket-product-demo' && revealed === productDemo.agenda && history.state?.fromDeliveryBoard) {
    previous.textContent = '回到兩段任務摘要';
  }
  if (revealed === 0 && slide.id === 'nticket-market-perspective') previous.textContent = '回到 04 客群與市場';
  if (revealed === 0 && slide.id === 'nticket-business') previous.textContent = '回到三個業務回饋步驟';
  if (revealed === 0 && slide.id === 'ai-work-overview') previous.textContent = '回到 AI 與驗證封面';
  if (revealed === 0 && slide.id === 'nticket-feature-comparison') previous.textContent = '回到完整機器人';
  previous.disabled = current === 0 && revealed === 0;
  if (atEnd && advanceHadFocus) slide.querySelector('h1, h2').focus({ preventScroll: true });
}

function showSlide(focusHeading = false, startingStep, openingOrigin, incidentOrigin) {
  cancelFeatureTotalCount();
  slides[current].removeAttribute('data-iso-evidence-return');
  slides[current].removeAttribute('data-okr-checkpoint-arrival');
  slides[current].removeAttribute('data-okr-step-handoff');
  cancelWorkflowCardHandoff();
  cancelAiOkrHandoff();
  cancelOkrSummaryExit();
  cancelMarketAiHandoff();
  cancelFeatureUpgrade();
  cancelSlideExitPulse();
  cancelProductCardMorph();
  cancelProductSceneMotion();
  cancelAnnualTrackHighlights();
  incidentTicketTravel?.cancel();
  incidentGuideTravel?.cancel();
  openingSlide.removeAttribute('data-cover-gathering');
  if (!openingOrigin) resetOpeningRobot();
  if (speakerDialog.open) speakerDialog.close();
  if (formerAnnualDeliveryHashes.has(location.hash)) history.replaceState(history.state, '', '#annual-gantt');
  if (formerFuturePlanHashes.has(location.hash)) history.replaceState(history.state, '', '#future-plans');
  if (location.hash === '#nticket-isms-map') history.replaceState(null, '', '#nticket-isms-fit');
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  current = Math.max(0, index);
  slides[current].toggleAttribute('data-market-ai-return', history.state?.fromAiMarketReturn === true);
  const returnedFromOkr = slides[current].id === 'ai-collaboration-checks' && history.state?.fromOkr === true;
  if (slides[current].id === 'company-support') {
    slides[current].toggleAttribute('data-closing-return', history.state?.fromClosing === true);
  }
  const returnedFromMarkdown = slides[current].id === 'nticket-module-audit' && history.state?.fromMarkdown === true;
  slides[current].toggleAttribute('data-okr-return', returnedFromOkr);
  slides[current].toggleAttribute('data-markdown-return', returnedFromMarkdown);
  if (slides[current].id === 'future-plans') {
    slides[current].toggleAttribute('data-future-return', history.state?.fromLaunchTimeline === true);
  }
  if (slides[current].id === 'nticket-isms-fit') {
    slides[current].toggleAttribute('data-iso-evidence-arrival', history.state?.fromDispatchEvidence === true);
  }
  slides.forEach((slide, slideIndex) => {
    slide.hidden = slideIndex !== current;
    slide.toggleAttribute('data-active', slideIndex === current);
  });
  const backupReturn = slides[current].dataset.backupReturn;
  const chapterPosition = backupReturn ? slides.findIndex(slide => slide.id === backupReturn) : current;
  const chapter = Math.max(0, chapterStarts.findLastIndex(start => start <= chapterPosition));
  const story = storyStarts.findLastIndex(start => start <= chapterPosition);
  updateStory(storyChapters[story], openingOrigin);
  storyLinks.forEach((link, index) => {
    if (index === story) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
  const chapterStart = chapter === 0 ? 0 : chapterStarts[chapter];
  const chapterEnd = chapterStarts[chapter + 1] ?? mainSlideEnd;
  const pagesBeforeChapter = mainPageCount(chapterStart);
  const chapterTotal = mainPageCount(chapterEnd) - pagesBeforeChapter;
  const page = mainPageCount(chapterPosition + 1);
  const suffix = slides[current].dataset.pageSuffix ?? '';
  const chapterPage = page - pagesBeforeChapter;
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
  next.disabled = current === mainSlideEnd - 1;
  activeReveal = revealSequences[slides[current].id];
  if (slides[current].id === 'nticket-product-demo' && history.state?.productAgendaTopic) {
    startingStep ??= productDemo.agenda;
  }
  if (startingStep === undefined && returnedFromOkr) startingStep = activeReveal.steps.length;
  const startsWithFirstStep = isUpgradeRehearsalEntry() || isOkrEntryFromAiChecks() || isMarkdownEntryFromModuleAudit();
  revealed = Math.max(activeReveal?.minimumStep ?? 0, startingStep ?? (startsWithFirstStep ? 1 : 0));
  if (activeReveal) {
    slides[current].querySelector('.reveal-status').textContent = activeReveal.steps[revealed - 1]?.[1] ?? activeReveal.initialStatus ?? '';
    renderReveal(incidentOrigin);
    const arrivingFromPlanning = startingStep === 1 && history.state?.fromProductPlanning;
    if (revealed === 1 && slides[current].contains(featureTotalNumber) && !arrivingFromPlanning) {
      countFeatureTotal();
    }
  } else {
    previous.textContent = slides[current].id === 'ai-validation-cover' ? '回到兩項試用指標' : '上一頁';
    next.textContent = nextSlideLabel();
    next.removeAttribute('aria-description');
  }
  const backupProgress = `備查 ${current - mainSlideEnd + 1} / ${slides.length - mainSlideEnd}`;
  progress.textContent = backupReturn ? backupProgress : `${page}${suffix} / ${mainPageTotal}`;
  progress.setAttribute('aria-label', backupReturn ? backupProgress
    : `${chapterLinks[chapter].textContent}，本章第 ${chapterPage}${suffix} 頁，共 ${chapterTotal} 頁。簡報第 ${page}${suffix} 頁，共 ${mainPageTotal} 頁。`);
  chapterProgress.textContent = backupReturn ? '' : `本章 ${chapterPage}${suffix} / ${chapterTotal}`;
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
  showSlide(focusHeading, startingStep, openingOrigin, incidentOrigin);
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
  next.textContent = `前往 ${to}`;
  next.removeAttribute('aria-description');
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
  next.textContent = `展開 ${year} ${label}`;
  next.removeAttribute('aria-description');
  openingSlide.querySelector('.reveal-status').textContent = `${year} 已亮起。按右方向鍵展開${label}。`;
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

function setRevealStep(step, status) {
  cancelSlideExitPulse();
  cancelProductCardMorph();
  cancelProductSceneMotion();
  cancelAiOkrHandoff();
  slides[current].removeAttribute('data-okr-return');
  slides[current].removeAttribute('data-market-ai-return');
  if (step === 0) slides[current].removeAttribute('data-iso-evidence-return');
  cancelMarketAiHandoff();
  cancelFeatureUpgrade();
  if (slides[current].id === 'nticket-product-demo') {
    const { productAgendaTopic, ...state } = history.state ?? {};
    if (step === productDemo.agenda) history.replaceState({ ...state, productAgendaTopic: 1 }, '');
    else if (productAgendaTopic) history.replaceState(state, '');
  }
  revealed = step;
  renderReveal();
  slides[current].querySelector('.reveal-status').textContent = status;
}

function selectRevealStep(step) {
  if (productCardMorph || productSceneMotion) return;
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
    if (step === productDemo.alert) {
      openProductAlertFromAgenda();
      return;
    }
    if (step === productDemo.scene) {
      openProductOverviewScene();
      return;
    }
    if (step === productDemo.benefits) {
      openProductOverviewBenefits();
      return;
    }
    if (step === productDemo.agenda) {
      returnToProductAgenda();
      return;
    }
  }
  if (slides[current].id === 'nticket-product-demo'
    && step === revealed - 1) {
    if (revealed === productDemo.scene) {
      returnToProductOverviewAlert();
      return;
    }
    if (revealed === productDemo.alert) {
      morphProductAlert(step);
      return;
    }
  }
  setRevealStep(step, activeReveal.steps[step - 1]?.[1] ?? '回到產品總覽');
  if (step === 0 && !reducedMotion.matches) activeReveal.replay?.(slides[current], step);
}

function renderProductOverview(slide, step) {
  renderRevealItems(slide, step);
  const returnedToAgenda = step === productDemo.agenda;
  const showingDemo = step >= productDemo.alert && !returnedToAgenda;
  productTicket.hidden = showingDemo;
  slide.querySelector('.product-overview-question').hidden = showingDemo;
  slide.querySelector('.product-overview-prompt').hidden = step !== productDemo.alert || !isProductEntryFromAnnualGantt();
  const activeTopic = returnedToAgenda ? selectedProductTopic() : step;
  for (const [index, card] of [...productAgenda.children].entries()) {
    card.toggleAttribute('data-current', index === activeTopic);
    card.toggleAttribute('data-topic-complete', returnedToAgenda && index < activeTopic);
    const link = productTopicLinks[index];
    if (returnedToAgenda && index === activeTopic) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
  const topicPosition = Math.min(activeTopic + 1, productTopicLinks.length);
  productTicketCount.textContent = String(topicPosition);
  productTicket.style.setProperty('--ticket-progress', `${topicPosition / productTopicLinks.length * 100}%`);
  productTicket.toggleAttribute('data-complete', !showingDemo && topicPosition === productTopicLinks.length);
}

function replayProductOverview(slide, step) {
  const group = slide.querySelector([
    '.product-overview-ticket', '.product-overview-convergence', '.product-overview-outcomes'
  ][step - productDemo.alert] ?? '.product-agenda [data-current]');
  for (const animation of group?.getAnimations({ subtree: true }) ?? []) {
    animation.currentTime = 0;
    animation.play();
  }
}

const marketFeedbackResult = '.market-validation li:last-child';
const marketFeedbackPulse = [
  { boxShadow: '0 0 0 0 transparent' },
  { boxShadow: '0 0 0 2px #54a889, 0 0 14px #54a88958', backgroundColor: '#d2f0e3', offset: .5 },
  { boxShadow: '0 0 0 0 transparent' }
];

async function openBusinessFromMarket() {
  const destination = current + 1;
  const result = slides[current].querySelector(marketFeedbackResult);
  if (await pulseBeforeSlideAdvance(result, marketFeedbackPulse, 420)) {
    const pilot = slides[destination].querySelector('.launch-pilot');
    await morphProductCard(result, pilot, () => navigate(destination, true, 0));
  }
}

async function returnToMarketFeedback(destination) {
  const pilot = slides[current].querySelector('.launch-pilot');
  const market = slides[destination];
  const result = market.querySelector(marketFeedbackResult);
  const lastStep = revealSequences[market.id].steps.length;
  await morphProductCard(pilot, result, async () => {
    await navigate(destination, true, lastStep);
    if (reducedMotion.matches) return;

    // Restore the complete feedback beat before the last step lands.
    for (const section of market.querySelectorAll('.market-audiences, .market-signals, .market-validation')) {
      for (const animation of section.getAnimations({ subtree: true })) {
        if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
      }
    }
  });
  if (slides[current] !== market || reducedMotion.matches) return;

  result.animate(marketFeedbackPulse, { duration: 400, easing: 'ease-in-out' });
}

async function moveBusinessIndicators(direction) {
  if (direction > 0) {
    const pilot = '.launch-pilot';
    if (!await waitForRevealAnimation(pilot, 'launch-focus')) return;
    const card = slides[current].querySelector(pilot);
    if (await pulseBeforeSlideAdvance(card, marketFeedbackPulse, 380)) {
      setRevealStep(1, activeReveal.steps[0][1]);
    }
    return;
  }

  if (!await waitForRevealAnimation('.launch-evidence > div:last-child', 'launch-focus')) return;
  const indicators = [...slides[current].querySelectorAll('.launch-evidence > div')].reverse();
  if (await pulseBeforeSlideAdvance(indicators, productCardRetraction, 230, { stagger: 90, fill: 'forwards' })) {
    setRevealStep(0, activeReveal.initialStatus);
  }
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
  slide.dataset.precisionStep = step;
  slide.removeAttribute('data-markdown-spec-return');
  slide.toggleAttribute('data-markdown-scope-focus', step === 1 && isMarkdownEntryFromModuleAudit());
}

async function waitForRevealAnimation(selector, animationName) {
  const slide = slides[current];
  const step = revealed;
  const item = slide.querySelector(selector);
  const reveal = item.getAnimations().find(animation => animation.animationName === animationName);
  try {
    await reveal?.finished;
  } catch (error) {
    if (error.name !== 'AbortError') throw error;
    return false;
  }
  return slides[current] === slide && revealed === step && !speakerDialog.open;
}

async function pulseBeforeSlideAdvance(target, keyframes, duration, { stagger = 0, fill = 'none' } = {}) {
  if (slideExitPulses) return false;
  if (reducedMotion.matches) return true;
  const elements = Array.isArray(target) ? target : [target];
  const pulses = elements.map((element, index) => {
    const frames = typeof keyframes === 'function' ? keyframes(element) : keyframes;
    return element.animate(frames, { duration, delay: index * stagger, easing: 'ease-in-out', fill });
  });
  slideExitPulses = pulses;
  await Promise.allSettled(pulses.map(animation => animation.finished));
  if (slideExitPulses !== pulses) return false;
  cancelSlideExitPulse();
  return !speakerDialog.open;
}

async function transferMarkdownToImplementation(step) {
  const slide = slides[current];
  const spec = slide.querySelector('.ai-precision-spec');
  const implementation = slide.querySelector('.ai-precision-assist');
  const forward = step === 2;
  if (forward) {
    if (!await waitForRevealAnimation('.ai-precision-spec pre span:last-child', 'ai-precision-item-reveal')) return;
    const scope = [...spec.querySelectorAll('.ai-precision-scope')];
    const ready = await pulseBeforeSlideAdvance(scope, [
      { boxShadow: '0 0 0 0 #bdacf900' },
      { boxShadow: '0 0 0 2px #bba8f1, 0 0 14px #ab94ed7a', backgroundColor: '#68548f', offset: .55 },
      { boxShadow: '0 0 0 0 #bdacf900' }
    ], 360);
    if (!ready) return;
  }

  const source = forward ? spec : implementation;
  const target = forward ? implementation : spec;
  await morphProductCard(source, target, () => {
    setRevealStep(step, activeReveal.steps[step - 1][1]);
    slide.toggleAttribute('data-markdown-spec-return', !forward);
  });
}

async function openModuleAuditFromPreflight() {
  const destination = current + 1;
  const decision = slides[current].querySelector('.preflight-decision');
  const table = slides[destination].querySelector('.module-audit-table');
  const shadow = getComputedStyle(decision).boxShadow;
  const ready = await pulseBeforeSlideAdvance(decision, [
    { boxShadow: shadow },
    { boxShadow: '0 0 0 2px #9eddf4, 0 0 18px #7ec9ea80', offset: .5 },
    { boxShadow: shadow }
  ], 400);
  if (ready) await morphProductCard(decision, table, () => navigate(destination, true));
}

function returnToPreflightFromModuleAudit(destination) {
  const preflight = slides[destination];
  const decision = preflight.querySelector('.preflight-decision');
  const table = slides[current].querySelector('.module-audit-table');
  return morphProductCard(table, decision, () => navigate(destination, true, revealSequences[preflight.id].steps.length));
}

async function openMarkdownFromModuleAudit(destination) {
  const specSummary = slides[current].querySelector('.module-audit-spec');
  const spec = slides[destination].querySelector('.ai-precision-spec');
  const ready = await pulseBeforeSlideAdvance(specSummary, [
    { boxShadow: '0 0 0 0 #47a68f00' },
    { boxShadow: '0 0 0 2px #47a68f, 0 0 16px #57b49c65', backgroundColor: '#ceeee3', offset: .58 },
    { boxShadow: '0 0 0 0 #47a68f00' }
  ], 360);
  if (ready) await morphProductCard(specSummary, spec, () => navigate(destination, true, 1, { fromModuleAudit: true }));
}

function returnToModuleAudit() {
  const destination = current - 1;
  const spec = slides[current].querySelector('.ai-precision-spec');
  const specSummary = slides[destination].querySelector('.module-audit-spec');
  return morphProductCard(spec, specSummary, () => navigate(destination, true, 0, { fromMarkdown: true }));
}

async function openProductOverviewFromAnnualGantt() {
  const destination = current + 1;
  const ticket = slides[current].querySelector('.annual-track-results .track-ticket');
  const ready = await pulseBeforeSlideAdvance(ticket, [
    { boxShadow: 'inset 0 0 0 0 #825dbd00' },
    { boxShadow: 'inset 0 0 0 3px #825dbd, 0 0 18px #825dbd55', backgroundColor: '#e9ddfb', offset: .45 },
    { boxShadow: 'inset 0 0 0 2px #825dbd', backgroundColor: '#e9ddfb' }
  ], 500);
  if (ready) await navigate(destination, true, 0, { fromAnnualGantt: true });
}

async function openProductAlertFromAgenda() {
  if (productCardMorph) return;
  const card = productAgenda.firstElementChild;
  const ready = await pulseBeforeSlideAdvance(card, [
    { boxShadow: '0 0 0 0 #28548700' },
    { boxShadow: '0 0 0 2px #597fb9, 0 0 18px #597fb955', offset: .5 },
    { boxShadow: '0 0 0 0 #28548700' }
  ], 440);
  if (!ready) return;
  const restoreFocus = productAgenda.contains(document.activeElement);
  morphProductAlert(productDemo.alert);
  if (restoreFocus) slides[current].querySelector('h2').focus({ preventScroll: true });
}

function cancelProductCardMorph() {
  if (!productCardMorph) return;
  const { flight, target, animations } = productCardMorph;
  productCardMorph = undefined;
  flight.remove();
  target.classList.remove('product-card-landing');
  animations.forEach(animation => animation.cancel());
}

function makeProductCardFace(card) {
  const face = document.createElement(card.matches('li') ? 'ol' : 'div');
  face.classList.add('product-card-face', ...card.parentElement.classList);
  if (card.matches('.product-overview-ticket')) face.classList.add('product-overview');
  const style = getComputedStyle(card);
  const { fontSize, lineHeight, padding } = style;
  Object.assign(face.style, { fontSize, lineHeight });
  const copy = card.cloneNode(true);
  copy.removeAttribute('id');
  for (const element of copy.querySelectorAll('[id]')) element.removeAttribute('id');
  copy.style.padding = padding;
  copy.classList.remove('reveal-detail');
  copy.removeAttribute('data-current');
  if (card.parentElement === productAgenda) {
    copy.style.setProperty('--agenda-accent', style.getPropertyValue('--agenda-accent'));
    copy.style.backgroundImage = style.backgroundImage;
    copy.style.boxShadow = style.boxShadow;
  }
  if (card.matches('.closing-card')) {
    [...card.children].forEach((child, index) => {
      const { opacity, translate } = getComputedStyle(child);
      Object.assign(copy.children[index].style, { opacity, translate });
    });
  }
  face.append(copy);
  return face;
}

function morphProductAlert(step) {
  const slide = slides[current];
  const opening = step === productDemo.alert;
  const agendaCard = productAgenda.firstElementChild;
  const alertCard = slide.querySelector('.product-overview-ticket');
  const status = step === productDemo.alert - 1 ? '回到完整工單，四個面向都已展開'
    : activeReveal.steps[step - 1][1];
  const source = opening ? agendaCard : alertCard;
  const target = opening ? alertCard : agendaCard;
  return morphProductCard(source, target, () => setRevealStep(step, status));
}

async function morphProductCard(source, target, showDestination, { lightTrail = false, intermediateFace } = {}) {
  if (reducedMotion.matches) {
    await showDestination();
    return;
  }

  const origin = source.getBoundingClientRect();
  const sourceFace = makeProductCardFace(source);
  await showDestination();
  const slide = target.closest('.slide');
  if (slides[current] !== slide) return;
  const landingGroup = target.closest('.product-ticket, .delivery-task-summary') ?? target;
  for (const animation of landingGroup.getAnimations({ subtree: true })) {
    if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish();
  }
  const destination = target.getBoundingClientRect();
  if (!origin.width || !destination.width) return;

  const targetFace = makeProductCardFace(target);
  const flight = document.createElement('div');
  flight.className = 'product-card-flight';
  flight.inert = true;
  flight.setAttribute('aria-hidden', 'true');
  flight.append(sourceFace);
  if (intermediateFace) flight.append(intermediateFace);
  flight.append(targetFace);
  target.classList.add('product-card-landing');
  slide.querySelector('.slide-content').append(flight);

  const box = ({ left, top, width, height }) => ({
    left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`
  });
  const timing = { duration: intermediateFace ? 820 : 560, fill: 'both' };
  const fadeOut = intermediateFace ? .37 : .66;
  const fadeIn = intermediateFace ? .58 : .28;
  const animations = [
    flight.animate([box(origin), box(destination)], { ...timing, easing: 'cubic-bezier(.25,.75,.3,1)' }),
    sourceFace.animate([{ opacity: 1 }, { opacity: 1, offset: .18 }, { opacity: 0, offset: fadeOut }, { opacity: 0 }], timing),
    targetFace.animate([{ opacity: 0 }, { opacity: 0, offset: fadeIn }, { opacity: 1, offset: .82 }, { opacity: 1 }], timing)
  ];
  if (intermediateFace) animations.push(intermediateFace.animate([
    { opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 1, offset: .58 },
    { opacity: 0, offset: .82 }, { opacity: 0 }
  ], timing));
  if (lightTrail) animations.push(animateCardLightTrail(flight, origin, destination, timing));
  await finishProductCardFlight(flight, target, animations);
}

function animateCardLightTrail(flight, origin, destination, timing) {
  const left = origin.left + origin.width / 2;
  const top = origin.top + origin.height / 2;
  const dx = destination.left + destination.width / 2 - left;
  const dy = destination.top + destination.height / 2 - top;
  const rotation = `rotate(${Math.atan2(dy, dx)}rad)`;

  const trail = document.createElement('div');
  trail.className = 'product-card-light-trail';
  Object.assign(trail.style, { left: `${left}px`, top: `${top}px`, width: `${Math.hypot(dx, dy)}px` });
  flight.prepend(trail);
  return trail.animate([
    { opacity: .16, transform: `${rotation} scaleX(.06)` },
    { opacity: .86, transform: `${rotation} scaleX(.81)`, offset: .53 },
    { opacity: 0, transform: `${rotation} scaleX(1)` }
  ], { ...timing, easing: 'cubic-bezier(.25,.75,.3,1)' });
}

async function finishProductCardFlight(flight, target, animations) {
  const morph = { flight, target, animations };
  productCardMorph = morph;
  await Promise.allSettled(animations.map(animation => animation.finished));
  if (productCardMorph === morph) cancelProductCardMorph();
}

async function openProductOverviewScene() {
  const slide = slides[current];
  const cloud = slide.querySelector('.product-overview-ticket');
  const ready = await pulseBeforeSlideAdvance(cloud, [
    { boxShadow: '0 0 0 0 #bc9cff00' },
    { boxShadow: '0 0 0 2px #bc9cff, 0 0 22px #bc9cff55', offset: .5 },
    { boxShadow: '0 0 0 0 #bc9cff00' }
  ], 440);
  if (!ready) return;
  const origin = cloud.getBoundingClientRect();
  setRevealStep(productDemo.scene, activeReveal.steps[productDemo.scene - 1][1]);
  if (reducedMotion.matches) return;
  await finishProductSceneMotion([slideProductOverviewCloud(cloud, origin), ...getProductSceneAnimations(slide)]);
}

async function returnToProductOverviewAlert() {
  const slide = slides[current];
  const cloud = slide.querySelector('.product-overview-ticket');
  const status = activeReveal.steps[productDemo.alert - 1][1];
  if (reducedMotion.matches) {
    setRevealStep(productDemo.alert, status);
    return;
  }

  const animations = getProductSceneAnimations(slide);
  // Start all effects at the same time so their original delays play in reverse order.
  const end = Math.max(0, ...animations.map(animation => animation.effect.getComputedTiming().endTime));
  for (const animation of animations) {
    const effect = animation.effect;
    effect.updateTiming({ endDelay: end - effect.getComputedTiming().endTime });
    animation.currentTime = end;
    animation.playbackRate = -1.3;
    animation.play();
  }
  if (!await finishProductSceneMotion(animations)) return;

  const origin = cloud.getBoundingClientRect();
  setRevealStep(productDemo.alert, status);
  await finishProductSceneMotion([slideProductOverviewCloud(cloud, origin)]);
}

function getProductSceneAnimations(slide) {
  return [...slide.querySelectorAll('.product-overview-iso, .product-overview-convergence')]
    .flatMap(group => group.getAnimations({ subtree: true }));
}

function slideProductOverviewCloud(cloud, origin) {
  const target = cloud.getBoundingClientRect();
  const x = origin.left + origin.width / 2 - target.left - target.width / 2;
  const y = origin.top + origin.height / 2 - target.top - target.height / 2;
  return cloud.animate([
    { transform: `translate(${x}px, ${y}px) scaleX(${origin.width / target.width})` },
    { transform: 'none' }
  ], { duration: 420, easing: 'cubic-bezier(.25,.76,.28,1)' });
}

async function finishProductSceneMotion(animations) {
  productSceneMotion = animations;
  await Promise.allSettled(animations.map(animation => animation.finished));
  if (productSceneMotion !== animations) return false;
  productSceneMotion = undefined;
  return true;
}

function cancelProductSceneMotion() {
  const animations = productSceneMotion;
  productSceneMotion = undefined;
  animations?.forEach(animation => animation.cancel());
}

async function openProductOverviewBenefits() {
  const hub = slides[current].querySelector('.product-overview-hub');
  if (hub.getAnimations().some(animation => animation.playState === 'running')) return;
  const ready = await pulseBeforeSlideAdvance(hub, [
    { boxShadow: 'inset 0 0 20px #a5b4f21f, 0 0 0 0 #b7b1ff00' },
    { boxShadow: 'inset 0 0 20px #a5b4f255, 0 0 0 2px #b7b1ff, 0 0 18px #b7b1ff55', offset: .5 },
    { boxShadow: 'inset 0 0 20px #a5b4f21f, 0 0 0 0 #b7b1ff00' }
  ], 420);
  if (ready) setRevealStep(productDemo.benefits, activeReveal.steps[productDemo.benefits - 1][1]);
}

async function returnToProductAgenda() {
  const documentBenefit = slides[current].querySelector('.product-benefit-document');
  const ready = await pulseBeforeSlideAdvance(documentBenefit, [
    { boxShadow: '0 0 0 0 #abc7ff00' },
    { boxShadow: '0 0 0 2px #abc7ff, 0 0 18px #abc7ff55', offset: .5 },
    { boxShadow: '0 0 0 0 #abc7ff00' }
  ], 440);
  if (ready) await morphProductAlert(productDemo.agenda);
}

function selectedProductTopic() {
  return history.state?.productAgendaTopic ?? 1;
}

function productAgendaNextLabel() {
  const topic = selectedProductTopic();
  return `展開 0${topic + 1}｜${productTopicLinks[topic].textContent}`;
}

function showProductAgenda(topic, entryState) {
  return navigate(productTopicStarts[0], true, productDemo.agenda, { ...entryState, productAgendaTopic: topic });
}

function openSelectedProductTopic() {
  return openProductTopic(selectedProductTopic());
}

async function openProductTopic(index) {
  if (productCardMorph) return;
  const destination = productTopicStarts[index];
  const slide = slides[destination];
  const topic = productTopicLinks[index].closest('li');
  const style = getComputedStyle(topic);
  const accent = style.getPropertyValue('--agenda-accent').trim();
  const restingShadow = style.boxShadow;
  const ready = await pulseBeforeSlideAdvance(topic, [
    { boxShadow: restingShadow },
    { boxShadow: `inset 0 0 0 3px ${accent}, 0 0 18px ${accent}55`, offset: .5 },
    { boxShadow: restingShadow }
  ], 400);
  if (ready) {
    const openingCard = slide.querySelector('[data-product-opening="first"]');
    const entryState = index === 3 && history.state?.fromDeliveryBoard ? history.state : null;
    await morphProductCard(topic, openingCard, () => navigate(destination, true, undefined, entryState));
  }
}

function returnToProductAgendaFromTopic(index) {
  const openingCard = slides[current].querySelector('[data-product-opening="first"]');
  const topic = productTopicLinks[index].closest('li');
  const entryState = index === 3 ? history.state : null;
  return morphProductCard(openingCard, topic, () => showProductAgenda(index, entryState));
}

async function openDispatchFromRiskFollowThrough() {
  const destination = current + 1;
  const review = slides[current].querySelector('.iso-risk-review-action');
  const ready = await pulseBeforeSlideAdvance(review, [
    { boxShadow: 'none' },
    { backgroundColor: '#f5fffa', boxShadow: '0 0 0 2px #52b49b, 0 0 14px #52b49b7a', offset: .5 },
    { boxShadow: 'none' }
  ], 440);
  if (ready) await transferDispatchTicket(destination, false);
}

async function transferDispatchTicket(destination, returning) {
  const slide = slides[destination];
  const from = slides[current].querySelector(returning ? '.iso-dispatch-dock' : '.iso-risk-token');
  const target = slide.querySelector(returning ? '.iso-risk-token' : '.iso-dispatch-dock');
  const origin = from.getBoundingClientRect();
  const sourceTone = getComputedStyle(from).backgroundColor;
  const step = returning ? revealSequences[slide.id].steps.length : 0;
  await navigate(destination, true, step);
  if (slides[current] !== slide || reducedMotion.matches || !origin.width) return;

  const stage = slide.querySelector(returning ? '.iso-risk-layout' : '.iso-dispatch-studio');
  for (const animation of stage.getAnimations({ subtree: true })) {
    if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish();
  }
  const landing = target.getBoundingClientRect();
  if (!landing.width) return;
  const targetTone = getComputedStyle(target).backgroundColor;
  const flight = document.createElement('span');
  flight.className = 'iso-risk-token iso-dispatch-flight';
  flight.style.setProperty('--risk-token-tone', sourceTone);
  flight.setAttribute('aria-hidden', 'true');
  slide.querySelector('.slide-content').append(flight);
  target.classList.add('product-card-landing');

  const frame = (rect, backgroundColor) => ({
    top: `${rect.top}px`, left: `${rect.left}px`,
    width: `${rect.width}px`, height: `${rect.height}px`, backgroundColor
  });
  const travel = flight.animate([frame(origin, sourceTone), frame(landing, targetTone)],
    { duration: 610, easing: 'cubic-bezier(.27,.74,.29,1)', fill: 'both' });
  await finishProductCardFlight(flight, target, [travel]);
}

function pulseDispatchChecklist(slide) {
  const checklist = slide.querySelector('.iso-dispatch-checklist');
  return pulseBeforeSlideAdvance(checklist, [
    { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' },
    { backgroundColor: '#d3eee1', boxShadow: '0 0 0 4px #84bdac, 0 0 14px #84bdac66', offset: .48 },
    { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' }
  ], 460);
}

async function fileDispatchedWorkOrder() {
  const slide = slides[current];
  const ticket = slide.querySelector('.iso-dispatch-ticket');
  if (ticket.getAnimations({ subtree: true }).some(animation => animation.playState === 'running')) return;
  const paper = ticket.querySelector('.iso-dispatch-sheet');
  const ready = await pulseBeforeSlideAdvance(paper, [
    { boxShadow: 'none' },
    { boxShadow: '0 0 0 3px #64b8c3, 0 0 22px #64b8c366', offset: .48 },
    { boxShadow: 'none' }
  ], 400);
  if (ready) await transferDispatchedPaper(false);
}

async function transferDispatchedPaper(returning) {
  const slide = slides[current];
  const studio = slide.querySelector('.iso-dispatch-studio');
  const sheet = studio.querySelector('.iso-dispatch-sheet');
  const archive = studio.querySelector('.iso-dispatch-archive-slot');
  const step = returning ? 1 : 2;
  const updateStep = () => setRevealStep(step, activeReveal.steps[step - 1][1]);
  if (reducedMotion.matches) {
    updateStep();
    return;
  }

  const paper = sheet.getBoundingClientRect();
  studio.toggleAttribute('data-filing', !returning);
  const source = returning ? archive : sheet;
  const target = returning ? sheet : archive;
  const origin = source.getBoundingClientRect();
  updateStep();
  const landing = target.getBoundingClientRect();
  if (!origin.width || !landing.width) {
    studio.removeAttribute('data-filing');
    return;
  }

  const flight = sheet.cloneNode(true);
  flight.classList.add('iso-dispatch-paper-flight');
  flight.inert = true;
  flight.setAttribute('aria-hidden', 'true');
  Object.assign(flight.style, {
    left: `${paper.left}px`, top: `${paper.top}px`, width: `${paper.width}px`, height: `${paper.height}px`
  });
  slide.querySelector('.slide-content').append(flight);
  target.classList.add('product-card-landing');

  const frame = (rect, opacity) => ({
    transform: `translate(${rect.left - paper.left}px, ${rect.top - paper.top}px) scale(${rect.width / paper.width}, ${rect.height / paper.height})`,
    opacity
  });
  const motion = flight.animate([frame(origin, returning ? .55 : 1), frame(landing, returning ? 1 : .55)],
    { duration: 600, easing: 'cubic-bezier(.24,.74,.3,1)', fill: 'both' });
  await finishProductCardFlight(flight, target, [motion]);
  studio.removeAttribute('data-filing');
}

async function openIsmsExamplesFromDispatch() {
  const destination = current + 1;
  const slide = slides[current];
  const evidence = slide.querySelector('.iso-dispatch-evidence');
  if (evidence.getAnimations({ subtree: true }).some(animation => animation.playState === 'running')) return;
  const ready = await pulseDispatchChecklist(slide);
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

async function openDevelopmentAgenda() {
  const handoff = slides[current].querySelector('.iso-file-handoff');
  if (isIsmsFileHandoffPlaying(handoff)) return;
  const settings = [...handoff.querySelectorAll('.iso-file-org')];
  const ready = await pulseBeforeSlideAdvance(settings, ismsSettingsPulse, 450);
  if (!ready) return;
  if (reducedMotion.matches) {
    await showProductAgenda(2);
    return;
  }

  const sources = [...handoff.querySelectorAll('.iso-file-packet')].map(packet => {
    const style = getComputedStyle(packet);
    return {
      bounds: packet.getBoundingClientRect(),
      tone: style.getPropertyValue('--iso-lane-tone'),
      color: style.color,
      fontSize: style.fontSize,
      copy: packet.cloneNode(true)
    };
  });
  await showProductAgenda(2);
  if (!slides[current].contains(productTicket)) return;
  for (const animation of productTicket.getAnimations({ subtree: true })) {
    if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish();
  }

  const finishedTopic = productTopicLinks[1].closest('li');
  const nextTopic = productTopicLinks[2].closest('li');
  const receiver = finishedTopic.querySelector('.product-agenda-number').getBoundingClientRect();
  const flight = document.createElement('div');
  flight.className = 'iso-agenda-flight';
  flight.inert = true;
  flight.setAttribute('aria-hidden', 'true');
  presentation.append(flight);

  const duration = 600;
  const stagger = 90;
  const animations = sources.map(({ bounds, tone, color, fontSize, copy }, index) => {
    copy.style.setProperty('--iso-lane-tone', tone);
    Object.assign(copy.style, { left: `${bounds.left}px`, top: `${bounds.top}px`, color, fontSize });
    flight.append(copy);
    const x = receiver.left + (receiver.width - bounds.width) / 2 - bounds.left;
    const y = receiver.top + (receiver.height - bounds.height) / 2 - bounds.top;
    return copy.animate([
      { transform: 'none', opacity: 1 },
      { opacity: 1, offset: .68 },
      { transform: `translate(${x}px, ${y}px) scale(.24)`, opacity: 0 }
    ], { duration, delay: index * stagger, easing: 'cubic-bezier(.24,.71,.27,1)', fill: 'both' });
  });
  animations.push(
    finishedTopic.animate([
      { opacity: 1, boxShadow: 'none' },
      { opacity: 1, boxShadow: 'inset 0 0 0 2px #4b9f8b', offset: .55 },
      { opacity: 1, boxShadow: 'none' }
    ], { duration: 280, delay: duration - 100, easing: 'ease-out' }),
    nextTopic.animate([
      { boxShadow: 'inset 0 3px 0 #59408d' },
      { boxShadow: 'inset 0 3px 0 #59408d, inset 0 0 0 2px #8e73bf, inset 0 0 24px #ab95d077', offset: .5 },
      { boxShadow: 'inset 0 3px 0 #59408d' }
    ], { duration: 400, delay: duration + stagger - 65, easing: 'ease-in-out' })
  );
  await finishProductCardFlight(flight, finishedTopic, animations);
}

const productCardRetraction = [
  { opacity: 1, transform: 'none' },
  { opacity: 0, transform: 'translateY(8px) scale(.96)' }
];

const firstLineTakeawayPulse = [
  { boxShadow: '0 0 0 0 transparent' },
  { boxShadow: '0 0 0 3px #92c8e5, 0 0 20px #79bde08a', offset: .48 },
  { boxShadow: '0 0 0 0 transparent' }
];

async function moveProductCardBeat(direction, firstStep, first, second) {
  if (direction > 0) {
    if (await pulseBeforeSlideAdvance(first, firstLineTakeawayPulse, 400)) {
      setRevealStep(firstStep + 1, activeReveal.steps[firstStep][1]);
    }
    return;
  }
  if (!await pulseBeforeSlideAdvance(second, productCardRetraction, 300, { fill: 'forwards' })) return;
  setRevealStep(firstStep, `回到${first.querySelector('h3').textContent}`);
  if (!reducedMotion.matches) {
    first.animate(firstLineTakeawayPulse, { duration: 380, easing: 'ease-in-out' });
  }
}

async function openProductResultsFromPlanning() {
  const destination = current + 1;
  const takeaway = slides[current].querySelector('.first-line-takeaway');
  const ready = await pulseBeforeSlideAdvance(takeaway, firstLineTakeawayPulse, 460);
  if (!ready) return;

  const total = slides[destination].querySelector('.feature-total');
  await morphProductCard(takeaway, total, () => navigate(destination, true, 1, { fromProductPlanning: true }));
  if (current === destination && revealed === 1) countFeatureTotal();
}

function cancelFeatureTotalCount() {
  if (featureTotalFrame === undefined) return;
  cancelAnimationFrame(featureTotalFrame);
  featureTotalFrame = undefined;
  featureTotalNumber.textContent = featureTotalValue;
}

function countFeatureTotal() {
  if (reducedMotion.matches) return;
  const startHold = 115;
  const duration = 835;
  let start;
  featureTotalNumber.textContent = '0';
  function tick(now) {
    start ??= now;
    const progress = Math.max(0, (now - start - startHold) / duration);
    if (progress >= 1 || reducedMotion.matches) {
      featureTotalNumber.textContent = featureTotalValue;
      featureTotalFrame = undefined;
      return;
    }
    const easeOut = 1 - (1 - progress) ** 2;
    featureTotalNumber.textContent = Math.floor(featureTotalValue * easeOut);
    featureTotalFrame = requestAnimationFrame(tick);
  }
  featureTotalFrame = requestAnimationFrame(tick);
}

const lastFeatureCard = '.feature-highlights-grid li:last-child';

async function openFeatureHighlights() {
  if (!await waitForRevealAnimation('.feature-bars > div:last-child b', 'feature-number-pop')) return;

  const bars = [...slides[current].querySelectorAll('.feature-bars dd span')];
  const ready = await pulseBeforeSlideAdvance(bars, [
    { filter: 'brightness(1)', boxShadow: '0 0 0 0 transparent' },
    { filter: 'brightness(1.16)', boxShadow: '0 0 0 1px #9fc4e9, 0 0 10px #85b8e475', offset: .48 },
    { filter: 'brightness(1)', boxShadow: '0 0 0 0 transparent' }
  ], 380);
  if (ready) setRevealStep(3, activeReveal.steps[2][1]);
}

async function returnToFeatureCategories() {
  if (!await waitForRevealAnimation(lastFeatureCard, 'feature-highlight-enter')) return;

  const slide = slides[current];
  const highlights = slide.querySelector('.feature-highlights');
  const cards = [...highlights.querySelectorAll('li')].reverse();
  const ready = await pulseBeforeSlideAdvance([...cards, highlights.querySelector('h3')],
    productCardRetraction, 220, { stagger: 65, fill: 'forwards' });
  if (!ready) return;

  const restoreFocus = highlights.contains(document.activeElement);
  setRevealStep(2, '回到六類功能，長條和數字都已亮起');
  if (restoreFocus) slide.querySelector('h2').focus({ preventScroll: true });
}

const deliveryScriptTest = '.delivery-upgrade-tasks li:last-child';

function makeDeliveryAgendaTicket(delivery) {
  const face = delivery.querySelector('.delivery-ticket-template').content.firstElementChild.cloneNode(true);
  face.classList.add('product-card-face');
  face.querySelector('small').textContent = '2.86 · 腳本測試';
  return face;
}

async function openDeliveryUpgrade() {
  if (!await waitForRevealAnimation('.delivery-deployment-check', 'delivery-summary-focus')) return;

  const deployment = slides[current].querySelector('.delivery-deployment-check');
  if (await pulseBeforeSlideAdvance(deployment, firstLineTakeawayPulse, 380)) {
    setRevealStep(1, activeReveal.steps[0][1]);
  }
}

async function openMarketAgendaFromVerification() {
  if (!await waitForRevealAnimation(deliveryScriptTest, 'delivery-check-enter')) return;

  const delivery = slides[current];
  const task = delivery.querySelector(deliveryScriptTest);
  const fromFeatureHighlights = isDeliveryEntryFromFeatures();
  if (!await pulseBeforeSlideAdvance(task, firstLineTakeawayPulse, 400)) return;

  const topic = productTopicLinks[3].closest('li');
  productTicket.setAttribute('data-market-handoff', '');
  try {
    await morphProductCard(task, topic, () => showProductAgenda(3, { fromDeliveryBoard: true, fromFeatureHighlights }),
      { intermediateFace: makeDeliveryAgendaTicket(delivery) });
  } finally {
    productTicket.removeAttribute('data-market-handoff');
  }
}

async function returnToDeliveryDeployment() {
  if (!await waitForRevealAnimation(deliveryScriptTest, 'delivery-check-enter')) return;

  const slide = slides[current];
  const upgrade = slide.querySelector('.upgrade-preparation');
  const tasks = slide.querySelector('.delivery-upgrade-summary');
  const chips = [...tasks.querySelectorAll('li')].reverse();
  const ready = await pulseBeforeSlideAdvance([...chips, tasks, upgrade],
    productCardRetraction, 210, { stagger: 55, fill: 'forwards' });
  if (!ready) return;

  const restoreFocus = upgrade.contains(document.activeElement);
  setRevealStep(0, '回到 6.69 部署查核');
  if (restoreFocus) slide.querySelector('h2').focus({ preventScroll: true });
  await pulseBeforeSlideAdvance(slide.querySelector('.delivery-deployment-check'), firstLineTakeawayPulse, 380);
}

const consultantPulse = [
  { boxShadow: '0 0 0 0 transparent' },
  { boxShadow: '0 0 0 2px #dbc5ff, 0 0 18px #ac89ee80', offset: .5 },
  { boxShadow: '0 0 0 0 transparent' }
];

async function moveMarketConsultant(direction) {
  const slide = slides[current];
  const cloud = slide.querySelector('[data-product-audience="cloud"]');
  const consultant = slide.querySelector('[data-product-audience="iso"]');
  const route = slide.querySelector('.market-audience-route');
  if (direction > 0) {
    if (await pulseBeforeSlideAdvance(cloud, firstLineTakeawayPulse, 390)) {
      setRevealStep(marketSteps.consultant, activeReveal.steps[marketSteps.consultant - 1][1]);
    }
    return;
  }
  if (!await waitForRevealAnimation('[data-product-audience="iso"]', 'market-consultant-arrive')) return;
  const ready = await pulseBeforeSlideAdvance([consultant, route], element => [
    { opacity: 1, transform: 'none' },
    { opacity: 0, transform: getComputedStyle(element).getPropertyValue('--market-entry-transform').trim() }
  ], 260, { stagger: 95, fill: 'forwards' });
  if (!ready) return;

  setRevealStep(0, '回到 N-Cloud 既有客戶');
  await pulseBeforeSlideAdvance(cloud, firstLineTakeawayPulse, 340);
}

function moveMarketCards(origin, cards, returning, { arrivalGlow } = {}) {
  const fromX = origin.left + origin.width / 2;
  return pulseBeforeSlideAdvance(cards, card => {
    const bounds = card.getBoundingClientRect();
    const x = fromX - bounds.left - bounds.width / 2;
    const y = origin.bottom - 8 - bounds.top - bounds.height / 2;
    const frames = [
      { opacity: 0, transform: `translate(${x}px, ${y}px) scale(.42)` },
      { opacity: .92 },
      { opacity: 1, transform: 'none' }
    ];
    if (arrivalGlow) {
      frames.splice(2, 0, { opacity: 1, transform: 'none', boxShadow: arrivalGlow });
    }
    return returning ? frames.reverse() : frames;
  }, 370, { stagger: 180, fill: 'both' });
}

async function revealMarketSignals() {
  const audience = '[data-product-audience="iso"]';
  if (!await waitForRevealAnimation(audience, 'market-consultant-arrive')) return;

  const market = slides[current];
  const consultant = market.querySelector(audience);
  const cue = consultant.querySelector('.market-entry-point');
  if (!await pulseBeforeSlideAdvance(cue, consultantPulse, 380)) return;

  const origin = consultant.getBoundingClientRect();
  setRevealStep(marketSteps.signals, activeReveal.steps[marketSteps.signals - 1][1]);
  const cards = [...market.querySelectorAll('.market-signals dl > div')];
  await moveMarketCards(origin, cards, false, { arrivalGlow: '0 0 0 2px #b79bdc85' });
}

async function returnToConsultantFromSignals() {
  const market = slides[current];
  const consultant = market.querySelector('[data-product-audience="iso"]');
  const cards = [...market.querySelectorAll('.market-signals dl > div')].reverse();
  const origin = consultant.getBoundingClientRect();
  if (!await moveMarketCards(origin, cards, true, { arrivalGlow: '0 0 0 2px #b79bdc85' })) return;

  setRevealStep(marketSteps.consultant, '三張市場需求卡已收回，回到 ISO 27001 顧問公司');
  await pulseBeforeSlideAdvance(consultant.querySelector('.market-entry-point'), consultantPulse, 340);
}

async function revealMarketFeedback() {
  const market = slides[current];
  const signals = market.querySelector('.market-signals');
  const cards = [...signals.querySelectorAll('dl > div')];
  if (!await pulseBeforeSlideAdvance(cards, firstLineTakeawayPulse, 390)) return;

  setRevealStep(marketSteps.feedback, activeReveal.steps[marketSteps.feedback - 1][1]);
  const steps = [...market.querySelectorAll('.market-validation li')];
  await moveMarketCards(signals.getBoundingClientRect(), steps, false, { arrivalGlow: '0 0 0 2px #80b99d85' });
}

async function returnToMarketSignalsFromFeedback() {
  const market = slides[current];
  const signals = market.querySelector('.market-signals');
  const steps = [...market.querySelectorAll('.market-validation li')].reverse();
  if (!await moveMarketCards(signals.getBoundingClientRect(), steps, true)) return;

  setRevealStep(marketSteps.signals, '三個業務回饋步驟已收回，三張市場需求卡保持亮起');
  await pulseBeforeSlideAdvance([...signals.querySelectorAll('dl > div')], firstLineTakeawayPulse, 360);
}

async function returnToPlanningFromAlert() {
  const destination = slides.findIndex(slide => slide.id === slides[current].dataset.backupReturn);
  const alert = slides[current].querySelector('.product-scenes-alert');
  const ready = await pulseBeforeSlideAdvance(alert, productCardRetraction, 340, { fill: 'forwards' });
  if (!ready) return;

  await navigate(destination, true, revealSequences['nticket-product'].steps.length, { fromSceneAlert: true });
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

function futurePortalCenter(slide) {
  const portal = slide.querySelector('.future-portal').getBoundingClientRect();
  return { x: portal.left + portal.width / 2, y: portal.top + portal.height / 2 };
}

function animateGoalsAtPortal(slide, returning) {
  const center = futurePortalCenter(slide);
  return [...slide.querySelectorAll('.future-goal')].map((goal, index) => {
    const box = goal.getBoundingClientRect();
    const dx = center.x - box.left - box.width / 2;
    const dy = center.y - box.top - box.height / 2;
    return goal.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx * .72}px, ${dy * .72}px) scale(.47)`, opacity: 1, offset: .68 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0 }
    ], {
      duration: 570,
      delay: (returning ? 145 : 0) + index * 55,
      direction: returning ? 'reverse' : 'normal',
      easing: 'cubic-bezier(.35,.16,.3,1)',
      fill: 'both'
    });
  });
}

async function openLaunchTimelineFromFuturePlans() {
  const slide = slides[current];
  if (reducedMotion.matches) {
    await navigate(current + 1, true, 0);
    return;
  }
  if (!await waitForRevealAnimation('.future-goal:last-child', 'future-goal-arrive') || productSceneMotion) return;

  slide.setAttribute('data-future-handoff', '');
  const goals = animateGoalsAtPortal(slide, false);
  try {
    if (await finishProductSceneMotion(goals) && !speakerDialog.open) {
      await projectLaunchTimeline(current + 1, false);
    }
  } finally {
    goals.forEach(animation => animation.cancel());
    slide.removeAttribute('data-future-handoff');
  }
}

function returnToFuturePlansFromLaunch() {
  const destination = current - 1;
  if (reducedMotion.matches) {
    return navigate(destination, true, revealSequences['future-plans'].steps.length, { fromLaunchTimeline: true });
  }
  return projectLaunchTimeline(destination, true);
}

async function projectLaunchTimeline(destination, returning) {
  const source = slides[current];
  const slide = slides[destination];
  const bounds = source.querySelector('.slide-content').getBoundingClientRect();
  const center = returning
    ? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height * .27 }
    : futurePortalCenter(source);
  const origin = `${center.x - bounds.left}px ${center.y - bounds.top}px`;
  const circle = radius => `circle(${radius} at ${origin})`;
  const light = document.createElement('div');
  light.className = 'future-projection';
  light.setAttribute('aria-hidden', 'true');
  Object.assign(light.style, { left: `${bounds.left}px`, top: `${bounds.top}px`,
    width: `${bounds.width}px`, height: `${bounds.height}px` });
  light.style.setProperty('--projection-origin', origin);
  presentation.append(light);

  const charge = light.animate([
    { clipPath: circle('5%'), opacity: .36 },
    { clipPath: circle('90%'), opacity: .94 }
  ], { duration: 320, easing: 'cubic-bezier(.23,.7,.35,1)', fill: 'both' });
  const departure = returning ? [charge, source.querySelector('.slide-content').animate([
    { clipPath: circle('145%'), opacity: 1 },
    { clipPath: circle('20%'), opacity: .4 }
  ], { duration: 320, easing: 'ease-in', fill: 'both' })] : [charge];
  let arrival = [];
  try {
    if (!await finishProductSceneMotion(departure) || speakerDialog.open) return;
    const step = returning ? revealSequences[slide.id].steps.length : 0;
    await navigate(destination, true, step, returning ? { fromLaunchTimeline: true } : null);

    const lightFade = light.animate([
      { clipPath: circle('90%'), opacity: .94 },
      { clipPath: circle('145%'), opacity: 0 }
    ], { duration: 620, easing: 'ease-out', fill: 'both' });
    const reveal = returning ? animateGoalsAtPortal(slide, true) : [
      slide.querySelector('.slide-content').animate([
        { clipPath: circle('6%'), opacity: .36 },
        { clipPath: circle('145%'), opacity: 1 }
      ], { duration: 660, easing: 'cubic-bezier(.16,.62,.3,1)', fill: 'both' })
    ];
    arrival = [lightFade, ...reveal];
    await finishProductSceneMotion(arrival);
  } finally {
    departure.forEach(animation => animation.cancel());
    arrival.forEach(animation => animation.cancel());
    light.remove();
  }
}

const marchMilestone = '.launch-station[data-launch-milestone="3"]';

async function openCompanySuggestionsFromLaunch() {
  const slide = slides[current];
  const destination = current + 1;
  const march = slide.querySelector(marchMilestone);
  const staffing = slides[destination].querySelector('.support-staffing');
  if (!await waitForRevealAnimation(marchMilestone, 'launch-focus')) return;

  const buffer = slide.querySelector('.gantt-bar[data-launch-milestone="3"]');
  const ready = await pulseBeforeSlideAdvance([march, buffer], [
    { boxShadow: '0 0 0 0 #8dd8bb00' },
    { boxShadow: '0 0 0 2px #74baa8, 0 0 18px #91dcca75', offset: .52 },
    { boxShadow: '0 0 0 0 #8dd8bb00' }
  ], 400);
  if (ready && slides[current] === slide && march.hasAttribute('data-launch-active')) {
    await morphProductCard(march, staffing, () => navigate(destination, true), { lightTrail: true });
  }
}

function returnToMarchFromCompanySuggestions() {
  const destination = current - 1;
  const slide = slides[destination];
  const staffing = slides[current].querySelector('.support-staffing');
  const march = slide.querySelector(marchMilestone);
  return morphProductCard(staffing, march,
    () => navigate(destination, true, revealSequences[slide.id].steps.length), { lightTrail: true });
}

async function moveCompanySupportExchange(direction) {
  const slide = slides[current];
  const opening = direction > 0;
  const selector = opening ? '.support-staffing' : '.support-exchange';
  const animation = opening ? 'launch-focus' : 'support-exchange-enter';
  if (!await waitForRevealAnimation(selector, animation)) return;

  if (opening) {
    const ask = slide.querySelector('.support-ask');
    const ready = await pulseBeforeSlideAdvance(ask, [
      { backgroundColor: '#c5eadd00', boxShadow: '0 0 0 0 #a1d9c400' },
      { backgroundColor: '#c5eadd', boxShadow: '0 0 0 4px #c5eadd, 0 0 16px #90cdb27a', offset: .52 },
      { backgroundColor: '#c5eadd00', boxShadow: '0 0 0 0 #a1d9c400' }
    ], 390);
    if (ready) setRevealStep(1, activeReveal.steps[0][1]);
    return;
  }

  const exchange = slide.querySelector(selector);
  const ready = await pulseBeforeSlideAdvance(exchange, productCardRetraction, 290, { fill: 'forwards' });
  if (ready) setRevealStep(0, '回到 N-Ticket 人力支援');
}

async function openClosingFromCompanySupport() {
  const slide = slides[current];
  const destination = current + 1;
  const exchange = slide.querySelector('.support-exchange');
  const closing = slides[destination].querySelector('.closing-card');
  if (!await waitForRevealAnimation('.support-exchange', 'support-exchange-enter')) return;
  const ready = await pulseBeforeSlideAdvance(exchange, [
    { boxShadow: '0 0 0 0 #84c8e000' },
    { boxShadow: '0 0 0 3px #80bfd7, 0 0 22px #84c8e080', offset: .55 },
    { boxShadow: '0 0 0 0 #84c8e000' }
  ], 360);
  if (ready && slides[current] === slide && !exchange.hidden) {
    await morphProductCard(exchange, closing, () => navigate(destination, true));
  }
}

function returnToCompanySupportFromClosing() {
  const destination = current - 1;
  const slide = slides[destination];
  const closing = slides[current].querySelector('.closing-card');
  const exchange = slide.querySelector('.support-exchange');
  return morphProductCard(closing, exchange,
    () => navigate(destination, true, revealSequences[slide.id].steps.length, { fromClosing: true }));
}

async function openAiChecksFromPrecision() {
  const selector = '.ai-precision-result';
  if (!await waitForRevealAnimation(selector, 'ai-precision-item-reveal')) return;

  const release = slides[current].querySelector(selector);
  const destination = current + 1;
  const firstPair = slides[destination].querySelector('.ai-check-pair');
  const ready = await pulseBeforeSlideAdvance(release, [
    { boxShadow: '0 0 0 0 transparent' },
    { boxShadow: '0 0 0 2px #7ebda8, 0 0 18px #8bc9b778', offset: .5 },
    { boxShadow: '0 0 0 0 transparent' }
  ], 400);
  if (ready) await morphProductCard(release, firstPair, () => navigate(destination, true, 1));
}

async function returnToPrecisionFromAiChecks() {
  const source = slides[current];
  const destination = current - 1;
  const precision = slides[destination];
  const release = precision.querySelector('.ai-precision-result');
  const firstPair = source.querySelector('.ai-check-pair');
  const showPrecision = async () => {
    await navigate(destination, true, revealSequences[precision.id].steps.length);
    if (slides[current] !== precision || reducedMotion.matches) return;

    for (const animation of precision.querySelector('.slide-content').getAnimations({ subtree: true })) {
      if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish();
    }
  };
  if (revealed === 0) {
    await showPrecision();
    return;
  }
  await morphProductCard(firstPair, release, showPrecision);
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

function pulseTrialIndicators(validation) {
  return pulseBeforeSlideAdvance([...validation.querySelectorAll('.launch-evidence > div')], indicator => {
    const tone = getComputedStyle(indicator).getPropertyValue('--pilot-tone').trim();
    return [
      { boxShadow: '0 0 0 0 transparent' },
      { boxShadow: `0 0 0 2px ${tone}80, 0 0 16px ${tone}55`, offset: .48 },
      { boxShadow: '0 0 0 0 transparent' }
    ];
  }, 400);
}

async function openAiFromMarket() {
  if (marketAiHandoff) return;
  const destination = current + 1;
  const target = slides[destination];
  if (target?.id !== 'ai-validation-cover' || reducedMotion.matches) {
    await navigate(destination, true);
    return;
  }

  const source = slides[current];
  const question = source.querySelector('.market-ai-question');
  const validation = question.parentElement;
  const entrances = validation.querySelector('.launch-evidence').getAnimations({ subtree: true });
  await Promise.allSettled(entrances.map(animation => animation.finished));
  if (slides[current] !== source || revealed !== activeReveal.steps.length || marketAiHandoff || speakerDialog.open) return;
  if (!await pulseTrialIndicators(validation)) return;

  const line = question.querySelector('span');
  const subtitle = target.querySelector('.ai-work-bridge');
  line.replaceChildren(...subtitle.cloneNode(true).childNodes);
  question.hidden = false;
  const handoff = { question, animation: question.animate([
    { opacity: 0 },
    { opacity: 1, offset: .26 },
    { opacity: 1 }
  ], { duration: 740, easing: 'linear', fill: 'both' }) };
  marketAiHandoff = handoff;
  await handoff.animation.finished.catch(() => {});
  if (marketAiHandoff === handoff) await transferMarketSubtitle(destination, question, subtitle);
}

async function transferMarketSubtitle(destination, question, subtitle, returning = false) {
  const target = slides[destination];
  const startingStep = returning ? revealSequences[target.id].steps.length : 0;
  const entryState = returning ? { fromAiMarketReturn: true } : null;
  if (reducedMotion.matches) {
    await navigate(destination, true, startingStep, entryState);
    return;
  }

  const line = question.querySelector('span');
  const origin = marketSubtitleFrame(returning ? subtitle : line);
  const flight = document.createElement('span');
  flight.replaceChildren(...subtitle.cloneNode(true).childNodes);
  flight.className = 'market-ai-question-flight';
  flight.setAttribute('aria-hidden', 'true');
  Object.assign(flight.style, origin);
  presentation.append(flight);
  await navigate(destination, true, startingStep, entryState);
  if (slides[current] !== target) {
    flight.remove();
    return;
  }

  const landingElement = returning ? question : subtitle;
  landingElement.classList.add('market-ai-subtitle-waiting');
  if (returning) {
    line.replaceChildren(...subtitle.cloneNode(true).childNodes);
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
    { color: '#e6f4ff', backgroundColor: '#28335d', boxShadow: '0 0 0 4px #28335d', offset: .54 },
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
    cancelMarketAiHandoff();
    await pulseTrialIndicators(question.parentElement);
    return;
  }
  if (marketAiHandoff === arrival) cancelMarketAiHandoff();
}

async function openAiOverviewFromCover(destination) {
  if (!await waitForRevealAnimation('.ai-chapter-chip', 'ai-chapter-power-on')) return;

  const chip = slides[current].querySelector('.ai-chapter-chip');
  const shadow = getComputedStyle(chip).boxShadow;
  const ready = await pulseBeforeSlideAdvance(chip, [
    { filter: 'brightness(1)', boxShadow: shadow },
    { filter: 'brightness(1.23)', boxShadow: `${shadow}, 0 0 24px #9df6ff86`, offset: .5 },
    { filter: 'brightness(1)', boxShadow: shadow }
  ], 390);
  if (ready) {
    const core = slides[destination].querySelector('.ai-robot-core');
    await morphProductCard(chip, core, () => navigate(destination, true, 0));
  }
}

function returnToAiCoverFromCore(destination) {
  const core = slides[current].querySelector('.ai-robot-core');
  const chip = slides[destination].querySelector('.ai-chapter-chip');
  return morphProductCard(core, chip, () => navigate(destination, true));
}

const aiRobotPartSelectors = ['.ai-robot-core', '.ai-robot-head', '.ai-robot-build', '.ai-robot-test'];

async function moveAiRobotPart(nextStep) {
  const slide = slides[current];
  const activePart = aiRobotPartSelectors[revealed];
  if (!await waitForRevealAnimation(activePart, 'ai-robot-assemble')) return;

  const anchor = slide.querySelector(aiRobotPartSelectors[Math.min(revealed, nextStep)]);
  const shadow = getComputedStyle(anchor).boxShadow;
  const pulse = [
    { boxShadow: shadow },
    { boxShadow: `${shadow}, 0 0 0 2px #c6b5f2, 0 0 20px #ae96f08c`, offset: .5 },
    { boxShadow: shadow }
  ];
  if (nextStep > revealed) {
    if (await pulseBeforeSlideAdvance(anchor, pulse, 380)) {
      setRevealStep(nextStep, activeReveal.steps[nextStep - 1][1]);
    }
    return;
  }

  const leaving = slide.querySelector(activePart);
  const style = getComputedStyle(leaving);
  const x = style.getPropertyValue('--robot-x').trim() || '0px';
  const y = style.getPropertyValue('--robot-y').trim() || '0px';
  if (!await pulseBeforeSlideAdvance(leaving, [
    { opacity: 1, transform: 'none' },
    { opacity: 0, transform: `translate(${x}, ${y}) scale(.93)` }
  ], 300, { fill: 'forwards' })) return;

  const returnStatuses = [
    activeReveal.initialStatus,
    '程式開發手臂已收回，胸口與頭部保持亮起',
    '測試手臂已收回，胸口、頭部與程式開發手臂保持亮起'
  ];
  setRevealStep(nextStep, returnStatuses[nextStep]);
  await pulseBeforeSlideAdvance(anchor, pulse, 360);
}

async function openAiDevelopmentFromRobot() {
  const arm = slides[current].querySelector('.ai-work-development');
  const destination = current + 1;
  const cases = slides[destination].querySelector('.ai-development-cases');
  if (await pulseBeforeSlideAdvance(arm, [
    { filter: 'brightness(1)', boxShadow: '0 0 0 0 #79decd00' },
    { filter: 'brightness(1.2)', boxShadow: '0 0 0 3px #79decd, 0 0 20px #79decd88', offset: .55 },
    { filter: 'brightness(1.04)', boxShadow: '0 0 0 0 #79decd00' }
  ], 330)) {
    await morphProductCard(arm, cases, () => navigate(destination, true));
  }
}

async function returnToAiRobot(destination) {
  const overview = slides[destination];
  const cases = slides[current].querySelector('.ai-development-cases');
  const arm = overview.querySelector('.ai-work-development');
  await morphProductCard(cases, arm, async () => {
    await navigate(destination, true, revealSequences[overview.id].steps.length);
    if (slides[current] !== overview) return;
    // The reverse flight lands on the assembled robot without replaying its entrance.
    for (const animation of overview.querySelector('.slide-content').getAnimations({ subtree: true })) {
      if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish();
    }
  });
}

async function openRehearsalFromDevelopment() {
  const timePanel = slides[current].querySelector('.ai-development-time');
  const savings = timePanel.querySelector('.ai-development-saving');
  const destination = current + 1;
  const core = slides[destination].querySelector('.workflow-rehearsal');
  const ready = await pulseBeforeSlideAdvance(savings, [
    { boxShadow: '0 0 0 0 #a291ff00' },
    { boxShadow: '0 0 0 2px #bcabff, 0 0 22px #a291ff70', filter: 'brightness(1.15)', offset: .55 },
    { boxShadow: '0 0 0 0 #a291ff00' }
  ], 350);
  if (ready) await morphProductCard(timePanel, core, () => navigate(destination, true));
}

async function returnToDevelopmentTiming(destination) {
  const core = slides[current].querySelector('.workflow-rehearsal');
  const comparison = slides[destination];
  const timePanel = comparison.querySelector('.ai-development-time');
  await morphProductCard(core, timePanel, async () => {
    await navigate(destination, true, revealSequences[comparison.id].steps.length);
    if (slides[current] !== comparison) return;
    // Both the summary and all three values are already visible at the landing.
    for (const animation of comparison.querySelector('.slide-content').getAnimations({ subtree: true })) {
      if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish();
    }
  });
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
  const entryState = card.contains(upgradePreflightLink)
    ? { fromUpgradeCard: true, fromFeatureHighlights: isDeliveryEntryFromFeatures() } : null;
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

  const { fromFeatureHighlights } = history.state ?? {};
  await navigate(slides.indexOf(slide), true, revealSequences[slide.id].steps.length, { fromFeatureHighlights });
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

  upgradePreflightLink.focus({ preventScroll: true });
  if (flight) {
    card.animate([
      { boxShadow: '0 0 0 2px #9070ca' },
      { boxShadow: '0 0 0 3px #8858da, 0 0 30px #a77bf3b0', offset: .4 },
      { boxShadow: '0 0 0 2px #9070ca, 0 0 20px #9973d75c' }
    ], { duration: 430, easing: 'ease-out' });
  }
}

async function openWorkflowDelivery() {
  const result = slides[current].querySelector('.reveal-result');
  const destination = current + 1;
  const total = slides[destination].querySelector('.delivery-test-total');
  const ready = await pulseBeforeSlideAdvance(result, [
    { boxShadow: '0 0 0 0 #84d8bb00' },
    { boxShadow: '0 0 0 2px #84d8bb, 0 0 22px #67cfaf6b', backgroundColor: '#285856', offset: .6 },
    { boxShadow: '0 0 0 0 #84d8bb00' }
  ], 360);
  if (ready) await transferDeliveryTotal(result.querySelector('strong'), total, destination);
}

function returnToWorkflowResult(destination) {
  const workflow = slides[destination];
  const result = workflow.querySelector('.reveal-result strong');
  return transferDeliveryTotal(
    slides[current].querySelector('.delivery-test-total'), result, destination, revealSequences[workflow.id].steps.length
  );
}

async function transferDeliveryTotal(source, target, destination, startingStep = 0) {
  if (reducedMotion.matches) {
    await navigate(destination, true, startingStep);
    return;
  }
  const origin = source.getBoundingClientRect();
  const originColor = getComputedStyle(source).color;
  await navigate(destination, true, startingStep);
  const slide = slides[destination];
  if (slides[current] !== slide || !origin.width) return;

  // Show all three workflow steps before the number lands on the return trip.
  for (const animation of slide.querySelector('.workflow-reveal')?.getAnimations({ subtree: true }) ?? []) {
    if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish();
  }
  const landing = target.getBoundingClientRect();
  if (!landing.width || !landing.height) return;

  const { color, fontFamily, fontSize, fontWeight, fontVariantNumeric, lineHeight, letterSpacing } = getComputedStyle(target);
  const flight = document.createElement('span');
  flight.className = 'delivery-number-flight';
  flight.setAttribute('aria-hidden', 'true');
  flight.textContent = target.textContent;
  Object.assign(flight.style, {
    top: `${landing.top}px`, left: `${landing.left}px`,
    fontFamily, fontSize, fontWeight, fontVariantNumeric, lineHeight, letterSpacing
  });
  target.classList.add('product-card-landing');
  slide.querySelector('.slide-content').append(flight);
  const dx = origin.left - landing.left;
  const dy = origin.top - landing.top;
  const sx = origin.width / landing.width;
  const sy = origin.height / landing.height;
  const animation = flight.animate([
    { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, color: originColor },
    { transform: 'none', color }
  ], { duration: 540, easing: 'cubic-bezier(.25,.75,.25,1)', fill: 'both' });
  await finishProductCardFlight(flight, target, [animation]);
}

function cancelFeatureUpgrade() {
  if (!featureUpgradeHandoff) return;
  const { anchor, grid, animations } = featureUpgradeHandoff;
  featureUpgradeHandoff = undefined;
  anchor.remove();
  grid.removeAttribute('data-feature-gathered');
  animations.forEach(animation => animation.cancel());
}

function stageFeatureDeliveryTicket(grid, anchor) {
  const bounds = grid.getBoundingClientRect();
  Object.assign(anchor.style, {
    top: `${bounds.top + bounds.height / 2}px`,
    left: `${bounds.left + bounds.width / 2}px`
  });
  grid.parentElement.append(anchor);
  const handoff = { anchor, grid, animations: [] };
  featureUpgradeHandoff = handoff;
  return handoff;
}

async function animateFeatureAssembly(handoff, returning) {
  const { grid, anchor } = handoff;
  const hub = anchor.firstElementChild.getBoundingClientRect();
  const cards = [...grid.children];
  const timing = { duration: 380, easing: 'cubic-bezier(.35,.05,.35,1)', fill: 'both',
    direction: returning ? 'reverse' : 'normal' };
  handoff.animations = cards.map(card => {
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = hub.left + hub.width / 2 - left - width / 2;
    const y = hub.top + hub.height / 2 - top - height / 2;
    return card.animate([
      { transform: 'none', opacity: 1 },
      { opacity: 1, offset: .42 },
      { transform: `translate(${x}px, ${y}px) scale(.32)`, opacity: 0 }
    ], timing);
  });
  handoff.animations.push(anchor.firstElementChild.animate([
    { opacity: 0, scale: .75 },
    { opacity: 0, scale: .75, offset: .35 },
    { opacity: 1, scale: 1 }
  ], timing));
  grid.removeAttribute('data-feature-gathered');
  await Promise.allSettled(handoff.animations.map(animation => animation.finished));
  return featureUpgradeHandoff === handoff;
}

function openFeatureUpgrade() {
  return transferFeatureDelivery(false);
}

async function transferFeatureDelivery(returning) {
  const destination = current + (returning ? -1 : 1);
  const results = slides[returning ? destination : current];
  const delivery = slides[returning ? current : destination];
  const grid = results.querySelector('.feature-highlights-grid');
  const card = delivery.querySelector('.delivery-complete');
  const navigateToBeat = () => returning
    ? navigate(destination, true, revealSequences[results.id].steps.length, { fromProductPlanning: true })
    : navigate(destination, true, 0, { fromFeatureHighlights: true });
  if (reducedMotion.matches) {
    await navigateToBeat();
    return;
  }

  const anchor = delivery.querySelector('.delivery-ticket-template').content.firstElementChild.cloneNode(true);
  const ticket = anchor.firstElementChild;
  if (returning) {
    let handoff;
    await morphProductCard(card, ticket, async () => {
      await navigateToBeat();
      for (const animation of grid.parentElement.getAnimations({ subtree: true })) animation.finish();
      handoff = stageFeatureDeliveryTicket(grid, anchor);
      grid.setAttribute('data-feature-gathered', '');
    });
    if (handoff && featureUpgradeHandoff === handoff && await animateFeatureAssembly(handoff, true)) {
      cancelFeatureUpgrade();
    }
    return;
  }

  if (!await waitForRevealAnimation(lastFeatureCard, 'feature-highlight-enter')) return;
  if (!await pulseBeforeSlideAdvance(grid.lastElementChild, firstLineTakeawayPulse, 400)) return;
  const handoff = stageFeatureDeliveryTicket(grid, anchor);
  if (await animateFeatureAssembly(handoff, false)) await morphProductCard(ticket, card, navigateToBeat);
}

function renderIncidentHandoff(slide, step) {
  renderRevealItems(slide, step);
  slide.querySelector('.incident-summary').toggleAttribute('data-expanded', step < incidentThreeP.alert);
}

async function moveIncidentThreeP(step) {
  if (step === incidentThreeP.alert
    && !await waitForRevealAnimation('.incident-summary li:last-child', 'incident-pillar-in')) return;

  const summary = slides[current].querySelector('.incident-summary');
  const status = step === incidentThreeP.people
    ? '回到 3P，Product、Process、People 都已亮起'
    : activeReveal.steps[step - 1][1];
  return morphProductCard(summary, summary, () => setRevealStep(step, status));
}

function replayIncidentStep(slide, step) {
  slide.classList.add('incident-rewind');
  renderRevealItems(slide, Math.max(0, step - 1));
  // Commit the preceding layout so returning to this step restarts its entrance.
  slide.getBoundingClientRect();
  slide.classList.remove('incident-rewind');
  (activeReveal.render ?? renderRevealItems)(slide, step);
}

function getIncidentTransferOrigin(slide) {
  const robot = slide.querySelector('.incident-bridge-guide img');
  if (!robot?.getClientRects().length) return;
  return {
    card: slide.querySelector('.incident-card').getBoundingClientRect(),
    robot: robot.getBoundingClientRect()
  };
}

function renderIncidentControls(slide, step, origin) {
  incidentTicketTravel?.cancel();
  incidentGuideTravel?.cancel();
  renderRevealItems(slide, step);
  if (!origin) return;

  const landAt = (element, from) => {
    const to = element.getBoundingClientRect();
    const x = from.left + (from.width - to.width) / 2 - to.left;
    const y = from.top + (from.height - to.height) / 2 - to.top;
    return element.animate([
      { transform: `translate(${x}px, ${y}px)` },
      { transform: 'none' }
    ], { duration: 400, easing: 'cubic-bezier(.24,.75,.3,1)' });
  };
  incidentTicketTravel = landAt(slide.querySelector('.incident-control-case'), origin.card);
  incidentGuideTravel = landAt(slide.querySelector('.incident-control-guide'), origin.robot);
}

function pulseIncidentRetest(slide) {
  const criterion = slide.querySelector('.incident-control-check h4');
  return pulseBeforeSlideAdvance(criterion, [
    { backgroundColor: 'transparent', boxShadow: '0 0 0 6px transparent' },
    { backgroundColor: '#c7ead8', boxShadow: '0 0 0 6px #c7ead8', offset: .45 },
    { backgroundColor: 'transparent', boxShadow: '0 0 0 6px transparent' }
  ], 530);
}

async function openAnnualTimeline() {
  const destination = slides.findIndex(slide => slide.id === 'annual-gantt');
  const ready = await pulseIncidentRetest(slides[current]);
  if (!ready) return;
  await navigate(destination, true);
  if (reducedMotion.matches) return;
  const timeline = slides[destination].querySelector('.gantt-scroll');
  timeline.animate([
    { clipPath: 'inset(0 100% 0 0)', opacity: .4 },
    { clipPath: 'inset(0 0 0 0)', opacity: 1 }
  ], { duration: 560, easing: 'cubic-bezier(.2,.7,.25,1)' });
}

async function returnToIncidentRetest(destination) {
  const slide = slides[destination];
  await navigate(destination, true, revealSequences[slide.id].steps.length);
  if (slides[current] !== slide || reducedMotion.matches) return;

  const beat = slide.querySelector('.incident-control-beat:not([hidden])');
  // Show the complete retest beat before highlighting its pass condition.
  for (const animation of beat.getAnimations({ subtree: true })) animation.finish();
  await pulseIncidentRetest(slide);
}

function move(direction, focusHeading = false) {
  if (productCardMorph || productSceneMotion || workflowCardHandoff?.returning
    || marketAiHandoff?.returning || aiOkrHandoff?.returning || featureUpgradeHandoff) return;
  const slideId = slides[current].id;
  if (slideExitPulses && ['company-support', 'nticket-market-perspective', 'nticket-business', 'ai-work-overview', 'nticket-preflight-impact', 'ai-precision'].includes(slideId)) return;
  if (direction < 0 && slideId === 'thank-you') {
    returnToCompanySupportFromClosing();
    return;
  }
  const topicIndex = productTopicStarts.indexOf(current);
  if (direction > 0 && (marketAiHandoff || aiOkrHandoff)) return;
  if (direction > 0 && storyTransition.hasAttribute('data-year-circle')) return;
  if (direction > 0 && current === mainSlideEnd - 1) return;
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
  endStoryTransition();
  if (activeReveal) {
    if (slideId === 'nticket-alert-handoff') {
      const step = revealed + direction;
      if (direction > 0 ? revealed === incidentThreeP.people : revealed === incidentThreeP.alert) {
        moveIncidentThreeP(step);
        return;
      }
      if (revealed <= incidentThreeP.people && step >= 0) {
        setRevealStep(step, activeReveal.steps[step - 1]?.[1] ?? activeReveal.initialStatus);
        return;
      }
    }
    if (topicIndex > 0) {
      const firstStep = activeReveal.minimumStep ?? 0;
      if (direction < 0 && revealed === firstStep) {
        returnToProductAgendaFromTopic(topicIndex);
        return;
      }
      if ((direction > 0 && revealed === firstStep) || (direction < 0 && revealed === firstStep + 1)) {
        if (slideId === 'nticket-market-perspective') {
          moveMarketConsultant(direction);
          return;
        }
        const slide = slides[current];
        moveProductCardBeat(direction, firstStep,
          slide.querySelector('[data-product-opening="first"]'),
          slide.querySelector('[data-product-opening="second"]'));
        return;
      }
      if (slideId === 'nticket-risk-follow-through'
        && ((direction > 0 && revealed === 2) || (direction < 0 && revealed === 3))) {
        const slide = slides[current];
        moveProductCardBeat(direction, 2, slide.querySelector('.iso-story-gap'), slide.querySelector('.iso-risk-followup'));
        return;
      }
    }
    if (direction < 0 && topicIndex === 0 && revealed === productDemo.agenda && selectedProductTopic() > 1) {
      const previousTopicEnd = productTopicStarts[selectedProductTopic()] - 1;
      const lastBeat = revealSequences[slides[previousTopicEnd].id].steps.length;
      if (history.state?.fromDeliveryBoard) {
        const topic = productTopicLinks[3].closest('li');
        const delivery = slides[previousTopicEnd];
        const task = delivery.querySelector(deliveryScriptTest);
        const { fromFeatureHighlights } = history.state;
        morphProductCard(topic, task, () => navigate(previousTopicEnd, true, lastBeat, { fromFeatureHighlights }),
          { intermediateFace: makeDeliveryAgendaTicket(delivery) });
      } else {
        navigate(previousTopicEnd, true, lastBeat);
      }
      return;
    }
    if (slideId === 'nticket-market-perspective') {
      if (direction > 0 && revealed === marketSteps.consultant) {
        revealMarketSignals();
        return;
      }
      if (direction > 0 && revealed === marketSteps.signals) {
        revealMarketFeedback();
        return;
      }
      if (direction < 0 && revealed === marketSteps.feedback) {
        returnToMarketSignalsFromFeedback();
        return;
      }
      if (direction < 0 && revealed === marketSteps.signals) {
        returnToConsultantFromSignals();
        return;
      }
    }
    if (direction > 0 && slideId === 'nticket-completed') {
      if (revealed === 1) {
        if (featureTotalFrame === undefined) setRevealStep(2, activeReveal.steps[1][1]);
        return;
      }
      if (revealed === 2) {
        openFeatureHighlights();
        return;
      }
    }
    if (direction < 0 && revealed === 2 && slideId === 'nticket-completed') {
      setRevealStep(1, '回到 48 項功能開發成果');
      return;
    }
    if (direction < 0 && revealed === 3 && slideId === 'nticket-completed') {
      returnToFeatureCategories();
      return;
    }
    if (direction < 0 && revealed === 1 && slides[current].id === 'nticket-completed' && history.state?.fromProductPlanning) {
      const destination = current - 1;
      const total = slides[current].querySelector('.feature-total');
      const takeaway = slides[destination].querySelector('.first-line-takeaway');
      morphProductCard(total, takeaway, () => navigate(destination, true, revealSequences['nticket-product'].steps.length));
      return;
    }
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
      returnToModuleAudit();
      return;
    }
    if (direction < 0 && revealed === 0 && isProductEntryFromAnnualGantt()) {
      navigate(current - 1, true, revealSequences['annual-gantt'].steps.length);
      return;
    }
    if (direction < 0 && slideId === 'nticket-product-demo'
      && (revealed === productDemo.alert || revealed === productDemo.scene)) {
      selectRevealStep(revealed - 1);
      return;
    }
    if (direction > 0 && slideId === 'nticket-product-demo') {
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
      fileDispatchedWorkOrder();
      return;
    }
    if (direction < 0 && revealed === 2 && slides[current].id === 'nticket-iso-dispatch') {
      transferDispatchedPaper(true);
      return;
    }
    if (direction < 0 && slideId === 'ai-collaboration-checks' && revealed <= 1) {
      returnToPrecisionFromAiChecks();
      return;
    }
    if (slideId === 'ai-precision' && ((direction > 0 && revealed === 1) || (direction < 0 && revealed === 2))) {
      transferMarkdownToImplementation(revealed + direction);
      return;
    }
    if (direction < 0 && slideId === 'nticket-gantt' && revealed === 0) {
      returnToFuturePlansFromLaunch();
      return;
    }
    if (slideId === 'company-support' && ((direction > 0 && revealed === 0) || (direction < 0 && revealed === 1))) {
      moveCompanySupportExchange(direction);
      return;
    }
    if (direction < 0 && slideId === 'company-support' && revealed === 0) {
      returnToMarchFromCompanySuggestions();
      return;
    }
    if (slideId === 'ai-work-overview') {
      const nextStep = revealed + direction;
      if (aiRobotPartSelectors[revealed] && aiRobotPartSelectors[nextStep]) {
        moveAiRobotPart(nextStep);
        return;
      }
    }
    if (slideId === 'nticket-business' && (direction > 0 ? revealed < activeReveal.steps.length : revealed > 0)) {
      moveBusinessIndicators(direction);
      return;
    }
    if (slideId === 'nticket-product-verification') {
      if (direction > 0 && revealed === 0) {
        openDeliveryUpgrade();
        return;
      }
      if (direction < 0 && revealed === 1) {
        returnToDeliveryDeployment();
        return;
      }
      if (direction < 0 && isDeliveryEntryFromFeatures()) {
        transferFeatureDelivery(true);
        return;
      }
    }
    const { steps, nextSlide, continueTo } = activeReveal;
    const step = revealed + direction;
    if (step >= (activeReveal.minimumStep ?? 0) && step <= steps.length) {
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
  const backupReturn = slides[current].dataset.backupReturn;
  if (backupReturn) {
    navigate(slides.findIndex(slide => slide.id === backupReturn), true);
    return;
  }
  const returnToIncident = direction < 0 && slides[current].id === 'nticket-iso-controls';
  const startingStep = returnToIncident ? revealSequences['nticket-alert-handoff'].steps.length
    : direction > 0 && activeReveal?.advanceWithFirstStep ? 1 : 0;
  const destination = current + direction;
  const target = slides[destination];
  const returnQuestion = direction < 0 && slideId === 'ai-validation-cover'
    ? target?.querySelector('.market-ai-question')
    : null;
  if (direction < 0 && slides[current].id === 'annual-gantt' && target?.id === 'nticket-iso-controls') {
    returnToIncidentRetest(destination);
  } else if (direction < 0 && target?.id === 'nticket-risk-follow-through') {
    transferDispatchTicket(destination, true);
  } else if (direction < 0 && slideId === 'nticket-business') {
    returnToMarketFeedback(destination);
  } else if (direction < 0 && slideId === 'nticket-product-verification') {
    navigate(destination, true, revealSequences[target.id].steps.length);
  } else if (direction > 0 && slideId === 'ai-validation-cover') {
    openAiOverviewFromCover(destination);
  } else if (direction < 0 && slideId === 'ai-work-overview' && target?.id === 'ai-validation-cover') {
    returnToAiCoverFromCore(destination);
  } else if (direction < 0 && slideId === 'delivery' && target?.id === 'workflow') {
    returnToWorkflowResult(destination);
  } else if (direction < 0 && slideId === 'workflow' && target?.id === 'nticket-feature-comparison') {
    returnToDevelopmentTiming(destination);
  } else if (direction < 0 && slideId === 'nticket-feature-comparison' && target?.id === 'ai-work-overview') {
    returnToAiRobot(destination);
  } else if (direction < 0 && slideId === 'nticket-module-audit' && target?.id === 'nticket-preflight-impact') {
    returnToPreflightFromModuleAudit(destination);
  } else if (direction > 0 && slideId === 'nticket-module-audit' && target?.id === 'ai-precision') {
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
coverGatherArtwork.addEventListener('animationend', () => openingSlide.removeAttribute('data-cover-gathering'));
openingSlide.querySelector('.cover-brand').addEventListener('click', event => {
  if (!event.target.closest('a')) expandPausedYear();
});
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
for (const link of document.querySelectorAll('.storyline a, .chapters a, .agenda-list a, .product-launch-link a, .cover-years a, .incident-restart')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(slides.findIndex(slide => '#' + slide.id === link.hash), true);
  });
}
const productTopicStarts = productTopicLinks.map(link => slides.findIndex(slide => '#' + slide.id === link.hash));
for (const [index, link] of productTopicLinks.entries()) {
  const start = productTopicStarts[index];
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (index === 0) openProductAlertFromAgenda();
    else openProductTopic(index);
  });
  if (index === 0) continue;
  const end = productTopicStarts[index + 1] ?? slides.findIndex(slide => slide.id === 'ai-validation-cover');
  for (const slide of slides.slice(start, end)) {
    const label = document.createElement('span');
    label.className = 'product-topic-label';
    label.textContent = `${index + 1} / ${productTopicLinks.length} · ${link.dataset.topicLabel}`;
    slide.querySelector('.slide-header .eyebrow')?.append(' ', label);
  }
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
    const control = (shortcut?.closest('[hidden]') ? null : shortcut) ?? (step?.closest('[hidden]') ? null : step);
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
    if (event.repeat && slides[current].id === 'ai-validation-cover') return;
    if (event.repeat && openingSlide.hasAttribute('data-year-paused')) return;
    if (event.repeat && activeReveal?.pauseAtSteps?.includes(revealed)) return;
    if (event.repeat && slides[current].id === 'nticket-product' && history.state?.fromSceneAlert) return;
    if (event.repeat && slides[current].id === 'okr' && revealed === 2) return;
    if (event.repeat && (activeReveal?.continueTo || activeReveal?.pauseAtEnd) && revealed === activeReveal.steps.length) return;
    move(['ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 1, true);
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    navigate(event.key === 'Home' ? 0 : mainSlideEnd - 1, true);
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
  showSpeakerDialog('48 項功能簡介', 'N-Ticket · 六個分類', guide);
  item?.focus();
});

speakerButton.hidden = false;
speakerButton.addEventListener('click', () => {
  cancelWorkflowCardHandoff();
  cancelAiOkrHandoff();
  slides[current].removeAttribute('data-okr-step-handoff');
  cancelMarketAiHandoff();
  cancelFeatureUpgrade();
  if (slides[current] === openingSlide && !openingSlide.matches('[data-year-return], [data-year-paused]')) resetOpeningRobot();
  endStoryTransition();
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
