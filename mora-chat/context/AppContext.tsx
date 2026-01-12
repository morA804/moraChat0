import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, Message, ChatSession, PlanType, UserStatus, Country, PlanDetails, AppSettings, Log, Coupon, SubscriptionRequest, Transaction, NotificationReply, UserNotification } from '../types';
import { db } from '../services/database';

interface AppContextType {
  user: User | null;
  register: (username: string, email: string, pass: string, country: Country, gender: 'male' | 'female', profilePic?: string, referralCode?: string) => Promise<void>;
  login: (username: string, pass: string) => boolean;
  logout: () => void;
  updateUserPlan: (plan: PlanType, status: UserStatus) => void;
  updateUserProfile: (data: Partial<User>) => void;
  deductCredits: (amount: number) => boolean;
  addCredits: (userId: string, amount: number) => void;
  toggleLikeMessage: (message: Message) => void;
  
  // Notification System
  userNotifications: UserNotification[];
  sendNotificationToUser: (target: 'all' | 'free' | 'paid' | 'specific', title: string, message: string, specificCode?: string) => void;
  deleteUserNotification: (notifId: string) => void;
  replyToNotification: (notifId: string, content: string) => void;
  notificationReplies: NotificationReply[];
  deleteNotificationReply: (id: string) => void;

  // Chat
  currentSession: ChatSession | null;
  sessions: ChatSession[];
  createNewSession: () => void;
  loadSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;
  addMessageToSession: (msg: Message) => void;
  
  // Admin Data
  allUsers: User[]; 
  plans: PlanDetails[];
  appSettings: AppSettings;
  logs: Log[];
  coupons: Coupon[];
  subscriptionRequests: SubscriptionRequest[];
  transactions: Transaction[]; // New Data
  totalVisits: number;
  
  // Admin Actions
  adminUpdateUser: (userId: string, data: Partial<User>) => void;
  deleteUser: (userId: string) => void;
  updateAppSettings: (settings: AppSettings) => void;
  addPlan: (plan: PlanDetails) => void;
  updatePlan: (id: string, plan: Partial<PlanDetails>) => void;
  deletePlan: (id: string) => void;
  addLog: (action: string, details: string) => void;
  deleteLog: (logId: string) => void;
  handleSubscription: (reqId: string, approve: boolean) => void;
  resetSubscription: (reqId: string) => void;
  deleteSubscription: (reqId: string) => void;
  clearPlanNotification: () => void;
  createCoupon: (coupon: Coupon) => void;
  updateCoupon: (id: string, data: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  validateCoupon: (code: string) => Coupon | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- React State (Syncs with DB) ---
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  
  // Admin State
  const [plans, setPlans] = useState<PlanDetails[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [subscriptionRequests, setSubscriptionRequests] = useState<SubscriptionRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]); // New State
  const [notificationReplies, setNotificationReplies] = useState<NotificationReply[]>([]); // New State
  const [totalVisits, setTotalVisits] = useState(0);
  const [appSettings, setAppSettings] = useState<AppSettings>(db.settings);

  // Ref to track currentSession without stale closures
  const currentSessionRef = useRef<ChatSession | null>(null);

  // --- Initialization & Data Sync ---
  const refreshData = () => {
      setAllUsers(db.users);
      setPlans(db.plans);
      setLogs(db.logs);
      setCoupons(db.coupons);
      setSubscriptionRequests(db.subscriptionRequests);
      setTransactions(db.transactions); // Sync transactions
      setNotificationReplies(db.notificationReplies);
      setAppSettings(db.settings);
      setTotalVisits(db.visits);
  };

  useEffect(() => {
    // Initial Load
    refreshData();
    db.incrementVisits(); // Track visit on load
    setTotalVisits(db.visits);

    // Auto Login
    const activeUserId = localStorage.getItem('mora_active_user_id');
    if (activeUserId) {
      const found = db.getUser(activeUserId);
      if (found) {
          setUser(found);
          setSessions(db.getSessionsByUser(found.id));
      }
    }
  }, []);

  // Sync Ref
  useEffect(() => {
      currentSessionRef.current = currentSession;
  }, [currentSession]);

  // --- Auth Actions ---

  // GENERATE UNIQUE REFERRAL CODE (Username + Random Digits)
  const generateReferralCode = (username: string) => {
    // Take first 6 chars of username, remove spaces
    const cleanName = username.replace(/\s+/g, '').substring(0, 6);
    // Generate 4 random digits
    const randomSuffix = Math.floor(1000 + Math.random() * 9000).toString();
    return `${cleanName} ${randomSuffix}`;
  };

