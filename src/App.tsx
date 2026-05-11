import { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Flame, 
  Clock, 
  Droplets, 
  Mic, 
  MicOff, 
  Send, 
  ArrowUpRight, 
  Dumbbell, 
  TrendingUp,
  ChevronRight,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { chatWithFitnessCoach } from './services/gemini';
import { useSpeech } from './hooks/useSpeech';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Welcome back! I'm FitPulse AI, your personal coach. Ready to crush some goals today? What are we focusing on: weight loss, muscle gain, or maybe a quick cardio blast?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hydration, setHydration] = useState(1.8);
  const [workoutMins, setWorkoutMins] = useState(45);
  const [activeCal, setActiveCal] = useState(1420);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { 
    isListening, 
    transcript, 
    setTranscript, 
    startListening, 
    speak, 
    isSpeaking, 
    stopSpeaking 
  } = useSpeech();

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Handle Voice Transcript
  useEffect(() => {
    if (transcript) {
      handleSend(transcript);
      setTranscript('');
    }
  }, [transcript]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    const userMsg: Message = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const response = await chatWithFitnessCoach(text, history);
    
    setIsTyping(false);
    const modelMsg: Message = { role: 'model', text: response };
    setMessages(prev => [...prev, modelMsg]);

    // If it's a short response, maybe speak it?
    if (response.length < 200) {
      speak(response);
    }
  };

  const addHydration = () => {
    setHydration(prev => Math.min(3.0, +(prev + 0.2).toFixed(1)));
  };

  return (
    <div className="w-full h-screen bg-zinc-950 text-white flex flex-col font-sans overflow-hidden bg-grid">
      {/* Header */}
      <header className="h-20 border-b border-zinc-800 flex items-center justify-between px-10 glass z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-lime-400 rounded-full flex items-center justify-center neon-glow">
            <div className="w-4 h-4 bg-zinc-950 rotate-45"></div>
          </div>
          <span className="text-2xl font-black tracking-tighter uppercase italic text-gradient">FITPULSE AI</span>
        </div>
        <nav className="hidden md:flex gap-8 text-xs font-bold tracking-widest uppercase text-zinc-400">
          <a href="#" className="text-lime-400 border-b-2 border-lime-400 pb-1">Coach</a>
          <a href="#" className="hover:text-white transition-colors">Workouts</a>
          <a href="#" className="hover:text-white transition-colors">Nutrition</a>
          <a href="#" className="hover:text-white transition-colors">Progress</a>
        </nav>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-zinc-500 uppercase">Pro Member</div>
            <div className="text-sm font-black">AKANKSHA G.</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden flex items-center justify-center">
             <div className="w-8 h-8 bg-gradient-to-br from-lime-400 to-emerald-500 rounded-full" />
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Stats & Branding */}
        <section className="hidden lg:flex w-[35%] p-10 border-r border-zinc-800 flex-col justify-between overflow-y-auto">
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[80px] xl:text-[110px] leading-[0.85] font-black uppercase tracking-tighter italic mb-8"
            >
              KEEP<br /><span className="text-lime-400">PUSHING.</span>
            </motion.h1>
            
            <div className="space-y-6">
              <div className="border-l-4 border-lime-400 pl-4">
                <p className="text-zinc-400 text-sm font-medium uppercase tracking-widest mb-1">Current Goal</p>
                <p className="text-2xl font-bold italic">MUSCLE GAIN PHASE 1</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 hover:border-lime-500/50 transition-all cursor-default">
                  <div className="flex items-center gap-2 mb-2">
                    <Flame className="w-3 h-3 text-lime-400" />
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-wider">Active Cal</p>
                  </div>
                  <p className="text-3xl font-black text-lime-400">{activeCal}</p>
                </div>
                <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 hover:border-white/20 transition-all cursor-default">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-3 h-3 text-zinc-400" />
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-wider">Workout Mins</p>
                  </div>
                  <p className="text-3xl font-black text-white">{workoutMins}<span className="text-sm font-medium text-zinc-500 ml-1">/60</span></p>
                </div>
              </div>

              {/* Progress Chart Mock */}
              <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Weekly Performance</p>
                  <TrendingUp className="w-4 h-4 text-lime-400" />
                </div>
                <div className="flex items-end gap-1.5 h-20">
                  {[40, 65, 30, 85, 55, 90, 75].map((h, i) => (
                    <motion.div 
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ delay: i * 0.1 }}
                      className={`flex-1 rounded-t-sm ${i === 5 ? 'bg-lime-400' : 'bg-zinc-700 hover:bg-zinc-600'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="bg-lime-400 text-zinc-950 p-6 rounded-2xl cursor-pointer shadow-xl"
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 fill-current" />
              <p className="text-[10px] font-black uppercase tracking-wider">Daily Motivation</p>
            </div>
            <p className="text-lg font-bold leading-tight italic">
              "Success starts with self-discipline. Let's conquer your afternoon session."
            </p>
          </motion.div>
        </section>

        {/* Center - Chat Interface */}
        <section className="flex-1 flex flex-col relative bg-zinc-950/50 backdrop-blur-sm">
          <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-6 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {messages.map((msg, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-[85%] md:max-w-[70%] p-5 rounded-2xl shadow-lg border ${
                      msg.role === 'user' 
                        ? 'bg-lime-400 text-zinc-950 font-bold rounded-br-none border-lime-300' 
                        : 'bg-zinc-900 text-zinc-200 font-medium leading-relaxed rounded-bl-none border-zinc-800'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-zinc-900 p-4 rounded-xl flex gap-1.5 border border-zinc-800">
                    <div className="w-1.5 h-1.5 bg-lime-400 rounded-full animate-bounce delay-0" />
                    <div className="w-1.5 h-1.5 bg-lime-400 rounded-full animate-bounce delay-75" />
                    <div className="w-1.5 h-1.5 bg-lime-400 rounded-full animate-bounce delay-150" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={chatEndRef} />
          </div>

          {/* Voice Overlay */}
          {(isListening || isSpeaking) && (
            <div className="absolute inset-x-0 bottom-36 flex justify-center pointer-events-none">
              <div className="bg-zinc-900/80 backdrop-blur-xl border border-lime-500/50 px-6 py-3 rounded-full flex items-center gap-4 animate-pulse">
                <div className="flex gap-1 h-4 items-center">
                  {[1, 2, 3, 4, 5].map(i => (
                    <motion.div 
                      key={i}
                      animate={{ height: isListening ? [8, 16, 8] : [4, 4, 4] }}
                      transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                      className="w-1 bg-lime-400 rounded-full"
                    />
                  ))}
                </div>
                <span className="text-xs font-black uppercase tracking-widest text-lime-400">
                  {isListening ? 'Listening...' : 'Coach is Speaking...'}
                </span>
                {isSpeaking && (
                   <button 
                    onClick={stopSpeaking}
                    className="pointer-events-auto bg-zinc-800 p-1 rounded-full text-zinc-400 hover:text-white transition-colors"
                   >
                     <CheckCircle2 className="w-4 h-4" />
                   </button>
                )}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 md:p-10 bg-zinc-900/10 backdrop-blur-md border-t border-zinc-800 flex items-center gap-4 md:gap-6">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-5 flex items-center">
                <div className={`w-2 h-2 rounded-full transition-colors ${isListening ? 'bg-red-500 animate-pulse' : 'bg-lime-400'}`} />
              </div>
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about workouts, nutrition, or motivation..." 
                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-full py-4 pl-12 pr-6 text-sm font-medium focus:outline-none focus:border-lime-400 placeholder-zinc-600 transition-all text-white"
              />
            </div>
            
            <div className="flex items-center gap-2 md:gap-3">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={isListening ? () => {} : startListening}
                className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                  isListening ? 'bg-red-500' : 'bg-lime-400'
                }`}
              >
                {isListening ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-zinc-950" />}
              </motion.button>
              
              <button 
                onClick={() => handleSend()}
                className="w-12 h-12 md:w-14 md:h-14 bg-zinc-800 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-700 transition-all border border-zinc-700"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>

        {/* Right Sidebar - Recommendations & Hydration */}
        <section className="hidden xl:flex w-[22%] p-8 bg-zinc-900/50 flex-col gap-8 border-l border-zinc-800">
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Recommended</p>
              <ArrowUpRight className="w-3 h-3 text-zinc-500" />
            </div>
            <div className="space-y-4">
              {[
                { level: 'Beginner', title: 'Home Cardio Blast', color: 'text-lime-400', icon: <Droplets className="w-4 h-4" /> },
                { level: 'Nutrition', title: 'Pre-Workout Fuel', color: 'text-emerald-400', icon: <Zap className="w-4 h-4" /> },
                { level: 'Pro Tips', title: 'Recovery Habits', color: 'text-zinc-400', icon: <Heart className="w-4 h-4" /> }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ x: 4 }}
                  className="group cursor-pointer bg-zinc-900 rounded-xl p-4 border border-zinc-800 hover:border-zinc-700 transition-all"
                >
                  <p className={`text-[10px] font-black uppercase tracking-wider ${item.color} mb-1`}>{item.level}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold group-hover:text-lime-400 transition-colors">{item.title}</p>
                    <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-lime-400 transition-all" />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
             <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Hydration</p>
                <button onClick={addHydration} className="text-lime-400 hover:text-white transition-colors">
                  <Droplets className="w-4 h-4" />
                </button>
             </div>
             <div className="flex items-end gap-1 h-12 mb-3">
              {[1, 1, 1, 1, 0.8, 0.5, 0].map((v, i) => (
                <div 
                  key={i} 
                  className={`flex-1 rounded-sm transition-all duration-500 ${v > 0 ? 'bg-lime-400' : 'bg-zinc-800'}`}
                  style={{ height: `${v * 100}%` }}
                />
              ))}
            </div>
            <div className="flex justify-between items-baseline">
              <p className="text-2xl font-black">{hydration}L</p>
              <p className="text-[10px] font-bold text-zinc-500 uppercase">Target: 3.0L</p>
            </div>
          </div>

          <div className="mt-auto bg-gradient-to-br from-zinc-800 to-zinc-900 p-6 rounded-2xl border border-zinc-800 text-center">
            <Dumbbell className="w-8 h-8 text-lime-400 mx-auto mb-3" />
            <p className="text-sm font-bold mb-2">Ready for a challenge?</p>
            <button className="w-full bg-white text-zinc-950 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-lime-400 transition-colors">
              Start 7-Day Split
            </button>
          </div>
        </section>
      </main>

      <footer className="h-12 bg-zinc-950 border-t border-zinc-900 flex items-center justify-between px-10 z-10">
        <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
          FITPULSE AI PERSONALIZED SYSTEMS &copy; 2026
        </div>
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">System Operational</span>
          </div>
          <span className="text-[10px] font-bold text-zinc-700 uppercase tracking-widest">v4.2.0-STABLE</span>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(190, 242, 100, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(190, 242, 100, 0.3);
        }
      `}</style>
    </div>
  );
}
