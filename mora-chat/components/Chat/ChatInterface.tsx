import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { sendMessageToGemini } from '../../services/geminiService';
import { Send, Copy, Download, Eye, Loader2, Menu, Share2, ChevronDown, Play, Sparkles, Code, Zap, MessageSquare, Lock, User, Heart, MonitorPlay, X, CheckCheck, Lightbulb, BrainCircuit, Crown, Edit2, ListTree, ArrowRight, Layers, ThumbsUp, ThumbsDown, Unlock, Bell, Trash2, Reply, FileCode, Smartphone, Tablet, Monitor } from 'lucide-react';
import { PlanType, Message, UserNotification } from '../../types';
import { AVAILABLE_MODELS } from '../../constants';

// Calm Professional Sounds (Short UI Pops)
const SEND_SOUND = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; 
const CALM_POP = "data:audio/mp3;base64,SUQzBAAAAAABAFRYWFgAAAASAAADbWFqb3JfYnJhbmQAZGFzaABUWFhYAAAAEQAAA21pbm9yX3ZlcnNpb24AMABUWFhYAAAAHAAAA2NvbXBhdGlibGVfYnJhbmRzAGlzbzZtcDQxAFRTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//uQZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWgAAAA0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABYaW5nAAAAHgAAAAQACAEFAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiwLWrAAAAC2gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLXMAAAAC5gWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABjALXMAAAAC4gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLW8AAAAC5AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiwLW8AAAAC5gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC5AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq"; 

