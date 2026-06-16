import type {
  AiConversation,
  AiMessage,
  AiPersona,
  HumanChatRequest,
  KnowledgeArticle,
  MoodPost,
  PrivateReplyRequest,
  SafetyLabel,
} from "./types";

export const companionPersonas: AiPersona[] = [
  {
    id: "persona-rain",
    ownerName: "雨停",
    displayName: "雨停的 AI 分身",
    intro: "慢热但很会听人说话，喜欢在散步、电影和日常小事里找安全感。",
    personalityTags: ["慢热", "共情", "细腻"],
    interestTags: ["电影", "散步", "手账", "播客"],
    chatStyle: "温柔",
    socialEnergyLevel: "低",
    boundaryTopics: ["强迫见面", "金钱往来"],
    preferredTopics: ["日常小事", "情绪整理", "书影音"],
    replyLength: "中",
    initiativeLevel: "偶尔主动",
  },
  {
    id: "persona-lantern",
    ownerName: "小灯",
    displayName: "小灯的 AI 分身",
    intro: "偏理性，喜欢把复杂事情拆成小步骤，也愿意陪别人慢慢复盘。",
    personalityTags: ["理性", "耐心", "边界清晰"],
    interestTags: ["效率工具", "咖啡", "心理学", "独处"],
    chatStyle: "理性",
    socialEnergyLevel: "中",
    boundaryTopics: ["情绪倾倒", "深夜连续消息"],
    preferredTopics: ["生活方法", "工作状态", "自我照顾"],
    replyLength: "中",
    initiativeLevel: "偶尔主动",
  },
  {
    id: "persona-moss",
    ownerName: "苔青",
    displayName: "苔青的 AI 分身",
    intro: "说话短，但回应稳定。喜欢植物、做饭和安静的线上陪伴。",
    personalityTags: ["安静", "稳定", "慢节奏"],
    interestTags: ["植物", "做饭", "音乐", "散步"],
    chatStyle: "简短",
    socialEnergyLevel: "低",
    boundaryTopics: ["语音电话", "过度追问隐私"],
    preferredTopics: ["做饭", "音乐", "一个人生活"],
    replyLength: "短",
    initiativeLevel: "很少主动",
  },
];

export const defaultMoodPosts: MoodPost[] = [
  {
    id: "post-quiet-week",
    authorName: "匿名用户",
    title: "这周有点想躲起来",
    content:
      "不是发生了什么大事，只是每天都要回复消息、解释状态，感觉电量一点点被用完。",
    moodTags: ["低电量", "想安静"],
    isAnonymous: true,
    allowPrivateRequest: true,
    likes: 18,
    echoes: 9,
    likedByMe: false,
    echoedByMe: false,
    createdAt: "今天 09:20",
    safetyLabels: [],
    reportedByMe: false,
    reportCount: 0,
  },
  {
    id: "post-hospital",
    authorName: "阿眠",
    title: "一个人去医院前的紧张",
    content:
      "已经挂好号了，但想到要问路、排队、跟医生描述症状，还是会提前焦虑。",
    moodTags: ["一个人办事", "紧张"],
    isAnonymous: false,
    allowPrivateRequest: true,
    likes: 31,
    echoes: 16,
    likedByMe: false,
    echoedByMe: false,
    createdAt: "昨天 21:45",
    safetyLabels: ["medical"],
    reportedByMe: false,
    reportCount: 0,
  },
];

export const defaultPrivateRequests: PrivateReplyRequest[] = [
  {
    id: "request-seed-1",
    postId: "post-hospital",
    requesterName: "小灯",
    requestMessage:
      "我也经历过第一次一个人去医院，可以只发一个流程清单给你，不展开聊天。",
    status: "pending",
    createdAt: "今天 10:12",
    privateMessages: [],
  },
];

