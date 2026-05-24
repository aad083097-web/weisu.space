// =========================================================
// 酥鱼的空间 - TypeScript Types
// =========================================================

// API Response - Note: interceptor returns the full ApiResponse object
// Components access: response.list, response.data, response.timeline, etc.
export interface ApiResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errorCode: string;
}

export interface PaginatedResponse<T> {
  list: T[];
  page: number;
  pageSize: number;
  total: number;
}

// User
export interface User {
  id: string;
  username: string;
  nickname?: string;
  avatar?: string;
  bio?: string;
}

// Moment
export interface MomentMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnailUrl?: string;
  originalUrl?: string;
  width?: number;
  height?: number;
  duration?: number;
  sortOrder: number;
}

export interface Moment {
  id: string;
  content: string;
  location?: string;
  mood?: string;
  weather?: string;
  isPinned: boolean;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  user: User;
  media: MomentMedia[];
  tags: { tag: Tag }[];
  _count: {
    comments: number;
    likes: number;
  };
}

export interface MomentDetail extends Moment {
  comments: Comment[];
  isLiked?: boolean;
}

export interface MomentWrite {
  content: string;
  location?: string;
  mood?: string;
  weather?: string;
  tags?: string[];
  media?: { type: 'image' | 'video'; url: string; sortOrder?: number }[];
}

// Comment
export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: User;
  parentId?: string;
  replies?: Comment[];
}

// Like
export interface Like {
  id: string;
  createdAt: string;
  user: User;
}

// Tag
export interface Tag {
  id: string;
  name: string;
  type: string;
  color?: string;
}

// Album
export interface AlbumMedia {
  id: string;
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
}

export interface Album {
  id: string;
  name: string;
  description?: string;
  coverUrl?: string;
  isPublic: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt?: string;
  user: User;
  media?: AlbumMedia[];
  _count?: { media: number };
}

// Stats
export interface Stats {
  totalMoments: number;
  totalPhotos: number;
  totalVideos: number;
  totalLikes: number;
  totalComments: number;
  visitorsToday: number;
  moodTrend: { mood: string; count: number }[];
  monthlyStats: { month: string; count: number }[];
}

// Timeline
export interface TimelineGroup {
  year: number;
  month: number;
  moments: Moment[];
}
