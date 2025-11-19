
export interface Channel {
  id: string;
  name: string;
  description: string;
  style: string; // The actual prompt text used for generation
  voiceId: string;
  targetLanguage: string;
  coverColor: string;
}

export interface ImageStyle {
  id: string;
  name: string;
  prompt: string;
  previewColor: string; // CSS class for UI decoration
  imageUrl?: string;
}

export interface Reference {
  id: string;
  title: string;
  youtubeUrl: string;
  transcript: string;
  thumbnailUrl?: string;
  authorName?: string;
  viewCount?: number;
  commentCount?: number;
  createdAt: number;
}

export interface Content {
  id: string;
  channelId: string;
  topic: string;
  referenceId?: string; // Optional link to a source material
  
  // Workflow State
  status: 'draft' | 'scripting' | 'translating' | 'production' | 'published';
  currentStep: number; // 1 to 6
  createdAt: number;
  publishedAt?: number;
  
  // Data generated at each step
  originalScript?: string;
  translatedScript?: string;
  
  // Manual Assets
  thumbnailUrl?: string;
  finalVideoUrl?: string;
  youtubeUrl?: string;
}

export enum AppStep {
  TOPIC = 1,
  SCRIPT = 2,
  TRANSLATION = 3,
  THUMBNAIL = 4,
  VIDEO = 5,
  PUBLISH = 6
}
