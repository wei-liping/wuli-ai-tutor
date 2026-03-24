export interface Message {
  role: "user" | "assistant" | "system";
  content: any;
  displayContent?: string;
  isStepFinished?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Attempt {
  id: string;
  imageData: string;
  aiFeedback: string;
  suggestedLevel: number;
  finalLevel: number;
  timestamp: number;
}

export interface ReviewItem {
  id: string;
  originalQuestion: string;
  doubt: string;
  variantQuestion: string;
  solution: string;
  masteryLevel: number;
  nextReviewDate: number;
  createdAt: number;
  source: "tutor" | "mistakes" | "bank";
  attempts: Attempt[];
}

export interface BankQuestion {
  id: string;
  topicId: string;
  content: string;
  solution: string;
  difficulty: 1 | 2 | 3 | 4;
  hints: string[];
}

export interface Topic {
  id: string;
  name: string;
  groupId: string;
  knowledgeNodeIds: string[];
  questions: BankQuestion[];
}

export type ViewType =
  | "tutor"
  | "practice"
  | "mistakes"
  | "bank"
  | "knowledge"
  | "settings";