  const addLog = (action: string, details: string) => {
      const newLog: Log = {
          id: Date.now().toString(),
          action,
          details,
          admin: user?.username || 'System',
          timestamp: new Date().toLocaleString()
      };
      db.addLog(newLog);
      setLogs(db.logs);
  };

  const register = async (username: string, email: string, pass: string, country: Country, gender: 'male' | 'female', profilePic?: string, referralCode?: string) => {
    let isAdmin = false;
    let finalStatus = UserStatus.NEEDS_PLAN; 

    // Hardcoded Admin Logic
    if (username === 'admen' && pass === 'Amr1221@gmail.com') {
      isAdmin = true;
      finalStatus = UserStatus.ACTIVE; 
    }

    // Referral Logic (Real System)
    // 1. New User gets default + 25 (if valid referral)
    // 2. Referrer gets + 50 (if limit < 10)
    let initialCredits = appSettings.defaultCredits; // Usually 350
    let usedReferral = false;

    if (referralCode && !isAdmin) {
        const referrer = db.users.find(u => u.referralCode === referralCode);
        if (referrer) {
            const currentUsage = referrer.referralUsageCount || 0;
            
            // Check Limit (10 Users Max)
            if (currentUsage < 10) {
                // Reward Referrer (+50)
                db.updateUser(referrer.id, { 
                    credits: referrer.credits + 50, 
                    maxCredits: referrer.maxCredits + 50,
                    referralUsageCount: currentUsage + 1
                });
                
                // Reward New User (+25)
                initialCredits += 25; 
                usedReferral = true;
                
                // Log notification for referrer (optional, using logs for now)
                addLog('نظام الإحالة', `المستخدم ${referrer.username} حصل على 50 كريدت (إحالة ${currentUsage + 1}/10)`);
            } else {
                console.log("Referral Limit Reached for code: " + referralCode);
            }
        }
    }

    // Attempt to fetch Real IP Address
    let ipAddress = `197.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`; // Simulation Fallback
    try {
        const res = await fetch('https://api.ipify.org?format=json');
        if (res.ok) {
            const data = await res.json();
            if (data.ip) {
                ipAddress = data.ip;
            }
        }
    } catch (e) {
        console.warn("Could not fetch real IP, using simulation.");
    }

    const newUser: User = {
      id: Date.now().toString(),
      name: username,
      username,
      email: isAdmin ? 'admin@mora.com' : email,
      password: pass, 
      country,
      gender,
      profilePic,
      plan: isAdmin ? PlanType.YEARLY : PlanType.FREE, 
      credits: isAdmin ? 50000 : initialCredits, // Will be 375 if referral used
      maxCredits: isAdmin ? 50000 : initialCredits,
      status: finalStatus,
      referralCode: isAdmin ? 'ADMEN 001' : generateReferralCode(username),
      referralUsageCount: 0,
      referredBy: usedReferral ? referralCode : undefined,
      joinDate: new Date().toISOString(),
      messagesCount: 0,
      likedMessages: [],
      ipAddress: ipAddress,
      planNotification: null,
      customUnlockedModels: [], // Initialize empty
      notifications: [] // Initialize empty
    };
    
    db.addUser(newUser);
    
    // IMMEDIATE REFRESH to ensure Admin Dashboard sees new user instantly
    refreshData();
    
    setUser(newUser);
    setSessions([]);
    setCurrentSession(null); 

    localStorage.setItem('mora_saved_creds', JSON.stringify({ username, password: pass }));
    localStorage.setItem('mora_active_user_id', newUser.id);
    addLog('تسجيل مستخدم', `تسجيل مستخدم جديد: ${username} (IP: ${ipAddress}) - رصيد البداية: ${newUser.credits}`);
  };

