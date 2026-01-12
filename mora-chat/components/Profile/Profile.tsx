import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { PLANS } from '../../constants';
import { PlanType } from '../../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { User, CreditCard, MessageSquare, Activity, Copy, X, Edit2, ArrowRightLeft, Sparkles, ChevronRight, Camera, Lock, Eye, EyeOff, Shield, Mail, Globe, Hash, CheckCheck, Fingerprint, ShieldCheck, Wifi, Rocket, ArrowUpRight, Coins, Crown, Leaf, Star, Gem, Unlock } from 'lucide-react';

interface ProfileProps {
    onClose?: () => void;
    onSwitchToPlans?: () => void;
}

// Updated Avatars - Cooler Seeds
const AVATARS = [
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Tyler",   // Cool Male 1
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Mason",  // Cool Male 2
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Amara",  // Female 1
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Celeste" // Female 2
];

const Profile: React.FC<ProfileProps> = ({ onClose, onSwitchToPlans }) => {
    const { user, updateUserProfile, logout } = useApp();
    const [editMode, setEditMode] = useState(false);
    const [newName, setNewName] = useState(user?.name || '');
    const [showSensitive, setShowSensitive] = useState(false); // Toggle masking
    const [copiedId, setCopiedId] = useState(false);
    const [securityScan, setSecurityScan] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false); // New State for Upgrade Modal
    const [walletAnimating, setWalletAnimating] = useState(false); // State for Wallet Animation
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!user) return null;

    const currentPlan = PLANS.find(p => p.type === user.plan);
    const referralCount = user.referralUsageCount || 0;
    const isReferralFull = referralCount >= 10;
    
    // Stats for Chart
    const data = [
        { name: 'Used', value: user.maxCredits - user.credits },
        { name: 'Remaining', value: user.credits }
    ];
    const COLORS = ['#ef4444', '#10b981'];

    const handleSaveProfile = () => {
        updateUserProfile({ name: newName });
        setEditMode(false);
    };

    const handleAvatarSelect = (url: string) => {
        updateUserProfile({ profilePic: url });
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            updateUserProfile({ profilePic: reader.result as string });
          };
          reader.readAsDataURL(file);
        }
    };

    const handleSwitchPlan = () => {
        // If user is on FREE Plan, show the special modal
        if (user.plan === PlanType.FREE) {
            setShowUpgradeModal(true);
        } else {
            // Directly go to plans if already on a paid plan
            if (onSwitchToPlans) {
                onSwitchToPlans();
            } else {
                window.location.hash = '#plans';
            }
        }
    };
    
    const confirmSwitch = () => {
        setShowUpgradeModal(false);
        if (onSwitchToPlans) {
            onSwitchToPlans();
        } else {
            window.location.hash = '#plans';
        }
    };

    const handleCopyId = () => {
        navigator.clipboard.writeText(user.id);
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 2000);
    }

    const handleSecurityCheck = () => {
        setSecurityScan(true);
        setTimeout(() => setSecurityScan(false), 2000);
    };

    const handleWalletClick = () => {
        if (walletAnimating) return;
        setWalletAnimating(true);
        // Ensure animation runs fully and stays for 3 seconds
        setTimeout(() => setWalletAnimating(false), 3500); 
    };

    // Masking Helper
    const maskString = (str: string, type: 'email' | 'id') => {
        if (showSensitive) return str;
        if (type === 'email') {
            const [name, domain] = str.split('@');
            if (!domain) return str;
            return `${name.substring(0, 2)}***@${domain}`;
        }
        if (type === 'id') {
            return str.substring(0, 4) + '••••••••••';
        }
        return str;
    };
    
    // Determine Fallback based on gender if profilePic is somehow empty
    const defaultAvatar = user.gender === 'female' 
        ? "https://api.dicebear.com/7.x/avataaars/svg?seed=Celeste" 
        : "https://api.dicebear.com/7.x/avataaars/svg?seed=Tyler";

    // Helper for Plan Visuals
    const getPlanVisuals = (planType: PlanType) => {
        switch (planType) {
            case PlanType.FREE:
                return {
                    gradient: "from-slate-400 via-gray-500 to-slate-600",
                    border: "border-slate-500/50",
                    shadow: "shadow-slate-500/20",
                    icon: <Leaf className="text-white drop-shadow-md" size={28} />,
                    labelClass: "text-slate-100",
                    bgGlow: "bg-slate-500/20"
                };
            case PlanType.WEEKLY:
                return {
                    gradient: "from-blue-400 via-cyan-500 to-blue-600",
                    border: "border-blue-500/50",
                    shadow: "shadow-blue-500/20",
                    icon: <Rocket className="text-white drop-shadow-md" size={28} />,
                    labelClass: "text-white",
                    bgGlow: "bg-blue-500/20"
                };
            case PlanType.MONTHLY:
                return {
                    gradient: "from-purple-400 via-fuchsia-500 to-purple-600",
                    border: "border-purple-500/50",
                    shadow: "shadow-purple-500/20",
                    icon: <Gem className="text-white drop-shadow-md" size={28} />,
                    labelClass: "text-white",
                    bgGlow: "bg-purple-500/20"
                };
            case PlanType.YEARLY:
                return {
                    gradient: "from-amber-300 via-yellow-500 to-amber-600",
                    border: "border-amber-500/60",
                    shadow: "shadow-amber-500/40",
                    icon: <Crown className="text-white drop-shadow-md" size={28} />,
                    labelClass: "text-white",
                    bgGlow: "bg-amber-500/20"
                };
            default:
                return {
                    gradient: "from-gray-400 to-gray-600",
                    border: "border-white/20",
                    shadow: "shadow-white/10",
                    icon: <Star className="text-white" size={28} />,
                    labelClass: "text-white",
                    bgGlow: "bg-white/10"
                };
        }
    };

    const planVisuals = getPlanVisuals(user.plan);

    return (
        <div className="min-h-screen bg-[#0f172a] p-4 md:p-6 overflow-y-auto relative font-cairo" dir="rtl">
             {/* Dynamic Blurred Background based on Avatar */}
            <div 
                className="absolute inset-0 z-0 pointer-events-none transition-all duration-1000 ease-in-out"
                style={{
                    backgroundImage: `url(${user.profilePic || defaultAvatar})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'blur(50px) brightness(0.2)',
                    opacity: 0.8
                }}
            ></div>

            {/* Header */}
            <div className="flex justify-between items-center mb-8 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-500/20 rounded-full border border-blue-500/30 backdrop-blur-md">
                        <User size={24} className="text-blue-400" />
                    </div>
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-l from-blue-400 to-cyan-200">الملف الشخصي</h1>
                        <p className="text-slate-300 text-xs opacity-80">إدارة حسابك</p>
                    </div>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-2 bg-slate-800/50 backdrop-blur rounded-full hover:bg-slate-700 text-slate-300 transition-colors">
                        <X size={24} />
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto relative z-10">
                {/* User Info Card - WORLD CLASS DESIGN */}
                <div className="lg:col-span-1 bg-slate-900/60 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl relative overflow-hidden flex flex-col items-center text-center shadow-[0_0_30px_rgba(0,0,0,0.5)] h-fit group/card transition-all hover:border-white/20">
                    
                    {/* Animated Border Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10 pointer-events-none"></div>

                    {/* Profile Picture with Camera Icon */}
                    <div className="relative mb-6 group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400 via-blue-500 to-purple-600 rounded-full blur-md opacity-50 group-hover:opacity-80 transition-opacity duration-500 animate-pulse"></div>
                        <div className="w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden border-[3px] border-slate-900 group-hover:border-white/50 transition-colors shadow-2xl bg-black relative z-10">
                            <img src={user.profilePic || defaultAvatar} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                        
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-1 right-1 bg-white text-black p-2 rounded-full hover:scale-110 transition-transform shadow-lg z-20 border-2 border-slate-900"
                            title="تغيير الصورة"
                        >
                             <Camera size={16} />
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            onChange={handleImageUpload} 
                        />
                    </div>

                    {/* Name & Tag */}
                    {editMode ? (
                        <div className="flex gap-2 w-full mb-2 bg-white/10 p-1.5 rounded-xl border border-white/10">
                            <input 
                                type="text" 
                                value={newName} 
                                onChange={(e) => setNewName(e.target.value)} 
                                className="flex-1 bg-transparent border-none text-center text-white font-bold focus:outline-none"
                                autoFocus
                            />
                            <button onClick={handleSaveProfile} className="bg-green-500 text-black p-1.5 rounded-lg hover:bg-green-400 transition"><ArrowRightLeft size={16}/></button>
                        </div>
                    ) : (
                        <h2 className="text-2xl font-bold text-white mb-1 flex items-center justify-center gap-2 drop-shadow-md">
                            {user.name} 
                            <button onClick={() => { setEditMode(true); setNewName(user.name); }} className="text-slate-400 hover:text-white transition-colors"><Edit2 size={14} /></button>
                        </h2>
                    )}
                    <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 px-4 py-1 rounded-full border border-blue-500/30 mb-8">
                        <p className="text-blue-200 text-xs font-mono tracking-wider">@{user.username}</p>
                    </div>

                    {/* Data Section - Holographic Style */}
                    <div className="w-full space-y-4 mb-8">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2 px-2 uppercase tracking-widest font-bold">
                            <span>Identity Data</span>
                            <button onClick={() => setShowSensitive(!showSensitive)} className="hover:text-white transition flex items-center gap-1">
                                {showSensitive ? <EyeOff size={12} /> : <Eye size={12} />}
                                {showSensitive ? 'Hide' : 'Show'}
                            </button>
                        </div>

                        {/* ID Card */}
                        <div 
                            onClick={handleCopyId}
                            className="relative group cursor-pointer overflow-hidden rounded-xl border border-white/5 bg-slate-900/50 hover:bg-slate-800/80 transition-all duration-300"
                        >
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-400 to-amber-600"></div>
                            <div className="p-3 flex items-center gap-3">
                                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500 group-hover:text-amber-400 transition-colors">
                                    <Fingerprint size={18} />
                                </div>
                                <div className="flex-1 text-right">
                                    <div className="text-[9px] text-slate-500 uppercase font-bold tracking-widest mb-0.5">User ID</div>
                                    <div className="text-xs font-mono text-slate-200 tracking-wider group-hover:text-white transition-colors truncate">
                                        {maskString(user.id, 'id')}
                                    </div>
                                </div>
                                {copiedId ? <CheckCheck size={16} className="text-green-400" /> : <Copy size={16} className="text-slate-600 group-hover:text-amber-500 transition-colors" />}
                            </div>
                        </div>

                        {/* Email Card */}
                        <div className="relative group overflow-hidden rounded-xl border border-white/5 bg-slate-900/50 hover:bg-slate-800/80 transition-all duration-300">
                             <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-blue-600"></div>
                             <div className="p-3 flex items-center gap-3">
                                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500 group-hover:text-blue-400 transition-colors">
                                    <Mail size={18} />
                                </div>
                                <div className="flex-1 text-right overflow-hidden">
                                    <div className="text-[9px] text-slate-500 uppercase font-bold tracking-widest mb-0.5">Email Address</div>
                                    <div className="text-xs font-mono text-slate-200 tracking-wider group-hover:text-white transition-colors truncate" dir="ltr">
                                        {maskString(user.email, 'email')}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Country Card */}
                        <div className="relative group overflow-hidden rounded-xl border border-white/5 bg-slate-900/50 hover:bg-slate-800/80 transition-all duration-300">
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-green-400 to-green-600"></div>
                            <div className="p-3 flex items-center gap-3">
                                <div className="p-2 bg-green-500/10 rounded-lg text-green-500 group-hover:text-green-400 transition-colors">
                                    <Globe size={18} />
                                </div>
                                <div className="flex-1 text-right">
                                    <div className="text-[9px] text-slate-500 uppercase font-bold tracking-widest mb-0.5">Region</div>
                                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors flex items-center gap-2">
                                        <span className="text-lg leading-none">{user.country.flag}</span>
                                        {user.country.name}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Inline Avatar Selector */}
                    <div className="w-full mb-6 pt-4 border-t border-white/5">
                        <div className="text-right text-[10px] text-slate-500 mb-3 font-bold uppercase tracking-wider">Change Avatar</div>
                        <div className="grid grid-cols-4 gap-3">
                            {AVATARS.map((avatar, idx) => (
                                <button 
                                    key={idx} 
                                    onClick={() => handleAvatarSelect(avatar)} 
                                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all hover:scale-110 ${user.profilePic === avatar ? 'border-amber-500 opacity-100 shadow-[0_0_15px_rgba(245,158,11,0.4)]' : 'border-transparent opacity-60 hover:opacity-100 grayscale hover:grayscale-0'}`}
                                >
                                    <img src={avatar} alt="Avatar" className="w-full h-full object-cover bg-black/40" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Interactive Security Status Widget (Replaces Logout) */}
                    <div 
                        onClick={handleSecurityCheck}
                        className="mt-auto w-full bg-emerald-900/20 border border-emerald-500/20 rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-emerald-900/30 transition-all hover:border-emerald-500/40 relative overflow-hidden"
                    >
                        {/* Scan Effect Line */}
                        {securityScan && <div className="absolute top-0 bottom-0 w-1 bg-emerald-400 blur-sm animate-[scan_1.5s_linear]"></div>}
                        
                        <div className="flex items-center gap-3 relative z-10">
                            <div className="p-2.5 bg-emerald-500 rounded-xl text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                                {securityScan ? <Activity size={20} className="animate-spin" /> : <ShieldCheck size={20} />}
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-0.5">
                                    {securityScan ? 'SYSTEM SCANNING...' : 'SYSTEM SECURE'}
                                </div>
                                <div className="text-xs text-white font-bold flex items-center gap-1.5">
                                    <Wifi size={10} className="text-emerald-400" />
                                    <span>Encrypted Connection</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                    </div>
                </div>

                {/* Plan & Stats */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* --- PROFESSIONAL PLAN CARD --- */}
                    <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden shadow-xl">
                        
                        <div className="flex justify-between items-start relative z-10 mb-4">
                            {/* NEW: PROFESSIONAL PLAN TYPE DISPLAY */}
                            <div className={`relative group p-1 rounded-2xl transition-all duration-500 hover:scale-[1.01] w-full max-w-sm`}>
                                {/* Animated Glow Background */}
                                <div className={`absolute inset-0 bg-gradient-to-r ${planVisuals.gradient} blur-2xl opacity-20 group-hover:opacity-40 animate-pulse transition-opacity`}></div>
                                
                                {/* Card Content */}
                                <div className={`relative bg-slate-900/80 backdrop-blur-xl border ${planVisuals.border} p-4 rounded-xl flex items-center justify-between shadow-2xl overflow-hidden`}>
                                    {/* Shimmer Effect */}
                                    <div className="absolute top-0 bottom-0 left-[-100%] w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent transform skew-x-12 animate-[shimmer_4s_infinite]"></div>

                                    <div className="flex items-center gap-4 z-10">
                                        <div className={`p-3 rounded-full bg-gradient-to-br ${planVisuals.gradient} shadow-lg border border-white/20`}>
                                            {planVisuals.icon}
                                        </div>
                                        <div>
                                            <h3 className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">نوع الباقة</h3>
                                            <div className={`text-2xl md:text-3xl font-black ${planVisuals.labelClass} drop-shadow-md tracking-tight`}>
                                                {user.plan}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Status Indicator Pill */}
                                    <div className="flex flex-col items-end z-10 pl-2">
                                        <div className="bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10 text-[10px] font-bold text-white flex items-center gap-1.5 shadow-sm">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_5px_#22c55e]"></div>
                                            {user.status === 'نشط' ? 'Active' : user.status}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Interactive Wallet Icon with Professional Flying Balance Animation */}
                            <div 
                                onClick={handleWalletClick}
                                className="relative w-16 h-16 bg-gradient-to-br from-amber-500/10 to-transparent rounded-2xl flex items-center justify-center border border-amber-500/20 cursor-pointer hover:bg-amber-500/20 transition-all hover:scale-105 active:scale-95 group overflow-visible ml-4"
                            >
                                <CreditCard size={32} className={`text-amber-400 transition-all duration-500 z-10 ${walletAnimating ? 'scale-110 -rotate-12 text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.8)]' : 'group-hover:text-amber-300'}`} />
                                
                                {/* Ring ripple effect */}
                                {walletAnimating && (
                                    <>
                                        <div className="absolute inset-0 rounded-2xl border-2 border-amber-400/50 animate-[ping_1s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
                                        <div className="absolute inset-0 bg-amber-500/20 rounded-2xl blur-xl animate-pulse"></div>
                                    </>
                                )}

                                {/* Flying Balance - Professional Presentation */}
                                {walletAnimating && (
                                    <div className="absolute bottom-full mb-6 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-50 w-max">
                                        <div className="relative animate-[popupAndStay_3.5s_ease-out_forwards] flex flex-col items-center">
                                            
                                            {/* Glowing Number Pill */}
                                            <div className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-black font-black text-2xl px-6 py-2 rounded-full shadow-[0_0_30px_rgba(245,158,11,0.6)] border-2 border-yellow-100 flex items-center gap-2 whitespace-nowrap backdrop-blur-sm relative overflow-hidden">
                                                <div className="absolute inset-0 bg-white/30 animate-[shine_1s_infinite]"></div>
                                                <Coins size={20} className="text-black fill-black" />
                                                <span className="tracking-tighter">{user.credits.toLocaleString()}</span>
                                            </div>
                                            
                                            <div className="text-xs text-amber-300 font-bold text-center mt-2 tracking-[0.2em] uppercase drop-shadow-md opacity-0 animate-[fadeIn_0.5s_0.2s_forwards]">
                                                Available Balance
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {/* Coin Shower Particles */}
                                {walletAnimating && (
                                    <>
                                        {[...Array(6)].map((_, i) => (
                                            <div 
                                                key={i}
                                                className="absolute text-yellow-300"
                                                style={{
                                                    top: '50%',
                                                    left: '50%',
                                                    animation: `coinExplosion 1s ease-out forwards ${i * 0.1}s`,
                                                    transform: `rotate(${i * 60}deg) translateY(-20px)`
                                                }}
                                            >
                                                <Sparkles size={8 + Math.random() * 8} />
                                            </div>
                                        ))}
                                    </>
                                )}
                            </div>

                        </div>
                        
                        {/* Switch Plan Button */}
                        <div className="relative z-10 mt-6 pt-6 border-t border-white/10 flex flex-col items-start gap-2">
                            <button 
                                onClick={handleSwitchPlan}
                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold rounded-xl hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all transform hover:scale-[1.03] group/btn"
                            >
                                <Sparkles size={18} className="group-hover/btn:animate-pulse" />
                                ترقية أو تغيير الباقة
                                <ChevronRight size={16} />
                            </button>
                            <span className="text-amber-400 text-[10px] font-bold mr-1 animate-pulse opacity-80">🔥 احصل على مميزات إضافية</span>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Usage Chart */}
                        <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl flex flex-col items-center justify-center shadow-lg">
                            <h4 className="text-slate-300 font-bold mb-4 flex items-center gap-2">
                                <Activity size={18} className="text-cyan-400"/> استهلاك الكريدت
                            </h4>
                            <div className="w-40 h-40 relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={data} cx="50%" cy="50%" innerRadius={35} outerRadius={50} paddingAngle={5} dataKey="value">
                                            {data.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                                    <span className="text-xl font-bold text-white">{Math.round((user.credits / user.maxCredits) * 100)}%</span>
                                    <span className="text-[10px] text-slate-400">متبقي</span>
                                </div>
                            </div>
                            <div className="flex justify-between w-full mt-4 text-xs px-4 bg-black/20 py-2 rounded-xl">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                    <span className="text-slate-300">متبقي ({user.credits})</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                    <span className="text-slate-300">مستخدم ({user.maxCredits - user.credits})</span>
                                </div>
                            </div>
                        </div>

                        {/* Referral Card */}
                        <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl flex flex-col shadow-lg relative overflow-hidden">
                             <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/10 rounded-bl-full"></div>
                            <h4 className="text-slate-300 font-bold mb-3 flex items-center gap-2 relative z-10">
                                <div className="p-1 bg-amber-500 rounded text-black font-bold text-xs">$$</div> كود الدعوة
                            </h4>
                            <p className="text-xs text-slate-400 mb-4 leading-relaxed relative z-10">
                                شارك كود الدعوة مع أصدقائك واحصل على <span className="text-green-400 font-bold">50 كريدت</span> لكل مستخدم يسجل من خلالك!
                            </p>
                            
                            {/* Referral Code Display */}
                            <div className={`bg-black/40 border rounded-xl p-3 flex justify-between items-center mb-2 group transition-colors relative z-10 ${isReferralFull ? 'border-red-500/30' : 'border-amber-500/20 hover:border-amber-500/50'}`}>
                                <div className="flex flex-col">
                                    <code className={`font-mono font-bold text-lg tracking-widest ${isReferralFull ? 'text-red-400 line-through' : 'text-amber-400'}`}>{user.referralCode}</code>
                                    {isReferralFull && <span className="text-[10px] text-red-400 font-bold">الحد الأقصى مكتمل</span>}
                                </div>
                                
                                {isReferralFull ? (
                                    <div className="p-2 bg-red-500/10 rounded-lg text-red-400 cursor-not-allowed">
                                        <Lock size={18} />
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => navigator.clipboard.writeText(user.referralCode)}
                                        className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition"
                                        title="نسخ الكود"
                                    >
                                        <Copy size={18} />
                                    </button>
                                )}
                            </div>

                            {/* Referral Limit Progress */}
                            <div className="w-full bg-black/20 rounded-full h-2 mt-2 mb-1 overflow-hidden border border-white/5">
                                <div 
                                    className={`h-full rounded-full transition-all duration-500 ${isReferralFull ? 'bg-red-500' : 'bg-green-500'}`} 
                                    style={{ width: `${(referralCount / 10) * 100}%` }}
                                ></div>
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-400 mb-4 font-mono">
                                <span>الاستخدام: {referralCount}/10</span>
                                {isReferralFull ? <span className="text-red-400 font-bold">Closed</span> : <span className="text-green-400">Open</span>}
                            </div>

                            <div className="mt-auto flex items-center gap-2 text-xs text-green-400 bg-green-500/10 p-2 rounded-lg w-fit relative z-10">
                                <Activity size={14} />
                                <span>تمت دعوة: {referralCount} مستخدمين</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl flex items-center justify-between shadow-lg">
                         <div className="flex items-center gap-4">
                             <div className="p-3 bg-purple-500/10 rounded-full text-purple-400 border border-purple-500/20"><MessageSquare size={24} /></div>
                             <div>
                                 <h4 className="font-bold text-white">إحصائيات الرسائل</h4>
                                 <p className="text-xs text-slate-400">مجموع الرسائل المرسلة</p>
                             </div>
                         </div>
                         <div className="text-3xl font-bold text-white font-mono">{user.messagesCount}</div>
                    </div>
                </div>
            </div>

            {/* UPGRADE / SWITCH PLAN MODAL FOR FREE USERS */}
            {showUpgradeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn font-cairo">
                    <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/40 rounded-3xl max-w-md w-full p-8 relative shadow-[0_0_60px_rgba(245,158,11,0.2)] text-center overflow-hidden">
                        
                        {/* Animated Glows */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

                        <button 
                            onClick={() => setShowUpgradeModal(false)}
                            className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors z-20"
                        >
                            <X size={20} className="text-slate-400" />
                        </button>

                        <div className="w-20 h-20 mx-auto mb-6 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                            <Rocket size={40} className="text-amber-400 animate-pulse" />
                        </div>

                        <h3 className="text-2xl font-bold text-white mb-2">ترقية الحساب</h3>
                        <p className="text-slate-300 text-sm leading-relaxed mb-6 font-light">
                            عند اشتراكك في خطة جديدة، سيتم تحويل حسابك تلقائياً والاستمتاع بكافة المميزات الحصرية فوراً.
                        </p>

                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={confirmSwitch}
                                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transform hover:scale-[1.02] flex items-center justify-center gap-2"
                            >
                                <Sparkles size={18} />
                                عرض الباقات المتاحة
                            </button>
                            <button 
                                onClick={() => setShowUpgradeModal(false)}
                                className="w-full py-3 bg-transparent hover:bg-white/5 text-slate-400 font-medium rounded-xl transition-colors"
                            >
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            <style>{`
                @keyframes popupAndStay {
                    0% { transform: translateY(0) scale(0.5); opacity: 0; }
                    10% { transform: translateY(-50px) scale(1.1); opacity: 1; }
                    80% { transform: translateY(-50px) scale(1.1); opacity: 1; }
                    100% { transform: translateY(-70px) scale(1); opacity: 0; }
                }
                @keyframes coinExplosion {
                    0% { transform: translate(0,0) scale(0); opacity: 1; }
                    100% { transform: translate(var(--tx, 40px), var(--ty, -40px)) scale(0); opacity: 0; }
                }
                @keyframes shine {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
                 @keyframes scan {
                    0% { left: -10%; opacity: 0; }
                    20% { opacity: 1; }
                    80% { opacity: 1; }
                    100% { left: 110%; opacity: 0; }
                }
                @keyframes shimmer {
                    0% { left: -100%; }
                    100% { left: 200%; }
                }
            `}</style>
        </div>
    );
};

export default Profile;