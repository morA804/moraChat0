import { User, ChatSession, PlanDetails, AppSettings, Log, Coupon, SubscriptionRequest, Transaction, PlanType, UserStatus, NotificationReply } from '../types';
import { PLANS as INITIAL_PLANS } from '../constants';

/**
 * MoraDB - Local Database Engine
 * Simulates a document-based database (like MongoDB) using LocalStorage.
 * Handles persistence, relationships, and data integrity.
 */

const DB_KEYS = {
    USERS: 'mora_db_users',
    SESSIONS: 'mora_db_sessions',
    PLANS: 'mora_db_plans',
    SETTINGS: 'mora_db_settings',
    LOGS: 'mora_db_logs',
    COUPONS: 'mora_db_coupons',
    REQUESTS: 'mora_db_requests',
    TRANSACTIONS: 'mora_db_transactions',
    STATS_VISITS: 'mora_db_visits',
    REPLIES: 'mora_db_notif_replies'
};

class DatabaseService {
    // In-memory cache
    private _users: User[] = [];
    private _sessions: ChatSession[] = [];
    private _plans: PlanDetails[] = [];
    private _settings: AppSettings | null = null;
    private _logs: Log[] = [];
    private _coupons: Coupon[] = [];
    private _requests: SubscriptionRequest[] = [];
    private _transactions: Transaction[] = [];
    private _replies: NotificationReply[] = [];
    private _visits: number = 0;

    constructor() {
        this.load();
    }

    // --- Core Methods ---

    private load() {
        if (typeof window === 'undefined') return;

        try {
            this._users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
            this._sessions = JSON.parse(localStorage.getItem(DB_KEYS.SESSIONS) || '[]');
            this._plans = JSON.parse(localStorage.getItem(DB_KEYS.PLANS) || JSON.stringify(INITIAL_PLANS));
            this._settings = JSON.parse(localStorage.getItem(DB_KEYS.SETTINGS) || 'null');
            this._logs = JSON.parse(localStorage.getItem(DB_KEYS.LOGS) || '[]');
            this._coupons = JSON.parse(localStorage.getItem(DB_KEYS.COUPONS) || '[]');
            this._requests = JSON.parse(localStorage.getItem(DB_KEYS.REQUESTS) || '[]');
            this._transactions = JSON.parse(localStorage.getItem(DB_KEYS.TRANSACTIONS) || '[]');
            this._replies = JSON.parse(localStorage.getItem(DB_KEYS.REPLIES) || '[]');
            this._visits = parseInt(localStorage.getItem(DB_KEYS.STATS_VISITS) || '0');
        } catch (e) {
            console.error("Error loading database:", e);
            // Fallbacks are handled by initializers if data is corrupt
        }

        // Initialize Defaults if empty
        if (!this._settings) {
            this._settings = {
                appName: 'Mora Chat',
                appLogo: 'https://i.postimg.cc/ncpbFGRb/file-0000000061cc71f4a07b80d12594ec52.png',
                appDescription: 'منصة ذكية للمحادثات المتقدمة.',
                themeColor: 'gold',
                features: { fileUpload: true, voiceInput: true, codeCopy: true, codePreview: true, likes: true, registration: true },
                defaultCredits: 350
            };
            this.saveSettings(this._settings);
        }
    }

