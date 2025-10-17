import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import {
    LayoutDashboard, CheckCircle, AlertTriangle, Phone, LifeBuoy, MessageSquare, Mic, UserCircle,
    Settings, User, LogOut, Sun, Moon, Search, BookOpen, Clock, QrCode, Send, Shield, Bell,
    PackageOpen, ArrowRight, Home, Headphones, Palette, BellRing, Trash2, FireExtinguisher, Ambulance,
    ChevronDown, LayoutGrid // Icon for the new dashboard design
} from 'lucide-react';


// --- Reusable UI & Layout Components ---

const AnimatedSection = ({ children, sectionKey }) => (
    <motion.div
        key={sectionKey}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
    >
        {children}
    </motion.div>
);

const Card = ({ children, className = '', ...props }) => (
    <motion.div
        className={`bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300 ${className}`}
        {...props}
    >
        {children}
    </motion.div>
);

const EmptyState = ({ message, icon: Icon = PackageOpen }) => (
    <div className="text-center py-20 px-6 bg-slate-100/50 dark:bg-zinc-900/50 rounded-lg">
        <Icon className="mx-auto h-16 w-16 text-slate-400 dark:text-zinc-600" />
        <h3 className="mt-4 text-lg font-semibold text-slate-800 dark:text-zinc-300">Nothing Here Yet</h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-zinc-500">{message}</p>
    </div>
);


// --- Background Canvas (MODIFIED FOR CLARITY) ---
const ConstellationCanvas = ({ isDarkMode }) => {
    const canvasRef = useRef(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let particlesArray = [];
        
        class Particle {
            constructor(x, y, dX, dY, size, color) { this.x = x; this.y = y; this.directionX = dX; this.directionY = dY; this.size = size; this.color = color; }
            draw() { ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fillStyle = this.color; ctx.fill(); }
            update() {
                if (this.x > canvas.width || this.x < 0) this.directionX = -this.directionX;
                if (this.y > canvas.height || this.y < 0) this.directionY = -this.directionY;
                this.x += this.directionX; this.y += this.directionY; this.draw();
            }
        }
        
        const init = () => {
            particlesArray = []; 
            let num = (canvas.height * canvas.width) / 9000;
            let color = isDarkMode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)';
            for (let i = 0; i < num; i++) {
                let size = (Math.random() * 1) + 0.5;
                let x = Math.random() * (window.innerWidth - size * 2) + size * 2;
                let y = Math.random() * (window.innerHeight - size * 2) + size * 2;
                let dX = (Math.random() * .3) - .15; 
                let dY = (Math.random() * .3) - .15;
                particlesArray.push(new Particle(x, y, dX, dY, size, color));
            }
        };
        
        const connect = () => {
            let lineColor = isDarkMode ? 'rgba(255, 255, 255, ' : 'rgba(0, 0, 0, ';
            for (let a = 0; a < particlesArray.length; a++) {
                for (let b = a; b < particlesArray.length; b++) {
                    let dist = Math.hypot(particlesArray[a].x - particlesArray[b].x, particlesArray[a].y - particlesArray[b].y);
                    if (dist < 120) {
                        ctx.strokeStyle = lineColor + (1 - (dist / 120)) * 0.6 + ')';
                        ctx.lineWidth = 1; 
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[a].x, particlesArray[a].y); ctx.lineTo(particlesArray[b].x, particlesArray[b].y); ctx.stroke();
                    }
                }
            }
        };

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate); ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            particlesArray.forEach(p => p.update()); connect();
        };

        const handleResize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; init(); };
        
        handleResize(); animate();
        window.addEventListener('resize', handleResize);
        
        return () => { window.removeEventListener('resize', handleResize); cancelAnimationFrame(animationFrameId); };
    }, [isDarkMode]);
    
    return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-0" />;
};


// --- Layout Components (MODIFIED) ---

