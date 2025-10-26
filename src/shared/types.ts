// Shared TypeScript types for WorkHub

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  statusText?: string;
  statusEmoji?: string;
  statusExpiry?: Date;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Workspace {
  id: string;
  name: string;
  domain?: string;
  planTier: 'free' | 'pro' | 'business' | 'enterprise';
  createdAt: Date;
}

export interface WorkspaceMember {
  workspaceId: string;
  userId: string;
  role: 'owner' | 'admin' | 'member' | 'guest';
  joinedAt: Date;
  deletedAt?: Date;
  user?: User;
}

export interface Channel {
  id: string;
  workspaceId: string;
  name: string;
  topic?: string;
  description?: string;
  isPrivate: boolean;
  createdBy: string;
  createdAt: Date;
  archivedAt?: Date;
  unreadCount?: number;
  lastMessage?: Message;
}

export interface ChannelMember {
  channelId: string;
  userId: string;
  joinedAt: Date;
  lastReadAt?: Date;
  notificationLevel: 'all' | 'mentions' | 'nothing';
}

export interface Message {
  id: string;
  channelId: string;
  userId: string;
  parentMessageId?: string;
  text: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  metadata?: Record<string, any>;
  user?: User;
  reactions?: Reaction[];
  files?: File[];
  replyCount?: number;
  lastReplyAt?: Date;
}

export interface Reaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: Date;
  user?: User;
}

export interface File {
  id: string;
  workspaceId: string;
  uploadedBy: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  s3Key: string;
  thumbnailS3Key?: string;
  createdAt: Date;
  uploadedByUser?: User;
}

export interface Pin {
  id: string;
  channelId: string;
  messageId: string;
  pinnedBy: string;
  pinnedAt: Date;
  message?: Message;
}

export interface DirectMessageGroup {
  id: string;
  workspaceId: string;
  createdAt: Date;
  members?: User[];
  lastMessage?: DMMessage;
  unreadCount?: number;
}

export interface DMMessage {
  id: string;
  groupId: string;
  userId: string;
  parentMessageId?: string;
  text: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  user?: User;
}

export interface Thread {
  id: string;
  channelId: string;
  parentMessageId: string;
  replyCount: number;
  lastReplyAt?: Date;
  participants: string[];
}

export interface Mention {
  id: string;
  messageId: string;
  mentionedUserId: string;
  mentionType: 'user' | 'channel' | 'here' | 'everyone';
  createdAt: Date;
}

export interface Bookmark {
  id: string;
  userId: string;
  messageId: string;
  createdAt: Date;
  message?: Message;
}

export interface Reminder {
  id: string;
  userId: string;
  messageId: string;
  remindAt: Date;
  completedAt?: Date;
  createdAt: Date;
}

export interface UserPreferences {
  userId: string;
  workspaceId: string;
  theme: 'light' | 'dark';
  notificationSettings: Record<string, any>;
  sidebarPreferences: Record<string, any>;
}

export interface Integration {
  id: string;
  workspaceId: string;
  appName: string;
  webhookUrl?: string;
  token?: string;
  config: Record<string, any>;
  createdBy: string;
  createdAt: Date;
}

export interface SlashCommand {
  id: string;
  workspaceId: string;
  command: string;
  description?: string;
  url: string;
  createdBy: string;
  createdAt: Date;
}

export interface CustomEmoji {
  id: string;
  workspaceId: string;
  name: string;
  imageUrl: string;
  createdBy: string;
  createdAt: Date;
}

export interface Workflow {
  id: string;
  workspaceId: string;
  name: string;
  triggerType: string;
  triggerConfig: Record<string, any>;
  steps: WorkflowStep[];
  createdBy: string;
  createdAt: Date;
  active: boolean;
}

export interface WorkflowStep {
  type: 'http_request' | 'send_message' | 'create_channel' | 'send_dm';
  config: Record<string, any>;
}

export interface Huddle {
  id: string;
  channelId: string;
  startedBy: string;
  startedAt: Date;
  endedAt?: Date;
  participants: HuddleParticipant[];
}

export interface HuddleParticipant {
  userId: string;
  joinedAt: Date;
  isMuted: boolean;
  isVideoOn: boolean;
}

export interface CanvasDocument {
  id: string;
  workspaceId: string;
  title: string;
  contentBlocks: CanvasBlock[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CanvasBlock {
  id: string;
  type: 'text' | 'heading' | 'list' | 'code' | 'image' | 'table' | 'embed';
  content: any;
  position: number;
}

export interface Presence {
  userId: string;
  workspaceId: string;
  status: 'active' | 'away' | 'dnd';
  lastSeenAt: Date;
  activeChannelId?: string;
}

export interface SearchResult {
  type: 'message' | 'file' | 'user' | 'channel';
  item: Message | File | User | Channel;
  relevance: number;
  context?: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  cursor?: string;
  hasMore: boolean;
}

// WebSocket event types
export type SocketEvent =
  | { type: 'message:new'; payload: Message }
  | { type: 'message:updated'; payload: { messageId: string; text: string; updatedAt: Date } }
  | { type: 'message:deleted'; payload: { messageId: string } }
  | { type: 'message:reaction'; payload: { messageId: string; userId: string; emoji: string; action: 'add' | 'remove' } }
  | { type: 'channel:created'; payload: Channel }
  | { type: 'channel:updated'; payload: { channelId: string; changes: Partial<Channel> } }
  | { type: 'user:typing'; payload: { channelId: string; userId: string; userName: string } }
  | { type: 'presence:changed'; payload: { userId: string; status: Presence['status'] } }
  | { type: 'thread:updated'; payload: { messageId: string; replyCount: number } }
  | { type: 'notification:new'; payload: { message: string; channelId?: string } };