  const login = (username: string, pass: string) => {
    // Admin Check
    if (username === 'admen' && pass === 'Amr1221@gmail.com') {
        let adminUser = db.users.find(u => u.username === 'admen');
        // Auto-create admin if not in DB (first run)
        if (!adminUser) {
             adminUser = {
                 id: 'admin_id',
                 name: 'Administrator',
                 username: 'admen',
                 email: 'Amr1221@gmail.com',
                 country: { name: 'Admin', code: 'AD', flag: '🛡️', currency: '$', currencyFactor: 1 },
                 gender: 'male',
                 plan: PlanType.YEARLY,
                 credits: 50000,
                 maxCredits: 50000,
                 status: UserStatus.ACTIVE,
                 referralCode: 'ADMEN 001', // Distinct Admin Code
                 referralUsageCount: 0,
                 joinDate: new Date().toISOString(),
                 messagesCount: 0,
                 likedMessages: [],
                 ipAddress: '127.0.0.1',
                 customUnlockedModels: [],
                 notifications: []
             };
             db.addUser(adminUser);
        }
        setUser(adminUser);
        refreshData();
        localStorage.setItem('mora_active_user_id', adminUser.id);
        localStorage.setItem('mora_saved_creds', JSON.stringify({ username, password: pass }));
        addLog('دخول أدمن', 'تم تسجيل دخول المدير للنظام');
        return true;
    }

    const found = db.findUserByUsername(username);
    if (found && found.password === pass) {
      if (found.status === UserStatus.BANNED) {
          alert("هذا الحساب محظور");
          return false;
      }
      setUser(found);
      localStorage.setItem('mora_active_user_id', found.id);
      localStorage.setItem('mora_saved_creds', JSON.stringify({ username, password: pass }));

      setSessions(db.getSessionsByUser(found.id));
      setCurrentSession(null);
      addLog('تسجيل دخول', `المستخدم ${found.username} سجل دخول`);
      return true;
    }
    return false;
  };

  const logout = () => {
    addLog('تسجيل خروج', `المستخدم ${user?.username} سجل خروج`);
    setUser(null);
    localStorage.removeItem('mora_active_user_id');
    setCurrentSession(null);
    setSessions([]);
  };

  // --- Notification System ---

  const sendNotificationToUser = (target: 'all' | 'free' | 'paid' | 'specific', title: string, message: string, specificCode?: string) => {
      let targets: User[] = [];
      const notif: UserNotification = {
          id: Date.now().toString(),
          title,
          message,
          date: new Date().toLocaleString(),
          read: false
      };

      if (target === 'specific' && specificCode) {
          const u = db.users.find(u => u.referralCode === specificCode);
          if (u) targets = [u];
      } else if (target === 'free') {
          targets = db.users.filter(u => u.plan === PlanType.FREE);
      } else if (target === 'paid') {
          targets = db.users.filter(u => u.plan !== PlanType.FREE);
      } else {
          targets = db.users;
      }

      targets.forEach(u => {
          const currentNotifs = u.notifications || [];
          db.updateUser(u.id, { notifications: [notif, ...currentNotifs] });
      });
      refreshData();
  };

  const deleteUserNotification = (notifId: string) => {
      if (!user) return;
      const updatedNotifs = (user.notifications || []).filter(n => n.id !== notifId);
      const updatedUser = db.updateUser(user.id, { notifications: updatedNotifs });
      if (updatedUser) setUser(updatedUser);
  };

  const replyToNotification = (notifId: string, content: string) => {
      if (!user) return;
      const reply: NotificationReply = {
          id: Date.now().toString(),
          userId: user.id,
          username: user.username,
          notificationId: notifId,
          content,
          date: new Date().toLocaleString()
      };
      db.addReply(reply);
      setNotificationReplies(db.notificationReplies);
  };

  const deleteNotificationReply = (id: string) => {
      db.deleteReply(id);
      setNotificationReplies(db.notificationReplies);
  };

  // --- User Data Actions ---

  const updateUserPlan = (plan: PlanType, status: UserStatus) => {
    if (!user) return;
    
    if (status === UserStatus.PENDING_PAYMENT) {
        const req: SubscriptionRequest = {
            id: Date.now().toString(),
            userId: user.id,
            userName: user.username,
            plan: plan,
            date: new Date().toLocaleString(),
            status: 'pending'
        };
        db.addSubscriptionRequest(req);
        setSubscriptionRequests(db.subscriptionRequests);
    }

    // Lookup REAL plan details from Database to ensure credits are correct
    const planDetails = plans.find(p => p.type === plan);
    
    // Determine Credits Update Logic
    // If activating FREE plan, we must NOT decrease credits if they are higher (e.g. 375 referral bonus > 350 standard)
    let newCredits = user.credits;
    let newMaxCredits = user.maxCredits;

    if (status === UserStatus.ACTIVE && planDetails) {
        if (plan === PlanType.FREE) {
            // If Free plan, ensure we don't wipe out the referral bonus.
            // Take the maximum of current credits (which might include bonus) and plan baseline
            newCredits = Math.max(user.credits, planDetails.credits);
            newMaxCredits = Math.max(user.maxCredits, planDetails.credits);
        } else {
            // For Paid plans, give the full plan amount
            newCredits = planDetails.credits;
            newMaxCredits = planDetails.credits;
        }
    }

    const updates: Partial<User> = { 
      plan, 
      status, 
      credits: newCredits,
      maxCredits: newMaxCredits
    };
    
    const updatedUser = db.updateUser(user.id, updates);
    if (updatedUser) {
        setUser(updatedUser);
        refreshData();
    }
  };
  
