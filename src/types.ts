export type SocialEnergy = "低" | "中" | "高";

export type ChatStyle = "温柔" | "简短" | "理性" | "幽默" | "安静";

export type ViewId =
  | "home"
  | "persona"
  | "ai-chat"
  | "match"
  | "slow-chat"
  | "mood"
  | "knowledge"
  | "privacy";

export type SafetyLabel = "self_harm" | "violence" | "harassment" | "medical";

export interface AiPersona {
  id: string;
  ownerName: string;
  displayName: string;
  intro: string;
  personalityTags: string[];
  interestTags: string[];
  chatStyle: ChatStyle;
  socialEnergyLevel: SocialEnergy;
  boundaryTopics: string[];
  preferredTopics: string[];
  replyLength: "短" | "中" | "长";
  initiativeLevel: "很少主动" | "偶尔主动" | "主动找话题";
}

export interface AiMessage {
  id: string;
  senderPersonaId: string;
  senderName: string;
  content: string;
  createdAt: string;
}

export interface AiConversation {
  id: string;
  personaAId: string;
  personaBId: string;
  personaBName: string;
  messages: AiMessage[];
  summary: string;
  commonTopics: string[];
  boundaryNotes: string[];
  matchScore: number;
  status: "generated" | "requested" | "skipped";
}

export interface HumanChatRequest {
  id: string;
  conversationId: string;
  targetPersonaName: string;
  status: "pending" | "accepted" | "skipped";
  createdAt: string;
  messages: string[];
}

export interface MoodPost {
  id: string;
  authorName: string;
  title: string;
  content: string;
  moodTags: string[];
  isAnonymous: boolean;
  allowPrivateRequest: boolean;
  likes: number;
  echoes: number;
  likedByMe: boolean;
  echoedByMe: boolean;
  createdAt: string;
  safetyLabels: SafetyLabel[];
  reportedByMe: boolean;
  reportCount: number;
}

export interface PrivateReplyRequest {
  id: string;
  postId: string;
  requesterName: string;
  requestMessage: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  privateMessages: string[];
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  scenario: string;
  steps: string[];
  apps: string[];
  scripts: string[];
  notes: string[];
}
