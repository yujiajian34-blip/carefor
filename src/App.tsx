import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronRight,
  CircleGauge,
  Clipboard,
  Database,
  Heart,
  Home,
  MessageCircle,
  Moon,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  UserRoundCog,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import {
  companionPersonas,
  createHumanChatRequest,
  createMoodPost,
  detectSafetyLabels,
  generateConversation,
  knowledgeArticles,
} from "./mockData";
import {
  clearStoredData,
  loadConversations,
  loadHumanRequests,
  loadMoodPosts,
  loadPersona,
  loadPrivateRequests,
  saveConversations,
  saveHumanRequests,
  saveMoodPosts,
  savePersona,
  savePrivateRequests,
} from "./storage";
import type {
  AiConversation,
  AiPersona,
  ChatStyle,
  HumanChatRequest,
  MoodPost,
  PrivateReplyRequest,
  SafetyLabel,
  SocialEnergy,
  ViewId,
} from "./types";

const navItems: Array<{ id: ViewId; label: string; icon: typeof Home }> = [
  { id: "home", label: "首页", icon: Home },
  { id: "persona", label: "AI 分身", icon: UserRoundCog },
  { id: "ai-chat", label: "AI 互聊", icon: MessageCircle },
  { id: "match", label: "匹配摘要", icon: Sparkles },
  { id: "slow-chat", label: "慢聊", icon: Moon },
  { id: "mood", label: "心事墙", icon: Heart },
  { id: "knowledge", label: "知识库", icon: BookOpen },
  { id: "privacy", label: "隐私与安全", icon: ShieldCheck },
];

const safetyText: Record<SafetyLabel, string> = {
  self_harm: "可能涉及自伤风险",
  violence: "可能涉及暴力风险",
  harassment: "可能涉及骚扰风险",
  medical: "可能涉及医疗信息",
};

