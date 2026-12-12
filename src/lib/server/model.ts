/** شكل السجلات بقاعدة البيانات الوهمية */
import type { AccountType, AuthProvider, Guest, Invitation, NotificationPrefs } from '../types';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: AccountType;
  authProvider: AuthProvider;
  passwordHash?: string;
  notificationPrefs: NotificationPrefs;
  referralCode: string;
  referredBy?: string;
  points: number;
  freeInvites: number;
  orgCredit?: { balance: number; packSize: number };
  ledger: LedgerRecord[];
}

export interface LedgerRecord {
  id: string;
  initials: string;
  reason: string;
  createdAt: string;
  delta: number;
  status: 'confirmed' | 'pending';
}

/** الحالة (status) ما بتنخزّن، بتنحسب من هالحقول. شوف invitations.ts */
export interface InvitationRecord extends Omit<Invitation, 'status' | 'viewsTotal' | 'trialLimit' | 'memory'> {
  /** رقم المستخدم، أو v:<زائر> للمسودة قبل التسجيل */
  ownerId: string;
  paid: boolean;
  publishedAt?: string;
  views: number;
  createdAt: string;
  updatedAt: string;
  reviewed: boolean;
  extraNames: number;
  guests: Guest[];
  album: { photos: { id: string; src: string }[]; coverId: string | null; thanks: string };
}

export interface OrderRecord {
  id: string;
  userId: string;
  type: 'invitation' | 'extraNames' | 'orgPack' | 'memoryExtension';
  invitationId?: string;
  pack?: number;
  amount: number;
  method?: 'card' | 'wallet' | 'local' | 'points';
  status: 'pending' | 'paid' | 'failed';
  createdAt: string;
}

export interface Db {
  users: UserRecord[];
  sessions: Record<string, string>;
  invitations: InvitationRecord[];
  orders: OrderRecord[];
  reviews: { invitationId: string; stars: number; text: string; consent: boolean; createdAt: string }[];
  customRequests: { name: string; phone: string; occasion: string; date: string; idea: string; files: string[]; createdAt: string }[];
}
