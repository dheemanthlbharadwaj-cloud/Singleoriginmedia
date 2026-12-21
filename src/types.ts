export type Pillar = 'proof' | 'authority' | 'personal' | 'trends';

export type PostFormat = 'carousel' | 'reel' | 'static';

export type TemplateSource = 'mine' | 'other';

export interface InspirationTemplate {
  id: string;
  source: TemplateSource;
  pillar: Pillar;
  format: PostFormat;
  creatorHandle: string;
  creatorName: string;
  title: string;
  captionPreview: string;
  slideCount?: number;
  /** Real Instagram post URL if available (e.g. https://www.instagram.com/p/CODE/) */
  instagramUrl?: string;
  /** Extracted shortcode for iframe embed (e.g. DhDmx2xoWFl) */
  embedShortcode?: string;
  /** Whether the Instagram embed is a post ('p') or reel ('reel') */
  embedType?: 'p' | 'reel';
  /** Cropped local preview image (from /images/...) */
  imageUrl?: string;
  /** Optional subtle tag showing visual style */
  vibeTag?: string;
  /** True for editable placeholder cards under "From My Content" */
  isPlaceholder?: boolean;
}

export interface TemplateFeedback {
  liked: string[];
  likedOther: string;
  disliked: string[];
  dislikedOther: string;
  comments: string;
  status: 'pending' | 'done' | 'skipped';
}

export interface FormState {
  clientName: string;
  instagramHandle: string;
  selectedTemplateIds: string[];
  templateFeedback: Record<string, TemplateFeedback>;
  section2SkippedAll: boolean;
  // Section 3
  analysisDisagree: string;
  analysisStandout: string;
  emphasizePillars: string[];
  emphasizeOther: string;
  avoidItems: string[];
  avoidPillars: Pillar[];
  avoidOther: string;
  primaryGoals: string[];
  primaryGoalOther: string;
  biggestChallenge: string;
  approvalStyle: string;
  approvalOther: string;
  autoposting: string;
  nextMeetingDate: string;
  nextMeetingTime: string;
  nextMeetingLater: boolean;
  anythingElse: string;
}

export interface SavedSubmission extends FormState {
  id: string;
  submittedAt: string;
  selectedTemplateTitles: { id: string; title: string; pillar: Pillar; source: TemplateSource; handle: string }[];
}