const splitTags = (value: string) =>
  value
    .split(/[，,、\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);

function App() {
  const [activeView, setActiveView] = useState<ViewId>("home");
  const [persona, setPersona] = useState<AiPersona>(() => loadPersona());
  const [conversations, setConversations] = useState<AiConversation[]>(() =>
    loadConversations(),
  );
  const [moodPosts, setMoodPosts] = useState<MoodPost[]>(() => loadMoodPosts());
  const [privateRequests, setPrivateRequests] = useState<PrivateReplyRequest[]>(() =>
    loadPrivateRequests(),
  );
  const [humanRequests, setHumanRequests] = useState<HumanChatRequest[]>(() =>
    loadHumanRequests(),
  );
  const [notice, setNotice] = useState("本页面是 GitHub Pages 静态 Demo，数据仅保存在当前浏览器。");

  const bestConversation = useMemo(
    () => [...conversations].sort((a, b) => b.matchScore - a.matchScore)[0],
    [conversations],
  );
  const pendingPrivateRequests = privateRequests.filter(
    (request) => request.status === "pending",
  );
  const riskPostCount = moodPosts.filter((post) => post.safetyLabels.length > 0).length;

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(
      () => setNotice("本页面是 GitHub Pages 静态 Demo，数据仅保存在当前浏览器。"),
      3600,
    );
  }

  function updatePersona(nextPersona: AiPersona) {
    setPersona(nextPersona);
    savePersona(nextPersona);
  }

  function updateConversations(nextConversations: AiConversation[]) {
    setConversations(nextConversations);
    saveConversations(nextConversations);
  }

  function updateMoodPosts(nextPosts: MoodPost[]) {
    setMoodPosts(nextPosts);
    saveMoodPosts(nextPosts);
  }

  function updatePrivateRequests(nextRequests: PrivateReplyRequest[]) {
    setPrivateRequests(nextRequests);
    savePrivateRequests(nextRequests);
  }

  function updateHumanRequests(nextRequests: HumanChatRequest[]) {
    setHumanRequests(nextRequests);
    saveHumanRequests(nextRequests);
  }

  function generateAllConversations() {
    const nextConversations = companionPersonas.map((target) =>
      generateConversation(persona, target),
    );
    updateConversations(nextConversations);
    setActiveView("ai-chat");
    flash("已生成 3 组模拟 AI 互聊。");
  }

  function requestHumanChat(conversation: AiConversation) {
    const exists = humanRequests.some(
      (request) => request.conversationId === conversation.id,
    );
    const nextRequests = exists
      ? humanRequests.map((request) =>
          request.conversationId === conversation.id
            ? { ...request, status: "pending" as const }
            : request,
        )
      : [...humanRequests, createHumanChatRequest(conversation)];

    updateHumanRequests(nextRequests);
    updateConversations(
      conversations.map((item) =>
        item.id === conversation.id ? { ...item, status: "requested" } : item,
      ),
    );
    setActiveView("slow-chat");
    flash("已创建慢聊申请。真实产品中需要双方同意后才会开启。");
  }

  function skipConversation(conversationId: string) {
    updateConversations(
      conversations.map((item) =>
        item.id === conversationId ? { ...item, status: "skipped" } : item,
      ),
    );
    flash("已跳过该匹配。");
  }

  function toggleMoodReaction(postId: string, type: "like" | "echo") {
    updateMoodPosts(
      moodPosts.map((post) => {
        if (post.id !== postId) return post;
        if (type === "like") {
          const likedByMe = !post.likedByMe;
          return {
            ...post,
            likedByMe,
            likes: Math.max(0, post.likes + (likedByMe ? 1 : -1)),
          };
        }

        const echoedByMe = !post.echoedByMe;
        return {
          ...post,
          echoedByMe,
          echoes: Math.max(0, post.echoes + (echoedByMe ? 1 : -1)),
        };
      }),
    );
  }

  function reportMoodPost(postId: string) {
    updateMoodPosts(
      moodPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              reportedByMe: true,
              reportCount: post.reportedByMe ? post.reportCount : post.reportCount + 1,
            }
          : post,
      ),
    );
    flash("已记录举报。真实产品中会进入审核后台。");
  }

  function submitPrivateRequest(postId: string, message: string) {
    const nextRequest: PrivateReplyRequest = {
      id: `request-${Date.now()}`,
      postId,
      requesterName: "我",
      requestMessage: message,
      status: "pending",
      createdAt: "刚刚",
      privateMessages: [],
    };
    updatePrivateRequests([nextRequest, ...privateRequests]);
    flash("私密回应申请已发送，作者通过后才会开启 1 对 1。");
  }

  function decidePrivateRequest(requestId: string, status: "accepted" | "rejected") {
    updatePrivateRequests(
      privateRequests.map((request) =>
        request.id === requestId
          ? {
              ...request,
              status,
              privateMessages:
                status === "accepted"
                  ? [
                      request.requestMessage,
                      "作者已通过申请。这里是 1 对 1 私密回应，其他人不可见。",
                    ]
                  : request.privateMessages,
            }
          : request,
      ),
    );
    flash(status === "accepted" ? "已开启私密回应。" : "已拒绝申请。");
  }

  function addPrivateMessage(requestId: string, message: string) {
    updatePrivateRequests(
      privateRequests.map((request) =>
        request.id === requestId
          ? { ...request, privateMessages: [...request.privateMessages, message] }
          : request,
      ),
    );
  }

  function addSlowChatMessage(requestId: string, message: string) {
    updateHumanRequests(
      humanRequests.map((request) =>
        request.id === requestId
          ? { ...request, messages: [...request.messages, `我：${message}`] }
          : request,
      ),
    );
  }

  function polishSlowReply(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return "";
    return `我想慢慢回应一下：${trimmed}。如果你现在不方便，也可以晚点再回。`;
  }

  function resetLocalData() {
    clearStoredData();
    const nextPersona = loadPersona();
    const nextPosts = loadMoodPosts();
    setPersona(nextPersona);
    setConversations([]);
    setMoodPosts(nextPosts);
    setPrivateRequests(loadPrivateRequests());
    setHumanRequests([]);
    flash("已清空当前浏览器里的 Demo 数据。");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">慢</span>
          <div>
            <strong>慢慢认识</strong>
            <small>i 人低压力社交</small>
          </div>
        </div>

        <nav className="nav-list" aria-label="主导航">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={`nav-item ${activeView === item.id ? "active" : ""}`}
                key={item.id}
                onClick={() => setActiveView(item.id)}
                type="button"
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="safety-note">
          <ShieldCheck size={18} />
          <span>默认慢聊，不显示已读，不催回复。AI 内容仅为模拟生成。</span>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">模拟 AI 生成 · GitHub Pages Demo</p>
            <h1>{pageTitle(activeView)}</h1>
          </div>
          <button className="quiet-button" onClick={generateAllConversations} type="button">
            <Sparkles size={17} />
            生成 AI 互聊
          </button>
        </header>

        <div className="notice-bar" role="status">
          <ShieldCheck size={17} />
          <span>{notice}</span>
        </div>

        {activeView === "home" && (
          <HomeView
            bestConversation={bestConversation}
            humanRequests={humanRequests}
            moodPosts={moodPosts}
            pendingPrivateRequests={pendingPrivateRequests.length}
            persona={persona}
            riskPostCount={riskPostCount}
            setActiveView={setActiveView}
          />
        )}
        {activeView === "persona" && (
          <PersonaView persona={persona} updatePersona={updatePersona} />
        )}
        {activeView === "ai-chat" && (
          <AiChatView
            conversations={conversations}
            generateAllConversations={generateAllConversations}
            setActiveView={setActiveView}
          />
        )}
        {activeView === "match" && (
          <MatchView
            conversations={conversations}
            humanRequests={humanRequests}
            requestHumanChat={requestHumanChat}
            skipConversation={skipConversation}
          />
        )}
        {activeView === "slow-chat" && (
          <SlowChatView
            addSlowChatMessage={addSlowChatMessage}
            humanRequests={humanRequests}
            polishSlowReply={polishSlowReply}
          />
        )}
        {activeView === "mood" && (
          <MoodWallView
            addPrivateMessage={addPrivateMessage}
            decidePrivateRequest={decidePrivateRequest}
            moodPosts={moodPosts}
            privateRequests={privateRequests}
            reportMoodPost={reportMoodPost}
            setMoodPosts={updateMoodPosts}
            submitPrivateRequest={submitPrivateRequest}
            toggleMoodReaction={toggleMoodReaction}
          />
        )}
        {activeView === "knowledge" && <KnowledgeView flash={flash} />}
        {activeView === "privacy" && (
          <PrivacyView resetLocalData={resetLocalData} />
        )}
      </main>
    </div>
  );
}

