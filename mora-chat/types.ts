export enum PlanType {
  FREE = 'مجانية',
  WEEKLY = 'أسبوعية',
  MONTHLY = 'شهرية',
  YEARLY = 'سنوية'
}

export enum UserStatus {
  ACTIVE = 'نشط',
  PENDING_PAYMENT = 'قيد المراجعة',
  BANNED = 'محظور',
  NEEDS_PLAN = 'بانتظار اختيار باقة'
}

export interface Country {
  name: string;
  code: string;
  flag: string;
  currency: string;      // e.g. 'EGP'
  currencyFactor: number; // e.g. 50 (1 USD = 50 EGP)
}

export interface UserNotification {
    id: string;
    title: string;
    message: string;
    date: string;
    read: boolean;
}

export interface User {
  id: string;
  name: string; // Generated or specific
  username: string;
  email: string;
  password?: string;
  gender: 'male' | 'female'; // Added Gender
  profilePic?: string;
  country: Country;
  plan: PlanType;
  credits: number;
  maxCredits: number;
  status: UserStatus;
  referralCode: string;
  referralUsageCount: number; // Track usages (Limit 10)
  referredBy?: string;
  joinDate: string;
  messagesCount: number;
  likedMessages: Message[]; // New field for favorites
  ipAddress?: string; // New IP Address field
  planNotification?: 'approved' | 'rejected' | null; // Notification for plan status change
  customUnlockedModels?: string[]; // Array of model IDs explicitly unlocked for this user
  notifications?: UserNotification[]; // Real notifications list
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  isCodePlan?: boolean;
}

export interface ChatSession {
  id: string;
  userId: string; // Foreign Key
  title: string;
  messages: Message[];
  createdAt: number;
}

export interface PlanDetails {
  id: string;
  type: PlanType | string;
  name: string;
  priceUSD: number;
  credits: number;
  sites: number;
  features: string[];
  models: string[];
  isPopular?: boolean;
  color: string;
}

// --- Admin & DB Types ---

export interface AppSettings {
  appName: string;
  appLogo: string; // URL/Base64
  appDescription: string;
  themeColor: string;
  features: {
    fileUpload: boolean;
    voiceInput: boolean;
    codeCopy: boolean;
    codePreview: boolean;
    likes: boolean;
    registration: boolean;
  };
  defaultCredits: number;
}

export interface Log {
  id: string;
  action: string;
  admin: string;
  details: string;
  timestamp: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number; // Percentage or fixed
  type: 'percent' | 'fixed';
  durationDays: number;
  expiry: string;
  createdAt: string;
  usageLimit: number;
  used: number;
}

export interface SubscriptionRequest {
  id: string;
  userId: string;
  userName: string;
  plan: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}

// New Transaction Table for Credits
export interface Transaction {
    id: string;
    userId: string;
    amount: number;
    type: 'credit' | 'debit';
    description: string;
    date: string;
}

export interface NotificationReply {
    id: string;
    userId: string;
    username: string;
    notificationId: string;
    content: string;
    date: string;
}