  const updateUserProfile = (data: Partial<User>) => {
      if (!user) return;
      const updatedUser = db.updateUser(user.id, data);
      if (updatedUser) {
          setUser(updatedUser);
          refreshData();
      }
  };

  const deductCredits = (amount: number) => {
    if (!user || user.credits < amount) return false;
    const updatedUser = db.updateUser(user.id, {
        credits: user.credits - amount,
        messagesCount: user.messagesCount + 1
    });
    if (updatedUser) {
        setUser(updatedUser);
        refreshData();
    }
    return true;
  };

  const addCredits = (userId: string, amount: number) => {
    const u = db.getUser(userId);
    if (u) {
        db.updateUser(userId, { 
            credits: u.credits + amount,
            maxCredits: Math.max(u.maxCredits, u.credits + amount)
        });
        refreshData();
        if (user && user.id === userId) {
            const updatedMe = db.getUser(user.id);
            if (updatedMe) setUser(updatedMe);
        }
        addLog('إضافة رصيد', `تم إضافة ${amount} كريدت للمستخدم ${u.username}`);
    }
  };

  const toggleLikeMessage = (message: Message) => {
      if (!user) return;
      const isLiked = user.likedMessages?.some(m => m.id === message.id);
      let updatedLikes = user.likedMessages || [];
      
      if (isLiked) {
          updatedLikes = updatedLikes.filter(m => m.id !== message.id);
      } else {
          updatedLikes = [message, ...updatedLikes];
      }
      
      const updatedUser = db.updateUser(user.id, { likedMessages: updatedLikes });
      if (updatedUser) {
          setUser(updatedUser);
          refreshData();
      }
  };

  // --- Session Management ---

  const createNewSession = () => {
    setCurrentSession(null); 
  };

  const loadSession = (sessionId: string) => {
      const session = db.getSession(sessionId);
      if (session) setCurrentSession(session);
  };

  const deleteSession = (sessionId: string) => {
      db.deleteSession(sessionId);
      setSessions(db.getSessionsByUser(user!.id));
      if (currentSession?.id === sessionId) {
          setCurrentSession(null);
      }
  };

  const addMessageToSession = (msg: Message) => {
    const activeSession = currentSessionRef.current;
    
    if (!activeSession) {
      const newSession: ChatSession = {
        id: Date.now().toString(),
        userId: user!.id,
        title: msg.content.substring(0, 30) + (msg.content.length > 30 ? '...' : ''),
        messages: [msg],
        createdAt: Date.now()
      };
      db.addSession(newSession);
      setSessions(db.getSessionsByUser(user!.id));
      setCurrentSession(newSession);
    } else {
      const updatedSession = { ...activeSession, messages: [...activeSession.messages, msg] };
      db.updateSession(activeSession.id, { messages: updatedSession.messages });
      setSessions(db.getSessionsByUser(user!.id));
      setCurrentSession(updatedSession);
    }
  };

  // --- Admin Functions ---

  const adminUpdateUser = (userId: string, data: Partial<User>) => {
    // NOTE: Ensure specific credit updates if plan is changed
    db.updateUser(userId, data);
    refreshData();
    if (user && user.id === userId) {
        setUser(db.getUser(userId) || null);
    }
    // Dont log if just unlocking models to avoid spam, or customize log
    if (!data.customUnlockedModels) {
        const details = data.plan ? `تغيير الباقة إلى ${data.plan}` : `تحديث بيانات المستخدم`;
        addLog('تعديل مستخدم', `${details} - ID: ${userId}`);
    } else {
        addLog('إدارة موديلات', `تعديل صلاحيات الموديلات للمستخدم ${userId}`);
    }
  };

  const deleteUser = (userId: string) => {
    db.deleteUser(userId);
    refreshData();
    if (user && user.id === userId) logout();
    addLog('حذف مستخدم', `حذف المستخدم ${userId}`);
  };

  const updateAppSettings = (settings: AppSettings) => {
      db.saveSettings(settings);
      setAppSettings(settings);
      addLog('إعدادات', 'تم تحديث إعدادات التطبيق');
  };

  const addPlan = (plan: PlanDetails) => {
      db.addPlan(plan);
      setPlans(db.plans);
      addLog('إدارة الباقات', `إضافة باقة جديدة: ${plan.name}`);
  };
  
  const updatePlan = (id: string, updated: Partial<PlanDetails>) => {
      db.updatePlan(id, updated);
      setPlans(db.plans);
      addLog('إدارة الباقات', `تعديل الباقة: ${id}`);
  };
  
