// Copy for the homepage (src/components/home/Home.astro). One entry per locale; keep both in step.
export type HomeLocale = "zh-CN" | "en-US"

export interface HomeCopy {
  lang: string
  base: string
  titleParts: [string, string]
  titleLabel: string
  deck: string
  lede: string
  primary: { text: string; href: string }
  secondary: { text: string; href: string }
  facts: string[]
  heroAlt: string
  imageNote: string
  sessionTitle: string
  sessionBody: string
  specimenLabel: string
  specimenPinyin: string
  specimenCandidates: string[]
  specimenVoice: string
  specimenNote: string
  enginesTitle: string
  enginesBody: string
  enginesAlt: string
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
  indexTitle: string
  index: { title: string; text: string; href: string }[]
  sourceText: string
  sourceLink: string
  licence: string
}

export const HOME: Record<HomeLocale, HomeCopy> = {
  "zh-CN": {
    lang: "zh-CN",
    base: "",
    titleParts: ["拼", "说"],
    titleLabel: "拼说 Pinshuo",
    deck: "拼音和语音,共用一个输入会话。",
    lede: "前端只连 Gateway。新增一个后端,就是一个新容器,再在 Gateway 配置里登记一行。",
    primary: { text: "产品概览", href: "/product-overview/" },
    secondary: { text: "架构总览", href: "/architecture/overview/" },
    facts: ["Linux:fcitx5 与 IBus", "gRPC + 引擎协议", "Apache-2.0"],
    heroAlt: "一个沿拼图缝切成两半的对话气泡,橙色一半是排字方块与拼音笔画,青色一半是声波竖条,正在合拢。",
    imageNote: "插画由 Codex 生成",
    sessionTitle: "一个会话,两种输入。",
    sessionBody:
      "拼音和语音在同一个输入会话里完成,不用在两种输入方式之间来回切换。按键和语音都从同一个前端进来,走同一个 Gateway,结果上屏的方式也一样。",
    specimenLabel: "示意,非真实截图",
    specimenPinyin: "pinshuo",
    specimenCandidates: ["拼说", "品说", "拼硕"],
    specimenVoice: "语音识别中",
    specimenNote: "候选卡片由独立的界面辅助进程画出;它不可用时,前端退回系统自带的候选窗。",
    enginesTitle: "引擎在后面,可以换。",
    enginesBody:
      "每个引擎一个容器,位置可以在本机、局域网或远端。Gateway 登记它们、发现它们的能力、检查健康、处理超时与降级。语音可以配多个引擎同时识别,结果不一致时出一张选择卡,让你来选。",
    enginesAlt: "一个木质排字柜,五个一模一样的方形抽屉,其中一个半抽出,正被拉杆换下。",
    ledgerCaption: "引擎现状,照实写",
    ledgerHead: ["引擎", "能力", "验证到哪一步"],
    ledger: [
      ["豆包", "拼音、语音", "只用假桥接测过,没有在真实引擎上运行过"],
      ["讯飞", "语音", "只测了协议层"],
      ["Qwen3-ASR", "语音", "只测了协议层"],
      ["Rime 等其他拼音引擎", "拼音", "还没有做"],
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
      "后端登记、能力发现、健康检查、超时与降级",
      "多引擎语音,结果不一致时出选择卡",
      "界面辅助进程原型(KDE Wayland 与 X11)",
    ],
    todoTitle: "还没有做的",
    todo: ["Windows(TSF)与 macOS(InputMethodKit)前端", "Rime 等其他拼音引擎", "Gateway 的外发出口", "Reducer 与下游记录中心"],
    indexTitle: "从哪里读起",
    index: [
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
  },
  "en-US": {
    lang: "en-US",
    base: "/en-US",
    titleParts: ["Pin", "shuo"],
    titleLabel: "Pinshuo",
    deck: "Pinyin and voice, in one input session.",
    lede: "The frontend talks only to the Gateway. A new engine is a new container plus one entry in the Gateway configuration.",
    primary: { text: "Product Overview", href: "/en-US/product-overview/" },
    secondary: { text: "Architecture", href: "/en-US/architecture/overview/" },
    facts: ["Linux: fcitx5 and IBus", "gRPC + engine protocol", "Apache-2.0"],
    heroAlt: "A speech bubble cut along a jigsaw seam into two halves sliding together: the orange half made of type blocks and a pinyin stroke, the teal half of vertical sound-wave bars.",
    imageNote: "Illustration generated with Codex",
    sessionTitle: "One session, two ways in.",
    sessionBody:
      "Pinyin and voice happen in the same input session, so you do not switch between two input methods. Keystrokes and speech enter through the same frontend, go through the same Gateway, and commit text the same way.",
    specimenLabel: "Illustration, not a real screenshot",
    specimenPinyin: "pinshuo",
    specimenCandidates: ["拼说", "品说", "拼硕"],
    specimenVoice: "Listening",
    specimenNote: "The candidate card is drawn by a separate UI helper process. When it is unavailable, the frontend falls back to the system candidate window.",
    enginesTitle: "The engines sit behind it, and they swap.",
    enginesBody:
      "Each engine is a container, on this machine, on the LAN or remote. The Gateway registers them, discovers what they can do, checks their health and handles timeouts and fallback. Several voice engines can recognise at once; when they disagree, a selection card lets you choose.",
    enginesAlt: "A wooden type-case rack with five identical square drawers, one half pulled out and being swapped by a lever.",
    ledgerCaption: "Where the engines stand, as it is",
    ledgerHead: ["Engine", "Capability", "How far it is verified"],
    ledger: [
      ["Doubao", "Pinyin, voice", "Tested only against a fake bridge, never run on the real engine"],
      ["iFlytek", "Voice", "Tested at the protocol layer only"],
      ["Qwen3-ASR", "Voice", "Tested at the protocol layer only"],
      ["Rime and other pinyin engines", "Pinyin", "Not built yet"],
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
      "Backend registry, capability discovery, health checks, timeouts and fallback",
      "Multi-engine voice, with a selection card when results differ",
      "A UI helper prototype (KDE Wayland and X11)",
    ],
    todoTitle: "Not done",
    todo: ["Windows (TSF) and macOS (InputMethodKit) frontends", "Rime and other pinyin engines", "The Gateway's outbound egress", "Reducer and the downstream record centre"],
    indexTitle: "Where to start reading",
    index: [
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
  },
}
