// Copy and data for the homepage (src/components/home/Home.astro). One entry per locale; keep both in step.
import type { PinyinLane, VoiceLane } from "../components/home/preferred"
import { DEMO_URL, FULL_VERSION, MINI_VERSION } from "../../site.config.mjs"

export type HomeLocale = "zh-CN" | "en-US"

export interface RosterEngine {
  id: string
  name: string
  badge: string
  desc: string
  tag?: string
  /** 1-based default rank: the priorities set in the product repository's deploy/gateway.toml and deploy/pinshuo.sh (lower number there wins). */
  pinyin?: number
  speech?: number
}

/** One button or link in an install result. `switchTo` turns it into a label that flips the version picker (no script needed). */
export interface GuideAction {
  text: string
  href?: string
  switchTo?: "mini"
}

/** What the guide shows for one answer. The command, when there is one, is built in the component from site.config.mjs. */
export interface GuideResult {
  title: string
  version?: string
  why: string
  before: string[]
  primary: GuideAction
  secondary?: GuideAction
}

/** Result keys: version x system, plus one for systems neither version supports. */
export type GuideKey = "mini-linux" | "mini-windows" | "full-linux" | "full-windows" | "mini-mac" | "full-mac"

/** The "which one to install" band: two questions, one answer, and the parts that answer gives you drawn on one typing path. */
export interface InstallGuideCopy {
  title: string
  lead: string
  needLabel: string
  mini: { name: string; hint: string }
  full: { name: string; hint: string }
  osLabel: string
  os: { linux: string; windows: string; mac: string }
  /** Shown only when a script picked the system from the browser. */
  osDetected: string
  resultLabel: string
  commandLabel: string
  copy: string
  copied: string
  beforeTitle: string
  results: Record<GuideKey, GuideResult>
  stageTitle: string
  /** Label on an optional node: "absent" while mini is picked, "added" while the full version is. */
  absent: string
  added: string
  flowLabel: string
  nodes: {
    app: { title: string; text: string }
    frontend: { title: string; text: string }
    helper: { title: string; text: string }
    gateway: { title: string; text: string }
    wanxiang: { title: string; text: string }
    pinyinMore: { title: string; text: string }
    voice: { title: string; text: string }
  }
  summaryMini: string
  summaryFull: string
  detailsSummary: string
  tableCaption: string
  tableHead: [string, string, string]
  rows: [string, string, string][]
  shared: string
  links: { text: string; href: string }[]
}

