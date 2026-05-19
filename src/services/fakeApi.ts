import { v4 as uuidv4 } from 'uuid';
import { User, Message, GroupMessage, Group, Story } from '../types';
import { distanceKm } from '../utils/format';

// Génère un avatar SVG avec initiales et couleur
function makeAvatar(username: string, color: string): string {
  const initials = username.slice(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="50" fill="${color}"/><text x="50" y="50" font-family="Arial" font-size="38" fill="white" text-anchor="middle" dominant-baseline="central">${initials}</text></svg>`;
  return 'data:image/svg+xml;base64,' + btoa(svg);
}

// Génère une image de story sous forme de dégradé SVG
function makeStoryImg(c1: string, c2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="700"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="400" height="700" fill="url(#g)"/></svg>`;
  return 'data:image/svg+xml;base64,' + btoa(svg);
}

// Base de données en mémoire (simulée)
const db = {
  users: [] as User[],
  messages: [] as Message[],
  groupMessages: [] as GroupMessage[],
  groups: [] as Group[],
  stories: [] as Story[],
};

// --- Données initiales ---

const now = new Date();
const h = (n: number) => new Date(now.getTime() - n * 3600 * 1000).toISOString();

db.users = [
  {
    id: 'user-1',
    email: 'alice@snapshoot.com',
    username: 'Alice',
    password: 'password123',
    avatar: makeAvatar('Alice', '#FF6B6B'),
    bio: 'Photographe amateur 📸',
    location: { lat: 48.8566, lng: 2.3522 },
    createdAt: h(168),
  },
  {
    id: 'user-2',
    email: 'bob@snapshoot.com',
    username: 'Bob',
    password: 'password123',
    avatar: makeAvatar('Bob', '#4ECDC4'),
    bio: 'Fan de sport 🏀',
    location: { lat: 48.859, lng: 2.347 },
    createdAt: h(120),
  },
  {
    id: 'user-3',
    email: 'clara@snapshoot.com',
    username: 'Clara',
    password: 'password123',
    avatar: makeAvatar('Clara', '#A855F7'),
    bio: 'Voyageuse ✈️',
    location: { lat: 48.853, lng: 2.3488 },
    createdAt: h(72),
  },
  {
    id: 'user-4',
    email: 'david@snapshoot.com',
    username: 'David',
    password: 'password123',
    avatar: makeAvatar('David', '#F59E0B'),
    bio: 'Dev & geek 💻',
    location: { lat: 43.2965, lng: 5.3698 }, // Marseille
    createdAt: h(48),
  },
  {
    id: 'user-5',
    email: 'eva@snapshoot.com',
    username: 'Eva',
    password: 'password123',
    avatar: makeAvatar('Eva', '#10B981'),
    bio: 'Musicienne 🎵',
    location: { lat: 48.862, lng: 2.349 },
    createdAt: h(24),
  },
];

db.messages = [
  { id: uuidv4(), senderId: 'user-2', receiverId: 'user-1', content: 'Salut ! Tu es dispo ce soir ?', createdAt: h(2), read: true },
  { id: uuidv4(), senderId: 'user-1', receiverId: 'user-2', content: 'Oui, on se retrouve au parc ? 🌳', createdAt: h(1.8), read: true },
  { id: uuidv4(), senderId: 'user-2', receiverId: 'user-1', content: 'Super ! À 18h ?', createdAt: h(0.5), read: false },
  { id: uuidv4(), senderId: 'user-3', receiverId: 'user-1', content: 'Hey ! Belle photo hier 😍', createdAt: h(5), read: true },
  { id: uuidv4(), senderId: 'user-3', receiverId: 'user-1', content: "C'était où ?", createdAt: h(4.5), read: false },
  { id: uuidv4(), senderId: 'user-5', receiverId: 'user-1', content: 'Tu as vu mon nouveau post ?', createdAt: h(1), read: false },
];

db.groups = [
  {
    id: 'group-1',
    name: 'Les copains 🎉',
    memberIds: ['user-1', 'user-2', 'user-3', 'user-5'],
    createdBy: 'user-1',
    createdAt: h(48),
  },
  {
    id: 'group-2',
    name: 'Projet école 📚',
    memberIds: ['user-1', 'user-4', 'user-5'],
    createdBy: 'user-4',
    createdAt: h(24),
  },
];

db.groupMessages = [
  { id: uuidv4(), groupId: 'group-1', senderId: 'user-2', content: 'On sort ce weekend ? 🎊', createdAt: h(3) },
  { id: uuidv4(), groupId: 'group-1', senderId: 'user-3', content: 'Je suis partante !', createdAt: h(2.5) },
  { id: uuidv4(), groupId: 'group-1', senderId: 'user-5', content: 'Pareil ! Samedi ok pour moi', createdAt: h(2) },
  { id: uuidv4(), groupId: 'group-2', senderId: 'user-4', content: 'Avancement sur le projet ?', createdAt: h(5) },
  { id: uuidv4(), groupId: 'group-2', senderId: 'user-5', content: "J'ai fini ma partie 👍", createdAt: h(4) },
];

db.stories = [
  {
    id: uuidv4(),
    userId: 'user-2',
    mediaBase64: makeStoryImg('#FF6B6B', '#FF8E53'),
    caption: 'Soirée incroyable hier ! 🎉',
    location: { lat: 48.859, lng: 2.347 },
    createdAt: h(20),
    expiresAt: new Date(now.getTime() + 4 * 3600 * 1000).toISOString(),
  },
  {
    id: uuidv4(),
    userId: 'user-3',
    mediaBase64: makeStoryImg('#4ECDC4', '#44A08D'),
    caption: 'Vue depuis mon appart ✨',
    location: { lat: 48.853, lng: 2.3488 },
    createdAt: h(3),
    expiresAt: new Date(now.getTime() + 21 * 3600 * 1000).toISOString(),
  },
  {
    id: uuidv4(),
    userId: 'user-5',
    mediaBase64: makeStoryImg('#A855F7', '#6D28D9'),
    caption: 'Jam session ce soir 🎸',
    location: { lat: 48.862, lng: 2.349 },
    createdAt: h(1),
    expiresAt: new Date(now.getTime() + 23 * 3600 * 1000).toISOString(),
  },
  {
    id: uuidv4(),
    userId: 'user-4',
    mediaBase64: makeStoryImg('#F59E0B', '#D97706'),
    caption: 'Marseille sous le soleil ☀️',
    location: { lat: 43.2965, lng: 5.3698 },
    createdAt: h(2),
    expiresAt: new Date(now.getTime() + 22 * 3600 * 1000).toISOString(),
  },
];

// --- Méthodes exposées ---

// Auth
export const registerUser = (email: string, username: string, password: string): User => {
  if (db.users.find(u => u.email === email)) throw new Error('Email déjà utilisé');
  const colors = ['#FF6B6B', '#4ECDC4', '#A855F7', '#F59E0B', '#10B981', '#3B82F6', '#EC4899'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const user: User = {
    id: uuidv4(),
    email,
    username,
    password,
    avatar: makeAvatar(username, color),
    bio: '',
    location: null,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  return user;
};

export const loginUser = (email: string, password: string): User => {
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) throw new Error('Email ou mot de passe incorrect');
  return user;
};

// Users
export const getAllUsers = (): User[] => [...db.users];
export const getUserById = (id: string): User | undefined => db.users.find(u => u.id === id);
export const getUserByEmail = (email: string): User | undefined => db.users.find(u => u.email === email);

export const updateUser = (id: string, updates: Partial<Pick<User, 'username' | 'bio' | 'avatar' | 'location'>>): User => {
  const user = db.users.find(u => u.id === id);
  if (!user) throw new Error('Utilisateur introuvable');
  Object.assign(user, updates);
  return user;
};

export const deleteUser = (id: string): void => {
  db.users = db.users.filter(u => u.id !== id);
  db.messages = db.messages.filter(m => m.senderId !== id && m.receiverId !== id);
};

export const searchUsers = (query: string): User[] => {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return db.users.filter(u => u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
};

// Messages directs
export const getConversation = (userId1: string, userId2: string): Message[] =>
  db.messages
    .filter(m =>
      (m.senderId === userId1 && m.receiverId === userId2) ||
      (m.senderId === userId2 && m.receiverId === userId1)
    )
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

export const sendMessage = (senderId: string, receiverId: string, content: string, mediaBase64?: string): Message => {
  const msg: Message = {
    id: uuidv4(),
    senderId,
    receiverId,
    content,
    mediaBase64,
    createdAt: new Date().toISOString(),
    read: false,
  };
  db.messages.push(msg);
  return msg;
};

export const markMessagesAsRead = (fromUserId: string, toUserId: string): void => {
  db.messages.forEach(m => {
    if (m.senderId === fromUserId && m.receiverId === toUserId) m.read = true;
  });
};

export const getConversationList = (userId: string) => {
  const contactIds = new Set<string>();
  db.messages.forEach(m => {
    if (m.senderId === userId) contactIds.add(m.receiverId);
    if (m.receiverId === userId) contactIds.add(m.senderId);
  });
  return Array.from(contactIds)
    .map(contactId => {
      const msgs = getConversation(userId, contactId);
      const lastMsg = msgs[msgs.length - 1];
      const unread = msgs.filter(m => m.senderId === contactId && !m.read).length;
      return { user: getUserById(contactId)!, lastMsg, unread };
    })
    .filter(c => c.user)
    .sort((a, b) => new Date(b.lastMsg.createdAt).getTime() - new Date(a.lastMsg.createdAt).getTime());
};

// Groupes
export const getGroups = (userId: string): Group[] =>
  db.groups.filter(g => g.memberIds.includes(userId));

export const createGroup = (name: string, memberIds: string[], createdBy: string): Group => {
  const all = [...new Set([...memberIds, createdBy])];
  const group: Group = { id: uuidv4(), name, memberIds: all, createdBy, createdAt: new Date().toISOString() };
  db.groups.push(group);
  return group;
};

export const getGroupById = (id: string): Group | undefined => db.groups.find(g => g.id === id);

export const getGroupMessages = (groupId: string): GroupMessage[] =>
  db.groupMessages
    .filter(m => m.groupId === groupId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

export const sendGroupMessage = (groupId: string, senderId: string, content: string, mediaBase64?: string): GroupMessage => {
  const msg: GroupMessage = { id: uuidv4(), groupId, senderId, content, mediaBase64, createdAt: new Date().toISOString() };
  db.groupMessages.push(msg);
  return msg;
};

// Stories
export const getStoriesByLocation = (lat: number, lng: number, radiusKm = 50): Story[] => {
  const n = new Date();
  return db.stories
    .filter(s => new Date(s.expiresAt) > n)
    .filter(s => distanceKm(lat, lng, s.location.lat, s.location.lng) <= radiusKm)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getAllStories = (): Story[] => {
  const n = new Date();
  return db.stories
    .filter(s => new Date(s.expiresAt) > n)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getStoriesByUser = (userId: string): Story[] => {
  const n = new Date();
  return db.stories.filter(s => s.userId === userId && new Date(s.expiresAt) > n);
};

export const createStory = (userId: string, mediaBase64: string, caption: string, location: { lat: number; lng: number }): Story => {
  const story: Story = {
    id: uuidv4(),
    userId,
    mediaBase64,
    caption,
    location,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  };
  db.stories.push(story);
  return story;
};