// Professional Syntax Highlighter (VS Code Style)
const highlightCode = (code: string) => {
    // Escape HTML
    let safeCode = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // Colors (One Dark Pro inspired)
    const c = {
        keyword: 'color: #c678dd; font-weight: bold;', // Purple
        function: 'color: #61afef;', // Blue
        string: 'color: #98c379;', // Green
        number: 'color: #d19a66;', // Orange
        comment: 'color: #7f848e; font-style: italic;', // Grey
        class: 'color: #e5c07b;', // Yellow
        operator: 'color: #56b6c2;', // Cyan
        variable: 'color: #e06c75;' // Red/Pink
    };

    // 1. Strings (Double and Single quotes)
    safeCode = safeCode.replace(/(".*?"|'.*?')/g, `<span style="${c.string}">$1</span>`);

    // 2. Comments (Single line)
    safeCode = safeCode.replace(/(\/\/.*)/g, `<span style="${c.comment}">$1</span>`);

    // 3. Keywords
    const keywords = /\b(const|let|var|if|else|for|while|return|function|class|import|export|from|async|await|try|catch|new|this|extends|interface|type|public|private|protected)\b/g;
    safeCode = safeCode.replace(keywords, `<span style="${c.keyword}">$1</span>`);

    // 4. Functions (word followed by parenthesis)
    safeCode = safeCode.replace(/(\w+)(?=\()/g, `<span style="${c.function}">$1</span>`);

    // 5. Numbers
    safeCode = safeCode.replace(/\b(\d+)\b/g, `<span style="${c.number}">$1</span>`);

    // 6. Classes (capitalized words usually)
    safeCode = safeCode.replace(/\b([A-Z][a-zA-Z0-9_]*)\b/g, `<span style="${c.class}">$1</span>`);

    return safeCode;
};

const ChatInterface: React.FC<{ onToggleSidebar: () => void }> = ({ onToggleSidebar }) => {
  const { user, currentSession, addMessageToSession, deductCredits, appSettings, toggleLikeMessage, userNotifications, deleteUserNotification, replyToNotification } = useApp();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showModelSelect, setShowModelSelect] = useState(false);
  const [selectedModel, setSelectedModel] = useState('Mora AI V1 (Fast)');
  
  // -- Code Review & Preview State --
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewCode, setReviewCode] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [dislikedMessages, setDislikedMessages] = useState<Set<string>>(new Set());
  
  // Notification States
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState<{show: boolean, notif: UserNotification | null}>({ show: false, notif: null });
  const [replyText, setReplyText] = useState('');
  const [replySuccess, setReplySuccess] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const sendAudioRef = useRef(new Audio(CALM_POP));
  const receiveAudioRef = useRef(new Audio(CALM_POP));

  const placeholders = ["اكتب رسالتك هنا...", "Mora Chat"];
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  useEffect(() => {
    sendAudioRef.current.volume = 0.4;
    receiveAudioRef.current.volume = 0.4;

    const interval = setInterval(() => {
      setPlaceholderIdx(prev => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentSession?.messages, isLoading]);

  const handleSend = async (manualText?: string) => {
    const textToSend = manualText || input;
    if (!textToSend.trim() || !user) return;

    if (user.credits <= 0) {
      alert("عفواً، لقد نفذ رصيد الكريدت الخاص بك.");
      return;
    }

    sendAudioRef.current.currentTime = 0;
    sendAudioRef.current.play().catch(() => {});

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: Date.now()
    };

    const userMsgCount = currentSession ? currentSession.messages.filter(m => m.role === 'user').length : 0;
    let cost = 7;
    if (userMsgCount === 0) cost = 2;
    else if (userMsgCount === 1) cost = 3;
    else if (userMsgCount === 2) cost = 5;

    if (selectedModel.includes('free') || selectedModel.includes('Fast')) {
        cost = Math.min(cost, 2); 
    } else if (selectedModel.includes('Pro') || selectedModel.includes('GPT')) {
        cost = 15;
    }

    addMessageToSession(userMsg);
    if (!manualText) setInput('');
    setIsLoading(true);
    deductCredits(cost); 

    const currentMessages = currentSession?.messages || [];
    const history = [
        ...currentMessages.map(m => ({ role: m.role, parts: [{ text: m.content }] })),
        { role: 'user', parts: [{ text: userMsg.content }] } 
    ];
    
    let promptToSend = userMsg.content;
    const lastMsg = currentMessages[currentMessages.length - 1];
    
    if (lastMsg && (lastMsg.isCodePlan) && 
       (textToSend.includes('موافق') || textToSend.includes('ok') || textToSend.includes('agree') || textToSend.includes('ابدا'))) {
        promptToSend += "\n\n(SYSTEM: The user approved the plan. Generate the FULL CODE now. Return ONLY the code blocks. No conversational text.)";
    }

    const responseText = await sendMessageToGemini(promptToSend, history, selectedModel);

    receiveAudioRef.current.currentTime = 0;
    receiveAudioRef.current.play().catch(() => {});

    const botMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      content: responseText,
      timestamp: Date.now(),
      isCodePlan: responseText.includes('خطة عمل') || responseText.includes('Action Plan')
    };

    addMessageToSession(botMsg);
    setIsLoading(false);
  };

  const isLockedModel = (model: string) => {
      if (user?.customUnlockedModels?.includes(model)) {
          return false; 
      }
      return model.includes('Pro') || 
             model.includes('GPT-4o') || 
             model.includes('qwen') || 
             model.includes('mistral') || 
             model.includes('gpt-oss');
  };

  const handleModelSelect = (model: string) => {
      const isFree = user?.plan === PlanType.FREE;
      const locked = isFree && isLockedModel(model);

      if (locked) {
          alert("عفواً، هذا الموديل متاح فقط للمشتركين في الباقات المدفوعة. يرجى الترقية للاستخدام.");
          window.location.hash = '#plans'; 
          return;
      }
      setSelectedModel(model);
      setShowModelSelect(false);
  };

  const openReview = (code: string) => {
      setReviewCode(code);
      setPreviewDevice('desktop'); // Default view
      setShowReviewModal(true);
  };

  const constructPreviewHTML = (code: string) => {
      // Heuristic to detect if it's already a full HTML document
      if (code.includes('<!DOCTYPE html>') || code.includes('<html')) {
          return code;
      }
      // If it looks like CSS
      if (code.includes('{') && code.includes('}') && !code.includes('function') && !code.includes('<')) {
          return `<html><head><style>${code}</style></head><body><h1>CSS Preview</h1><div class="test">Test Element</div></body></html>`;
      }
      // If just JS
      if (code.includes('function') || code.includes('console.log')) {
          return `<html><body><h1>JS Output (Check Console)</h1><script>${code}</script></body></html>`;
      }
      // Default fallback wrap
      return `
        <!DOCTYPE html>
        <html dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <script src="https://cdn.tailwindcss.com"></script>
            <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
            <style>body { font-family: 'Cairo', sans-serif; }</style>
        </head>
        <body>
            ${code}
        </body>
        </html>
      `;
  };

  const getPreviewWidth = () => {
      switch(previewDevice) {
          case 'mobile': return '375px';
          case 'tablet': return '768px';
          default: return '100%';
      }
  };

  const handleCopy = (text: string, id: string) => {
      navigator.clipboard.writeText(text);
      setCopiedMsgId(id);
      setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const handleDownloadCode = (code: string, filename: string) => {
      const blob = new Blob([code], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'code.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
  };

  const handleShare = async (text: string) => {
      if (navigator.share) {
          try {
              await navigator.share({
                  title: 'Mora Chat Message',
                  text: text,
              });
          } catch (err) {
              console.log('Share canceled');
          }
      } else {
          handleCopy(text, 'share-copy');
          alert('تم نسخ النص للمشاركة لأن المتصفح لا يدعم المشاركة المباشرة.');
      }
  };

  const handleDislike = (msgId: string) => {
      setDislikedMessages(prev => {
          const next = new Set(prev);
          if (next.has(msgId)) next.delete(msgId);
          else next.add(msgId);
          return next;
      });
  };

  const handleOpenReply = (notif: UserNotification) => {
      setShowReplyModal({ show: true, notif });
      setReplyText('');
      setReplySuccess(false);
  };

  const submitReply = () => {
      if (showReplyModal.notif && replyText.trim()) {
          replyToNotification(showReplyModal.notif.id, replyText);
          setReplySuccess(true);
          setTimeout(() => {
              setShowReplyModal({ show: false, notif: null });
              setReplySuccess(false);
          }, 2000);
      }
  };

  const renderMessageActions = (msg: Message) => {
      const isLiked = user?.likedMessages?.some(m => m.id === msg.id);
      const isDisliked = dislikedMessages.has(msg.id);

      return (
      // Changed to justify-end to ensure buttons are on the LEFT in RTL layout (which is 'end' in flex-row)
      <div className={`flex items-center justify-end gap-4 mt-2 px-1 border-t ${msg.role === 'user' ? 'border-amber-500/10' : 'border-white/5'} pt-2 transition-opacity duration-300 md:opacity-70 md:group-hover:opacity-100 opacity-100`}>
          <button 
            onClick={() => toggleLikeMessage(msg)}
            title="إعجاب" 
            className={`transition-all flex items-center gap-1.5 text-[10px] font-medium hover:bg-white/5 p-1.5 rounded-lg ${isLiked ? 'text-green-400' : 'text-slate-400 hover:text-green-300'}`}
          >
              <ThumbsUp size={14} className={isLiked ? "fill-current" : ""} />
          </button>
          <button 
            onClick={() => handleDislike(msg.id)}
            title="عدم إعجاب" 
            className={`transition-all flex items-center gap-1.5 text-[10px] font-medium hover:bg-white/5 p-1.5 rounded-lg ${isDisliked ? 'text-red-400' : 'text-slate-400 hover:text-red-300'}`}
          >
              <ThumbsDown size={14} className={isDisliked ? "fill-current" : ""} />
          </button>
          <button 
            onClick={() => handleCopy(msg.content, msg.id)} 
            title="نسخ" 
            className="transition-all flex items-center gap-1.5 text-[10px] font-medium text-slate-400 hover:text-amber-400 hover:bg-white/5 p-1.5 rounded-lg min-w-[20px]"
          >
              {copiedMsgId === msg.id ? (
                   <CheckCheck size={14} className="text-green-400 animate-fadeIn" />
              ) : (
                   <Copy size={14} />
              )}
          </button>
          <button 
            onClick={() => handleShare(msg.content)}
            title="مشاركة" 
            className="transition-all flex items-center gap-1.5 text-[10px] font-medium text-slate-400 hover:text-blue-400 hover:bg-white/5 p-1.5 rounded-lg"
          >
              <Share2 size={14} />
          </button>
      </div>
  )};

  const renderPlan = (content: string) => {
    const lines = content.split('\n');
    const steps = lines.filter(line => /^(\d+\.|[-*])\s/.test(line.trim()));
    const firstStepIndex = lines.findIndex(line => /^(\d+\.|[-*])\s/.test(line.trim()));
    const intro = firstStepIndex > -1 ? lines.slice(0, firstStepIndex).join('\n') : lines.join('\n');

    const stepColors = [
        { border: 'border-cyan-500', bg: 'from-cyan-900/60 to-slate-900/80', text: 'text-cyan-400', shadow: 'shadow-cyan-500/20' },
        { border: 'border-purple-500', bg: 'from-purple-900/60 to-slate-900/80', text: 'text-purple-400', shadow: 'shadow-purple-500/20' },
        { border: 'border-emerald-500', bg: 'from-emerald-900/60 to-slate-900/80', text: 'text-emerald-400', shadow: 'shadow-emerald-500/20' },
        { border: 'border-rose-500', bg: 'from-rose-900/60 to-slate-900/80', text: 'text-rose-400', shadow: 'shadow-rose-500/20' },
        { border: 'border-amber-500', bg: 'from-amber-900/60 to-slate-900/80', text: 'text-amber-400', shadow: 'shadow-amber-500/20' },
    ];

    return (
        <div className="mt-2 w-full font-cairo">
            <div className="flex items-center gap-2 mb-4 bg-gradient-to-r from-amber-500/20 to-transparent p-3 rounded-xl border-r-2 border-amber-500 backdrop-blur-md">
                <div className="p-2 bg-amber-500 rounded-lg text-black shadow-lg shadow-amber-500/30">
                    <ListTree size={18} />
                </div>
                <div>
                    <span className="font-bold text-sm text-white block">خطة العمل المقترحة</span>
                    <span className="text-[10px] text-amber-400 font-light">استراتيجية تنفيذ المشروع خطوة بخطوة</span>
                </div>
            </div>

            {intro && <div className="text-xs text-slate-300 mb-6 whitespace-pre-wrap leading-relaxed opacity-90 px-2 font-medium">{intro.replace(/خطة عمل|Action Plan/gi, '').trim()}</div>}

            <div className="relative pr-4 space-y-4">
                <div className="absolute top-4 bottom-10 right-[19px] w-[2px] bg-gradient-to-b from-slate-600 via-amber-500/50 to-transparent rounded-full opacity-60"></div>

                {steps.map((step, idx) => {
                    const cleanStep = step.replace(/^(\d+\.|[-*])\s*/, '').trim();
                    const theme = stepColors[idx % stepColors.length];
                    
                    return (
                        <div key={idx} className="relative group animate-fadeIn" style={{ animationDelay: `${idx * 150}ms` }}>
                            <div className={`absolute -right-[34px] top-4 w-6 h-6 rounded-full bg-slate-900 border-2 ${theme.border} flex items-center justify-center z-10 shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-transform group-hover:scale-110`}>
                                <span className={`text-[10px] font-bold ${theme.text}`}>{idx + 1}</span>
                            </div>
                            <div className={`absolute -right-[10px] top-7 w-6 h-[2px] ${theme.text.replace('text', 'bg')} opacity-50`}></div>
                            <div className={`mr-6 bg-gradient-to-br ${theme.bg} border-r-2 ${theme.border} border-t border-b border-l border-white/5 rounded-xl p-3 hover:translate-x-[-5px] transition-transform duration-300 shadow-lg ${theme.shadow} relative overflow-hidden backdrop-blur-xl`}>
                                <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-bl-full pointer-events-none"></div>
                                <div className="flex items-start gap-2 relative z-10">
                                    <Layers size={14} className={`${theme.text} mt-0.5 flex-shrink-0`} />
                                    <p className="text-xs text-slate-100 font-bold leading-relaxed">{cleanStep}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex gap-2 mt-6 pt-4 border-t border-white/10">
                <button 
                    onClick={() => handleSend("موافق، ابدأ في التنفيذ")}
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 border border-emerald-400/30"
                >
                    <div className="bg-white/20 p-0.5 rounded-full"><CheckCheck size={12} /></div>
                    موافقة وبدء التنفيذ
                </button>
                <button 
                    onClick={() => { setInput("أريد تعديل الخطة: "); textareaRef.current?.focus(); }}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-xl text-xs font-bold border border-white/10 transition-all hover:bg-white/10 flex items-center justify-center gap-2 shadow-lg"
                >
                    <Edit2 size={12} />
                    طلب تعديل
                </button>
            </div>
        </div>
    );
  };

  const renderStyledText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g); 
    return (
        <span>
            {parts.map((part, index) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={index} className="text-amber-200 font-bold drop-shadow-sm">{part.slice(2, -2)}</strong>;
                }
                if (part.startsWith('`') && part.endsWith('`')) {
                    return <code key={index} className="bg-black/40 text-cyan-300 px-1.5 py-0.5 rounded text-[10px] font-mono border border-cyan-500/20 shadow-sm">{part.slice(1, -1)}</code>;
                }
                return <span key={index}>{part}</span>;
            })}
        </span>
    );
  };

  // --- NEW: Professional Numbered List Renderer ---
  const renderMarkdownContent = (text: string, isUser: boolean) => {
      const lines = text.split('\n');
      
      return (
          <div className="space-y-2">
              {lines.map((line, i) => {
                  // Detect Ordered List (1. Step)
                  const orderedMatch = line.match(/^(\d+)\.\s+(.*)/);
                  // Detect Unordered List (- Item or * Item)
                  const unorderedMatch = line.match(/^[\-\*]\s+(.*)/);
                  // Detect Headers
                  const headerMatch = line.match(/^(#{1,3})\s+(.*)/);

                  if (orderedMatch) {
                      // Generate a cyclic color index based on the number
                      const colors = [
                          'from-blue-500 to-cyan-400',
                          'from-purple-500 to-pink-400',
                          'from-amber-500 to-orange-400',
                          'from-emerald-500 to-green-400',
                          'from-red-500 to-rose-400'
                      ];
                      const colorClass = colors[(parseInt(orderedMatch[1]) - 1) % colors.length];

                      return (
                          <div key={i} className={`flex gap-3 items-start ${isUser ? 'mr-1' : 'ml-1'} my-2 animate-fadeIn group`}>
                              {/* Professional Colored Number Badge */}
                              <div className={`flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center text-[10px] font-bold text-black shadow-lg border border-white/20 mt-0.5 transform group-hover:scale-110 transition-transform`}>
                                  {orderedMatch[1]}
                              </div>
                              <div className="flex-1 leading-relaxed text-sm pt-0.5">{renderStyledText(orderedMatch[2])}</div>
                          </div>
                      );
                  } else if (unorderedMatch) {
                       return (
                          <div key={i} className={`flex gap-3 items-start ${isUser ? 'mr-2' : 'ml-2'} my-1.5 animate-fadeIn`}>
                              <div className="flex-shrink-0 mt-2 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]"></div>
                              <div className="flex-1 leading-relaxed text-sm">{renderStyledText(unorderedMatch[1])}</div>
                          </div>
                      );
                  } else if (headerMatch) {
                      const level = headerMatch[1].length;
                      const content = headerMatch[2];
                      return (
                          <div key={i} className={`font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 to-amber-300 mt-4 mb-2 ${level === 1 ? 'text-lg border-b border-white/10 pb-1' : (level === 2 ? 'text-base' : 'text-sm')}`}>
                              {renderStyledText(content)}
                          </div>
                      )
                  } else {
                      return <div key={i} className="leading-relaxed min-h-[1.2em]">{line ? renderStyledText(line) : <br/>}</div>
                  }
              })}
          </div>
      );
  };

  const renderMessageContent = (msg: Message) => {
    if (msg.isCodePlan) {
        return renderPlan(msg.content);
    }

    const parts = msg.content.split(/(```[\s\S]*?```)/g);
    const isUser = msg.role === 'user';
    
    return (
        <div className={isUser ? "text-right" : "text-left"} dir="auto">
            {parts.map((part, idx) => {
                if (part.startsWith('```')) {
                    const match = part.match(/```(\w*)\n([\s\S]*?)```/);
                    const lang = match ? match[1] : '';
                    const rawCode = match ? match[2] : part.replace(/```/g, '');
                    const highlighted = highlightCode(rawCode);

                    return (
                    <div key={idx} className="my-3 rounded-xl overflow-hidden border border-slate-700 bg-[#1e1e1e] shadow-2xl text-left w-full relative group/code transform transition-all hover:scale-[1.005]" dir="ltr">
                        {/* Mac-like Header with 4 Buttons on the Left (Right side in LTR logic, but physically Left in RTL due to flex order or explicit check) */}
                        <div className="flex justify-between items-center bg-[#252526] px-3 py-2 border-b border-black/50">
                            
                            {/* Dots + Lang */}
                            <div className="flex items-center gap-2">
                                <div className="flex gap-1.5">
                                    <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] hover:bg-[#ff5f56]/80 transition"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] hover:bg-[#ffbd2e]/80 transition"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f] hover:bg-[#27c93f]/80 transition"></div>
                                </div>
                                <span className="text-[10px] text-slate-400 font-mono ml-2 font-bold flex items-center gap-1.5 uppercase tracking-wider">
                                    <FileCode size={12} className="text-blue-400" /> {lang || 'Code'}
                                </span>
                            </div>

                            {/* Buttons: Removed opacity-0 for mobile (always visible on small screens), 4 Buttons now */}
                            <div className="flex gap-1.5 opacity-100 md:opacity-0 md:group-hover/code:opacity-100 transition-opacity duration-300">
                                <button 
                                    className="flex items-center justify-center p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition border border-white/5"
                                    onClick={() => openReview(rawCode)}
                                    title="تشغيل"
                                >
                                    <MonitorPlay size={12} />
                                </button>
                                
                                <button 
                                    className="flex items-center justify-center p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition border border-white/5"
                                    onClick={() => handleCopy(rawCode, 'code-'+idx)}
                                    title="نسخ"
                                >
                                    {copiedMsgId === 'code-'+idx ? <CheckCheck size={12} className="text-green-400"/> : <Copy size={12} />}
                                </button>

                                <button 
                                    className="flex items-center justify-center p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition border border-white/5"
                                    onClick={() => handleDownloadCode(rawCode, `script.${lang || 'txt'}`)}
                                    title="تحميل"
                                >
                                    <Download size={12} />
                                </button>

                                <button 
                                    className="flex items-center justify-center p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition border border-white/5"
                                    onClick={() => handleShare(rawCode)}
                                    title="مشاركة"
                                >
                                    <Share2 size={12} />
                                </button>
                            </div>
                        </div>
                        
                        {/* Colored Code Block */}
                        <div className="relative overflow-x-auto custom-scrollbar bg-[#1e1e1e]">
                            <pre 
                                className="p-4 text-xs md:text-sm font-mono leading-relaxed" 
                                style={{ color: '#abb2bf', fontFamily: "'Fira Code', 'Consolas', monospace" }}
                                dangerouslySetInnerHTML={{ __html: highlighted }}
                            />
                        </div>
                    </div>
                    );
                }
                
                // Normal Text Rendering with Markdown Lists
                const isEnglish = /^[A-Za-z\s.,?!'"\-:;]+$/.test(part.trim().substring(0, 20));
                return (
                    <div 
                        key={idx} 
                        className={`text-sm ${isUser ? 'text-white' : 'text-slate-200'}`} 
                        dir={isEnglish ? 'ltr' : 'auto'}
                    >
                        {renderMarkdownContent(part, isUser)}
                    </div>
                );
            })}
            {renderMessageActions(msg)}
        </div>
    );
  };

  const MODEL_COSTS: Record<string, string> = {
      'Mora AI V1 (Fast)': '2-7 CR',
      'Mora AI V2 (Pro)': '15 CR',
      'Gemini 3 Flash': '5-10 CR',
      'GPT-4o (Sim)': '20 CR',
      'xiaomi/mimo-v2-flash:free': 'FREE',
      'qwen/qwen3-4b:free': 'FREE',
      'deepseek/deepseek-r1-0528:free': 'FREE',
      'mistralai/mistral-7b-instruct:free': 'FREE',
      'openai/gpt-oss-20b:free': 'FREE'
  };

  return (
    <div className="flex flex-col h-full bg-[#0f172a] relative overflow-hidden font-cairo">
      {/* 3D Golden Background Professional */}
      <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0c0a00] via-[#0f172a] to-[#120f0a]"></div>
          <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] bg-gradient-to-tr from-amber-600/10 to-transparent rounded-full blur-[80px] opacity-60"></div>
          <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-gradient-to-bl from-yellow-500/5 to-transparent rounded-full blur-[100px] opacity-50"></div>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]"></div>
          <div className="absolute top-0 right-0 w-full h-[300px] bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none"></div>
      </div>

      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 z-10 bg-slate-900/50 backdrop-blur-xl border-b border-white/5 shadow-sm">
        <div className="flex items-center gap-3">
            <button onClick={onToggleSidebar} className="text-amber-200 hover:text-white hover:bg-amber-500/20 p-2 rounded-full transition-colors">
                <Menu />
            </button>
            <h2 className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 flex items-center gap-2 text-lg tracking-wide drop-shadow-sm">
                {currentSession?.title || 'محادثة جديدة'}
            </h2>
        </div>
        <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <button 
                onClick={() => setShowNotifModal(true)}
                className="relative p-2 bg-black/40 rounded-full border border-amber-500/20 hover:bg-amber-500/10 transition-colors"
            >
                <Bell size={18} className="text-amber-400" />
                {userNotifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-lg animate-pulse">
                        {userNotifications.length}
                    </span>
                )}
            </button>

            {/* Credit Badge */}
            <div className="text-xs text-amber-400 font-bold flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                <Zap size={14} className="fill-amber-400 text-amber-400 animate-pulse" />
                <span>{user?.credits.toLocaleString()} CR</span>
            </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 z-10 scroll-smooth">
        {!currentSession?.messages.length && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 animate-fadeIn space-y-10 pb-20">
                <div className="relative group cursor-pointer">
                    <div className="w-20 h-20 rounded-full bg-slate-800/80 backdrop-blur-xl border border-white/5 flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.5)] z-10 relative">
                        <img 
                            src={appSettings.appLogo} 
                            alt="Mora AI" 
                            className="w-full h-full object-cover rounded-full opacity-90 group-hover:opacity-100 transition-opacity"
                        />
                    </div>
                    <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-xl group-hover:blur-2xl transition-all"></div>
                </div>

                {/* Features Grid - Updated to 4 items */}
                <div className="grid grid-cols-2 md:grid-cols-2 gap-4 max-w-2xl w-full px-4">
                    <div className="p-4 rounded-xl border border-white/5 hover:bg-white/5 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                         <Sparkles className="text-amber-400 mb-1" size={24} />
                         <span className="text-slate-300 font-medium">أفكار إبداعية</span>
                         <span className="text-xs text-slate-500">ساعدني في كتابة قصة</span>
                    </div>
                    <div className="p-4 rounded-xl border border-white/5 hover:bg-white/5 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                         <Code className="text-green-400 mb-1" size={24} />
                         <span className="text-slate-300 font-medium">مساعد برمجـي</span>
                         <span className="text-xs text-slate-500">اكتب كود موقع كامل</span>
                    </div>
                    {/* New Feature 1 */}
                    <div className="p-4 rounded-xl border border-white/5 hover:bg-white/5 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                         <BrainCircuit className="text-purple-400 mb-1" size={24} />
                         <span className="text-slate-300 font-medium">تحليل ذكي</span>
                         <span className="text-xs text-slate-500">تلخيص ومعالجة البيانات</span>
                    </div>
                    {/* New Feature 2 */}
                    <div className="p-4 rounded-xl border border-white/5 hover:bg-white/5 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                         <Lightbulb className="text-yellow-400 mb-1" size={24} />
                         <span className="text-slate-300 font-medium">إجابات سريعة</span>
                         <span className="text-xs text-slate-500">حلول فورية لأسئلتك</span>
                    </div>
                </div>
            </div>
        )}
        
        {currentSession?.messages.map((msg) => (
            <div 
                key={msg.id} 
                className={`group flex w-full ${msg.role === 'user' ? 'justify-start' : 'justify-end'} items-end gap-2 animate-fadeIn`}
            >
                {/* Bot Avatar - Transparent Glassmorphism */}
                {msg.role === 'model' && (
                    <div className="w-7 h-7 rounded-full overflow-hidden border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.2)] flex-shrink-0 bg-transparent backdrop-blur-md cursor-pointer order-last mb-2">
                        <img src={appSettings.appLogo} alt="AI" className="w-full h-full object-cover opacity-90" />
                    </div>
                )}

                {/* User Avatar - Transparent Glassmorphism */}
                {msg.role === 'user' && (
                     <div className="w-7 h-7 rounded-full overflow-hidden border border-blue-500/20 shadow-lg flex-shrink-0 bg-transparent backdrop-blur-md cursor-pointer order-first mb-2">
                         <img src={user?.profilePic || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} alt="Me" className="w-full h-full object-cover opacity-90" />
                    </div>
                )}

                {/* Message Bubble - COMPACT & SWEET */}
                <div 
                    className={`max-w-[85%] md:max-w-[75%] w-fit min-w-[40px] break-words rounded-[1.2rem] px-4 py-2 text-sm shadow-sm transition-all duration-300 relative overflow-hidden backdrop-blur-md border
                    ${msg.role === 'user' 
                        ? 'bg-amber-500/10 border-amber-500/20 text-white rounded-tr-sm' 
                        : 'bg-white/5 border-white/10 text-slate-200 rounded-tl-sm'
                    }`}
                >
                    {renderMessageContent(msg)}
                </div>
            </div>
        ))}
        {isLoading && (
            <div className="flex justify-end w-full gap-2 items-center">
                <div className="bg-black/40 backdrop-blur-sm p-2 rounded-xl flex items-center gap-2 border border-amber-500/20 rounded-tl-sm">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                    </span>
                    <span className="text-amber-200/70 text-[10px] animate-pulse">جاري الكتابة...</span>
                </div>
                 <div className="w-6 h-6 rounded-full overflow-hidden border border-amber-500/30 shadow-lg flex-shrink-0 bg-transparent backdrop-blur-md">
                        <img src={appSettings.appLogo} alt="AI" className="w-full h-full object-cover" />
                </div>
            </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 z-20">
        <div className="relative max-w-3xl mx-auto flex items-end gap-2">
            
            {/* Input Wrapper */}
            <div className="relative flex-1 bg-slate-900/80 backdrop-blur-2xl rounded-[1.5rem] border border-amber-500/30 shadow-[0_0_20px_rgba(0,0,0,0.5)] flex items-center transition-all focus-within:border-amber-500/60 focus-within:shadow-[0_0_40px_rgba(245,158,11,0.15)]">
                
                {/* Model Selector */}
                <div className="absolute left-2 top-1/2 -translate-y-1/2 z-20">
                    <button 
                        onClick={() => setShowModelSelect(!showModelSelect)}
                        className="flex items-center gap-1 bg-black/40 hover:bg-black/60 text-amber-100 text-[10px] px-2.5 py-1 rounded-full transition-colors border border-amber-500/20"
                    >
                        {selectedModel.replace(':free', '').substring(0, 15)}... 
                        <ChevronDown size={10} />
                    </button>
                    
                    {/* Model Dropdown */}
                    {showModelSelect && (
                        <div className="absolute bottom-full mb-3 left-0 w-64 bg-[#1e293b]/95 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden py-1 backdrop-blur-xl z-50 max-h-72 overflow-y-auto custom-scrollbar">
                            <div className="flex justify-between items-center px-4 py-2 border-b border-white/5 mb-1 bg-black/20">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Choose Model</span>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setShowModelSelect(false); }}
                                    className="p-1 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            {AVAILABLE_MODELS.map((m, idx) => {
                                const isFree = user?.plan === PlanType.FREE;
                                // Lock Logic
                                const isLocked = isFree && isLockedModel(m);
                                const isSelected = selectedModel === m;
                                const isManuallyUnlocked = user?.customUnlockedModels?.includes(m);

                                return (
                                <button 
                                    key={m}
                                    onClick={() => handleModelSelect(m)}
                                    className={`w-full text-left px-4 py-3 text-xs transition-colors flex justify-between items-center border-b border-white/5 last:border-0 group ${isSelected ? 'bg-amber-500/10' : 'hover:bg-white/5'}`}
                                >
                                    <div className="flex flex-col">
                                        <span className={`flex items-center gap-2 font-medium ${isLocked ? 'text-slate-500' : (isSelected ? 'text-amber-300' : 'text-slate-200')}`}>
                                            {m.replace(':free', '')}
                                        </span>
                                        <span className="text-[10px] text-slate-500 group-hover:text-amber-400 transition-colors">
                                            Cost: {MODEL_COSTS[m] || 'FREE'}
                                        </span>
                                    </div>
                                    
                                    {isLocked ? (
                                        <div className="flex items-center gap-1.5">
                                            <div className="flex items-center gap-1 bg-slate-700 text-slate-400 text-[10px] px-1.5 py-0.5 rounded font-bold ml-2 shadow-sm border border-slate-600">
                                                <span>PRO</span>
                                                <Lock size={10} className="text-amber-500" />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5">
                                            {isManuallyUnlocked && isFree && (
                                                <div className="flex items-center gap-1 bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded font-bold ml-2 shadow-sm border border-green-500/30">
                                                    <Unlock size={10} />
                                                    <span>Open</span>
                                                </div>
                                            )}
                                            {isSelected && <CheckCheck size={14} className="text-amber-500" />}
                                        </div>
                                    )}
                                </button>
                            )})}
                        </div>
                    )}
                </div>

                {!input && (
                     <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 transition-opacity duration-500 flex items-center gap-2">
                        <span className="text-amber-500/40 text-xs tracking-wide">{placeholders[placeholderIdx]}</span>
                     </div>
                )}

                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                    className="w-full bg-transparent text-white rounded-[1.5rem] pl-40 pr-5 py-3.5 max-h-24 focus:outline-none resize-none overflow-hidden placeholder-transparent text-sm"
                    dir="auto" 
                    rows={1}
                />
            </div>

            <button 
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="group p-3.5 bg-gradient-to-br from-amber-500 to-yellow-600 text-slate-900 rounded-full hover:shadow-[0_0_20px_rgba(245,158,11,0.6)] transition-all transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex-shrink-0 shadow-lg border border-amber-400/50"
            >
                <Send size={18} className="ml-0.5 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" /> 
            </button>
        </div>
      </div>

      {showReviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl relative overflow-hidden">
                  
                  {/* Modal Header */}
                  <div className="flex justify-between items-center p-4 border-b border-white/10 bg-black/40">
                      <div className="flex items-center gap-4">
                          <h3 className="text-amber-400 font-bold flex items-center gap-2">
                              <Play size={18} /> Code Preview
                          </h3>
                          
                          {/* Device Toggle Toolbar */}
                          <div className="flex bg-white/5 rounded-lg p-1 border border-white/10">
                              <button 
                                onClick={() => setPreviewDevice('mobile')}
                                className={`p-1.5 rounded transition-all ${previewDevice === 'mobile' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                                title="Mobile View"
                              >
                                  <Smartphone size={16} />
                              </button>
                              <button 
                                onClick={() => setPreviewDevice('tablet')}
                                className={`p-1.5 rounded transition-all ${previewDevice === 'tablet' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                                title="Tablet View"
                              >
                                  <Tablet size={16} />
                              </button>
                              <button 
                                onClick={() => setPreviewDevice('desktop')}
                                className={`p-1.5 rounded transition-all ${previewDevice === 'desktop' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                                title="Desktop View"
                              >
                                  <Monitor size={16} />
                              </button>
                          </div>
                      </div>
                      
                      <button onClick={() => setShowReviewModal(false)} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
                          <X size={20} />
                      </button>
                  </div>

                  {/* Preview Container */}
                  <div className="flex-1 bg-[#1e1e1e] relative overflow-hidden flex justify-center items-center p-8 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')]">
                      <div 
                        className="bg-white shadow-2xl overflow-hidden transition-all duration-500 ease-in-out relative border-4 border-slate-800"
                        style={{ 
                            width: getPreviewWidth(), 
                            height: '100%',
                            borderRadius: previewDevice === 'mobile' ? '30px' : (previewDevice === 'tablet' ? '20px' : '8px'),
                            maxHeight: previewDevice === 'mobile' ? '800px' : '100%'
                        }}
                      >
                          {/* Mobile Notch Simulation */}
                          {previewDevice === 'mobile' && (
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-xl z-20"></div>
                          )}

                          <iframe 
                            title="live-preview"
                            className="w-full h-full bg-white"
                            sandbox="allow-scripts allow-modals" // Security: Sandbox the execution
                            srcDoc={constructPreviewHTML(reviewCode)}
                          />
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* NOTIFICATION LIST MODAL */}
      {showNotifModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-md p-6 relative shadow-2xl flex flex-col max-h-[80vh]">
                  <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2">
                      <h3 className="text-xl font-bold flex items-center gap-2 text-white">
                          <Bell size={20} className="text-amber-400" />
                          الإشعارات
                      </h3>
                      <button onClick={() => setShowNotifModal(false)} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition">
                          <X size={20} />
                      </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar p-1">
                      {userNotifications.length === 0 ? (
                          <div className="text-center py-10 text-slate-500">
                              <Bell size={32} className="mx-auto mb-2 opacity-20" />
                              <p className="text-sm">لا توجد إشعارات جديدة</p>
                          </div>
                      ) : (
                          userNotifications.map(notif => (
                              <div key={notif.id} className="bg-white/5 border border-white/5 p-4 rounded-xl hover:border-amber-500/20 transition-all group">
                                  <div className="flex justify-between items-start mb-2">
                                      <h4 className="font-bold text-amber-100 text-sm">{notif.title}</h4>
                                      <span className="text-[9px] text-slate-500 bg-black/20 px-2 py-0.5 rounded">{notif.date}</span>
                                  </div>
                                  <p className="text-xs text-slate-300 leading-relaxed mb-3">{notif.message}</p>
                                  
                                  <div className="flex gap-2 justify-end border-t border-white/5 pt-2">
                                      <button 
                                        onClick={() => deleteUserNotification(notif.id)}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-[10px] hover:bg-red-500 hover:text-white transition font-bold"
                                      >
                                          <Trash2 size={12} /> حذف
                                      </button>
                                      <button 
                                        onClick={() => handleOpenReply(notif)}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-500/10 text-blue-400 rounded-lg text-[10px] hover:bg-blue-500 hover:text-white transition font-bold"
                                      >
                                          <Reply size={12} /> رد
                                      </button>
                                  </div>
                              </div>
                          ))
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* REPLY MODAL */}
      {showReplyModal.show && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-blue-500/30 rounded-2xl w-full max-w-sm p-6 relative shadow-2xl">
                  {replySuccess ? (
                      <div className="text-center py-8 animate-fadeIn">
                          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                              <CheckCheck size={32} className="text-green-400" />
                          </div>
                          <h3 className="text-lg font-bold text-green-400 mb-2">تم الإرسال بنجاح</h3>
                          <p className="text-xs text-slate-400">شكراً لك، تم إرسال ردك إلى الإدارة.</p>
                      </div>
                  ) : (
                      <>
                          <h3 className="text-lg font-bold mb-4 text-blue-400 flex items-center gap-2">
                              <Reply size={20} />
                              إرسال رد على الإشعار
                          </h3>
                          <textarea 
                              rows={4}
                              value={replyText}
                              onChange={e => setReplyText(e.target.value)}
                              className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-blue-500/50 mb-4"
                              placeholder="اكتب ردك هنا..."
                          />
                          <div className="flex gap-2">
                              <button 
                                onClick={() => setShowReplyModal({show: false, notif: null})}
                                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition"
                              >
                                  إلغاء
                              </button>
                              <button 
                                onClick={submitReply}
                                disabled={!replyText.trim()}
                                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 disabled:opacity-50"
                              >
                                  <Send size={14} /> إرسال
                              </button>
                          </div>
                      </>
                  )}
              </div>
          </div>
      )}

    </div>
  );
};

export default ChatInterface;