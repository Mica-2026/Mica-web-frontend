export type TopicStatus = 'open' | 'locked' | 'hidden' | 'pinned';
export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';

export interface ForumCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  isActive: boolean;
  topicCount: number;
  postCount: number;
  children?: ForumCategory[];
  parentId?: string;
}

export interface ForumTopic {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: TopicStatus;
  isPinned: boolean;
  category: ForumCategory;
  author: { id: string; firstName: string; lastName: string; avatar?: string };
  replyCount: number;
  viewCount: number;
  lastPostAt?: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  content: string;
  isHidden: boolean;
  isEdited: boolean;
  likeCount: number;
  topicId: string;
  author: { id: string; firstName: string; lastName: string; avatar?: string };
  createdAt: string;
}

export interface ForumReport {
  id: string;
  targetType: 'topic' | 'post';
  targetId: string;
  reason: string;
  status: ReportStatus;
  reportedBy: { id: string; email: string };
  createdAt: string;
}