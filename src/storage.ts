import type {
  AiConversation,
  AiPersona,
  HumanChatRequest,
  MoodPost,
  PrivateReplyRequest,
} from "./types";
import { createDefaultPersona, defaultMoodPosts, defaultPrivateRequests } from "./mockData";

const keys = {
  persona: "carefor.persona",
  conversations: "carefor.conversations",
  moodPosts: "carefor.moodPosts",
  privateRequests: "carefor.privateRequests",
  humanRequests: "carefor.humanRequests",
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadPersona() {
  return readJson<AiPersona>(keys.persona, createDefaultPersona());
}

export function savePersona(persona: AiPersona) {
  writeJson(keys.persona, persona);
}

export function loadConversations() {
  return readJson<AiConversation[]>(keys.conversations, []);
}

export function saveConversations(conversations: AiConversation[]) {
  writeJson(keys.conversations, conversations);
}

export function loadMoodPosts() {
  return readJson<MoodPost[]>(keys.moodPosts, defaultMoodPosts).map((post) => ({
    ...post,
    safetyLabels: post.safetyLabels ?? [],
    reportedByMe: post.reportedByMe ?? false,
    reportCount: post.reportCount ?? 0,
  }));
}

export function saveMoodPosts(posts: MoodPost[]) {
  writeJson(keys.moodPosts, posts);
}

export function loadPrivateRequests() {
  return readJson<PrivateReplyRequest[]>(keys.privateRequests, defaultPrivateRequests);
}

export function savePrivateRequests(requests: PrivateReplyRequest[]) {
  writeJson(keys.privateRequests, requests);
}

export function loadHumanRequests() {
  return readJson<HumanChatRequest[]>(keys.humanRequests, []).map((request) => ({
    ...request,
    messages: request.messages ?? [],
  }));
}

export function saveHumanRequests(requests: HumanChatRequest[]) {
  writeJson(keys.humanRequests, requests);
}

export function clearStoredData() {
  if (typeof window === "undefined") return;
  Object.values(keys).forEach((key) => window.localStorage.removeItem(key));
}