export interface DemoCopy {
  title: string
  body: string
  steps: { title: string; text: string }[]
  partPinyin: string
  partVoice: string
  replay: string
  /** Toggle row under each card: which engines take part. */
  enginesLabel: string
  // Theme picker. Names and the three scheme choices follow the product's settings panel (settings_panel.rs).
  themeTitle: string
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

/** One link under a section. */
export interface HomeLink {
  text: string
  href: string
}

export interface HomeCopy {
  lang: string
  titleParts: [string, string]
  titleLabel: string
  /** One line above the title: the category and who it is for. */
  eyebrow: string
  deck: string
  /** Two sentences under the deck: what it does, and that the engines are yours to change. */
  lede: string
  /** The three pillars as links to their sections. */
  pillars: HomeLink[]
  /** Where each part works today, in one line under the buttons. */
  platformNote: string
  primary: { text: string; href: string }
  secondary: { text: string; href: string }
  /** The browser demo, a button in the hero and in the closing band. */
  tryDemo: { text: string; href: string }
  heroAlt: string
  demo: DemoCopy
  /** Pinyin experiment figures under the demo (pillar one). Only numbers the research report states. */
  evidence: { title: string; items: { value: string; label: string }[]; note: string; link: HomeLink }
  /** Pillar two: voice. */
  voice: { title: string; body: string; facts: { term: string; text: string }[]; caveat: string; link: HomeLink }
  /** Pillar three: how an engine gets in, one step per line. */
  extend: { stepsTitle: string; steps: { title: string; text: string }[]; also: string; caveat: string; links: HomeLink[] }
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
    miniInstall: string
    miniHref: string
    releases: string
    miniReleases: string
  }
  installGuide: InstallGuideCopy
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
// Wanxiang is the only open-source pinyin engine shipped; the other two lanes are generic example engines, named as such on the page.
// Engine colours as the product draws them (frontends/ui/src/engines.rs).
const COLORS = { sensevoice: "#a8dc58", funasr: "#ffb347", qwen: "#c482ff", azure: "#3ecbff", wanxiang: "#4fd1a5", pinyinA: "#6b9aff", pinyinB: "#ff8a5c" }

const PINYIN_LANES = (names: { wanxiang: string; a: string; b: string }, badges: { a: string; b: string }): PinyinLane[] => [
  {
    id: "wanxiang",
    name: names.wanxiang,
    badge: "万",
    color: COLORS.wanxiang,
    items: [
      { text: "你好", consumed: 5 },
      { text: "你好世界", consumed: 11 },
      { text: "拟好", consumed: 5 },
      { text: "你", consumed: 2 },
      { text: "尼好", consumed: 5 },
    ],
  },
  {
    id: "example-a",
    name: names.a,
    badge: badges.a,
    color: COLORS.pinyinA,
    items: [
      { text: "你好", consumed: 5 },
      { text: "你好世界", consumed: 11 },
      { text: "你", consumed: 2 },
      { text: "泥好", consumed: 5 },
    ],
  },
  {
    id: "example-b",
    name: names.b,
    badge: badges.b,
    color: COLORS.pinyinB,
    items: [
      { text: "你好世界", consumed: 11 },
      { text: "你好视界", consumed: 11 },
      { text: "你好", consumed: 5 },
      { text: "你", consumed: 2 },
    ],
  },
]

// Illustrative speech results for one utterance. Order follows the default speech priority of deploy/pinshuo.sh (network recognizers first).
const VOICE_LANES = (names: { qwen: string; funasr: string; sensevoice: string; azure: string }): VoiceLane[] => [
  { id: "azure", name: names.azure, badge: "A", color: COLORS.azure, text: "下午三点开会" },
  { id: "sensevoice", name: names.sensevoice, badge: "S", color: COLORS.sensevoice, text: "下午三点开会" },
  { id: "funasr", name: names.funasr, badge: "F", color: COLORS.funasr, text: "下午3点开会。" },
  { id: "qwen", name: names.qwen, badge: "Q", color: COLORS.qwen, text: "下午三点开会议" },
]

export const HOME: Record<HomeLocale, HomeCopy> = {
  "zh-CN": {
    lang: "zh-CN",
    titleParts: ["拼", "说"],
    titleLabel: "拼说 Pinshuo",
    eyebrow: "拼音加语音的多引擎输入法",
    deck: "多个引擎同时听,|你来定谁说了算。",
    lede: "拼音和语音共用一个输入会话。拼说同时询问你选的多个引擎,把最可能对的结果排在前面。引擎可以换,也可以自己加。",
    pillars: [
      { text: "多引擎择优", href: "#ph-prefer-title" },
      { text: "语音", href: "#ph-voice-title" },
      { text: "可扩展", href: "#ph-engines-title" },
    ],
    platformNote: "语音在 Linux 上可用;macOS 从 v0.20.0 起有语音,还没用真实麦克风试过;Windows 只有拼音。",
    primary: { text: "下载与安装", href: "/download/" },
    secondary: { text: "看它怎么工作", href: "#ph-prefer-title" },
    tryDemo: { text: "在线演示", href: DEMO_URL },
    heroAlt: "一个沿拼图缝切成两半的对话气泡,橙色一半是排字方块与拼音笔画,青色一半是声波竖条,正在合拢。",
    demo: {
      title: "同时问,一起答,|择优上屏。",
      body: "拼音和语音共用一个输入会话,也共用一条思路:不押注某一个引擎,让它们同时工作、同时汇报,由 Gateway 比较之后选出最好的那一份。",
      steps: [
        { title: "同时问", text: "每一次按键、每一次录音,都并发发给所有选中的引擎。" },
        { title: "同时报", text: "各引擎独立给出自己的候选或识别文字。慢的、断开的那一路退出,其余照常。" },
        { title: "择优", text: "拼音按覆盖整段、多数一致、名次融合排序;语音归一后一致就直接上屏,有分歧就出选择卡。" },
      ],
      partPinyin: "拼音:候选卡片",
      partVoice: "语音:多引擎面板",
      replay: "重放",
      enginesLabel: "参与的引擎(点一下开关)",
      themeTitle: "候选卡片主题",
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
      themeNote: "演示里主题只作用于候选卡片,语音面板固定为深色。程序里的语音面板从 0.20.0 之后的版本起跟随主题。",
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
    evidence: {
      title: "拼音实验:融合比单个引擎多命中什么",
      items: [
        { value: "+12.0", label: "个百分点:首页(前 5 项)命中率,比最强的单个引擎(万象)高" },
        { value: "60.4%", label: "前三项加权得分,排第 1;最强的单个引擎是 56.0%" },
        { value: "53.5%", label: "第 1 项准确率;最强的单个引擎是 54.1%,持平略低" },
      ],
      note: "35000 条固定语料、10 个引擎,所有系统面对同一批输入和回答。数字可以从仓库里的原始回答重算。",
      link: { text: "读实验报告", href: "/research/fusion-voting/" },
    },
    voice: {
      title: "几个语音引擎|一起听。",
      body: "说话时,声音同时交给你选的几个引擎。哪一路慢了、断了,只有它退出,其余照常。",
      facts: [
        { term: "一致就上屏", text: "归一后(忽略标点、空白、大小写和同音字)结果一致,直接合并上屏。" },
        { term: "有分歧,你来选", text: "出选择卡。倒计时到点自动选用高亮的一路;指针停在卡片上或焦点在卡片里时暂停;也可以选「都不使用」。" },
        { term: "在哪里听", text: "Qwen3-ASR、Fun-ASR-Nano、SenseVoice 在本机 CPU 上运行,实验性的 tinyasr 也一样。Azure Speech 和 Azure Live 需要联网,会上传录音。" },
        { term: "热词和修正", text: "词表与引擎无关,由 Gateway 在本地替换,再交给能用的后端。换引擎不用重配。" },
      ],
      caveat: "语音在 Linux 上端到端可用。macOS 只有本机 SenseVoice 一个引擎,没用真实麦克风试过;Windows 前端没有语音。Qwen3-ASR 只测了协议层。",
      link: { text: "多引擎语音怎么工作", href: "/architecture/multi-engine-speech/" },
    },
    extend: {
      stepsTitle: "接入一个新引擎",
      steps: [
        { title: "起一个引擎容器", text: "按 engine 契约实现,放在本机、局域网或远端都行。" },
        { title: "让 Gateway 认识它", text: "把它的 socket 放进发现目录,Gateway 自动登记;也可以在配置里手写 `[[backend]]`。" },
        { title: "排顺序", text: "`pinyin_engines`、`speech_engines` 里的顺序就是优先级;不写,按引擎自己声明的优先级排。" },
        { title: "随时开关", text: "拼音引擎可以在设置页临时关掉几个,下一次拼写生效,不用重启。" },
      ],
      also: "也可以自己调:热词和语音修正;候选卡片有 5 套内置主题(明暗成对),设置页还能从主题站搜索安装更多。",
      caveat: "拼说mini 默认只接万象一个拼音后端;更多引擎要自己准备数据并登记。",
      links: [
        { text: "协议与契约", href: "/architecture/protocols/" },
        { text: "换引擎怎么做", href: "/compare/engine-swap/" },
      ],
    },
    pinyinLanes: PINYIN_LANES({ wanxiang: "万象", a: "示例引擎甲", b: "示例引擎乙" }, { a: "甲", b: "乙" }),
    pinyinTotal: 11,
    voiceLanes: VOICE_LANES({ qwen: "Qwen3", funasr: "Fun-ASR", sensevoice: "SenseVoice", azure: "Azure" }),
    enginesTitle: "引擎你选,|也可以自己加。",
    enginesBody:
      "每个引擎是一个容器,在本机、局域网或远端都行。Gateway 登记它们、发现能力、检查健康。新增一个引擎,等于新增一个容器,再让 Gateway 认识它。",
    enginesAlt: "一个木质排字柜,五个一模一样的方形抽屉,其中一个半抽出,正被拉杆换下。",
    rosterTitle: "现在接着的引擎",
    rosterPinyin: "拼音",
    rosterVoice: "语音",
    rosterPriority: "优先级",
    rosterNew: { title: "你的引擎", text: "一个新容器,让 Gateway 认识它" },
    roster: [
      { id: "wanxiang", name: "万象", badge: "万", desc: "Rime 引擎,万象拼音方案", tag: "开源", pinyin: 1 },
      { id: "qwen", name: "Qwen3-ASR", badge: "Q", desc: "ONNX 模型", tag: "本机 CPU", speech: 5 },
      { id: "funasr", name: "Fun-ASR-Nano", badge: "F", desc: "sherpa-onnx", tag: "本机 CPU", speech: 4 },
      { id: "sensevoice", name: "SenseVoice", badge: "S", desc: "本地语音识别", tag: "本机 CPU", speech: 3 },
      { id: "azure", name: "Azure Speech", badge: "A", desc: "流式识别", tag: "音频上传云端", speech: 1 },
      { id: "azurelive", name: "Azure Live", badge: "L", desc: "gpt-live-transcribe 实时转写", tag: "音频上传云端", speech: 2 },
      { id: "tinyasr", name: "tinyasr", badge: "T", desc: "实验,需自己构建", tag: "本机 CPU", speech: 6 },
    ],
    ledgerCaption: "验证到哪一步,照实写",
    ledgerHead: ["对象", "范围", "验证到哪一步"],
    ledger: [
      ["多个拼音引擎的融合", "Gateway", "用假后端和单元测试验证过;没有用真实的多个拼音引擎测过"],
      ["Qwen3-ASR", "语音", "只测了协议层"],
      ["macOS 前端", "拼音", "真机上只验收过在「文本编辑」里打拼音,其余验收项没跑"],
      ["macOS 语音", "语音", "只用合成音频测过,没用过真实麦克风(决策 0085,Proposed)"],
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
      "Windows 拼音前端(薄 TSF DLL 加代理进程,带界面辅助进程)",
      "macOS 前端:拼音和语音(InputMethodKit,带界面辅助进程)",
      "事件导出、采集器和记录中心",
      "Linux 上可不装容器,只装拼音;Gateway 也可以放在局域网的另一台机器上",
    ],
    todoTitle: "还没有做的",
    todo: ["macOS 其余的验收项、签名和公证", "Windows 上的语音", "Reducer"],
    cta: {
      title: "拿到拼说",
      text: `拼说mini(v${MINI_VERSION})和完整版(v${FULL_VERSION})均已在 GitHub Releases 及多个平台发布正式发行版。GitHub 发布页除正式版(Latest / vX.Y.Z)外也包含预发布或测试标签,下载时请选标注为 Latest 的正式发行版。`,
      packages: [
        { title: `拼说mini(精简版 · v${MINI_VERSION})`, text: "只做拼音,开箱即用。Linux 提供 Fedora COPR、Ubuntu PPA、签名 APT 仓库、AUR、RPM/DEB 及一键脚本;Windows 提供 x86_64 安装器;macOS 提供通用 zip。" },
        { title: `完整版(拼音+语音 · v${FULL_VERSION})`, text: "Linux 提供 fcitx5/IBus(common、pinyin、voice)与 pinshuo-ui 的 RPM/DEB、COPR、PPA、APT、AUR 及一键脚本;Windows 提供 x86_64 安装器与免安装包;macOS 提供通用 pkg。" },
        { title: "容器后端与发行渠道", text: "Gateway 与万象、语音后端镜像发布在 ghcr.io/pinshuo-org/。GitHub Releases 含正式版与非正式预发布/测试构建,请以 Latest 正式版为准。" },
      ],
      download: "完整版下载指南",
      miniInstall: "拼说mini 安装指南",
      miniHref: "/mini-install/",
      releases: "完整版 Releases",
      miniReleases: "mini Releases",
    },
    installGuide: {
      title: "该装拼说mini,还是完整版",
      lead: "回答两个问题,拿到该装的版本和装法。",
      needLabel: "你想用拼说做什么?",
      mini: { name: "只打拼音", hint: "装拼说mini:最短的一条路,先试试看" },
      full: { name: "拼音加语音", hint: "装完整版:多个引擎一起听、一起答" },
      osLabel: "你用什么系统?",
      os: { linux: "Linux", windows: "Windows", mac: "macOS" },
      osDetected: "已按你的浏览器选好,不对可以改。",
      resultLabel: "该装的版本",
      commandLabel: "在终端运行",
      copy: "复制命令",
      copied: "已复制",
      beforeTitle: "装之前要知道",
      results: {
        "mini-linux": {
          title: "装拼说mini",
          version: `v${MINI_VERSION}`,
          why: "只打拼音。一条命令把前端、Gateway 和万象后端一起装好。",
          before: [
            "要有 rootless podman(或 docker),后端在容器里运行。",
            "fcitx5 要 5.1.9 以上;Ubuntu 24.04 LTS 自带的 5.1.7 不行。",
            "脚本不会重启输入法:装好后让 fcitx5 或 IBus 重新加载,再把 Pinshuo mini 加进输入法列表。",
          ],
          primary: { text: "拼说mini 安装指南", href: "/mini-install/" },
          secondary: { text: "手动安装(COPR、PPA、APT、AUR)", href: "/mini-install/#手动安装" },
        },
        "mini-windows": {
          title: "装拼说mini",
          version: `v${MINI_VERSION}`,
          why: "只打拼音。用 Windows 安装器装前端。",
          before: [
            "没有一键脚本:Gateway 和万象后端要自己用仓库里的 deploy/compose.tcp.yaml 起。",
            "Windows 上 podman 和 docker 的端口转发都还没有验证过。",
            "只发布 x86_64 的安装器。",
          ],
          primary: { text: "拼说mini 的 Windows 安装", href: "/mini-install/#windows" },
          secondary: { text: "去发布页下载安装器", href: "@mini-releases" },
        },
        "full-linux": {
          title: "装完整版",
          version: `v${FULL_VERSION}`,
          why: "拼音和语音共用一个输入会话,多个引擎一起听、一起答。",
          before: [
            "这条命令装前端(含语音包和界面辅助进程)、Gateway 和万象拼音后端。",
            "语音后端不在脚本里:SenseVoice、Fun-ASR、Qwen3-ASR 要模型文件,Azure 要凭据,需要另外准备。",
            "界面辅助进程带着 Qt,安装包比较大。",
          ],
          primary: { text: "完整版下载与安装", href: "/download/" },
          secondary: { text: "部署与配置(语音后端)", href: "/architecture/deployment/" },
        },
        "full-windows": {
          title: "完整版在 Windows 上只有拼音",
          version: `v${FULL_VERSION}`,
          why: "Windows 上还没有语音。完整版的 Windows 前端只含拼音,候选卡片和悬浮工具栏由界面辅助进程画。",
          before: [
            "要用语音:把上面的系统改成 Linux。",
            "只想在 Windows 上打拼音:拼说mini 同样只做拼音,也可以装它。",
          ],
          primary: { text: "只要拼音:改选拼说mini", switchTo: "mini" },
          secondary: { text: "完整版的 Windows 安装", href: "/download/#安装-windows-前端" },
        },
        "mini-mac": {
          title: "装拼说mini",
          version: `v${MINI_VERSION}`,
          why: "只打拼音。macOS 版从 0.6.0 起提供,下载里只有输入法,后台服务在容器里跑。",
          before: [
            "要有容器运行时(Docker Desktop、OrbStack、Colima 或 Podman)和 Git。",
            "应用没有用 Developer ID 签名和公证,要手动去掉隔离标记。",
            "在一台 arm64 Mac 上打出过中文,选词、翻页和多个应用没有细查。",
          ],
          primary: { text: "拼说mini 的 macOS 安装", href: "/mini-install/#macos" },
          secondary: { text: "去发布页下载", href: "@mini-releases" },
        },
        "full-mac": {
          title: "完整版在 macOS 上:拼音和语音,只验收过一部分",
          version: `v${FULL_VERSION}`,
          why: "从 v0.20.0 起有语音和界面辅助进程。真机上只验收过打拼音,语音还没用真实麦克风试过。",
          before: [
            "先用安装脚本在 Docker Desktop、OrbStack 或 Podman 里起 Gateway 和万象,再装 pkg。",
            "语音要从源码在本机构建 SenseVoice 镜像。",
            "pkg 没有签名,第一次打开要在「隐私与安全性」里放行。",
          ],
          primary: { text: "在 macOS 上安装拼说", href: "/user-guide/macos-install/" },
          secondary: { text: "项目仓库", href: "@repo" },
        },
      },
      stageTitle: "装完你会得到这些部件",
      absent: "mini 没有",
      added: "完整版多出的",
      flowLabel: "一次打字经过的部件",
      nodes: {
        app: { title: "应用", text: "你打字的地方" },
        frontend: { title: "前端", text: "fcitx5、IBus、Windows TSF 或 macOS InputMethodKit,在你的机器上运行" },
        helper: { title: "界面辅助进程", text: "画候选卡、语音面板和选择卡(原型)" },
        gateway: { title: "Gateway", text: "前端只连它:路由、健康检查、超时降级" },
        wanxiang: { title: "万象拼音", text: "拼音后端,librime 加万象方案,放在容器里" },
        pinyinMore: { title: "更多拼音引擎", text: "同时给候选,由 Gateway 融合成一份(只用假后端验证过)" },
        voice: { title: "语音引擎", text: "Qwen3-ASR、Fun-ASR、SenseVoice、Azure Speech 等同时识别" },
      },
      summaryMini: "拼说mini 是最短的一条路径:前端经 Gateway 连万象,只出拼音候选,用输入法框架自带的候选窗。它和完整版走同一套协议,以后要加语音,不用换前端。",
      summaryFull: "完整版在同一条路径上多了三块:界面辅助进程、更多拼音引擎和语音引擎。拼音和语音共用一个输入会话。",
      detailsSummary: "想看逐项差异",
      tableCaption: "逐项对照",
      tableHead: ["", "拼说mini", "完整版"],
      rows: [
        ["做什么", "只做拼音", "拼音和语音共用一个会话"],
        ["拼音引擎", "默认只接万象一个后端,也可以换成雾凇、白霜、青简或 libime", "多个后端同时给候选,融合成一份(只用假后端验证过)"],
        ["语音", "没有", "多个引擎同时识别,一致就合并,不一致就出选择卡"],
        ["候选窗", "输入法框架自带的候选窗,没有界面辅助进程", "界面辅助进程画候选卡、语音面板和选择卡(原型)"],
        ["平台", "Linux(fcitx5 5.1.9 以上、IBus)、Windows(TSF)、macOS", "Linux(fcitx5、IBus)、macOS(拼音和语音);Windows 只有拼音"],
        ["安装包", "pinshuo-mini-fcitx5、pinshuo-mini-ibus(COPR、PPA、APT、AUR、RPM/DEB、一键脚本)、Windows 安装器、macOS zip", "按 common、pinyin、voice 拆分,另有 pinshuo-ui 和 pinshuo-services(COPR、PPA、APT、RPM/DEB、一键脚本)、Windows 安装器和 macOS pkg"],
        ["成熟度", `v${MINI_VERSION} 正式版已发布(实机打字仍在持续扩大桌面覆盖)`, `v${FULL_VERSION} 正式版已发布,端到端在 Linux 上;多引擎融合只用假后端验证过`],
      ],
      shared: "两者都是 Apache-2.0,都用万象的方案和词库。拼说mini 不会让拼音候选更准,它只是更短、更容易试。",
      links: [
        { text: "怎么选", href: "/compare/choose/" },
        { text: "对比总览", href: "/compare/" },
      ],
    },
    indexTitle: "从哪里读起",
    index: [
      { title: "下载与安装", text: "各平台的安装包、校验方法、安装步骤,以及各后端怎么准备。", href: "/download/" },
      { title: "产品概览", text: "拼说是什么,由哪些部分组成,以及目前做到哪一步。", href: "/product-overview/" },
      { title: "架构总览", text: "前端、界面辅助进程、Gateway 和后端怎样连在一起。", href: "/architecture/overview/" },
      { title: "使用指南", text: "引擎部署、词表、记录中心、命令行和排错。先从语音引擎与部署看起。", href: "/user-guide/speech-engines/" },
      { title: "排错", text: "打不出字、引擎没起来时从这里查。", href: "/user-guide/troubleshooting/" },
      { title: "多引擎语音", text: "说话时几个引擎同时识别,一致就合并,不一致就让你选。", href: "/architecture/multi-engine-speech/" },
      { title: "协议与契约", text: "client、engine、ui、ingest 四份契约的范围和演进规则。", href: "/architecture/protocols/" },
      { title: "决策记录", text: "为什么是原生前端加容器后端,为什么是 gRPC。", href: "/decisions/" },
      { title: "常见问题", text: "现在能用到什么程度、支持哪些平台、数据去哪里。", href: "/faq/" },
    ],
    sourceText: "源码、问题反馈和最新状态在",
    sourceLink: "项目仓库",
    licence: "Apache-2.0",
    mobileBar: { label: "站点选项", blog: "博客", blogHref: "/blog/", language: "English", languageHref: "/en-US/", languageLang: "en-US" },
    statusChip: `完整版 v${FULL_VERSION} · 拼说mini v${MINI_VERSION} · 多平台正式发行版已上线`,
  },
  "en-US": {
    lang: "en-US",
    titleParts: ["Pin", "shuo"],
    titleLabel: "Pinshuo",
    eyebrow: "Pinyin and voice input, with several engines",
    deck: "Several engines listen at once.| You decide who| gets the last word.",
    lede: "Pinyin and voice share one input session. Pinshuo asks the engines you choose at the same time and puts the most likely result first. Swap engines, or add your own.",
    pillars: [
      { text: "Multi-engine choice", href: "#ph-prefer-title" },
      { text: "Voice", href: "#ph-voice-title" },
      { text: "Extensible", href: "#ph-engines-title" },
    ],
    platformNote: "Voice works on Linux. macOS has it from v0.20.0, not yet tried with a real microphone. Windows has pinyin only.",
    primary: { text: "Download and Install", href: "/en-US/download/" },
    secondary: { text: "See how it works", href: "#ph-prefer-title" },
    tryDemo: { text: "Online demo", href: DEMO_URL },
    heroAlt: "A speech bubble cut along a jigsaw seam into two halves sliding together: the orange half made of type blocks and a pinyin stroke, the teal half of vertical sound-wave bars.",
    demo: {
      title: "Ask together, answer together,| pick the best.",
      body: "Pinyin and voice share one input session and one idea: do not bet on a single engine. Let them all work and report at the same time, and let the Gateway compare and choose the best one.",
      steps: [
        { title: "Ask together", text: "Every keystroke and every recording goes to all the selected engines at once." },
        { title: "Report together", text: "Each engine gives its own candidates or transcript. A slow or disconnected one drops out; the rest carry on." },
        { title: "Pick", text: "Pinyin is ranked by whole-input coverage, majority agreement and rank fusion. Voice is normalised: if it agrees it commits, if not a selection card appears." },
      ],
      partPinyin: "Pinyin: the candidate card",
      partVoice: "Voice: the multi-engine panel",
      replay: "Replay",
      enginesLabel: "Engines taking part (click to toggle)",
      themeTitle: "Candidate card theme",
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
      themeNote: "In this demo a theme applies only to the candidate card, and the voice panel stays dark. In the program, the voice panel follows the theme in the versions after 0.20.0.",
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
    evidence: {
      title: "Pinyin experiment: what fusing engines gains over one engine",
      items: [
        { value: "+12.0", label: "points: first-page (top 5) hit rate above the strongest single engine (Wanxiang)" },
        { value: "60.4%", label: "top-3 weighted score, ranked first; the strongest single engine scores 56.0%" },
        { value: "53.5%", label: "top-1 accuracy; the strongest single engine has 54.1%, so level or slightly lower" },
      ],
      note: "35,000 fixed sentences and 10 engines; every system sees the same inputs and answers. The numbers can be recomputed from the raw answers in the repository.",
      link: { text: "Read the experiment report", href: "/en-US/research/fusion-voting/" },
    },
    voice: {
      title: "Several speech engines,| listening together.",
      body: "Speak and your audio goes to the engines you chose. If one is slow or drops, only that path steps out and the rest carry on.",
      facts: [
        { term: "Agree, and it commits", text: "When results match after normalising (ignoring punctuation, whitespace, case and homophones), they are merged and committed." },
        { term: "Differ, and you pick", text: "A selection card appears. When the countdown ends, the highlighted result is used; it pauses while the pointer or focus is on the card, and you can pick none." },
        { term: "Where it listens", text: "Qwen3-ASR, Fun-ASR-Nano and SenseVoice run on your own CPU, as does the experimental tinyasr. Azure Speech and Azure Live need the network and upload the recording." },
        { term: "Hotwords and corrections", text: "The word lists do not belong to any engine. The Gateway applies them locally, then hands them to the backends that can use them, so they carry over when you change engines." },
      ],
      caveat: "Voice is end to end on Linux. macOS has one local engine, SenseVoice, not yet tried with a real microphone; the Windows frontend has no voice. Qwen3-ASR is tested at the protocol layer only.",
      link: { text: "How multi-engine voice works", href: "/en-US/architecture/multi-engine-speech/" },
    },
    extend: {
      stepsTitle: "Adding an engine",
      steps: [
        { title: "Start an engine container", text: "Implement the engine contract; run it on this machine, on your LAN or remote." },
        { title: "Let the Gateway find it", text: "Put its socket in the discovery directory and the Gateway registers it; or write a `[[backend]]` entry by hand." },
        { title: "Set the order", text: "The order in `pinyin_engines` and `speech_engines` is the priority; left out, it follows the priority each engine declares." },
        { title: "Switch it on and off", text: "Pinyin engines can be turned off for a while in the settings panel, from the next composition, with no restart." },
      ],
      also: "Also yours to adjust: hotwords and voice corrections. The candidate card has five built-in themes, each with a matched light and dark, and the settings panel can search the theme site and install more.",
      caveat: "Pinshuo mini connects only Wanxiang for pinyin by default; further engines need their data prepared and registered by you.",
      links: [
        { text: "Protocols and contracts", href: "/en-US/architecture/protocols/" },
        { text: "How to swap an engine", href: "/en-US/compare/engine-swap/" },
      ],
    },
    pinyinLanes: PINYIN_LANES({ wanxiang: "Wanxiang", a: "Example engine A", b: "Example engine B" }, { a: "A", b: "B" }),
    pinyinTotal: 11,
    voiceLanes: VOICE_LANES({ qwen: "Qwen3", funasr: "Fun-ASR", sensevoice: "SenseVoice", azure: "Azure" }),
    enginesTitle: "Choose your engines,| or add your own.",
    enginesBody:
      "Each engine is a container, on this machine, on the LAN or remote. The Gateway registers them, discovers what they can do and checks their health. Adding an engine means a new container, and then letting the Gateway find it.",
    enginesAlt: "A wooden type-case rack with five identical square drawers, one half pulled out and being swapped by a lever.",
    rosterTitle: "The engines plugged in today",
    rosterPinyin: "Pinyin",
    rosterVoice: "Voice",
    rosterPriority: "Priority",
    rosterNew: { title: "Your engine", text: "A new container the Gateway can find" },
    roster: [
      { id: "wanxiang", name: "Wanxiang", badge: "万", desc: "Rime engine, Wanxiang schema", tag: "open source", pinyin: 1 },
      { id: "qwen", name: "Qwen3-ASR", badge: "Q", desc: "ONNX model", tag: "local CPU", speech: 5 },
      { id: "funasr", name: "Fun-ASR-Nano", badge: "F", desc: "sherpa-onnx", tag: "local CPU", speech: 4 },
      { id: "sensevoice", name: "SenseVoice", badge: "S", desc: "Local speech recognition", tag: "local CPU", speech: 3 },
      { id: "azure", name: "Azure Speech", badge: "A", desc: "Streaming recognition", tag: "audio goes to the cloud", speech: 1 },
      { id: "azurelive", name: "Azure Live", badge: "L", desc: "gpt-live-transcribe, realtime", tag: "audio goes to the cloud", speech: 2 },
      { id: "tinyasr", name: "tinyasr", badge: "T", desc: "Experimental, build it yourself", tag: "local CPU", speech: 6 },
    ],
    ledgerCaption: "How far it is verified, as it is",
    ledgerHead: ["Subject", "Scope", "How far it is verified"],
    ledger: [
      ["Fusing several pinyin engines", "Gateway", "Verified with fake backends and unit tests; never tested with several real pinyin engines"],
      ["Qwen3-ASR", "Voice", "Tested at the protocol layer only"],
      ["macOS frontend", "Pinyin", "On a real Mac only typing pinyin in TextEdit was checked; the rest of the acceptance list has not run"],
      ["macOS voice", "Voice", "Tested with synthesized audio only, never with a real microphone (decision 0085, Proposed)"],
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
      "A Windows pinyin frontend (a thin TSF DLL plus a proxy process, with the UI helper)",
      "A macOS frontend with pinyin and voice (InputMethodKit, with the UI helper)",
      "Event export, the collector and the records center",
      "Pinyin on Linux without containers, and a Gateway on another machine of the LAN",
    ],
    todoTitle: "Not done",
    todo: ["The remaining macOS acceptance, signing and notarization", "Voice on Windows", "The Reducer"],
    cta: {
      title: "Get Pinshuo",
      text: `Both Pinshuo mini (v${MINI_VERSION}) and the full version (v${FULL_VERSION}) now have official releases on GitHub Releases and multiple package platforms. GitHub Releases also lists non-official pre-releases and test tags—pick the Latest official release.`,
      packages: [
        { title: `Pinshuo mini (v${MINI_VERSION})`, text: "Pinyin only, ready to try. Linux packages on Fedora COPR, Ubuntu PPA, signed APT repo, AUR, RPM/DEB and a one-command script; Windows x86_64 installer; macOS universal zip." },
        { title: `Full version (v${FULL_VERSION})`, text: "Linux fcitx5/IBus (common, pinyin, voice) and pinshuo-ui via RPM/DEB, COPR, PPA, APT, AUR and install script; Windows x86_64 installer and zip; macOS universal pkg." },
        { title: "Containers & release channels", text: "Gateway, Wanxiang and speech backend images are on ghcr.io/pinshuo-org/. On GitHub Releases, distinguish Latest official releases from pre-release or test tags." },
      ],
      download: "Full version download guide",
      miniInstall: "Pinshuo mini install guide",
      miniHref: "/en-US/mini-install/",
      releases: "Full Releases",
      miniReleases: "mini Releases",
    },
    installGuide: {
      title: "Which to install: Pinshuo mini or the full version",
      lead: "Answer two questions to get the version to install and how to install it.",
      needLabel: "What do you want to do with Pinshuo?",
      mini: { name: "Pinyin only", hint: "Install Pinshuo mini: the shortest path, a good first try" },
      full: { name: "Pinyin and voice", hint: "Install the full version: several engines listen and answer at once" },
      osLabel: "Which system do you use?",
      os: { linux: "Linux", windows: "Windows", mac: "macOS" },
      osDetected: "Picked from your browser. Change it if it is wrong.",
      resultLabel: "The version to install",
      commandLabel: "Run in a terminal",
      copy: "Copy command",
      copied: "Copied",
      beforeTitle: "Before you install",
      results: {
        "mini-linux": {
          title: "Install Pinshuo mini",
          version: `v${MINI_VERSION}`,
          why: "Pinyin only. One command installs the frontend, the Gateway and the Wanxiang backend together.",
          before: [
            "You need rootless podman (or docker); the backend runs in a container.",
            "fcitx5 must be 5.1.9 or later; the 5.1.7 in Ubuntu 24.04 LTS is not enough.",
            "The script does not restart your input method: after installing, reload fcitx5 or IBus and add Pinshuo mini to the input method list.",
          ],
          primary: { text: "Pinshuo mini install guide", href: "/en-US/mini-install/" },
          secondary: { text: "Manual install (COPR, PPA, APT, AUR)", href: "/en-US/mini-install/#manual-install" },
        },
        "mini-windows": {
          title: "Install Pinshuo mini",
          version: `v${MINI_VERSION}`,
          why: "Pinyin only. A Windows installer sets up the frontend.",
          before: [
            "There is no one-command script: start the Gateway and the Wanxiang backend yourself with deploy/compose.tcp.yaml from the repository.",
            "Port forwarding for podman and docker on Windows is not verified yet.",
            "Only an x86_64 installer is published.",
          ],
          primary: { text: "Pinshuo mini on Windows", href: "/en-US/mini-install/#windows" },
          secondary: { text: "Get the installer from the releases page", href: "@mini-releases" },
        },
        "full-linux": {
          title: "Install the full version",
          version: `v${FULL_VERSION}`,
          why: "Pinyin and voice share one input session, and several engines listen and answer at once.",
          before: [
            "This command installs the frontend (with the voice package and the UI helper), the Gateway and the Wanxiang pinyin backend.",
            "Voice backends are not in the script: SenseVoice, Fun-ASR and Qwen3-ASR need model files and Azure needs credentials, so prepare them separately.",
            "The UI helper brings Qt along, so the package is large.",
          ],
          primary: { text: "Full version download and install", href: "/en-US/download/" },
          secondary: { text: "Deployment and configuration (voice backends)", href: "/en-US/architecture/deployment/" },
        },
        "full-windows": {
          title: "The full version on Windows is pinyin only",
          version: `v${FULL_VERSION}`,
          why: "There is no voice on Windows yet. The full version's Windows frontend is pinyin only, with the candidate card and floating toolbar drawn by the UI helper.",
          before: [
            "For voice: change the system above to Linux.",
            "To type pinyin on Windows: Pinshuo mini is also pinyin only, and you can install that instead.",
          ],
          primary: { text: "Pinyin only: pick Pinshuo mini", switchTo: "mini" },
          secondary: { text: "Full version install on Windows", href: "/en-US/download/#install-the-windows-frontend" },
        },
        "mini-mac": {
          title: "Install Pinshuo mini",
          version: `v${MINI_VERSION}`,
          why: "Pinyin only. There is a macOS version from 0.6.0; the download holds the input method, and the services run in containers.",
          before: [
            "You need a container runtime (Docker Desktop, OrbStack, Colima or Podman) and Git.",
            "The app has no Developer ID signature or notarization, so you remove the quarantine mark yourself.",
            "Chinese was typed with it on one arm64 Mac; candidate selection, paging and several applications were not checked.",
          ],
          primary: { text: "Pinshuo mini on macOS", href: "/en-US/mini-install/#macos" },
          secondary: { text: "Download from releases", href: "@mini-releases" },
        },
        "full-mac": {
          title: "The full version on macOS: pinyin and voice, partly checked",
          version: `v${FULL_VERSION}`,
          why: "Voice and the UI helper are there from v0.20.0. On a real Mac only pinyin typing was checked; voice has not been tried with a real microphone.",
          before: [
            "First start the Gateway and Wanxiang with the setup script in Docker Desktop, OrbStack or Podman, then install the pkg.",
            "Voice needs a SenseVoice image built from source on the Mac.",
            "The pkg is unsigned, so allow it under Privacy & Security the first time.",
          ],
          primary: { text: "Install Pinshuo on macOS", href: "/en-US/user-guide/macos-install/" },
          secondary: { text: "Project repository", href: "@repo" },
        },
      },
      stageTitle: "The parts you get once it is installed",
      absent: "not in mini",
      added: "added in the full version",
      flowLabel: "The parts one keystroke passes through",
      nodes: {
        app: { title: "App", text: "Where you type" },
        frontend: { title: "Frontend", text: "fcitx5, IBus, Windows TSF or macOS InputMethodKit, running on your machine" },
        helper: { title: "UI helper", text: "Draws candidate cards, the voice panel and the selection card (prototype)" },
        gateway: { title: "Gateway", text: "The only thing the frontend talks to: routing, health checks, timeout fallback" },
        wanxiang: { title: "Wanxiang pinyin", text: "A pinyin backend: librime plus the Wanxiang schema, in a container" },
        pinyinMore: { title: "More pinyin engines", text: "Offer candidates at the same time; the Gateway fuses them into one (tested only with fake backends)" },
        voice: { title: "Voice engines", text: "Qwen3-ASR, Fun-ASR, SenseVoice and Azure Speech recognise at once" },
      },
      summaryMini: "Pinshuo mini is the shortest path: the frontend reaches Wanxiang through the Gateway, offers pinyin candidates only, and uses the input framework's own candidate window. It speaks the same protocol as the full version, so adding voice later does not mean changing the frontend.",
      summaryFull: "The full version adds three parts on the same path: the UI helper, more pinyin engines and voice engines. Pinyin and voice share one input session.",
      detailsSummary: "See the differences item by item",
      tableCaption: "Side by side",
      tableHead: ["", "Pinshuo mini", "Full version"],
      rows: [
        ["What it does", "Pinyin only", "Pinyin and voice in one session"],
        ["Pinyin engines", "Wanxiang as the one default backend; it can be swapped for Rime Ice, Rime Frost, Qingjian or libime", "Several backends offer candidates at once, fused into one (tested only with fake backends)"],
        ["Voice", "None", "Several engines recognise at once; merged when they agree, a selection card when they do not"],
        ["Candidate window", "The input framework's own window; no UI helper", "The UI helper draws candidate cards, the voice panel and the selection card (prototype)"],
        ["Platforms", "Linux (fcitx5 5.1.9 or later, IBus), Windows (TSF), macOS", "Linux (fcitx5, IBus) and macOS (pinyin and voice); Windows is pinyin only"],
        ["Packages", "pinshuo-mini-fcitx5, pinshuo-mini-ibus (COPR, PPA, APT, AUR, RPM/DEB, one-command script), Windows installer, macOS zip", "Split into common, pinyin and voice, plus pinshuo-ui and pinshuo-services (COPR, PPA, APT, RPM/DEB, script), a Windows installer and a macOS pkg"],
        ["Maturity", `v${MINI_VERSION} official release is out (expanding real-desktop testing)`, `v${FULL_VERSION} official release is out; end to end on Linux; multi-engine fusion tested only with fake backends`],
      ],
      shared: "Both are Apache-2.0 and both use Wanxiang's schema and dictionary. Pinshuo mini does not make pinyin candidates more accurate; it is shorter and easier to try.",
      links: [
        { text: "Which to choose", href: "/en-US/compare/choose/" },
        { text: "Comparison overview", href: "/en-US/compare/" },
      ],
    },
    indexTitle: "Where to start reading",
    index: [
      { title: "Download and Install", text: "Packages for each platform, how to verify them, how to install, and how to prepare each backend.", href: "/en-US/download/" },
      { title: "Product Overview", text: "What Pinshuo is, what it is made of, and how far it has got.", href: "/en-US/product-overview/" },
      { title: "Architecture", text: "How the frontend, UI helper, Gateway and engines connect.", href: "/en-US/architecture/overview/" },
      { title: "User guide", text: "Engine deployment, vocabulary, records center, command line and troubleshooting. Starts at speech engines.", href: "/en-US/user-guide/speech-engines/" },
      { title: "Troubleshooting", text: "Where to look when nothing types or an engine does not start.", href: "/en-US/user-guide/troubleshooting/" },
      { title: "Multi-engine voice", text: "Several engines recognise at once; merge when they agree, ask when they do not.", href: "/en-US/architecture/multi-engine-speech/" },
      { title: "Protocols and contracts", text: "The scope and evolution rules of the client, engine, ui and ingest contracts.", href: "/en-US/architecture/protocols/" },
      { title: "Decision records", text: "Why native frontends with container backends, and why gRPC.", href: "/en-US/decisions/" },
      { title: "FAQ", text: "How far it works today, which platforms, where the data goes.", href: "/en-US/faq/" },
    ],
    sourceText: "Source, issues and the latest status are in the ",
    sourceLink: "project repository",
    licence: "Apache-2.0",
    mobileBar: { label: "Site options", blog: "Blog", blogHref: "/en-US/blog/", language: "简体中文", languageHref: "/", languageLang: "zh-CN" },
    statusChip: `Pinshuo v${FULL_VERSION} · Pinshuo mini v${MINI_VERSION} · Multi-platform releases available`,
  },
}
