import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { COUNTRIES } from '../../constants';
import { UserCheck, Mail, Lock, ChevronDown, UserCircle, ArrowDown, Tag, ArrowRight, Globe, Users, Loader2 } from 'lucide-react';

interface RegisterProps {
    onBack?: () => void;
    initialMode?: boolean; // true for login, false for register
}

const Register: React.FC<RegisterProps> = ({ onBack, initialMode = false }) => {
  const { register, login, appSettings } = useApp();
  const [isLoginMode, setIsLoginMode] = useState(initialMode);
  
  // Update state if prop changes
  useEffect(() => {
      setIsLoginMode(initialMode);
  }, [initialMode]);

  // Form State
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [countryCode, setCountryCode] = useState(''); 
  const [gender, setGender] = useState<'male' | 'female' | ''>(''); // Gender State
  const [referralCode, setReferralCode] = useState('');
  const [profilePic, setProfilePic] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Autofill Logic
  useEffect(() => {
    if (isLoginMode) {
      const savedCreds = localStorage.getItem('mora_saved_creds');
      if (savedCreds) {
        const { username: savedUser, password: savedPass } = JSON.parse(savedCreds);
        setUsername(savedUser || '');
        setPassword(savedPass || '');
      }
    } else {
        // Clear fields if switching to register manually
        setUsername('');
        setPassword('');
    }
  }, [isLoginMode]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    // Explicit Admin Check
    if(username === 'admen' && password === 'Amr1221@gmail.com') {
         if(!login(username, password)) {
            // Should theoretically allow register admin if not exists logic in context
         }
         return;
    }

    if (isLoginMode) {
        setIsSubmitting(true);
        // Add a tiny artificial delay for UX feel if login is instant
        setTimeout(() => {
            if(!login(username, password)) {
                alert("اسم المستخدم أو كلمة المرور غير صحيحة");
                setIsSubmitting(false);
            }
        }, 500);
    } else {
      if (!countryCode) {
        alert("يرجى اختيار الدولة");
        return;
      }
      if (!gender) {
        alert("يرجى اختيار النوع");
        return;
      }
      if (password.length < 8) {
        alert("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
        return;
      }

      // Determine Default Avatar based on Gender if no pic uploaded
      let finalProfilePic = profilePic;
      if (!finalProfilePic) {
          if (gender === 'male') {
              finalProfilePic = "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix";
          } else {
              finalProfilePic = "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka";
          }
      }

      const selectedCountry = COUNTRIES.find(c => c.code === countryCode) || COUNTRIES[0];
      
      setIsSubmitting(true);
      await register(username, email, password, selectedCountry, gender as 'male' | 'female', finalProfilePic, referralCode);
      // Component will unmount on success, so no need to setSubmitting(false)
    }
  };

  const handleBack = () => {
      if (onBack) {
          onBack();
      } else {
          window.location.reload();
      }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] overflow-y-auto py-10 relative font-cairo" dir="rtl">
      {/* High-End Ambient Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-amber-600/10 rounded-full blur-[150px] animate-pulse"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[150px] animate-pulse delay-2000"></div>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
      </div>

      {/* Main Container - Modern Blur-Spring Animation */}
      <div className="z-10 w-full max-w-md p-8 relative modern-reveal">
        
        {/* Back Arrow */}
        <button 
            onClick={handleBack} 
            className="absolute top-0 left-4 text-slate-400 hover:text-amber-400 transition-colors bg-white/5 p-2 rounded-full z-20 hover:bg-white/10"
            title="رجوع"
        >
            <ArrowRight size={24} className="rotate-180" />
        </button>

        <div className="flex flex-col items-center mb-8 relative">
            {!isLoginMode && (
                <div className="relative group cursor-pointer mb-4 animate-[bounceIn_0.6s_ease-out]" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-28 h-28 rounded-full bg-slate-800/80 border-2 border-dashed border-amber-500/50 flex items-center justify-center overflow-hidden hover:border-amber-400 transition-colors shadow-2xl relative z-10">
                        {profilePic ? (
                            <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <UserCircle size={64} className="text-slate-500" />
                        )}
                    </div>
                    {/* Glow behind avatar */}
                    <div className="absolute inset-0 bg-amber-500/20 blur-xl rounded-full"></div>
                    
                    <div className="absolute bottom-0 right-0 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full p-2 shadow-lg hover:scale-110 transition-transform z-20">
                        <ArrowDown size={16} className="text-slate-900" />
                    </div>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageUpload} 
                    />
                </div>
            )}
             {!isLoginMode && <span className="text-slate-500 text-xs mb-4 tracking-wider opacity-80">(اختياري) اختر صورة</span>}

            <h1 className="text-4xl font-bold mt-2 bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 drop-shadow-sm tracking-tight">
                {isLoginMode ? 'تسجيل الدخول' : 'إنشاء حساب'}
            </h1>
            <p className="text-slate-400 text-sm mt-2 font-light">
                {isLoginMode ? 'مرحباً بعودتك! تابع رحلتك الذكية' : 'انضم إلينا وابدأ تجربة الذكاء الاصطناعي'}
            </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          
           {/* Username Field */}
           <div className="relative group">
                <UserCheck className="absolute right-4 top-4 text-slate-500 group-focus-within:text-amber-400 transition-colors z-10" size={18} />
                <input 
                    type="text" 
                    placeholder="اسم المستخدم" 
                    className="w-full bg-slate-950/40 backdrop-blur-md border border-slate-700/50 rounded-xl py-4 px-12 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/60 focus:bg-slate-900/80 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.2)] focus:shadow-[0_0_20px_rgba(245,158,11,0.15)] transform focus:scale-[1.02]"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
            </div>

          {!isLoginMode && (
            <div className="relative group animate-[slideInUp_0.3s_ease-out]">
                <Mail className="absolute right-4 top-4 text-slate-500 group-focus-within:text-amber-400 transition-colors z-10" size={18} />
                <input 
                    type="email" 
                    placeholder="البريد الإلكتروني" 
                    className="w-full bg-slate-950/40 backdrop-blur-md border border-slate-700/50 rounded-xl py-4 px-12 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/60 focus:bg-slate-900/80 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.2)] focus:shadow-[0_0_20px_rgba(245,158,11,0.15)] transform focus:scale-[1.02]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
            </div>
          )}

          <div className="relative group">
            <Lock className="absolute right-4 top-4 text-slate-500 group-focus-within:text-amber-400 transition-colors z-10" size={18} />
            <input 
                type="password" 
                placeholder="كلمة المرور" 
                className="w-full bg-slate-950/40 backdrop-blur-md border border-slate-700/50 rounded-xl py-4 px-12 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/60 focus:bg-slate-900/80 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.2)] focus:shadow-[0_0_20px_rgba(245,158,11,0.15)] transform focus:scale-[1.02]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />
            {/* Password Hint - Moved to Right */}
            {!isLoginMode && (
                <p className="text-[10px] text-slate-500 mt-1.5 px-1 flex items-center gap-1 justify-start">
                    <span className="w-1 h-1 rounded-full bg-amber-500"></span>
                    يجب أن لا تقل عن 8 حروف وارقام انجليزي
                </p>
            )}
          </div>

          {!isLoginMode && (
            <div className="animate-[slideInUp_0.4s_ease-out]">
                {/* Gender Selection */}
                <div className="relative group mb-5">
                    <div className="flex gap-4">
                        <button 
                            type="button" 
                            onClick={() => setGender('male')}
                            className={`flex-1 py-3.5 rounded-xl border transition-all flex items-center justify-center gap-2 relative overflow-hidden ${gender === 'male' ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 'bg-slate-950/40 border-slate-700/50 text-slate-500 hover:border-slate-500'}`}
                        >
                            <Users size={18} /> ذكر
                            {gender === 'male' && <div className="absolute inset-0 bg-blue-400/10 animate-pulse"></div>}
                        </button>
                        <button 
                             type="button" 
                             onClick={() => setGender('female')}
                             className={`flex-1 py-3.5 rounded-xl border transition-all flex items-center justify-center gap-2 relative overflow-hidden ${gender === 'female' ? 'bg-pink-500/20 border-pink-500 text-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.2)]' : 'bg-slate-950/40 border-slate-700/50 text-slate-500 hover:border-slate-500'}`}
                        >
                            <Users size={18} /> أنثى
                             {gender === 'female' && <div className="absolute inset-0 bg-pink-400/10 animate-pulse"></div>}
                        </button>
                    </div>
                </div>

                <div className="relative group mb-5">
                    <Globe className="absolute right-4 top-4 text-slate-500 group-focus-within:text-amber-400 transition-colors z-10" size={18} />
                    <select 
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className={`w-full bg-slate-950/40 backdrop-blur-md border border-slate-700/50 rounded-xl py-4 px-12 focus:outline-none focus:border-amber-500/60 appearance-none shadow-[0_4px_20px_rgba(0,0,0,0.2)] focus:shadow-[0_0_20px_rgba(245,158,11,0.15)] ${countryCode ? 'text-white' : 'text-slate-500'}`}
                        required
                    >
                        <option value="" disabled>اختر الدولة</option>
                        {COUNTRIES.map(c => (
                            <option key={c.code} value={c.code} className="bg-slate-900 text-white py-2">
                                {c.flag} {c.name}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute left-4 top-4 text-slate-500 pointer-events-none" size={16} />
                </div>

                {/* Referral Code */}
                <div className="relative group">
                    <Tag className="absolute right-4 top-4 text-slate-500 group-focus-within:text-amber-400 transition-colors z-10" size={18} />
                    <input 
                        type="text" 
                        placeholder="كود الدعوة (اختياري)" 
                        className="w-full bg-slate-950/40 backdrop-blur-md border border-slate-700/50 rounded-xl py-4 px-12 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/60 focus:bg-slate-900/80 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.2)] focus:shadow-[0_0_20px_rgba(245,158,11,0.15)] transform focus:scale-[1.02]"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value)}
                    />
                </div>
                {/* Reward Hint */}
                 <p className="text-[11px] text-green-400 font-bold text-center mt-2 bg-green-500/10 py-1.5 px-3 rounded-full border border-green-500/20 inline-block w-full animate-pulse">
                    🎁 استخدم كود دعوة واحصل على 25 كريدت إضافية للمشاريع
                 </p>
            </div>
          )}

          {/* Transparent Professional Button */}
          <button 
            type="submit" 
            disabled={isSubmitting}
            className={`w-full mt-6 bg-transparent hover:bg-amber-500/10 text-amber-400 font-bold py-2.5 rounded-xl border border-amber-500/30 hover:border-amber-500/60 transition-all shadow-[0_0_10px_rgba(245,158,11,0.05)] hover:shadow-[0_0_20px_rgba(245,158,11,0.15)] text-sm transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 backdrop-blur-sm ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}
          >
            {isSubmitting ? (
                <>
                    <Loader2 size={16} className="animate-spin" />
                    {isLoginMode ? 'جاري الدخول...' : 'جاري إنشاء الحساب...'}
                </>
            ) : (
                isLoginMode ? 'دخول' : 'إنشاء الحساب'
            )}
          </button>
        </form>

        <div className="mt-8 text-center relative z-10">
            <button 
                onClick={() => setIsLoginMode(!isLoginMode)}
                className="text-slate-400 hover:text-amber-300 text-sm transition-colors border-b border-transparent hover:border-amber-300 pb-0.5"
            >
                {isLoginMode ? 'ليس لديك حساب؟ سجل الآن' : 'لديك حساب بالفعل؟ سجل دخول'}
            </button>
        </div>
        
        {/* Modern Spring Animation Styles */}
        <style>{`
          .modern-reveal {
            animation: modernScaleIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          @keyframes modernScaleIn {
            0% { 
                opacity: 0; 
                transform: scale(0.9) translateY(40px);
                filter: blur(10px);
            }
            100% { 
                opacity: 1; 
                transform: scale(1) translateY(0);
                filter: blur(0);
            }
          }
          @keyframes slideInUp {
              from { opacity: 0; transform: translateY(10px); }
              to { opacity: 1; transform: translateY(0); }
          }
          @keyframes bounceIn {
              0% { transform: scale(0); opacity: 0; }
              50% { transform: scale(1.1); opacity: 1; }
              100% { transform: scale(1); }
          }
        `}</style>
      </div>
    </div>
  );
};

export default Register;