function pageTitle(view: ViewId) {
  return (
    {
      home: "今天可以慢慢来",
      persona: "创建你的 AI 分身",
      "ai-chat": "AI 分身互聊",
      match: "匹配摘要",
      "slow-chat": "真人慢聊",
      mood: "心事墙",
      knowledge: "一个人生活知识库",
      privacy: "隐私与安全",
    } satisfies Record<ViewId, string>
  )[view];
}

function HomeView({
  bestConversation,
  humanRequests,
  moodPosts,
  pendingPrivateRequests,
  persona,
  riskPostCount,
  setActiveView,
}: {
  bestConversation?: AiConversation;
  humanRequests: HumanChatRequest[];
  moodPosts: MoodPost[];
  pendingPrivateRequests: number;
  persona: AiPersona;
  riskPostCount: number;
  setActiveView: (view: ViewId) => void;
}) {
  return (
    <section className="view-stack">
      <div className="demo-warning">
        <AlertTriangle size={18} />
        <span>
          当前是公开 Demo：没有真实账号、没有后端数据库、不会上传你的本地输入。正式上线前需要补充隐私政策、审核后台和用户系统。
        </span>
      </div>

      <div className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">你的社交电量：{persona.socialEnergyLevel}</p>
          <h2>不用急着成为谁，先让 AI 分身替你试探一下。</h2>
          <p>
            当前分身「{persona.displayName}」会保持{persona.chatStyle}语气，
            避开「{persona.boundaryTopics.join("、")}」等边界话题。
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary-button" onClick={() => setActiveView("persona")} type="button">
            <UserRoundCog size={18} />
            调整分身
          </button>
          <button className="secondary-button" onClick={() => setActiveView("ai-chat")} type="button">
            <MessageCircle size={18} />
            查看互聊
          </button>
        </div>
      </div>

      <div className="metric-grid">
        <MetricCard
          icon={CircleGauge}
          label="最高匹配"
          value={bestConversation ? `${bestConversation.matchScore}%` : "待生成"}
          detail={bestConversation?.personaBName ?? "生成 AI 互聊后出现"}
        />
        <MetricCard
          icon={Moon}
          label="慢聊申请"
          value={`${humanRequests.filter((request) => request.status === "pending").length}`}
          detail="只在双方同意后开启真人对话"
        />
        <MetricCard
          icon={Heart}
          label="心事数量"
          value={`${moodPosts.length}`}
          detail={`${pendingPrivateRequests} 条私密回应待处理`}
        />
        <MetricCard
          icon={ShieldCheck}
          label="风险提示"
          value={`${riskPostCount}`}
          detail="仅本地演示，正式产品需人工审核"
        />
      </div>

      <div className="two-column">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">AI 交流摘要</p>
              <h3>下一步建议</h3>
            </div>
            <button className="text-button" onClick={() => setActiveView("match")} type="button">
              去查看 <ChevronRight size={16} />
            </button>
          </div>
          {bestConversation ? (
            <div className="summary-box">
              <strong>{bestConversation.personaBName}</strong>
              <p>{bestConversation.summary}</p>
              <div className="tag-row">
                {bestConversation.commonTopics.length > 0 ? (
                  bestConversation.commonTopics.map((topic) => (
                    <span className="tag" key={topic}>
                      {topic}
                    </span>
                  ))
                ) : (
                  <span className="tag">适合从轻话题开始</span>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              action={() => setActiveView("ai-chat")}
              actionLabel="生成互聊"
              text="还没有 AI 分身互聊记录。"
            />
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">心事墙</p>
              <h3>只共鸣，不公开评论</h3>
            </div>
            <button className="text-button" onClick={() => setActiveView("mood")} type="button">
              去看看 <ChevronRight size={16} />
            </button>
          </div>
          <div className="compact-list">
            {moodPosts.slice(0, 2).map((post) => (
              <article className="compact-post" key={post.id}>
                <strong>{post.title}</strong>
                <p>{post.content}</p>
                <span>
                  {post.likes} 赞 · {post.echoes} 共鸣
                </span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({
  detail,
  icon: Icon,
  label,
  value,
}: {
  detail: string;
  icon: typeof CircleGauge;
  label: string;
  value: string;
}) {
  return (
    <div className="metric-card">
      <Icon size={20} />
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

function PersonaView({
  persona,
  updatePersona,
}: {
  persona: AiPersona;
  updatePersona: (persona: AiPersona) => void;
}) {
  const [form, setForm] = useState({
    displayName: persona.displayName,
    intro: persona.intro,
    personalityTags: persona.personalityTags.join("，"),
    interestTags: persona.interestTags.join("，"),
    preferredTopics: persona.preferredTopics.join("，"),
    boundaryTopics: persona.boundaryTopics.join("，"),
    chatStyle: persona.chatStyle,
    socialEnergyLevel: persona.socialEnergyLevel,
    replyLength: persona.replyLength,
    initiativeLevel: persona.initiativeLevel,
  });
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    updatePersona({
      ...persona,
      displayName: form.displayName.trim() || "我的 AI 分身",
      intro: form.intro.trim(),
      personalityTags: splitTags(form.personalityTags),
      interestTags: splitTags(form.interestTags),
      preferredTopics: splitTags(form.preferredTopics),
      boundaryTopics: splitTags(form.boundaryTopics),
      chatStyle: form.chatStyle as ChatStyle,
      socialEnergyLevel: form.socialEnergyLevel as SocialEnergy,
      replyLength: form.replyLength as AiPersona["replyLength"],
      initiativeLevel: form.initiativeLevel as AiPersona["initiativeLevel"],
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <section className="two-column align-start">
      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">问卷式创建</p>
            <h3>让分身先学会你的边界</h3>
          </div>
          {saved && <span className="success-pill">已保存</span>}
        </div>

        <label>
          分身名称
          <input
            onChange={(event) => setForm({ ...form, displayName: event.target.value })}
            value={form.displayName}
          />
        </label>
        <label>
          分身介绍
          <textarea
            onChange={(event) => setForm({ ...form, intro: event.target.value })}
            rows={3}
            value={form.intro}
          />
        </label>
        <div className="form-grid">
          <label>
            性格标签
            <input
              onChange={(event) => setForm({ ...form, personalityTags: event.target.value })}
              value={form.personalityTags}
            />
          </label>
          <label>
            兴趣标签
            <input
              onChange={(event) => setForm({ ...form, interestTags: event.target.value })}
              value={form.interestTags}
            />
          </label>
          <label>
            想聊的话题
            <input
              onChange={(event) => setForm({ ...form, preferredTopics: event.target.value })}
              value={form.preferredTopics}
            />
          </label>
          <label>
            不想聊的话题
            <input
              onChange={(event) => setForm({ ...form, boundaryTopics: event.target.value })}
              value={form.boundaryTopics}
            />
          </label>
        </div>

        <div className="form-grid">
          <label>
            聊天风格
            <select
              onChange={(event) => setForm({ ...form, chatStyle: event.target.value as ChatStyle })}
              value={form.chatStyle}
            >
              {["温柔", "简短", "理性", "幽默", "安静"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            社交能量
            <select
              onChange={(event) =>
                setForm({ ...form, socialEnergyLevel: event.target.value as SocialEnergy })
              }
              value={form.socialEnergyLevel}
            >
              {["低", "中", "高"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            回复长度
            <select
              onChange={(event) =>
                setForm({
                  ...form,
                  replyLength: event.target.value as AiPersona["replyLength"],
                })
              }
              value={form.replyLength}
            >
              {["短", "中", "长"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            主动程度
            <select
              onChange={(event) =>
                setForm({
                  ...form,
                  initiativeLevel: event.target.value as AiPersona["initiativeLevel"],
                })
              }
              value={form.initiativeLevel}
            >
              {["很少主动", "偶尔主动", "主动找话题"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>

        <button className="primary-button full-width" type="submit">
          <Check size={18} />
          保存 AI 分身
        </button>
      </form>

      <div className="panel persona-card">
        <p className="eyebrow">分身预览</p>
        <div className="avatar-circle">AI</div>
        <h3>{persona.displayName}</h3>
        <p>{persona.intro}</p>
        <div className="tag-row">
          {[...persona.personalityTags, ...persona.interestTags].map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <div className="boundary-box">
          <strong>边界提醒</strong>
          <span>不主动聊：{persona.boundaryTopics.join("、")}</span>
        </div>
      </div>
    </section>
  );
}

function AiChatView({
  conversations,
  generateAllConversations,
  setActiveView,
}: {
  conversations: AiConversation[];
  generateAllConversations: () => void;
  setActiveView: (view: ViewId) => void;
}) {
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? "");
  const selected = conversations.find((item) => item.id === selectedId) ?? conversations[0];

  if (conversations.length === 0) {
    return (
      <EmptyState
        action={generateAllConversations}
        actionLabel="生成 3 组 AI 互聊"
        text="还没有互聊记录。AI 分身会先替你试探话题、节奏和边界。"
      />
    );
  }

  return (
    <section className="two-column chat-layout">
      <div className="panel list-panel">
        <p className="eyebrow">候选分身</p>
        {conversations.map((conversation) => (
          <button
            className={`conversation-tab ${
              selected?.id === conversation.id ? "active" : ""
            }`}
            key={conversation.id}
            onClick={() => setSelectedId(conversation.id)}
            type="button"
          >
            <span>{conversation.personaBName}</span>
            <strong>{conversation.matchScore}%</strong>
          </button>
        ))}
      </div>

      <div className="panel chat-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">模拟 AI 生成</p>
            <h3>{selected.personaBName}</h3>
          </div>
          <button className="secondary-button" onClick={() => setActiveView("match")} type="button">
            看摘要
          </button>
        </div>
        <div className="message-list">
          {selected.messages.map((message) => (
            <div
              className={`message-bubble ${
                message.senderPersonaId === selected.personaAId ? "mine" : ""
              }`}
              key={message.id}
            >
              <span>{message.senderName}</span>
              <p>{message.content}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MatchView({
  conversations,
  humanRequests,
  requestHumanChat,
  skipConversation,
}: {
  conversations: AiConversation[];
  humanRequests: HumanChatRequest[];
  requestHumanChat: (conversation: AiConversation) => void;
  skipConversation: (conversationId: string) => void;
}) {
  if (conversations.length === 0) {
    return <EmptyState text="还没有匹配摘要。请先生成 AI 分身互聊。" />;
  }

  return (
    <section className="view-stack">
      {conversations
        .slice()
        .sort((a, b) => b.matchScore - a.matchScore)
        .map((conversation) => {
          const humanRequest = humanRequests.find(
            (request) => request.conversationId === conversation.id,
          );
          return (
            <article className="panel match-card" key={conversation.id}>
              <div className="match-score">
                <span>{conversation.matchScore}%</span>
                <small>舒适匹配度</small>
              </div>
              <div className="match-content">
                <p className="eyebrow">匹配摘要</p>
                <h3>{conversation.personaBName}</h3>
                <p>{conversation.summary}</p>
                <div className="tag-row">
                  {conversation.commonTopics.length > 0 ? (
                    conversation.commonTopics.map((topic) => (
                      <span className="tag" key={topic}>
                        共同兴趣：{topic}
                      </span>
                    ))
                  ) : (
                    <span className="tag">共同兴趣较少，建议轻话题试探</span>
                  )}
                </div>
                <div className="boundary-box">
                  <strong>边界检查</strong>
                  {conversation.boundaryNotes.map((note) => (
                    <span key={note}>{note}</span>
                  ))}
                </div>
                <div className="button-row">
                  <button
                    className="primary-button"
                    disabled={conversation.status === "requested"}
                    onClick={() => requestHumanChat(conversation)}
                    type="button"
                  >
                    <Send size={17} />
                    {humanRequest ? "已申请慢聊" : "申请真人慢聊"}
                  </button>
                  <button className="secondary-button" type="button">
                    继续 AI 聊
                  </button>
                  <button
                    className="ghost-button"
                    onClick={() => skipConversation(conversation.id)}
                    type="button"
                  >
                    <X size={17} />
                    跳过
                  </button>
                </div>
              </div>
            </article>
          );
        })}
    </section>
  );
}

function SlowChatView({
  addSlowChatMessage,
  humanRequests,
  polishSlowReply,
}: {
  addSlowChatMessage: (requestId: string, message: string) => void;
  humanRequests: HumanChatRequest[];
  polishSlowReply: (text: string) => string;
}) {
  const [selectedId, setSelectedId] = useState(humanRequests[0]?.id ?? "");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const selected = humanRequests.find((request) => request.id === selectedId) ?? humanRequests[0];

  if (humanRequests.length === 0) {
    return <EmptyState text="还没有慢聊申请。可以先从匹配摘要里申请真人慢聊。" />;
  }

  return (
    <section className="two-column chat-layout">
      <div className="panel list-panel">
        <p className="eyebrow">慢聊对象</p>
        {humanRequests.map((request) => (
          <button
            className={`conversation-tab ${selected?.id === request.id ? "active" : ""}`}
            key={request.id}
            onClick={() => setSelectedId(request.id)}
            type="button"
          >
            <span>{request.targetPersonaName}</span>
            <strong>{request.status === "pending" ? "待确认" : "已开启"}</strong>
          </button>
        ))}
      </div>

      <div className="panel chat-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">不显示已读 · 不催回复</p>
            <h3>{selected.targetPersonaName}</h3>
          </div>
          <span className="status-pill pending">今天可以慢慢聊</span>
        </div>
        <div className="message-list">
          {selected.messages.map((message, index) => (
            <div className={`message-bubble ${message.startsWith("我：") ? "mine" : ""}`} key={index}>
              <span>{message.startsWith("我：") ? "我" : "系统"}</span>
              <p>{message}</p>
            </div>
          ))}
        </div>
        <div className="slow-chat-composer">
          <textarea
            onChange={(event) => setDrafts({ ...drafts, [selected.id]: event.target.value })}
            placeholder="写一点想慢慢发出的内容"
            rows={3}
            value={drafts[selected.id] ?? ""}
          />
          <div className="button-row">
            <button
              className="secondary-button"
              onClick={() => {
                const polished = polishSlowReply(drafts[selected.id] ?? "");
                setDrafts({ ...drafts, [selected.id]: polished });
              }}
              type="button"
            >
              <Sparkles size={17} />
              AI 温和润色
            </button>
            <button
              className="primary-button"
              onClick={() => {
                const message = drafts[selected.id]?.trim();
                if (!message) return;
                addSlowChatMessage(selected.id, message);
                setDrafts({ ...drafts, [selected.id]: "" });
              }}
              type="button"
            >
              <Send size={17} />
              发送慢聊消息
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function MoodWallView({
  addPrivateMessage,
  decidePrivateRequest,
  moodPosts,
  privateRequests,
  reportMoodPost,
  setMoodPosts,
  submitPrivateRequest,
  toggleMoodReaction,
}: {
  addPrivateMessage: (requestId: string, message: string) => void;
  decidePrivateRequest: (requestId: string, status: "accepted" | "rejected") => void;
  moodPosts: MoodPost[];
  privateRequests: PrivateReplyRequest[];
  reportMoodPost: (postId: string) => void;
  setMoodPosts: (posts: MoodPost[]) => void;
  submitPrivateRequest: (postId: string, message: string) => void;
  toggleMoodReaction: (postId: string, type: "like" | "echo") => void;
}) {
  const [draft, setDraft] = useState({
    title: "",
    content: "",
    moodTags: "低电量，想被看见",
    isAnonymous: true,
  });
  const [requestDrafts, setRequestDrafts] = useState<Record<string, string>>({});
  const [privateMessageDrafts, setPrivateMessageDrafts] = useState<Record<string, string>>({});
  const draftLabels = detectSafetyLabels(`${draft.title} ${draft.content} ${draft.moodTags}`);

  function submitPost(event: FormEvent) {
    event.preventDefault();
    if (!draft.content.trim()) return;
    setMoodPosts([
      createMoodPost({
        title: draft.title.trim() || "没有标题的一点心事",
        content: draft.content.trim(),
        moodTags: splitTags(draft.moodTags),
        isAnonymous: draft.isAnonymous,
      }),
      ...moodPosts,
    ]);
    setDraft({
      title: "",
      content: "",
      moodTags: "低电量，想被看见",
      isAnonymous: true,
    });
  }

  return (
    <section className="two-column align-start">
      <div className="view-stack">
        <form className="panel form-panel" onSubmit={submitPost}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">发布心事</p>
              <h3>别人可以共鸣，但不能公开评论</h3>
            </div>
          </div>
          <label>
            标题
            <input
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              placeholder="可不填"
              value={draft.title}
            />
          </label>
          <label>
            心事内容
            <textarea
              onChange={(event) => setDraft({ ...draft, content: event.target.value })}
              placeholder="写一点你愿意被看见的内容。"
              rows={4}
              value={draft.content}
            />
          </label>
          {draftLabels.includes("self_harm") && (
            <CrisisBox />
          )}
          {draftLabels.length > 0 && (
            <div className="risk-inline">
              <AlertTriangle size={17} />
              <span>检测到敏感主题：{draftLabels.map((label) => safetyText[label]).join("、")}。发布后会显示风险提示。</span>
            </div>
          )}
          <label>
            情绪标签
            <input
              onChange={(event) => setDraft({ ...draft, moodTags: event.target.value })}
              value={draft.moodTags}
            />
          </label>
          <label className="check-label">
            <input
              checked={draft.isAnonymous}
              onChange={(event) => setDraft({ ...draft, isAnonymous: event.target.checked })}
              type="checkbox"
            />
            匿名发布
          </label>
          <button className="primary-button full-width" type="submit">
            <Heart size={18} />
            发布到心事墙
          </button>
        </form>

        {moodPosts.map((post) => {
          const requests = privateRequests.filter((request) => request.postId === post.id);
          return (
            <article className="panel mood-card" key={post.id}>
              <div className="post-meta">
                <span>{post.authorName}</span>
                <span>{post.createdAt}</span>
              </div>
              <h3>{post.title}</h3>
              <p>{post.content}</p>
              {post.safetyLabels.includes("self_harm") && <CrisisBox compact />}
              {post.safetyLabels.length > 0 && (
                <div className="risk-inline">
                  <AlertTriangle size={17} />
                  <span>{post.safetyLabels.map((label) => safetyText[label]).join("、")}</span>
                </div>
              )}
              <div className="tag-row">
                {post.moodTags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="button-row">
                <button
                  className={`reaction-button ${post.likedByMe ? "active" : ""}`}
                  onClick={() => toggleMoodReaction(post.id, "like")}
                  type="button"
                >
                  <ThumbsUp size={17} />
                  {post.likes}
                </button>
                <button
                  className={`reaction-button ${post.echoedByMe ? "active" : ""}`}
                  onClick={() => toggleMoodReaction(post.id, "echo")}
                  type="button"
                >
                  <Heart size={17} />
                  {post.echoes}
                </button>
                <button
                  className="ghost-button"
                  disabled={post.reportedByMe}
                  onClick={() => reportMoodPost(post.id)}
                  type="button"
                >
                  <ShieldCheck size={17} />
                  {post.reportedByMe ? "已举报" : "举报"}
                </button>
              </div>

              <div className="private-request-box">
                <strong>私密回应申请</strong>
                <p>这里没有公开评论。想回应，只能先发申请，由作者决定是否开启 1 对 1。</p>
                <div className="inline-form">
                  <input
                    onChange={(event) =>
                      setRequestDrafts({
                        ...requestDrafts,
                        [post.id]: event.target.value,
                      })
                    }
                    placeholder="写一句温和的申请理由"
                    value={requestDrafts[post.id] ?? ""}
                  />
                  <button
                    className="secondary-button"
                    onClick={() => {
                      const message = requestDrafts[post.id]?.trim();
                      if (!message) return;
                      submitPrivateRequest(post.id, message);
                      setRequestDrafts({ ...requestDrafts, [post.id]: "" });
                    }}
                    type="button"
                  >
                    发送申请
                  </button>
                </div>
              </div>

              {requests.length > 0 && (
                <div className="request-list">
                  {requests.map((request) => (
                    <div className="request-item" key={request.id}>
                      <div>
                        <strong>{request.requesterName}</strong>
                        <p>{request.requestMessage}</p>
                        <span className={`status-pill ${request.status}`}>
                          {request.status === "pending"
                            ? "等待作者通过"
                            : request.status === "accepted"
                              ? "已开启私密回应"
                              : "已拒绝"}
                        </span>
                      </div>
                      {request.status === "pending" && (
                        <div className="button-row">
                          <button
                            className="secondary-button"
                            onClick={() => decidePrivateRequest(request.id, "accepted")}
                            type="button"
                          >
                            通过
                          </button>
                          <button
                            className="ghost-button"
                            onClick={() => decidePrivateRequest(request.id, "rejected")}
                            type="button"
                          >
                            拒绝
                          </button>
                        </div>
                      )}
                      {request.status === "accepted" && (
                        <div className="private-thread">
                          {request.privateMessages.map((message, index) => (
                            <p key={`${request.id}-${index}`}>{message}</p>
                          ))}
                          <div className="inline-form">
                            <input
                              onChange={(event) =>
                                setPrivateMessageDrafts({
                                  ...privateMessageDrafts,
                                  [request.id]: event.target.value,
                                })
                              }
                              placeholder="只对对方可见"
                              value={privateMessageDrafts[request.id] ?? ""}
                            />
                            <button
                              className="secondary-button"
                              onClick={() => {
                                const message = privateMessageDrafts[request.id]?.trim();
                                if (!message) return;
                                addPrivateMessage(request.id, message);
                                setPrivateMessageDrafts({
                                  ...privateMessageDrafts,
                                  [request.id]: "",
                                });
                              }}
                              type="button"
                            >
                              发送
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <aside className="panel rule-panel">
        <p className="eyebrow">心事墙规则</p>
        <h3>被看见，但不被围观</h3>
        <ul>
          <li>不提供公开评论区。</li>
          <li>其他人只能点赞、共鸣或发送私密回应申请。</li>
          <li>作者通过后，才会开启 1 对 1 私密回应。</li>
          <li>举报会进入审核队列；当前 Demo 只做本地记录。</li>
        </ul>
      </aside>
    </section>
  );
}

function CrisisBox({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`crisis-box ${compact ? "compact" : ""}`}>
      <AlertTriangle size={18} />
      <span>
        如果你或身边的人正处于立即危险中，请优先联系当地急救电话或可信任的人。这里不能替代专业帮助。
      </span>
    </div>
  );
}

function KnowledgeView({ flash }: { flash: (message: string) => void }) {
  const [selectedId, setSelectedId] = useState(knowledgeArticles[0].id);
  const [query, setQuery] = useState("");
  const [copiedScript, setCopiedScript] = useState("");
  const filteredArticles = knowledgeArticles.filter((article) => {
    const text = `${article.title} ${article.category} ${article.scenario} ${article.steps.join(" ")} ${article.scripts.join(" ")}`;
    return text.toLowerCase().includes(query.trim().toLowerCase());
  });
  const selected =
    filteredArticles.find((article) => article.id === selectedId) ??
    filteredArticles[0] ??
    knowledgeArticles[0];

  async function copyScript(script: string) {
    try {
      await navigator.clipboard.writeText(script);
      setCopiedScript(script);
      flash("话术已复制。");
    } catch {
      flash("浏览器不允许自动复制，可以手动选中文字复制。");
    }
  }

  return (
    <section className="two-column align-start">
      <div className="panel list-panel">
        <label className="search-label">
          <Search size={17} />
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索医院、电话、症状..."
            value={query}
          />
        </label>
        <p className="eyebrow">场景指南</p>
        {filteredArticles.map((article) => (
          <button
            className={`article-tab ${selected.id === article.id ? "active" : ""}`}
            key={article.id}
            onClick={() => setSelectedId(article.id)}
            type="button"
          >
            <strong>{article.title}</strong>
            <span>{article.category}</span>
          </button>
        ))}
        {filteredArticles.length === 0 && <p className="muted-text">没有找到匹配的指南。</p>}
      </div>

      <article className="panel article-panel">
        <p className="eyebrow">{selected.category}</p>
        <h2>{selected.title}</h2>
        <p className="scenario">{selected.scenario}</p>

        <h3>步骤</h3>
        <ol className="step-list">
          {selected.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        <h3>可能会用到的 App</h3>
        <div className="tag-row">
          {selected.apps.map((app) => (
            <span className="tag" key={app}>
              {app}
            </span>
          ))}
        </div>

        <h3>可复制话术</h3>
        <div className="script-list">
          {selected.scripts.map((script) => (
            <blockquote key={script}>
              <span>{script}</span>
              <button className="text-button" onClick={() => copyScript(script)} type="button">
                <Clipboard size={16} />
                {copiedScript === script ? "已复制" : "复制"}
              </button>
            </blockquote>
          ))}
        </div>

        <h3>注意</h3>
        <ul className="note-list">
          {selected.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </article>
    </section>
  );
}

function PrivacyView({ resetLocalData }: { resetLocalData: () => void }) {
  return (
    <section className="view-stack">
      <div className="panel article-panel">
        <p className="eyebrow">上线前必须明确</p>
        <h2>隐私与安全说明</h2>
        <p className="scenario">
          当前 GitHub Pages 版本是静态 Demo。它没有后端数据库，AI 分身、心事和慢聊内容只保存在你的浏览器 localStorage。
        </p>
        <div className="two-column compact-columns">
          <div className="boundary-box">
            <strong>当前 Demo 怎么处理数据</strong>
            <span>不会上传聊天记录。</span>
            <span>不会训练真实 AI 模型。</span>
            <span>刷新页面后数据仍在同一浏览器中，清空浏览器数据会删除。</span>
          </div>
          <div className="boundary-box">
            <strong>正式上线前需要补齐</strong>
            <span>用户协议、隐私政策、账号删除和数据导出。</span>
            <span>内容审核后台、举报流转和封禁机制。</span>
            <span>成年人使用限制或未成年人保护策略。</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">本地数据控制</p>
            <h3>清空当前浏览器 Demo 数据</h3>
          </div>
          <Database size={22} />
        </div>
        <p className="muted-text">
          这个操作会清除当前浏览器保存的 AI 分身、互聊、心事反应、私密回应和慢聊申请，恢复到默认演示数据。
        </p>
        <button className="ghost-button danger-button" onClick={resetLocalData} type="button">
          <Trash2 size={17} />
          清空本地数据
        </button>
      </div>
    </section>
  );
}

function EmptyState({
  action,
  actionLabel,
  text,
}: {
  action?: () => void;
  actionLabel?: string;
  text: string;
}) {
  return (
    <div className="panel empty-state">
      <Sparkles size={28} />
      <p>{text}</p>
      {action && actionLabel && (
        <button className="primary-button" onClick={action} type="button">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default App;