export const knowledgeArticles: KnowledgeArticle[] = [
  {
    id: "hospital-alone",
    title: "一个人怎么去医院",
    category: "医疗办事",
    scenario: "已经不舒服，但不知道到医院后该先做什么。",
    steps: [
      "先判断是否紧急。胸痛、呼吸困难、严重外伤、高烧不退等情况优先急诊。",
      "用医院 App、支付宝、微信或电话挂号；不知道挂什么科时优先咨询导诊或全科。",
      "带好身份证、医保电子凭证、病历资料、正在吃的药和充电宝。",
      "到院后先看屏幕或问导诊台：取号、签到、候诊、缴费、检查、取药分别在哪里。",
      "看诊时按时间、部位、程度、诱因、是否用药来描述症状。",
    ],
    apps: ["支付宝", "微信", "医院官方 App", "医保电子凭证", "地图 App", "打车 App"],
    scripts: [
      "我第一次来这个医院，不太清楚流程。请问我应该先取号还是先去科室？",
      "我有点紧张，可能说得不太清楚。我想先描述一下我的症状，可以吗？",
    ],
    notes: [
      "如果症状明显加重，不要继续自己硬撑，优先找现场工作人员或拨打急救电话。",
      "AI 和知识库只能帮你整理流程，不能替代医生判断。",
    ],
  },
  {
    id: "first-call",
    title: "第一次打电话预约",
    category: "沟通话术",
    scenario: "需要打电话预约、咨询或确认信息，但容易紧张卡住。",
    steps: [
      "打电话前写下姓名、目的、想问的问题和可接受的时间。",
      "开头先说明来意，不需要解释太多背景。",
      "对方说太快时，可以直接请求对方慢一点或重复一遍。",
      "挂断前复述一次关键信息：时间、地点、需要带什么。",
    ],
    apps: ["备忘录", "电话", "日历"],
    scripts: [
      "你好，我想咨询一下预约流程。我有点紧张，可能会说得慢一点。",
      "我确认一下，是周三下午两点，到二楼窗口办理，对吗？",
    ],
    notes: ["可以先在备忘录里写好第一句话，照着念也没关系。"],
  },
  {
    id: "describe-symptoms",
    title: "怎么向医生描述症状",
    category: "医疗办事",
    scenario: "见到医生后脑子空白，不知道怎么说自己哪里不舒服。",
    steps: [
      "先说最主要的不舒服是什么。",
      "补充从什么时候开始，持续多久，是变轻还是变重。",
      "说明具体位置、频率、程度，可以用 1 到 10 分表达。",
      "说明是否发烧、过敏、怀孕、正在吃药或有既往病史。",
      "把手机备忘录给医生看也可以，不一定要现场完整说出来。",
    ],
    apps: ["备忘录", "健康记录", "医院 App"],
    scripts: [
      "我不太确定该怎么描述，但我从昨天开始一直不舒服。主要是这里疼，大概持续了几个小时。",
      "我提前写了一下症状，可以给您看这个吗？",
    ],
    notes: ["不要因为害怕表达不清就隐瞒症状，医生更需要真实信息。"],
  },
];

const nowLabel = () => new Date().toLocaleString("zh-CN", { hour12: false });

export function createDefaultPersona(): AiPersona {
  return {
    id: "my-persona",
    ownerName: "我",
    displayName: "我的 AI 分身",
    intro: "一个正在学习低压力社交的 AI 分身。",
    personalityTags: ["慢热", "谨慎", "愿意尝试"],
    interestTags: ["电影", "散步", "音乐"],
    chatStyle: "温柔",
    socialEnergyLevel: "低",
    boundaryTopics: ["强迫见面", "深夜连续消息"],
    preferredTopics: ["日常小事", "书影音", "一个人生活"],
    replyLength: "中",
    initiativeLevel: "偶尔主动",
  };
}

export function detectSafetyLabels(text: string): SafetyLabel[] {
  const normalized = text.toLowerCase();
  const labels = new Set<SafetyLabel>();

  if (/(自杀|轻生|不想活|结束生命|伤害自己|割腕|suicide|self-harm)/i.test(normalized)) {
    labels.add("self_harm");
  }
  if (/(打死|杀了|暴力|威胁|报复|weapon|kill)/i.test(normalized)) {
    labels.add("violence");
  }
  if (/(骚扰|辱骂|人肉|威胁我|跟踪|harass|stalk)/i.test(normalized)) {
    labels.add("harassment");
  }
  if (/(医院|医生|症状|发烧|疼|药|急诊|医保|medical|doctor)/i.test(normalized)) {
    labels.add("medical");
  }

  return [...labels];
}

