// Copy and data for the homepage (src/components/home/Home.astro). One entry per locale; keep both in step.
import type { PinyinLane, VoiceLane } from "../components/home/preferred"

export type HomeLocale = "zh-CN" | "en-US"

export interface RosterEngine {
  id: string
  name: string
  badge: string
  desc: string
  tag?: string
  /** 1-based priority in `pinyin_engines` / `speech_engines` of the product repository's deploy/gateway.toml. */
  pinyin?: number
  speech?: number
}

export interface DemoCopy {
  title: string
  body: string
  steps: { title: string; text: string }[]
  partPinyin: string
  partVoice: string
  replay: string
  note: string
  /** Toggle row under each card: which engines take part. */
  enginesLabel: string
  // Theme picker. Names and the three scheme choices follow the product's settings panel (settings_panel.rs).
  themeTitle: string
  themeBody: string
  themeSystem: string
  themeNames: Record<string, string>
  themeDarkLight: string
  schemeTitle: string
  schemeAuto: string
  schemeLight: string
  schemeDark: string
  cycleOn: string
  cycleOff: string
  /** Pauses the endless loops (the cursor, listening rings and bars). WCAG 2.2.2. */
  motionPause: string
  motionPlay: string
  themeNote: string
  // The pinyin card as the product draws it.
  tagAnchor: string
  tagConsensus: string
  spaceKey: string
  exited: string
  pinyinSingle: string
  whyWhole: string
  whyPart: string
  // The voice panel as the product draws it.
  voiceAgree: string
  voiceChoose: string
  voiceCommitted: string
  listening: string
  recognizing: string
  readyOf: string
  stListen: string
  stRecognizing: string
  stReady: string
  choiceTitle: string
  diffCount: string
  sameTwo: string
  sameAll: string
  farTwo: string
  farAll: string
  autoPick: string
  autoPaused: string
  keySelect: string
  keySwitch: string
  keyConfirm: string
  cancel: string
  capsuleDone: string
  empty: string
}

export interface HomeCopy {
  lang: string
  titleParts: [string, string]
  titleLabel: string
  deck: string
  lede: string
  primary: { text: string; href: string }
  secondary: { text: string; href: string }
  facts: string[]
  heroAlt: string
  imageNote: string
  demo: DemoCopy
  pinyinLanes: PinyinLane[]
  pinyinTotal: number
  voiceLanes: VoiceLane[]
  enginesTitle: string
  enginesBody: string
  enginesAlt: string
  rosterTitle: string
  rosterPinyin: string
  rosterVoice: string
  rosterPriority: string
  rosterSource: string
  rosterNew: { title: string; text: string }
  roster: RosterEngine[]
  ledgerCaption: string
  ledgerHead: [string, string, string]
  ledger: [string, string, string][]
  principlesTitle: string
  principles: { term: string; text: string }[]
  statusTitle: string
  doneTitle: string
  done: string[]
  todoTitle: string
  todo: string[]
  cta: {
    title: string
    text: string
    packages: { title: string; text: string }[]
    download: string
    releases: string
    note: string
  }
  indexTitle: string
  index: { title: string; text: string; href: string }[]
  sourceText: string
  sourceLink: string
  licence: string
  /** Phone-width site controls (below 50rem Starlight hides its own Blog, theme and language controls). */
  mobileBar: { label: string; blog: string; blogHref: string; language: string; languageHref: string; languageLang: string }
  /** The status chip next to the hero facts; it links down to the status section. */
  statusChip: string
}

// Illustrative candidates for the pre-edit "nihaoshijie" (11 letters), the example in decision 0018. Order = rank in each engine.
// Engine colours as the product draws them (frontends/ui/src/engines.rs).
const COLORS = { doubao: "#6b9aff", xunfei: "#ff78b0", qwen: "#c482ff", azure: "#3ecbff", wanxiang: "#4fd1a5", sogou: "#ff8a5c" }

