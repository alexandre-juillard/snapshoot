export interface User {
  id: string;
  email: string;
  username: string;
  password: string;
  avatar: string; // SVG data URI généré automatiquement
  bio: string;
  location: { lat: number; lng: number } | null;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  mediaBase64?: string;
  createdAt: string;
  read: boolean;
}

export interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  content: string;
  mediaBase64?: string;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  memberIds: string[];
  createdBy: string;
  createdAt: string;
}

export interface Story {
  id: string;
  userId: string;
  mediaBase64: string;
  caption: string;
  location: { lat: number; lng: number };
  createdAt: string;
  expiresAt: string; // 24h après création
}