    private save(key: string, data: any) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error(`Error saving to ${key}:`, e);
        }
    }

    // --- Users Repository ---

    get users() { return [...this._users]; }

    getUser(id: string) {
        return this._users.find(u => u.id === id);
    }

    findUserByUsername(username: string) {
        return this._users.find(u => u.username === username || u.email === username);
    }

    addUser(user: User) {
        this._users.push(user);
        this.save(DB_KEYS.USERS, this._users);
    }

    updateUser(id: string, updates: Partial<User>) {
        this._users = this._users.map(u => u.id === id ? { ...u, ...updates } : u);
        this.save(DB_KEYS.USERS, this._users);
        return this.getUser(id);
    }

    deleteUser(id: string) {
        this._users = this._users.filter(u => u.id !== id);
        this.save(DB_KEYS.USERS, this._users);
        // Cascade delete sessions
        this.deleteSessionsByUser(id);
    }

    // --- Sessions (Chats) Repository ---

    getSessionsByUser(userId: string) {
        return this._sessions.filter(s => s.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
    }

    getSession(id: string) {
        return this._sessions.find(s => s.id === id);
    }

    addSession(session: ChatSession) {
        this._sessions = [session, ...this._sessions];
        this.save(DB_KEYS.SESSIONS, this._sessions);
    }

    updateSession(id: string, updates: Partial<ChatSession>) {
        this._sessions = this._sessions.map(s => s.id === id ? { ...s, ...updates } : s);
        this.save(DB_KEYS.SESSIONS, this._sessions);
    }

    deleteSession(id: string) {
        this._sessions = this._sessions.filter(s => s.id !== id);
        this.save(DB_KEYS.SESSIONS, this._sessions);
    }

    private deleteSessionsByUser(userId: string) {
        this._sessions = this._sessions.filter(s => s.userId !== userId);
        this.save(DB_KEYS.SESSIONS, this._sessions);
    }

    // --- Plans Repository ---

    get plans() { return [...this._plans]; }

    addPlan(plan: PlanDetails) {
        this._plans.push(plan);
        this.save(DB_KEYS.PLANS, this._plans);
    }

    updatePlan(id: string, updates: Partial<PlanDetails>) {
        this._plans = this._plans.map(p => p.id === id ? { ...p, ...updates } : p);
        this.save(DB_KEYS.PLANS, this._plans);
    }

    deletePlan(id: string) {
        this._plans = this._plans.filter(p => p.id !== id);
        this.save(DB_KEYS.PLANS, this._plans);
    }

    // --- Settings Repository ---

    get settings() { return this._settings!; }

    saveSettings(settings: AppSettings) {
        this._settings = settings;
        this.save(DB_KEYS.SETTINGS, settings);
    }

    // --- Logs Repository ---

    get logs() { return [...this._logs].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); }

    addLog(log: Log) {
        this._logs = [log, ...this._logs];
        this.save(DB_KEYS.LOGS, this._logs);
    }

    deleteLog(id: string) {
        this._logs = this._logs.filter(l => l.id !== id);
        this.save(DB_KEYS.LOGS, this._logs);
    }

    // --- Coupons Repository ---

    get coupons() { return [...this._coupons]; }

    addCoupon(coupon: Coupon) {
        this._coupons.push(coupon);
        this.save(DB_KEYS.COUPONS, this._coupons);
    }

    updateCoupon(id: string, updates: Partial<Coupon>) {
        this._coupons = this._coupons.map(c => c.id === id ? { ...c, ...updates } : c);
        this.save(DB_KEYS.COUPONS, this._coupons);
    }

    deleteCoupon(id: string) {
        this._coupons = this._coupons.filter(c => c.id !== id);
        this.save(DB_KEYS.COUPONS, this._coupons);
    }

    // --- Subscriptions Repository ---

    get subscriptionRequests() { return [...this._requests]; }

    addSubscriptionRequest(req: SubscriptionRequest) {
        this._requests.push(req);
        this.save(DB_KEYS.REQUESTS, this._requests);
    }

    updateSubscriptionRequest(id: string, updates: Partial<SubscriptionRequest>) {
        this._requests = this._requests.map(r => r.id === id ? { ...r, ...updates } : r);
        this.save(DB_KEYS.REQUESTS, this._requests);
    }

    deleteSubscriptionRequest(id: string) {
        this._requests = this._requests.filter(r => r.id !== id);
        this.save(DB_KEYS.REQUESTS, this._requests);
    }

    // --- Transactions Repository ---

    get transactions() { return [...this._transactions]; }

    addTransaction(trx: Transaction) {
        this._transactions.push(trx);
        this.save(DB_KEYS.TRANSACTIONS, this._transactions);
    }

    // --- Notification Replies Repository ---

    get notificationReplies() { return [...this._replies]; }

    addReply(reply: NotificationReply) {
        this._replies = [reply, ...this._replies];
        this.save(DB_KEYS.REPLIES, this._replies);
    }

    deleteReply(id: string) {
        this._replies = this._replies.filter(r => r.id !== id);
        this.save(DB_KEYS.REPLIES, this._replies);
    }

    // --- Stats & Visits ---

    get visits() { return this._visits; }

    incrementVisits() {
        if (typeof localStorage === 'undefined') return this._visits;

        // Real Analytics Standard: Session expires after 30 minutes of inactivity.
        // This ensures the visit count is accurate for active sessions, not just hits or tabs.
        const NOW = Date.now();
        const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 Minutes
        
        const lastVisitTime = parseInt(localStorage.getItem('mora_last_visit_ts') || '0');
        
        if (NOW - lastVisitTime < SESSION_TIMEOUT) {
            // Session is still active, update timestamp to keep it alive
            localStorage.setItem('mora_last_visit_ts', NOW.toString());
            return this._visits; // Do not increment count
        }

        // New Session detected (First visit or returned after >30 mins)
        this._visits++;
        
        try {
            localStorage.setItem(DB_KEYS.STATS_VISITS, this._visits.toString());
            localStorage.setItem('mora_last_visit_ts', NOW.toString());
        } catch (e) {
            console.error("Failed to save visits stats:", e);
        }
        
        return this._visits;
    }
}

// Export a singleton instance
export const db = new DatabaseService();