const TopNavBar = ({ activeSection, setActiveSection, isDarkMode, setIsDarkMode, onLogout }) => {
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [navDropdownOpen, setNavDropdownOpen] = useState(false);
    const userDropdownRef = useRef(null);
    const navDropdownRef = useRef(null);

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'attendance', label: 'Attendance', icon: CheckCircle },
        { id: 'safety-alerts', label: 'Alerts', icon: AlertTriangle },
        { id: 'emergency', label: 'Emergency', icon: LifeBuoy },
        { id: 'chatbot', label: 'Assistant', icon: MessageSquare },
        { id: 'vocal-chat', label: 'Vocal AI', icon: Headphones },
    ];
    
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) setUserDropdownOpen(false);
            if (navDropdownRef.current && !navDropdownRef.current.contains(e.target)) setNavDropdownOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNavClick = (sectionId) => {
        setActiveSection(sectionId);
        setNavDropdownOpen(false);
    };

    return (
        <header className="sticky top-0 z-30 w-full p-4 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xl border-b border-slate-200/50 dark:border-zinc-800/50">
            <div className="max-w-screen-2xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveSection('dashboard')}>
                        <Shield className="w-6 h-6 text-slate-900 dark:text-white" />
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white">Campus Guardian</h1>
                    </div>
                    
                    {/* --- NEW Nav Dropdown --- */}
                    <div ref={navDropdownRef} className="relative">
                        <button 
                            onClick={() => setNavDropdownOpen(!navDropdownOpen)} 
                            className="p-2 rounded-full text-slate-600 dark:text-zinc-400 hover:bg-slate-200/50 dark:hover:bg-zinc-800/50 transition-colors"
                        >
                            <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${navDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence>
                            {navDropdownOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }} 
                                    animate={{ opacity: 1, y: 0 }} 
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute left-0 mt-2 w-56 origin-top-left bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl rounded-xl shadow-2xl z-40 border border-slate-200 dark:border-zinc-800"
                                >
                                    <div className="py-1">
                                        {navItems.map(item => (
                                            <a 
                                                key={item.id} 
                                                href="#" 
                                                onClick={() => handleNavClick(item.id)}
                                                className={`flex items-center gap-3 px-4 py-2 text-sm transition-colors ${
                                                    activeSection === item.id 
                                                    ? 'font-semibold text-blue-600 dark:text-blue-400' 
                                                    : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-100/50 dark:hover:bg-zinc-800/50'
                                                }`}
                                            >
                                                <item.icon className="w-4 h-4" />
                                                <span>{item.label}</span>
                                            </a>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* --- NEW Search Bar --- */}
                    <div className="relative hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-zinc-500" />
                        <input 
                            type="text" 
                            placeholder="Search features..."
                            className="w-full max-w-xs bg-slate-100/80 dark:bg-zinc-800/80 pl-9 pr-4 py-2 rounded-lg border border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>
                    
                    <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full text-slate-600 dark:text-zinc-400 hover:bg-slate-200/50 dark:hover:bg-zinc-800/50 transition-colors">
                        <AnimatePresence mode="wait" initial={false}>
                             <motion.div key={isDarkMode ? "moon" : "sun"} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.2 }}>
                                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                             </motion.div>
                        </AnimatePresence>
                    </button>

                    <div ref={userDropdownRef} className="relative">
                        <button onClick={() => setUserDropdownOpen(!userDropdownOpen)} className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 dark:from-slate-100 dark:to-slate-300 text-white dark:text-black flex items-center justify-center font-bold text-sm">
                            PS
                        </button>
                        <AnimatePresence>
                            {userDropdownOpen && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                                    className="absolute right-0 mt-2 w-56 origin-top-right bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl rounded-xl shadow-2xl z-40 border border-slate-200 dark:border-zinc-800"
                                >
                                    <div className="py-1">
                                        <div className="px-4 py-3 border-b border-slate-200 dark:border-zinc-800">
                                            <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">Pratik Sharma</p>
                                            <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">pratik.sharma.cse@arkajainuniversity.ac.in</p>
                                        </div>
                                        <a href="#" onClick={() => { setActiveSection('profile'); setUserDropdownOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 dark:text-zinc-300 hover:bg-slate-100/50 dark:hover:bg-zinc-800/50 transition-colors"><UserCircle className="w-4 h-4" /> Profile</a>
                                        <a href="#" onClick={() => { setActiveSection('settings'); setUserDropdownOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 dark:text-zinc-300 hover:bg-slate-100/50 dark:hover:bg-zinc-800/50 transition-colors"><Settings className="w-4 h-4" /> Settings</a>
                                        <div className="my-1 h-px bg-slate-200 dark:bg-zinc-800"></div>
                                        <a href="#" onClick={onLogout} className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"><LogOut className="w-4 h-4" /> Logout</a>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </header>
    );
};

// --- View-Specific Components (Restored & Redesigned) ---

const StudentDashboardView = ({ setActiveSection }) => {
    // Data for the dashboard
    const stats = [
        { 
            value: '92.5%', 
            label: 'Overall Attendance', 
            type: 'pie', // Changed from 'icon' to 'pie'
            data: [{ name: 'Present', value: 92.5 }, { name: 'Absent', value: 7.5 }], 
            colors: ['#10b981', '#e5e7eb'] // Green for present, gray for absent
        },
        { 
            value: '3/4', 
            label: 'Classes Today', 
            type: 'pie', 
            data: [{ name: 'Attended', value: 3 }, { name: 'Remaining', value: 1 }], 
            colors: ['#3b82f6', '#e5e7eb']
        },
        { 
            value: '1', 
            label: 'Active Safety Alerts', 
            type: 'icon', 
            icon: AlertTriangle, 
            color: 'red' 
        },
    ];
    
    const featureCards = [
        { id: 'attendance', title: 'Attendance Portal', description: 'Mark and view your records', icon: LayoutGrid },
        { id: 'safety-alerts', title: 'Live Safety Alerts', description: 'View campus-wide updates', icon: Bell },
        { id: 'lost-and-found', title: 'Lost & Found', description: 'Report or find lost items', icon: PackageOpen },
    ];

    return (
        <AnimatedSection sectionKey="dashboard">
            <div className="max-w-5xl mx-auto space-y-12">
                {/* Welcome Header */}
                <div className="text-center">
                    <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Welcome back, Pratik!
                    </h1>
                    <p className="mt-2 text-slate-600 dark:text-zinc-400">Here's your overview for Saturday, 11 October 2025.</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stats.map(stat => (
                        <Card key={stat.label} className="p-5 bg-white dark:bg-zinc-900 border-slate-200/80 dark:border-zinc-800/80 shadow-md">
                            <div className="flex items-center justify-between">
                                <div className="text-left">
                                    <p className="text-3xl font-bold text-slate-800 dark:text-white">{stat.value}</p>
                                    <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">{stat.label}</p>
                                </div>
                                <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center">
                                    {stat.type === 'pie' ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={stat.data} dataKey="value" cx="50%" cy="50%" outerRadius={'100%'} stroke="none">
                                                    {stat.data.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={stat.colors[index % stat.colors.length]} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className={'bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 w-10 h-10 flex items-center justify-center rounded-lg'}>
                                            <stat.icon className={'w-5 h-5 text-red-500'} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Features & Tools Section */}
                <div className="space-y-4">
                     <h2 className="text-xl font-bold text-slate-900 dark:text-white text-left">Features & Tools</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                         {featureCards.map(card => (
                            <Card 
                                key={card.id} 
                                onClick={() => setActiveSection(card.id)} 
                                className="p-6 cursor-pointer bg-white dark:bg-zinc-900 border-slate-200/80 dark:border-zinc-800/80 shadow-md transition-transform duration-200 hover:-translate-y-1"
                            >
                                <div className="bg-blue-100 dark:bg-blue-500/10 p-3 rounded-lg w-min mb-4">
                                    <card.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                </div>
                                <h3 className="font-bold text-slate-800 dark:text-zinc-100">{card.title}</h3>
                                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">{card.description}</p>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </AnimatedSection>
    );
};


const AttendanceView = ({ isDarkMode }) => {
    const weeklyData = [
        {day: 'M', present: 4}, {day: 'T', present: 3}, {day: 'W', present: 4},
        {day: 'Th', present: 2}, {day: 'F', present: 4}
    ];

    return (
        <AnimatedSection sectionKey="attendance">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Attendance Portal</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                     <Card className="p-6 text-center">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-zinc-200">Mark Today's Attendance</h2>
                        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Scan the QR code from your instructor.</p>
                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors">
                            <QrCode className="w-5 h-5" /> Scan QR Code
                        </motion.button>
                     </Card>
                     <Card className="p-6">
                        <h2 className="font-bold text-slate-800 dark:text-zinc-200 mb-4">Weekly Summary</h2>
                        <div className="h-40">
                             <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={weeklyData} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#3f3f46' : '#e5e7eb'} />
                                    <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{fill: isDarkMode ? '#a1a1aa' : '#6b7280', fontSize: 12}} />
                                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill: isDarkMode ? '#a1a1aa' : '#6b7280', fontSize: 12}} />
                                    <Tooltip
                                        cursor={{fill: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}}
                                        contentStyle={{
                                            backgroundColor: isDarkMode ? '#18181b' : '#fff',
                                            border: `1px solid ${isDarkMode ? '#3f3f46' : '#e5e7eb'}`,
                                            borderRadius: '0.75rem'
                                        }}
                                        labelStyle={{ color: isDarkMode ? '#d4d4d8' : '#374151' }}
                                    />
                                    <Bar dataKey="present" fill={isDarkMode ? '#60a5fa' : '#3b82f6'} radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                     </Card>
                </div>
                <div className="lg:col-span-2"><Card><div className="p-4"><EmptyState message="Your full attendance history will be displayed here."/></div></Card></div>
            </div>
        </AnimatedSection>
    );
};

const EmergencyView = ({ isDarkMode }) => {
     const contacts = [
        { name: 'Police', number: '100', icon: Shield, color: 'text-blue-500' },
        { name: 'Fire', number: '101', icon: FireExtinguisher, color: 'text-orange-500' },
        { name: 'Ambulance', number: '108', icon: Ambulance, color: 'text-green-500' },
        { name: 'Campus Security', number: '9912345678', icon: User, color: 'text-purple-500' },
    ];
    return (
        <AnimatedSection sectionKey="emergency">
             <div className="max-w-4xl mx-auto text-center">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Emergency Services</h1>
                <p className="mt-2 text-slate-600 dark:text-zinc-400">Tap a service to call immediately.</p>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                {contacts.map(contact => (
                    <Card key={contact.name} className="p-6 text-center group" whileHover={{ y: -5 }}>
                        <a href={`tel:${contact.number}`} className="flex flex-col items-center justify-center">
                            <div className="w-16 h-16 rounded-full flex items-center justify-center bg-slate-100 dark:bg-zinc-800 group-hover:scale-110 transition-transform">
                                <contact.icon className={`h-8 w-8 ${contact.color}`} />
                            </div>
                            <h3 className="font-bold text-lg mt-4 text-slate-900 dark:text-zinc-100">{contact.name}</h3>
                            <p className="text-xl font-mono mt-1 text-slate-600 dark:text-zinc-400">{contact.number}</p>
                        </a>
                    </Card>
                ))}
             </div>
        </AnimatedSection>
    );
};

const ChatbotView = ({ isDarkMode, title, initialMessage, isVocal = false }) => {
    const [messages, setMessages] = useState([{ text: initialMessage, sender: 'bot' }]);
    const [inputValue, setInputValue] = useState('');
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef(null);
    const messagesEndRef = useRef(null);

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
    
    useEffect(() => {
        if (isVocal) {
            const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRec) {
                const r = new SpeechRec(); r.continuous = false; r.lang = 'en-US';
                r.onstart = () => setIsListening(true); r.onend = () => setIsListening(false);
                r.onresult = (e) => handleSendMessage(e.results[0][0].transcript);
                recognitionRef.current = r;
            }
        }
    }, [isVocal]);

    const handleSendMessage = (text) => {
        const userMessage = text || inputValue; if (!userMessage.trim()) return;
        setMessages(p => [...p, { text: userMessage, sender: 'user' }]); setInputValue('');
        setTimeout(() => {
            const botResponse = "This is a simulated response. How can I help you further?";
            setMessages(p => [...p, { text: botResponse, sender: 'bot' }]);
            if (isVocal && window.speechSynthesis) window.speechSynthesis.speak(new SpeechSynthesisUtterance(botResponse));
        }, 1000);
    };
    const handleMicClick = () => { if (recognitionRef.current) isListening ? recognitionRef.current.stop() : recognitionRef.current.start(); else alert("Speech recognition not supported."); };

    return (
        <AnimatedSection sectionKey={isVocal ? 'vocal-chat' : 'chatbot'}>
             <Card className="flex flex-col h-[80vh] overflow-hidden max-w-3xl mx-auto">
                <div className="p-4 border-b border-slate-200 dark:border-zinc-800">
                    <h2 className="text-lg font-bold text-center text-slate-900 dark:text-zinc-100">{title}</h2>
                </div>
                <div className="flex-grow p-4 overflow-y-auto space-y-4">
                     {messages.map((msg, index) => (<motion.div key={index} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}><p className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-lg' : 'bg-slate-200 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 rounded-bl-lg'}`}>{msg.text}</p></motion.div>))}
                    <div ref={messagesEndRef} />
                </div>
                <div className="p-4 border-t border-slate-200 dark:border-zinc-800">
                    {isVocal ? (
                        <div className="text-center">
                             <motion.button onClick={handleMicClick} className={`p-4 rounded-full text-white transition-colors duration-300 ${isListening ? 'bg-red-500' : 'bg-blue-600'}`} animate={{ scale: isListening ? 1.1 : 1 }} transition={{ duration: 0.2, repeat: Infinity, repeatType: 'reverse' }}>
                                <Mic className="w-6 h-6" />
                             </motion.button>
                            <p className="text-sm mt-2 text-slate-600 dark:text-slate-400">{isListening ? 'Listening...' : 'Tap mic to speak'}</p>
                        </div>
                    ) : (
                        <div className="flex gap-2">
                             <input type="text" value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendMessage()} placeholder="Type your message..." className="w-full bg-slate-100 dark:bg-zinc-800 px-4 py-2 rounded-lg border border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500" />
                             <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSendMessage()} className="px-4 py-2 rounded-lg text-white font-semibold bg-blue-600 hover:bg-blue-700 transition-colors"><Send className="w-5 h-5" /></motion.button>
                        </div>
                    )}
                </div>
             </Card>
        </AnimatedSection>
    );
};

const ProfileView = () => {
    const studentInfo = { name: 'Pratik Sharma', id: 'AJU/230700', program: 'B.Tech in CSE', year: '3rd Year', email: 'pratik.sharma.cse@arkajainuniversity.ac.in', phone: '+91 98765 43210' };
    return (
        <AnimatedSection sectionKey="profile">
            <Card className="max-w-4xl mx-auto p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center text-white text-5xl font-bold bg-gradient-to-br from-slate-700 to-slate-900 dark:from-slate-100 dark:to-slate-300 dark:text-black">PS</div>
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-zinc-100">{studentInfo.name}</h2>
                        <p className="text-lg text-slate-700 dark:text-zinc-400">{studentInfo.id}</p>
                    </div>
                </div>
                <div className="border-t border-slate-200 dark:border-zinc-800 my-8"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(studentInfo).slice(2).map(([key, value]) => (
                         <div key={key} className="p-4 rounded-xl bg-slate-100/80 dark:bg-zinc-800/80">
                            <p className="text-xs font-semibold uppercase text-slate-500 dark:text-zinc-500">{key}</p>
                            <p className="font-medium text-slate-800 dark:text-zinc-200">{value}</p>
                         </div>
                    ))}
                </div>
            </Card>
        </AnimatedSection>
    );
};

const SettingsView = ({ isDarkMode, setIsDarkMode }) => {
    return (
        <AnimatedSection sectionKey="settings">
            <Card className="max-w-2xl mx-auto p-6 lg:p-8">
                <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-zinc-100">Settings</h2>
                <div className="space-y-4">
                    <div className="p-4 rounded-lg flex items-center justify-between bg-slate-100/80 dark:bg-zinc-800/80">
                        <div className="flex items-center gap-4"><Palette className="w-5 h-5 text-slate-500" /><h3 className="font-medium text-slate-800 dark:text-zinc-200">Appearance</h3></div>
                        <div className={`relative inline-flex items-center h-6 rounded-full w-11 cursor-pointer transition-colors ${isDarkMode ? 'bg-blue-600' : 'bg-slate-300'}`} onClick={() => setIsDarkMode(!isDarkMode)}>
                            <motion.span layout className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`} />
                        </div>
                    </div>
                    <div className="p-4 rounded-lg flex items-center justify-between bg-slate-100/80 dark:bg-zinc-800/80">
                        <div className="flex items-center gap-4"><BellRing className="w-5 h-5 text-slate-500" /><h3 className="font-medium text-slate-800 dark:text-zinc-200">Push Notifications</h3></div>
                        <div className="relative inline-flex items-center h-6 rounded-full w-11 cursor-pointer transition-colors bg-green-500"><motion.span layout className="inline-block w-4 h-4 transform bg-white rounded-full transition-transform translate-x-6" /></div>
                    </div>
                    <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="w-full p-4 rounded-lg flex items-center gap-4 text-left transition-colors bg-red-100/80 text-red-600 hover:bg-red-200/60 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
                        <Trash2 className="w-5 h-5" /><h3 className="font-medium">Clear Cache</h3>
                    </motion.button>
                </div>
            </Card>
        </AnimatedSection>
    );
};

const SafetyAlertsView = ({ isDarkMode }) => {
     const alerts = [{ level: 'High', title: 'Campus Lockdown Drill', time: '15 mins ago', content: 'This is a drill. A campus-wide lockdown drill is in effect. Follow instructions from security.'}, { level: 'Medium', title: 'Weather Advisory', time: '2 hours ago', content: 'A severe thunderstorm warning has been issued. Exercise caution.'},];
     const levelStyles = { High: 'border-red-500', Medium: 'border-orange-500', Low: 'border-blue-500' };
    return (
        <AnimatedSection sectionKey="safety-alerts">
            <Card className="max-w-3xl mx-auto p-6 lg:p-8">
                 <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-zinc-100">Live Safety Alerts</h2>
                 <div className="space-y-4">
                    {alerts.map((alert, index) => (
                         <motion.div key={index} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className={`p-4 rounded-lg border-l-4 bg-slate-100/80 dark:bg-zinc-800/80 ${levelStyles[alert.level]}`}>
                            <div className="flex justify-between items-start"><h3 className="font-bold text-slate-900 dark:text-zinc-100">{alert.title}</h3><span className="text-xs text-slate-600 dark:text-zinc-400">{alert.time}</span></div>
                             <p className="mt-2 text-sm text-slate-700 dark:text-zinc-400">{alert.content}</p>
                         </motion.div>
                    ))}
                 </div>
            </Card>
        </AnimatedSection>
    );
};

// --- Main App Component ---

function StudentDashboard({ onLogout }) {
    const [activeSection, setActiveSection] = useState('dashboard');
    const [isDarkMode, setIsDarkMode] = useState(true);

    useEffect(() => {
        if (isDarkMode) { document.documentElement.classList.add('dark'); } 
        else { document.documentElement.classList.remove('dark'); }
    }, [isDarkMode]);
    
    useEffect(() => {
        const scriptId = 'html5-qrcode-script';
        if (activeSection === 'attendance' && !document.getElementById(scriptId)) {
            const script = document.createElement('script');
            script.id = scriptId; script.src = 'https://unpkg.com/html5-qrcode@2.0.9/dist/html5-qrcode.min.js'; script.async = true;
            document.body.appendChild(script);
        }
    }, [activeSection]);

    const renderActiveSection = () => {
        switch (activeSection) {
            case 'attendance': return <AttendanceView isDarkMode={isDarkMode} />;
            case 'emergency': return <EmergencyView isDarkMode={isDarkMode} />;
            case 'chatbot': return <ChatbotView isDarkMode={isDarkMode} title="Text Assistant" initialMessage="Hello! How can I help you today?" />;
            case 'vocal-chat': return <ChatbotView isDarkMode={isDarkMode} title="Vocal Assistant" initialMessage="Tap the mic and start speaking." isVocal={true} />;
            case 'profile': return <ProfileView />;
            case 'settings': return <SettingsView isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />;
            case 'safety-alerts': return <SafetyAlertsView isDarkMode={isDarkMode} />;
            case 'lost-and-found': return <AnimatedSection sectionKey="lost-and-found"><EmptyState message="A hub for reporting lost items and viewing found items would appear here." /></AnimatedSection>;
            case 'dashboard':
            default: return <StudentDashboardView setActiveSection={setActiveSection} />;
        }
    };

    return (
        <div className={`min-h-screen font-sans antialiased ${isDarkMode ? 'dark bg-black text-zinc-300' : 'bg-slate-100 text-slate-900'}`}>
            <ConstellationCanvas isDarkMode={isDarkMode} />
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'); .font-sans { font-family: 'Inter', sans-serif; }`}</style>
            
            <div className="relative z-10">
                <TopNavBar activeSection={activeSection} setActiveSection={setActiveSection} isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} onLogout={onLogout} />
                <main className="p-4 sm:p-6 lg:p-8 max-w-screen-2xl mx-auto h-[calc(100vh-80px)] overflow-y-auto">
                    <AnimatePresence mode="wait">
                        {renderActiveSection()}
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
};

export default StudentDashboard;