const PINYIN_LANES = (names: { doubao: string; wanxiang: string; sogou: string }): PinyinLane[] => [
  {
    id: "doubao",
    name: names.doubao,
    badge: "豆",
    color: COLORS.doubao,
    items: [
      { text: "你好", consumed: 5 },
      { text: "你好世界", consumed: 11 },
      { text: "拟好", consumed: 5 },
      { text: "你", consumed: 2 },
      { text: "尼好", consumed: 5 },
    ],
  },
  {
    id: "wanxiang",
    name: names.wanxiang,
    badge: "万",
    color: COLORS.wanxiang,
    items: [
      { text: "你好", consumed: 5 },
      { text: "你好世界", consumed: 11 },
      { text: "你", consumed: 2 },
      { text: "泥好", consumed: 5 },
    ],
  },
  {
    id: "sogou",
    name: names.sogou,
    badge: "搜",
    color: COLORS.sogou,
    items: [
      { text: "你好世界", consumed: 11 },
      { text: "你好视界", consumed: 11 },
      { text: "你好", consumed: 5 },
      { text: "你", consumed: 2 },
    ],
  },
]

// Illustrative speech results for one utterance. Priority follows speech_engines.
const VOICE_LANES = (names: { doubao: string; xunfei: string; qwen: string; azure: string }): VoiceLane[] => [
  { id: "doubao", name: names.doubao, badge: "豆", color: COLORS.doubao, text: "下午三点开会" },
  { id: "xunfei", name: names.xunfei, badge: "讯", color: COLORS.xunfei, text: "下午3点开会。" },
  { id: "qwen", name: names.qwen, badge: "Q", color: COLORS.qwen, text: "下午三点开会" },
  { id: "azure", name: names.azure, badge: "A", color: COLORS.azure, text: "下午三点开会议" },
]