  const deletePlan = (id: string) => {
      db.deletePlan(id);
      setPlans(db.plans);
      addLog('إدارة الباقات', `حذف الباقة: ${id}`);
  };

  const deleteLog = (logId: string) => {
      db.deleteLog(logId);
      setLogs(db.logs);
  };

  const handleSubscription = (reqId: string, approve: boolean) => {
      const req = db.subscriptionRequests.find(r => r.id === reqId);
      if (!req) return;

      if (approve) {
         const u = db.getUser(req.userId);
         if (u) {
             const planDetails = plans.find(p => p.type === req.plan);
             
             // 1. Log Transaction
             const price = planDetails?.priceUSD || 0;
             if (price > 0) {
                 const trx: Transaction = {
                     id: Date.now().toString(),
                     userId: req.userId,
                     amount: price,
                     type: 'credit',
                     description: `اشتراك جديد: ${req.plan}`,
                     date: new Date().toISOString()
                 };
                 db.addTransaction(trx);
             }

             // 2. Update User
             const updatedUser = db.updateUser(req.userId, {
                plan: req.plan as PlanType, 
                status: UserStatus.ACTIVE,
                // Apply Full Plan Credits
                credits: planDetails ? planDetails.credits : u.credits,
                maxCredits: planDetails ? planDetails.credits : u.maxCredits,
                planNotification: 'approved'
             });
             if (user && user.id === req.userId && updatedUser) setUser(updatedUser);
         }
      } else {
          // Reject
          const u = db.getUser(req.userId);
          if (u) {
              const updatedUser = db.updateUser(req.userId, { planNotification: 'rejected' });
              if (user && user.id === req.userId && updatedUser) setUser(updatedUser);
          }
      }
      
      db.updateSubscriptionRequest(reqId, { status: approve ? 'approved' : 'rejected' });
      setSubscriptionRequests(db.subscriptionRequests);
      refreshData();
      addLog('اشتراكات', `${approve ? 'موافقة على' : 'رفض'} اشتراك للمستخدم ${req.userName}`);
  };

  const resetSubscription = (reqId: string) => {
      db.updateSubscriptionRequest(reqId, { status: 'pending' });
      setSubscriptionRequests(db.subscriptionRequests);
      addLog('اشتراكات', `إعادة تعيين حالة الاشتراك للطلب ${reqId}`);
  };

  const deleteSubscription = (reqId: string) => {
      db.deleteSubscriptionRequest(reqId);
      setSubscriptionRequests(db.subscriptionRequests);
      addLog('اشتراكات', `حذف طلب الاشتراك ${reqId}`);
  };

  const clearPlanNotification = () => {
      if (!user) return;
      const updatedUser = db.updateUser(user.id, { planNotification: null });
      if (updatedUser) setUser(updatedUser);
      refreshData();
  };

  const createCoupon = (coupon: Coupon) => {
      db.addCoupon(coupon);
      setCoupons(db.coupons);
      addLog('كوبونات', `إنشاء كوبون جديد: ${coupon.code}`);
  };

  const updateCoupon = (id: string, data: Partial<Coupon>) => {
      db.updateCoupon(id, data);
      setCoupons(db.coupons);
      addLog('كوبونات', `تعديل كوبون: ${id}`);
  };

  const deleteCoupon = (id: string) => {
      db.deleteCoupon(id);
      setCoupons(db.coupons);
      addLog('كوبونات', `حذف كوبون: ${id}`);
  };

  const validateCoupon = (code: string): Coupon | null => {
      const coupon = db.coupons.find(c => c.code === code);
      if (!coupon) return null;
      if (new Date(coupon.expiry) < new Date()) return null; // Expired
      if (coupon.used >= coupon.usageLimit) return null; // Limit reached
      return coupon;
  };

  return (
    <AppContext.Provider value={{ 
      user, register, login, logout, updateUserPlan, updateUserProfile, deductCredits, addCredits, toggleLikeMessage,
      currentSession, sessions, createNewSession, loadSession, deleteSession, addMessageToSession,
      allUsers, adminUpdateUser, deleteUser,
      plans, appSettings, logs, coupons, subscriptionRequests, totalVisits, transactions,
      updateAppSettings, addPlan, updatePlan, deletePlan, addLog, deleteLog, 
      handleSubscription, resetSubscription, deleteSubscription, clearPlanNotification,
      createCoupon, updateCoupon, deleteCoupon, validateCoupon,
      sendNotificationToUser, deleteUserNotification, replyToNotification,
      notificationReplies, deleteNotificationReply, userNotifications: user?.notifications || []
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};