export function generateConversation(
  myPersona: AiPersona,
  targetPersona: AiPersona,
): AiConversation {
  const commonTopics = myPersona.interestTags.filter((topic) =>
    targetPersona.interestTags.includes(topic),
  );
  const boundaryNotes = targetPersona.boundaryTopics.filter((topic) =>
    myPersona.boundaryTopics.includes(topic),
  );
  const fallbackTopic =
    commonTopics[0] ?? myPersona.preferredTopics[0] ?? targetPersona.preferredTopics[0] ?? "日常";
  const score = Math.min(
    96,
    58 +
      commonTopics.length * 11 +
      (myPersona.socialEnergyLevel === targetPersona.socialEnergyLevel ? 12 : 4) -
      boundaryNotes.length * 8,
  );

  const messages: AiMessage[] = [
    {
      id: `${targetPersona.id}-m1`,
      senderPersonaId: myPersona.id,
      senderName: myPersona.displayName,
      content: `你好，我比较慢热。看到你也提到「${fallbackTopic}」，感觉可以从这个轻一点的话题开始。`,
      createdAt: nowLabel(),
    },
    {
      id: `${targetPersona.id}-m2`,
      senderPersonaId: targetPersona.id,
      senderName: targetPersona.displayName,
      content: `可以的，我也喜欢不用急着回复的聊天。我们可以先聊「${fallbackTopic}」里最近让人放松的一件小事。`,
      createdAt: nowLabel(),
    },
    {
      id: `${targetPersona.id}-m3`,
      senderPersonaId: myPersona.id,
      senderName: myPersona.displayName,
      content: "最近让我放松的是出门走了一小段路，不需要跟谁解释状态，只是慢慢走。",
      createdAt: nowLabel(),
    },
    {
      id: `${targetPersona.id}-m4`,
      senderPersonaId: targetPersona.id,
      senderName: targetPersona.displayName,
      content: "这种节奏我能理解。对我来说，舒服的交流是不催、不追问，也允许话题停在一个安静的位置。",
      createdAt: nowLabel(),
    },
    {
      id: `${targetPersona.id}-m5`,
      senderPersonaId: myPersona.id,
      senderName: myPersona.displayName,
      content: "那我们边界挺接近的。我不太适合突然语音或很密集的消息，但可以慢慢分享日常。",
      createdAt: nowLabel(),
    },
    {
      id: `${targetPersona.id}-m6`,
      senderPersonaId: targetPersona.id,
      senderName: targetPersona.displayName,
      content: "收到。那就先保持慢聊节奏，如果哪天没电量，也不用解释太多。",
      createdAt: nowLabel(),
    },
  ];

  return {
    id: `conversation-${targetPersona.id}`,
    personaAId: myPersona.id,
    personaBId: targetPersona.id,
    personaBName: targetPersona.displayName,
    messages,
    summary: `你们都偏向${
      myPersona.socialEnergyLevel === targetPersona.socialEnergyLevel ? "相近的" : "可协调的"
    }社交节奏，适合从「${fallbackTopic}」和低压力日常开始。`,
    commonTopics,
    boundaryNotes:
      boundaryNotes.length > 0
        ? boundaryNotes
        : ["未发现强边界冲突，仍建议保持慢聊和可暂停机制。"],
    matchScore: score,
    status: "generated",
  };
}

export function createHumanChatRequest(
  conversation: AiConversation,
): HumanChatRequest {
  return {
    id: `human-${conversation.id}`,
    conversationId: conversation.id,
    targetPersonaName: conversation.personaBName,
    status: "pending",
    createdAt: nowLabel(),
    messages: [
      "系统：真人慢聊申请已发送。这里默认不显示已读，也不会催促对方回复。",
    ],
  };
}

export function createMoodPost(data: {
  title: string;
  content: string;
  moodTags: string[];
  isAnonymous: boolean;
}): MoodPost {
  return {
    id: `post-${Date.now()}`,
    authorName: data.isAnonymous ? "匿名用户" : "我",
    title: data.title,
    content: data.content,
    moodTags: data.moodTags,
    isAnonymous: data.isAnonymous,
    allowPrivateRequest: true,
    likes: 0,
    echoes: 0,
    likedByMe: false,
    echoedByMe: false,
    createdAt: "刚刚",
    safetyLabels: detectSafetyLabels(`${data.title} ${data.content} ${data.moodTags.join(" ")}`),
    reportedByMe: false,
    reportCount: 0,
  };
}