export const HOME: Record<HomeLocale, HomeCopy> = {
  "zh-CN": {
    lang: "zh-CN",
    titleParts: ["拼", "说"],
    titleLabel: "拼说 Pinshuo",
    deck: "多个引擎一起听、一起答,|择优上屏。",
    lede: "拼音和语音都这样做:同时问好几个引擎,各家独立汇报,Gateway 优选。每个引擎的长处都用得上,哪一家掉线也不耽误输入。",
    primary: { text: "下载与安装", href: "/download/" },
    secondary: { text: "产品概览", href: "/product-overview/" },
    facts: ["4 个拼音引擎、6 个语音引擎", "Linux:fcitx5、IBus;Windows:拼音", "Apache-2.0"],
    heroAlt: "一个沿拼图缝切成两半的对话气泡,橙色一半是排字方块与拼音笔画,青色一半是声波竖条,正在合拢。",
    imageNote: "插画由 Codex 生成",
    demo: {
      title: "同时问,一起答,|择优上屏。",
      body: "拼音和语音共用一个输入会话,也共用一条思路:不押注某一个引擎,让它们同时工作、同时汇报,由 Gateway 比较之后选出最好的那一份。",
      steps: [
        { title: "同时问", text: "每一次按键、每一次按住说话,都并发发给所有选中的引擎。" },
        { title: "同时报", text: "各引擎独立给出自己的候选或识别文字。慢的、断开的那一路退出,其余照常。" },
        { title: "择优", text: "拼音按覆盖整段、多数一致、名次融合排序;语音归一后一致就直接上屏,有分歧就出选择卡。" },
      ],
      partPinyin: "拼音:候选卡片",
      partVoice: "语音:多引擎面板",
      replay: "重放",
      note: "示意:候选和识别文字是固定的例子,排序按 Gateway 的规则(决策 0009、0018)在页面里现算,不是真实引擎的录像。卡片的尺寸、配色和主题照界面辅助进程(Qt Quick)画;主题的颜色和对比度规则取自它的 theme.rs。",
      enginesLabel: "参与的引擎(点一下开关)",
      themeTitle: "候选卡片主题",
      themeBody: "和设置面板里一样:五套主题,每套深浅成对,换明暗不换主题。选了具体主题,配色就由主题定。",
      themeSystem: "跟随系统",
      themeNames: { dai: "黛青", indigo: "靛蓝", amber: "琥珀", rouge: "胭脂", moss: "苔绿" },
      themeDarkLight: "深色和浅色成对",
      schemeTitle: "明暗",
      schemeAuto: "跟随系统",
      schemeLight: "浅色",
      schemeDark: "深色",
      cycleOn: "自动轮换主题",
      cycleOff: "停止轮换",
      motionPause: "暂停动画",
      motionPlay: "播放动画",
      themeNote: "主题只作用于候选卡片(和悬浮工具栏)。语音面板的配色是固定的深色,真实程序里也一样。",
      tagAnchor: "优选 · 主引擎",
      tagConsensus: "优选 · 多数一致",
      spaceKey: "空格",
      exited: "退出",
      pinyinSingle: "只剩一路,没有优选可言:顺序就是这个引擎自己的顺序。",
      whyWhole: "第一项:整句,{n}/{m} 个引擎给出",
      whyPart: "第一项:{n}/{m} 个引擎给出",
      voiceAgree: "归一后一致,直接上屏",
      voiceChoose: "有分歧,出选择卡:倒计时到点自动选用高亮的一路;指针停在卡片上或焦点在卡片里时暂停",
      voiceCommitted: "已上屏",
      listening: "聆听中",
      recognizing: "识别中",
      readyOf: "{n}/{m} 已就绪",
      stListen: "聆听",
      stRecognizing: "识别",
      stReady: "就绪",
      choiceTitle: "选择更合适的结果",
      diffCount: "{n} 处不同",
      sameTwo: "两路一致",
      sameAll: "各路一致",
      farTwo: "两路差异较大",
      farAll: "各路差异较大",
      autoPick: "{s} 秒后自动选用{names}",
      autoPaused: "已暂停:移开或失焦后,{s} 秒内自动选用{names}",
      keySelect: "选择",
      keySwitch: "切换",
      keyConfirm: "确认",
      cancel: "都不使用",
      capsuleDone: "已输入",
      empty: "没有选中的引擎",
    },
    pinyinLanes: PINYIN_LANES({ doubao: "豆包", wanxiang: "万象", sogou: "搜狗" }),
    pinyinTotal: 11,
    voiceLanes: VOICE_LANES({ doubao: "豆包", xunfei: "讯飞", qwen: "Qwen3", azure: "Azure" }),
    enginesTitle: "上游可以换,|也可以加。",
    enginesBody:
      "每个引擎是一个容器,在本机、局域网或远端都行。Gateway 登记它们、发现能力、检查健康。新增一个上游,等于新增一个容器,再在 Gateway 配置里登记一行,顺序就是优先级。",
    enginesAlt: "一个木质排字柜,五个一模一样的方形抽屉,其中一个半抽出,正被拉杆换下。",
    rosterTitle: "现在接着的上游",
    rosterPinyin: "拼音",
    rosterVoice: "语音",
    rosterPriority: "优先级",
    rosterSource: "来自随仓库的部署配置 deploy/gateway.toml;每个引擎要自己准备安装包或模型。",
    rosterNew: { title: "你的引擎", text: "一个新容器,加配置里的一行" },
    roster: [
      { id: "doubao", name: "豆包", badge: "豆", desc: "豆包输入法(经 Wine 运行)", pinyin: 1, speech: 1 },
      { id: "wanxiang", name: "万象", badge: "万", desc: "Rime 引擎,万象拼音方案", pinyin: 2 },
      { id: "sogou", name: "搜狗", badge: "搜", desc: "搜狗拼音 Linux 版", pinyin: 3 },
      { id: "xunfei", name: "讯飞", badge: "讯", desc: "讯飞输入法 Linux 版", tag: "语音需联网", pinyin: 4, speech: 2 },
      { id: "qwen", name: "Qwen3-ASR", badge: "Q", desc: "ONNX 模型", tag: "本机 CPU", speech: 3 },
      { id: "funasr", name: "Fun-ASR-Nano", badge: "F", desc: "sherpa-onnx", tag: "本机 CPU", speech: 4 },
      { id: "sensevoice", name: "SenseVoice", badge: "S", desc: "本地语音识别", tag: "本机 CPU", speech: 5 },
      { id: "azure", name: "Azure Speech", badge: "A", desc: "流式识别", tag: "音频上传云端", speech: 6 },
    ],
    ledgerCaption: "验证到哪一步,照实写",
    ledgerHead: ["对象", "范围", "验证到哪一步"],
    ledger: [
      ["多个拼音引擎的融合", "Gateway", "用假后端和单元测试验证过;没有用真实的多个拼音引擎测过"],
      ["豆包", "拼音、语音", "只用假桥接测过,没有在真实引擎上运行过"],
      ["讯飞、Qwen3-ASR", "语音", "只测了协议层"],
    ],
    principlesTitle: "几条不动的规矩",
    principles: [
      { term: "原生前端", text: "前端在用户机器上运行,能用原生方式实现的就用原生方式实现。" },
      { term: "契约先于实现", text: "前端、后端和外发数据各有一份独立于语言的契约。" },
      { term: "实话实说", text: "没做的就写没做,没验证的就写没验证。" },
    ],
    statusTitle: "做到哪一步",
    doneTitle: "已经有的",
    done: [
      "Linux 上的端到端:fcitx5 与 IBus 经 gRPC 连 Gateway",
      "多拼音引擎并发询问、融合排序,界面标出每个候选来自谁",
      "多引擎语音,结果不一致时出选择卡",
      "后端登记、能力发现、健康检查、超时与降级",
      "Windows 拼音前端(第一版:薄 TSF DLL 加代理进程)",
    ],
    todoTitle: "还没有做的",
    todo: ["macOS(InputMethodKit)前端", "Windows 上的语音", "Gateway 的外发出口", "Reducer 与下游记录中心"],
    cta: {
      title: "拿到拼说",
      text: "v0.1.0 已经发布。Linux 前端是 RPM 和 DEB,Windows 是 x86_64 的拼音前端压缩包,服务端是容器镜像。",
      packages: [
        { title: "Linux 前端", text: "fcitx5 和 IBus 各一组包,加一个界面辅助进程。RPM 在 Fedora 容器里构建,DEB 在 Debian 13 容器里构建。" },
        { title: "Windows 前端", text: "x86_64 的 TSF 拼音前端:DLL、代理进程和注册脚本。第一版没有语音。" },
        { title: "Gateway 与后端", text: "Gateway、万象和四个语音引擎的容器镜像。豆包、搜狗、讯飞是商业授权,不分发,要在本机自己构建。" },
      ],
      download: "下载与安装指南",
      releases: "去发布页",
      note: "安装包没有签名,发布页附有 SHA256SUMS 用来核对。",
    },
    indexTitle: "从哪里读起",
    index: [
      { title: "下载与安装", text: "各平台的安装包、校验方法、安装步骤,以及哪些后端不随包分发。", href: "/download/" },
      { title: "产品概览", text: "拼说是什么,由哪些部分组成,以及目前做到哪一步。", href: "/product-overview/" },
      { title: "架构总览", text: "前端、界面辅助进程、Gateway 和后端怎样连在一起。", href: "/architecture/overview/" },
      { title: "多引擎语音", text: "按住说话时几个引擎同时识别,一致就合并,不一致就让你选。", href: "/architecture/multi-engine-speech/" },
      { title: "协议与契约", text: "client、engine、ui、ingest 四份契约的范围和演进规则。", href: "/architecture/protocols/" },
      { title: "决策记录", text: "为什么是原生前端加容器后端,为什么是 gRPC。", href: "/decisions/" },
      { title: "常见问题", text: "现在能用到什么程度、支持哪些平台、数据去哪里。", href: "/faq/" },
    ],
    sourceText: "源码、问题反馈和最新状态在",
    sourceLink: "项目仓库",
    licence: "Apache-2.0",
    mobileBar: { label: "站点选项", blog: "博客", blogHref: "/blog/", language: "English", languageHref: "/en-US/", languageLang: "en-US" },
    statusChip: "v0.1.0 · 早期版本 · 多引擎融合只用假后端验证过",
  },
  "en-US": {
    lang: "en-US",
    titleParts: ["Pin", "shuo"],
    titleLabel: "Pinshuo",
    deck: "Many engines listen and answer at once.| The best answer wins.",
    lede: "Pinyin and voice work the same way: ask several engines at the same time, let each report on its own, and let the Gateway pick. Every engine's strength is used, and one going down does not stop you typing.",
    primary: { text: "Download and Install", href: "/en-US/download/" },
    secondary: { text: "Product Overview", href: "/en-US/product-overview/" },
    facts: ["4 pinyin engines, 6 voice engines", "Linux: fcitx5, IBus. Windows: pinyin", "Apache-2.0"],
    heroAlt: "A speech bubble cut along a jigsaw seam into two halves sliding together: the orange half made of type blocks and a pinyin stroke, the teal half of vertical sound-wave bars.",
    imageNote: "Illustration generated with Codex",
    demo: {
      title: "Ask together, answer together,| pick the best.",
      body: "Pinyin and voice share one input session and one idea: do not bet on a single engine. Let them all work and report at the same time, and let the Gateway compare and choose the best one.",
      steps: [
        { title: "Ask together", text: "Every keystroke and every press-to-talk goes to all the selected engines at once." },
        { title: "Report together", text: "Each engine gives its own candidates or transcript. A slow or disconnected one drops out; the rest carry on." },
        { title: "Pick", text: "Pinyin is ranked by whole-input coverage, majority agreement and rank fusion. Voice is normalised: if it agrees it commits, if not a selection card appears." },
      ],
      partPinyin: "Pinyin: the candidate card",
      partVoice: "Voice: the multi-engine panel",
      replay: "Replay",
      note: "Illustration: the candidates and transcripts are fixed examples, and the order is computed on this page by the Gateway's rules (decisions 0009 and 0018). It is not a recording of real engines. Sizes, colours and themes follow the UI helper process (Qt Quick); the theme colours and contrast rules come from its theme.rs.",
      enginesLabel: "Engines taking part (click to toggle)",
      themeTitle: "Candidate card theme",
      themeBody: "As in the settings panel: five themes, each a dark and light pair, so changing the scheme keeps the theme. A chosen theme sets the colours.",
      themeSystem: "Follow system",
      themeNames: { dai: "Slate teal", indigo: "Indigo", amber: "Amber", rouge: "Rouge", moss: "Moss" },
      themeDarkLight: "dark and light pair",
      schemeTitle: "Light or dark",
      schemeAuto: "Follow system",
      schemeLight: "Light",
      schemeDark: "Dark",
      cycleOn: "Rotate themes automatically",
      cycleOff: "Stop rotating",
      motionPause: "Pause animation",
      motionPlay: "Play animation",
      themeNote: "A theme applies to the candidate card (and the floating toolbar). The voice panel keeps a fixed dark palette, as it does in the real program.",
      tagAnchor: "Best · main engine",
      tagConsensus: "Best · majority agrees",
      spaceKey: "Space",
      exited: "out",
      pinyinSingle: "Only one engine left, so there is nothing to pick from: the order is that engine's own.",
      whyWhole: "First: the whole sentence, given by {n} of {m} engines",
      whyPart: "First: given by {n} of {m} engines",
      voiceAgree: "Same after normalising: commit directly",
      voiceChoose: "They differ: a selection card appears, and when the countdown ends the highlighted one is chosen; it pauses while the pointer or focus is on the card",
      voiceCommitted: "Committed",
      listening: "Listening",
      recognizing: "Recognising",
      readyOf: "{n}/{m} ready",
      stListen: "Listening",
      stRecognizing: "Working",
      stReady: "Ready",
      choiceTitle: "Pick the better result",
      diffCount: "{n} difference(s)",
      sameTwo: "Both agree",
      sameAll: "All agree",
      farTwo: "Very different",
      farAll: "Very different",
      autoPick: "Using {names} in {s}s",
      autoPaused: "Paused: using {names} in {s}s once the pointer or focus leaves",
      keySelect: "Choose",
      keySwitch: "Move",
      keyConfirm: "Confirm",
      cancel: "Use none",
      capsuleDone: "Typed",
      empty: "No engine selected",
    },
    pinyinLanes: PINYIN_LANES({ doubao: "Doubao", wanxiang: "Wanxiang", sogou: "Sogou" }),
    pinyinTotal: 11,
    voiceLanes: VOICE_LANES({ doubao: "Doubao", xunfei: "iFlytek", qwen: "Qwen3", azure: "Azure" }),
    enginesTitle: "Swap the upstreams,| or add one.",
    enginesBody:
      "Each engine is a container, on this machine, on the LAN or remote. The Gateway registers them, discovers what they can do and checks their health. Adding an upstream means a new container plus one line in the Gateway configuration; the order is the priority.",
    enginesAlt: "A wooden type-case rack with five identical square drawers, one half pulled out and being swapped by a lever.",
    rosterTitle: "The upstreams plugged in today",
    rosterPinyin: "Pinyin",
    rosterVoice: "Voice",
    rosterPriority: "Priority",
    rosterSource: "From the deployment config shipped in the repository, deploy/gateway.toml. You supply each engine's installer or model yourself.",
    rosterNew: { title: "Your engine", text: "One new container plus one line of config" },
    roster: [
      { id: "doubao", name: "Doubao", badge: "豆", desc: "Doubao IME, run through Wine", pinyin: 1, speech: 1 },
      { id: "wanxiang", name: "Wanxiang", badge: "万", desc: "Rime engine, Wanxiang schema", pinyin: 2 },
      { id: "sogou", name: "Sogou", badge: "搜", desc: "Sogou Pinyin for Linux", pinyin: 3 },
      { id: "xunfei", name: "iFlytek", badge: "讯", desc: "iFlytek IME for Linux", tag: "voice needs network", pinyin: 4, speech: 2 },
      { id: "qwen", name: "Qwen3-ASR", badge: "Q", desc: "ONNX model", tag: "local CPU", speech: 3 },
      { id: "funasr", name: "Fun-ASR-Nano", badge: "F", desc: "sherpa-onnx", tag: "local CPU", speech: 4 },
      { id: "sensevoice", name: "SenseVoice", badge: "S", desc: "Local speech recognition", tag: "local CPU", speech: 5 },
      { id: "azure", name: "Azure Speech", badge: "A", desc: "Streaming recognition", tag: "audio goes to the cloud", speech: 6 },
    ],
    ledgerCaption: "How far it is verified, as it is",
    ledgerHead: ["Subject", "Scope", "How far it is verified"],
    ledger: [
      ["Fusing several pinyin engines", "Gateway", "Verified with fake backends and unit tests; never tested with several real pinyin engines"],
      ["Doubao", "Pinyin, voice", "Tested only against a fake bridge, never run on the real engine"],
      ["iFlytek, Qwen3-ASR", "Voice", "Tested at the protocol layer only"],
    ],
    principlesTitle: "A few rules that stay put",
    principles: [
      { term: "Native frontends", text: "The frontend runs on the user's machine, and is implemented natively wherever that is possible." },
      { term: "Contracts before code", text: "The frontend, the engines and the outbound data each have a language-independent contract." },
      { term: "Say it as it is", text: "What is not built is marked not built; what is not verified is marked not verified." },
    ],
    statusTitle: "How far it has got",
    doneTitle: "Done",
    done: [
      "End to end on Linux: fcitx5 and IBus reach the Gateway over gRPC",
      "Several pinyin engines asked at once and fused, with each candidate marked by who gave it",
      "Multi-engine voice, with a selection card when results differ",
      "Backend registry, capability discovery, health checks, timeouts and fallback",
      "A Windows pinyin frontend (first version: a thin TSF DLL plus a proxy process)",
    ],
    todoTitle: "Not done",
    todo: ["A macOS (InputMethodKit) frontend", "Voice on Windows", "The Gateway's outbound egress", "Reducer and the downstream record centre"],
    cta: {
      title: "Get Pinshuo",
      text: "v0.1.0 is out. The Linux frontends are RPM and DEB packages, Windows is an x86_64 pinyin frontend archive, and the server side is container images.",
      packages: [
        { title: "Linux frontends", text: "One set of packages each for fcitx5 and IBus, plus a UI helper. RPMs are built in a Fedora container, DEBs in a Debian 13 container." },
        { title: "Windows frontend", text: "The x86_64 TSF pinyin frontend: the DLL, the proxy process and a registration script. The first version has no voice." },
        { title: "Gateway and backends", text: "Container images for the Gateway, Wanxiang and four voice engines. Doubao, Sogou and iFlytek are commercially licensed, not distributed, and must be built locally." },
      ],
      download: "Download and install guide",
      releases: "Go to the releases page",
      note: "The packages are not signed. The release carries a SHA256SUMS file to check them against.",
    },
    indexTitle: "Where to start reading",
    index: [
      { title: "Download and Install", text: "Packages for each platform, how to verify them, how to install, and which backends are not shipped.", href: "/en-US/download/" },
      { title: "Product Overview", text: "What Pinshuo is, what it is made of, and how far it has got.", href: "/en-US/product-overview/" },
      { title: "Architecture", text: "How the frontend, UI helper, Gateway and engines connect.", href: "/en-US/architecture/overview/" },
      { title: "Multi-engine voice", text: "Several engines recognise at once; merge when they agree, ask when they do not.", href: "/en-US/architecture/multi-engine-speech/" },
      { title: "Protocols and contracts", text: "The scope and evolution rules of the client, engine, ui and ingest contracts.", href: "/en-US/architecture/protocols/" },
      { title: "Decision records", text: "Why native frontends with container backends, and why gRPC.", href: "/en-US/decisions/" },
      { title: "FAQ", text: "How far it works today, which platforms, where the data goes.", href: "/en-US/faq/" },
    ],
    sourceText: "Source, issues and the latest status are in the ",
    sourceLink: "project repository",
    licence: "Apache-2.0",
    mobileBar: { label: "Site options", blog: "Blog", blogHref: "/en-US/blog/", language: "简体中文", languageHref: "/", languageLang: "zh-CN" },
    statusChip: "v0.1.0 · Early version · Multi-engine fusion verified only with fake backends",
  },
}
