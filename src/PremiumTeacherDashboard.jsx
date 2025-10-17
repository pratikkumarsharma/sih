import React, { useState, useEffect, useRef, useMemo, useCallback, memo } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { 
    ResponsiveContainer, LineChart, Line, BarChart, Bar, AreaChart, 
    Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, RadialBarChart, RadialBar, PolarAngleAxis
} from 'recharts';
import { 
    GraduationCap, Users, BarChart3, FileText, Moon, Sun, User, LogOut, 
    ChevronRight, ChevronDown, TrendingUp, Award, Clock, Bell, Filter, 
    Download, Plus, Edit, Trash2, Eye, Search, Settings, UserCircle, Inbox, X
} from 'lucide-react';

// --- Static Mock Data (Unchanged) ---
const attendanceData = [
    { name: 'Mon', Attendance: 88 }, { name: 'Tue', Attendance: 92 }, { name: 'Wed', Attendance: 95 },
    { name: 'Thu', Attendance: 91 }, { name: 'Fri', Attendance: 98 }, { name: 'Sat', Attendance: 99 },
];
const studentData = [
    { name: 'Section A', Students: 25 }, { name: 'Section B', Students: 30 },
    { name: 'Section C', Students: 28 }, { name: 'Section D', Students: 32 },
];
const classData = [{ name: 'Completed', value: 2 }, { name: 'Remaining', value: 2 }];
const assignmentData = [
    { name: 'Week 1', Submissions: 15 }, { name: 'Week 2', Submissions: 25 },
    { name: 'Week 3', Submissions: 22 }, { name: 'Week 4', Submissions: 35 },
];
const students = [
    { id: 1, student_name: 'Amit Sharma', section: 'A', performance: 95, email: 'amit.sharma@school.edu', avatar: '👨‍🎓', attendance: 98 },
    { id: 2, student_name: 'Priya Verma', section: 'B', performance: 88, email: 'priya.verma@school.edu', avatar: '👩‍🎓', attendance: 95 },
    { id: 3, student_name: 'Rohit Kumar', section: 'A', performance: 92, email: 'rohit.kumar@school.edu', avatar: '👨‍🎓', attendance: 97 },
    { id: 4, student_name: 'Sneha Patel', section: 'B', performance: 91, email: 'sneha.patel@school.edu', avatar: '👩‍🎓', attendance: 96 },
    { id: 5, student_name: 'Arjun Singh', section: 'A', performance: 87, email: 'arjun.singh@school.edu', avatar: '👨‍🎓', attendance: 94 },
];
const assignments = [
    { id: 1, title: 'Mathematics Assignment - Algebra', dueDate: '2025-10-15', status: 'Active', submissions: 32, total: 45, subject: 'Mathematics' },
    { id: 2, title: 'Science Project - Ecosystems', dueDate: '2025-10-18', status: 'Active', submissions: 28, total: 45, subject: 'Science' },
    { id: 3, title: 'English Essay - Literary Analysis', dueDate: '2025-10-12', status: 'Grading', submissions: 45, total: 45, subject: 'English' },
    { id: 4, title: 'History Report - Ancient Civilizations', dueDate: '2025-10-08', status: 'Completed', submissions: 45, total: 45, subject: 'History' }
];
const grades = [
    { id: 1, student: 'Amit Sharma', subject: 'Mathematics', grade: 'A', score: 95, term: 'Mid-Term' },
    { id: 2, student: 'Priya Verma', subject: 'Science', grade: 'B+', score: 88, term: 'Mid-Term' },
    { id: 3, student: 'Rohit Kumar', subject: 'English', grade: 'A-', score: 92, term: 'Mid-Term' },
    { id: 4, student: 'Sneha Patel', subject: 'History', grade: 'A', score: 91, term: 'Mid-Term' },
    { id: 5, student: 'Arjun Singh', subject: 'Physics', grade: 'B', score: 87, term: 'Mid-Term' }
];

// --- Animation Variants (Unchanged) ---
const listAnimation = {
    visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
    hidden: {},
};
const itemAnimation = {
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    hidden: { opacity: 0, y: 20 },
};

// --- Static Helper Functions (Unchanged) ---
const getStatusColor = (status, isDarkMode) => {
    switch (status) {
        case 'Active': return isDarkMode ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-blue-50 text-blue-700 border border-blue-200/50';
        case 'Grading': return isDarkMode ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-amber-50 text-amber-700 border border-amber-200/50';
        case 'Completed': return isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200/50';
        default: return isDarkMode ? 'bg-neutral-500/10 text-neutral-400 border border-neutral-500/20' : 'bg-slate-50 text-slate-700 border border-slate-200/50';
    }
};

// --- Reusable Animated & UI Components (Memoized & Redesigned) ---
const AnimatedSection = ({ children, sectionKey }) => (
    <motion.div
        key={sectionKey}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        transition={{ duration: 0.35, ease: "easeInOut" }}
    >
        {children}
    </motion.div>
);

const EmptyState = memo(({ message }) => (
    <div className="text-center py-20 px-6 border-2 border-dashed rounded-xl border-slate-200 dark:border-neutral-800">
        <Inbox className="mx-auto h-10 w-10 text-slate-400 dark:text-neutral-700" />
        <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">No Results Found</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">{message}</p>
    </div>
));

// --- Background Animation (Unchanged) ---
const ConstellationCanvas = memo(({ isDarkMode }) => {
    const canvasRef = useRef(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let particlesArray = [];
        class Particle {
            constructor(x, y, dX, dY, size, color) { this.x=x; this.y=y; this.directionX=dX; this.directionY=dY; this.size=size; this.color=color; }
            draw() { ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fillStyle=this.color; ctx.fill(); }
            update() {
                if (this.x > canvas.width || this.x < 0) this.directionX = -this.directionX;
                if (this.y > canvas.height || this.y < 0) this.directionY = -this.directionY;
                this.x += this.directionX; this.y += this.directionY; this.draw();
            }
        }
        const init = () => {
            particlesArray = [];
            let num = (canvas.height * canvas.width) / 9000;
            let color = isDarkMode ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)';
            for (let i = 0; i < num; i++) {
                let size = (Math.random() * 2) + 1;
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
                        ctx.strokeStyle = lineColor + (1 - (dist / 120)) + ')';
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                        ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                        ctx.stroke();
                    }
                }
            }
        };
        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            particlesArray.forEach(p => p.update());
            connect();
        };
        const handleResize = () => { canvas.width=window.innerWidth; canvas.height=window.innerHeight; init(); };
        
        handleResize();
        animate();
        window.addEventListener('resize', handleResize);
        return () => { window.removeEventListener('resize', handleResize); cancelAnimationFrame(animationFrameId); };
    }, [isDarkMode]);
    return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-0" />;
});

const CustomTooltip = ({ active, payload, label, isDarkMode }) => {
    if (active && payload && payload.length) {
        return (
            <div className={`p-3 rounded-lg shadow-lg text-sm ${isDarkMode ? 'bg-black/90 border border-neutral-700 backdrop-blur-sm' : 'bg-white/90 border backdrop-blur-sm'}`}>
                <p className="label font-bold mb-1">{label}</p>
                {payload.map((pld, index) => <p key={index} style={{ color: pld.color }}>{`${pld.name}: ${pld.value}`}</p>)}
            </div>
        );
    }
    return null;
};

// --- Charting Components (Redesigned with color update) ---
const ChartCard = memo(({ stat, isDarkMode, onClick }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.3 });

    const renderChart = () => {
        const commonProps = { margin: { top: 5, right: 5, left: -35, bottom: -10 } };
        const axisProps = { stroke: isDarkMode ? "#404040" : "#9ca3af", fontSize: 10, tickLine: false, axisLine: false };
        const animationProps = { animationDuration: 1000, animationEasing: 'ease-out' };
        const chartColor = isDarkMode ? '#FFFFFF' : '#000000'; // UPDATED COLOR LOGIC

        switch (stat.chartType) {
            case 'Line': return <LineChart data={stat.data} {...commonProps}><XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} /><Line type="monotone" dataKey={stat.dataKey} stroke={chartColor} strokeWidth={2} dot={false} {...animationProps}/></LineChart>;
            case 'Bar': return <BarChart data={stat.data} {...commonProps}><XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} /><Bar dataKey={stat.dataKey} fill={chartColor} radius={[3, 3, 0, 0]} {...animationProps} /></BarChart>;
            case 'RadialBar': {
                const total = stat.data.reduce((sum, entry) => sum + entry.value, 0);
                const completed = stat.data.find(d => d.name === 'Completed')?.value || 0;
                const chartData = [{ name: 'completed', value: completed }];
                return (
                    <div className="relative w-full h-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadialBarChart innerRadius="70%" outerRadius="100%" data={chartData} startAngle={180} endAngle={0} barSize={10}>
                                <PolarAngleAxis type="number" domain={[0, total]} angleAxisId={0} tick={false} />
                                <RadialBar background={{ fill: 'rgba(255,255,255,0.05)' }} dataKey="value" cornerRadius={5} fill={chartColor} angleAxisId={0} {...animationProps}/>
                            </RadialBarChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none -mt-4">
                            <span className="text-3xl font-bold tracking-tight">{completed}</span>
                            <span className={`text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}>/ {total} Done</span>
                        </div>
                    </div>
                );
            }
            case 'Area': return (
                <AreaChart data={stat.data} {...commonProps}>
                    <defs><linearGradient id="colorSubmissions" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={chartColor} stopOpacity={0.6}/><stop offset="95%" stopColor={chartColor} stopOpacity={0}/></linearGradient></defs>
                    <XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} /><Area type="monotone" dataKey={stat.dataKey} stroke={chartColor} strokeWidth={2} fillOpacity={1} fill="url(#colorSubmissions)" {...animationProps}/>
                </AreaChart>
            );
            default: return null;
        }
    };
    return (
        <motion.div ref={ref} layoutId={stat.id} onClick={() => onClick(stat)} className={`group relative overflow-hidden rounded-xl p-5 cursor-pointer transition-all duration-300 h-60 flex flex-col ${isDarkMode ? 'bg-black border border-neutral-800 hover:border-neutral-700' : 'bg-white border hover:border-slate-300'}`}>
            <div className="flex items-start justify-between">
                <div>
                    <h3 className={`text-sm font-semibold ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>{stat.label}</h3>
                    <p className="text-3xl font-bold tracking-tight mt-1">{stat.value}</p>
                </div>
                <div className={`p-2.5 rounded-lg transition-colors duration-300 ${isDarkMode ? 'bg-neutral-900' : 'bg-slate-100'}`}><stat.icon className={`w-5 h-5 ${isDarkMode ? 'text-neutral-300' : 'text-slate-700'}`} /></div>
            </div>
            <div className="flex-grow mt-2 -mx-2">
                {isInView ? (<ResponsiveContainer width="100%" height="100%">{renderChart()}</ResponsiveContainer>) : (<div className="w-full h-full" />)}
            </div>
        </motion.div>
    );
});

// --- View-Specific Components (Redesigned with color update) ---
const DashboardView = memo(({ isDarkMode, stats, quickActions, setActiveSection }) => {
    const [expandedChart, setExpandedChart] = useState(null);
    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
    
    const dashboardStats = useMemo(() => [
        { id: 'attendance', value: '98%', label: 'Avg Attendance', icon: TrendingUp, data: attendanceData, chartType: 'Line', dataKey: 'Attendance' },
        { id: 'students', value: stats.find(s => s.label === 'Total Students')?.value, label: 'Total Students', icon: Users, data: studentData, chartType: 'Bar', dataKey: 'Students' },
        { id: 'classes', value: stats.find(s => s.label === 'Classes Today')?.value, label: 'Classes Today', icon: Clock, data: classData, chartType: 'RadialBar', dataKey: 'value' },
        { id: 'assignments', value: stats.find(s => s.label === 'Assignments')?.value, label: 'Assignments', icon: FileText, data: assignmentData, chartType: 'Area', dataKey: 'Submissions' },
    ], [stats]);

    const handleSetExpandedChart = useCallback((stat) => setExpandedChart(stat), []);
    const handleClearExpandedChart = useCallback(() => setExpandedChart(null), []);

    const renderExpandedChart = (stat) => {
        const commonProps = { margin: { top: 20, right: 30, left: 0, bottom: 5 } };
        const axisProps = { stroke: isDarkMode ? "#a3a3a3" : "#6b7280", fontSize: 12, tickLine: false, axisLine: false };
        const gridProps = { stroke: isDarkMode ? "#262626" : "#e5e7eb", strokeDasharray: "3 3" };
        const chartColor = isDarkMode ? '#FFFFFF' : '#000000'; // UPDATED COLOR LOGIC
        switch (stat.chartType) {
            case 'Line': return <LineChart data={stat.data} {...commonProps}><CartesianGrid {...gridProps} /><XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} /><Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} /><Legend /><Line type="monotone" dataKey={stat.dataKey} stroke={chartColor} strokeWidth={2} activeDot={{ r: 8 }} /></LineChart>;
            case 'Bar': return <BarChart data={stat.data} {...commonProps}><CartesianGrid {...gridProps} /><XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} /><Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} /><Legend /><Bar dataKey={stat.dataKey} fill={chartColor} radius={[4, 4, 0, 0]} /></BarChart>;
            case 'RadialBar': {
                 const total = stat.data.reduce((sum, entry) => sum + entry.value, 0);
                 const completed = stat.data.find(d => d.name === 'Completed')?.value || 0;
                 const chartData = [{ name: 'Completed', value: completed }];
                return (
                    <div className="relative w-full h-full flex items-center justify-center">
                        <ResponsiveContainer width={400} height={200}>
                            <RadialBarChart innerRadius="70%" outerRadius="100%" data={chartData} startAngle={180} endAngle={0} barSize={25} >
                                <PolarAngleAxis type="number" domain={[0, total]} angleAxisId={0} tick={false} />
                                <RadialBar background={{ fill: 'rgba(255,255,255,0.05)' }} dataKey="value" cornerRadius={10} fill={chartColor} angleAxisId={0} />
                                <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
                            </RadialBarChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-6xl font-bold tracking-tight">{completed}</span>
                            <span className={`text-lg font-medium ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>out of {total} classes done</span>
                        </div>
                    </div>
                );
            }
            case 'Area': return (
                <AreaChart data={stat.data} {...commonProps}>
                    <defs><linearGradient id="colorSubmissionsExpanded" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={chartColor} stopOpacity={0.7}/><stop offset="95%" stopColor={chartColor} stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid {...gridProps} /><XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} /><Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} /><Legend /><Area type="monotone" dataKey={stat.dataKey} stroke={chartColor} strokeWidth={2} fillOpacity={1} fill="url(#colorSubmissionsExpanded)" />
                </AreaChart>
            );
            default: return null;
        }
    };

    // --- ANIMATION LOGIC FOR WELCOME TEXT ---
    const welcomeMessage = "Welcome back, Prof. Kumar!";
    const sentenceVariants = {
        hidden: { opacity: 1 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
    };
    const letterVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { type: "spring", damping: 12, stiffness: 100 } },
    };
    // --- END OF ANIMATION LOGIC ---

    return (
        <AnimatedSection sectionKey="dashboard">
            <div className="space-y-8">
                <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-black border border-neutral-800' : 'bg-white border'}`}>
                    {/* --- ANIMATED H2 TAG --- */}
                    <motion.h2
                        className="text-2xl font-bold tracking-tight"
                        variants={sentenceVariants}
                        initial="hidden"
                        animate="visible"
                        aria-label={welcomeMessage}
                    >
                        {welcomeMessage.split("").map((char, index) => (
                            <motion.span
                                key={`${char}-${index}`}
                                variants={letterVariants}
                                style={{ display: 'inline-block' }}
                            >
                                {char === ' ' ? '\u00A0' : char}
                            </motion.span>
                        ))}
                    </motion.h2>
                    <p className={`mt-1 ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>Here's your overview for Friday, October 10, 2025.</p>
                </div>
                
                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {dashboardStats.map((stat) => <ChartCard key={stat.id} stat={stat} isDarkMode={isDarkMode} onClick={handleSetExpandedChart} />)}
                </motion.div>

                <AnimatePresence>
                    {expandedChart && (
                        <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={handleClearExpandedChart} initial={{ backgroundColor: 'rgba(0, 0, 0, 0)' }} animate={{ backgroundColor: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(4px)' }} exit={{ backgroundColor: 'rgba(0, 0, 0, 0)', backdropFilter: 'blur(0px)' }} transition={{ duration: 0.3 }}>
                            <motion.div layoutId={expandedChart.id} onClick={(e) => e.stopPropagation()} className={`relative rounded-xl w-full max-w-4xl h-[34rem] shadow-2xl flex flex-col ${isDarkMode ? 'bg-black/80 border border-neutral-700 backdrop-blur-md' : 'bg-white/95 border'}`}>
                                <motion.div className="w-full h-full flex flex-col" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1, transition: { delay: 0.15, duration: 0.3 } }} exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}>
                                    <div className={`flex items-center justify-between p-5 border-b ${isDarkMode ? 'border-neutral-800' : 'border-slate-200'}`}>
                                        <h3 className="text-lg font-bold">{expandedChart.label}</h3>
                                        <motion.button onClick={handleClearExpandedChart} whileHover={{ scale: 1.1, rotate: 90 }} className={`p-1.5 rounded-full ${isDarkMode ? 'hover:bg-neutral-800' : 'hover:bg-slate-100'}`}><X className="w-5 h-5" /></motion.button>
                                    </div>
                                    <div className="flex-grow p-4"><ResponsiveContainer width="100%" height="100%">{renderExpandedChart(expandedChart)}</ResponsiveContainer></div>
                                </motion.div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                 <div>
                    <h2 className="text-xl font-bold mb-4 tracking-tight">Quick Actions</h2>
                    <motion.div variants={listAnimation} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {quickActions.map((action) => (
                            <motion.button key={action.id} onClick={() => setActiveSection(action.id)} variants={itemAnimation} whileHover={{ y: -5, scale: 1.02 }} whileTap={{ scale: 0.98 }} className={`group relative rounded-xl p-5 text-left transition-all duration-300 ${isDarkMode ? 'bg-black border border-neutral-800 hover:border-neutral-700' : 'bg-white border hover:border-slate-300'}`}>
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`p-2.5 rounded-lg transition-colors duration-300 ${isDarkMode ? 'bg-neutral-900' : 'bg-slate-100'}`}><action.icon className="w-5 h-5" /></div>
                                    <div className={`px-2 py-0.5 rounded-md text-xs font-semibold ${isDarkMode ? 'bg-neutral-900 text-neutral-300' : 'bg-slate-100 text-slate-800'}`}>{action.count}</div>
                                </div>
                                <h3 className="text-base font-bold mb-1">{action.title}</h3>
                                <p className={`text-sm mb-4 ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>{action.description}</p>
                                <div className={`flex items-center gap-1 text-sm font-semibold transition-colors duration-300 ${isDarkMode ? 'text-neutral-300 group-hover:text-white' : 'text-slate-600 group-hover:text-slate-900'}`}>
                                    Access Now<ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300" />
                                </div>
                            </motion.button>
                        ))}
                    </motion.div>
                </div>
            </div>
        </AnimatedSection>
    );
});

const StudentsView = memo(({ isDarkMode, students }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState('All');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => { if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setDropdownOpen(false); };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredStudents = useMemo(() => students.filter(student =>
        (student.student_name.toLowerCase().includes(searchQuery.toLowerCase()) || student.email.toLowerCase().includes(searchQuery.toLowerCase())) &&
        (filter === 'All' || student.section === filter)
    ), [students, searchQuery, filter]);
    
    return (
        <AnimatedSection sectionKey="students">
            <div className={`rounded-xl overflow-hidden ${isDarkMode ? 'bg-black border border-neutral-800' : 'bg-white border'}`}>
                <div className={`p-5 border-b ${isDarkMode ? 'border-neutral-800' : 'border-slate-200'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-bold tracking-tight">Student Directory</h2>
                            <p className={`text-sm mt-1 ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>{filteredStudents.length} of {students.length} students shown</p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <div className="relative flex-1">
                                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-neutral-500' : 'text-slate-400'}`} />
                                <input type="text" placeholder="Search students..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full bg-transparent pl-9 pr-3 py-2 text-sm rounded-md focus:outline-none focus:ring-2 transition-all ${isDarkMode ? 'border border-neutral-700 bg-neutral-900 focus:ring-violet-500 focus:border-violet-500 placeholder:text-neutral-500' : 'border bg-slate-50 focus:ring-blue-500 focus:border-blue-500 placeholder:text-slate-400'}`} />
                            </div>
                            <div ref={dropdownRef} className="relative">
                                <button onClick={() => setDropdownOpen(!dropdownOpen)} className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2 text-sm rounded-md font-semibold transition-colors ${isDarkMode ? 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-700' : 'bg-white hover:bg-slate-50 border'}`}>
                                    <Filter className="w-4 h-4" /> <span>Section: {filter}</span> <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {dropdownOpen && (<div className={`absolute right-0 mt-2 w-40 rounded-lg shadow-lg py-1 z-50 ${isDarkMode ? 'bg-neutral-900 border border-neutral-700' : 'bg-white border'}`}> {['All', ...new Set(students.map(s => s.section))].map(sec => (<a href="#" key={sec} onClick={(e) => { e.preventDefault(); setFilter(sec); setDropdownOpen(false); }} className={`block px-3 py-1.5 text-sm transition-colors ${isDarkMode ? 'text-neutral-300 hover:bg-neutral-800' : 'text-slate-700 hover:bg-slate-100'}`}>Section {sec}</a>))} </div>)}
                            </div>
                            <motion.button whileTap={{scale: 0.98}} whileHover={{scale: 1.02}} className={`px-3 py-2 rounded-md font-semibold text-sm flex items-center justify-center gap-1.5 ${isDarkMode ? 'bg-violet-600 hover:bg-violet-500' : 'bg-slate-900 hover:bg-slate-700'} text-white`}><Plus className="w-4 h-4" /> <span>Add Student</span></motion.button>
                        </div>
                    </div>
                </div>
                <div className="p-3">
                    <motion.div variants={listAnimation} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} className="space-y-2">
                        {filteredStudents.length > 0 ? filteredStudents.map((student) => (
                            <motion.div key={student.id} variants={itemAnimation} className={`group flex items-center gap-4 p-3 rounded-lg cursor-pointer transition-colors duration-200 ${isDarkMode ? 'hover:bg-neutral-900/60' : 'hover:bg-slate-50'}`}>
                                <div className="text-3xl">{student.avatar}</div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-sm truncate">{student.student_name}</div>
                                    <div className={`text-xs truncate ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}>{student.email}</div>
                                </div>
                                <div className="hidden sm:flex items-center gap-4 text-sm text-center">
                                    <div className="w-20"> <div className="font-semibold">{student.section}</div> <div className={`text-xs ${isDarkMode ? 'text-neutral-500' : 'text-slate-400'}`}>Section</div> </div>
                                    <div className="w-20"> <div className="font-semibold">{student.performance}%</div> <div className={`text-xs ${isDarkMode ? 'text-neutral-500' : 'text-slate-400'}`}>Performance</div> </div>
                                    <div className="w-20"> <div className="font-semibold">{student.attendance}%</div> <div className={`text-xs ${isDarkMode ? 'text-neutral-500' : 'text-slate-400'}`}>Attendance</div> </div>
                                </div>
                                <div className={`px-2 py-1 rounded-md text-xs font-semibold ${student.performance >= 90 ? (isDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-700') : (isDarkMode ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-700')}`}>{student.performance >= 90 ? 'Excellent' : 'Good'}</div>
                                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    <motion.button whileTap={{scale: 0.9}} aria-label="View Details" className={`p-1.5 rounded ${isDarkMode ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white' : 'hover:bg-slate-200'} `}><Eye className="w-4 h-4" /></motion.button>
                                    <motion.button whileTap={{scale: 0.9}} aria-label="Edit Student" className={`p-1.5 rounded ${isDarkMode ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white' : 'hover:bg-slate-200'}`}><Edit className="w-4 h-4" /></motion.button>
                                </div>
                            </motion.div>
                        )) : (<EmptyState message="No students found matching your search and filter criteria." />)}
                    </motion.div>
                </div>
            </div>
        </AnimatedSection>
    );
});

const AttendanceView = memo(({ isDarkMode }) => (
    <AnimatedSection sectionKey="attendance">
        <div className={`rounded-xl ${isDarkMode ? 'bg-black border border-neutral-800' : 'bg-white border'}`}>
            <div className={`p-5 border-b ${isDarkMode ? 'border-neutral-800' : 'border-slate-200'}`}>
                <h2 className="text-xl font-bold tracking-tight">Attendance Management</h2>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>Track and manage student attendance</p>
            </div>
            <motion.div variants={listAnimation} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                    { title: 'Live Attendance Monitor', desc: 'Real-time attendance tracking with instant updates', icon: BarChart3 },
                    { title: 'Generate QR Code', desc: 'Create QR codes for quick and contactless attendance', icon: FileText },
                    { title: 'Manual Entry', desc: 'Mark attendance manually for individual students', icon: Users },
                    { title: 'Download Reports', desc: 'Export attendance data in multiple formats', icon: Download }
                ].map((option, index) => (
                    <motion.button key={index} variants={itemAnimation} whileHover={{ y: -3 }} whileTap={{ scale: 0.99 }} className={`w-full group rounded-lg p-5 text-left transition-colors duration-200 ${isDarkMode ? 'bg-neutral-900/50 hover:bg-neutral-900' : 'bg-slate-50 hover:bg-slate-100'}`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors duration-300 ${isDarkMode ? 'bg-neutral-800 group-hover:bg-violet-600' : 'bg-slate-200 group-hover:bg-slate-800'}`}>
                                <option.icon className={`w-5 h-5 transition-colors duration-300 ${isDarkMode ? 'text-neutral-300 group-hover:text-white' : 'text-slate-700 group-hover:text-white'}`} />
                            </div>
                            <div>
                                <h3 className="text-base font-bold">{option.title}</h3>
                                <p className={`text-sm ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>{option.desc}</p>
                            </div>
                            <ChevronRight className={`w-5 h-5 ml-auto transition-transform duration-300 group-hover:translate-x-1 ${isDarkMode ? 'text-neutral-600' : 'text-slate-400'}`} />
                        </div>
                    </motion.button>
                ))}
            </motion.div>
        </div>
    </AnimatedSection>
));

const AssignmentsView = memo(({ isDarkMode, assignments }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState('All');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    
    useEffect(() => {
        const handleClickOutside = (event) => { if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setDropdownOpen(false); };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredAssignments = useMemo(() => assignments.filter(assignment =>
        assignment.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        (filter === 'All' || assignment.status === filter)
    ), [assignments, searchQuery, filter]);
    
    return (
        <AnimatedSection sectionKey="assignments">
            <div className={`rounded-xl overflow-hidden ${isDarkMode ? 'bg-black border border-neutral-800' : 'bg-white border'}`}>
                <div className={`p-5 border-b ${isDarkMode ? 'border-neutral-800' : 'border-slate-200'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-bold tracking-tight">Assignment Portal</h2>
                            <p className={`text-sm mt-1 ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>{filteredAssignments.length} of {assignments.length} assignments shown</p>
                        </div>
                         <div className="flex flex-col sm:flex-row gap-2">
                            <div className="relative flex-1">
                                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-neutral-500' : 'text-slate-400'}`} />
                                <input type="text" placeholder="Search assignments..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full bg-transparent pl-9 pr-3 py-2 text-sm rounded-md focus:outline-none focus:ring-2 transition-all ${isDarkMode ? 'border border-neutral-700 bg-neutral-900 focus:ring-violet-500 focus:border-violet-500 placeholder:text-neutral-500' : 'border bg-slate-50 focus:ring-blue-500 focus:border-blue-500 placeholder:text-slate-400'}`} />
                            </div>
                            <div ref={dropdownRef} className="relative">
                                <button onClick={() => setDropdownOpen(!dropdownOpen)} className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2 text-sm rounded-md font-semibold transition-colors ${isDarkMode ? 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-700' : 'bg-white hover:bg-slate-50 border'}`}>
                                    <Filter className="w-4 h-4" /> <span>Status: {filter}</span> <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {dropdownOpen && (<div className={`absolute right-0 mt-2 w-40 rounded-lg shadow-lg py-1 z-50 ${isDarkMode ? 'bg-neutral-900 border border-neutral-700' : 'bg-white border'}`}> {['All', 'Active', 'Grading', 'Completed'].map(status => (<a href="#" key={status} onClick={(e) => { e.preventDefault(); setFilter(status); setDropdownOpen(false); }} className={`block px-3 py-1.5 text-sm ${isDarkMode ? 'text-neutral-300 hover:bg-neutral-800' : 'text-slate-700 hover:bg-slate-100'}`}>{status}</a>))} </div>)}
                            </div>
                            <motion.button whileTap={{scale: 0.98}} whileHover={{scale: 1.02}} className={`px-3 py-2 rounded-md font-semibold text-sm flex items-center justify-center gap-1.5 ${isDarkMode ? 'bg-violet-600 hover:bg-violet-500' : 'bg-slate-900 hover:bg-slate-700'} text-white`}><Plus className="w-4 h-4" /> <span>Create</span></motion.button>
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto"><table className="w-full text-sm"> <thead className={`${isDarkMode ? 'bg-neutral-900/50' : 'bg-slate-50'}`}> <tr>{['Assignment', 'Subject', 'Due Date', 'Submissions', 'Status', ''].map((header) => (<th key={header} className={`px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}>{header}</th>))}</tr> </thead> <motion.tbody variants={listAnimation} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} className={`${isDarkMode ? 'divide-y divide-neutral-800' : 'divide-y divide-slate-200'}`}> {filteredAssignments.length > 0 ? filteredAssignments.map((item) => (<motion.tr variants={itemAnimation} key={item.id} className={`${isDarkMode ? 'hover:bg-neutral-900/60' : 'hover:bg-slate-50'}`}> <td className="px-4 py-3 whitespace-nowrap"><div className="font-semibold">{item.title}</div></td> <td className="px-4 py-3 whitespace-nowrap"><span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${isDarkMode ? 'bg-neutral-800' : 'bg-slate-100'}`}>{item.subject}</span></td> <td className={`px-4 py-3 whitespace-nowrap ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}>{item.dueDate}</td> <td className={`px-4 py-3 whitespace-nowrap ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}> <div className="flex items-center gap-2"> <span className="font-semibold">{item.submissions}</span> / {item.total} <div className={`w-16 h-1.5 ${isDarkMode ? 'bg-neutral-700' : 'bg-slate-200'} rounded-full overflow-hidden`}> <div className={`h-full ${isDarkMode ? 'bg-violet-500' : 'bg-slate-800'}`} style={{ width: `${(item.submissions / item.total) * 100}%` }} /> </div> </div></td> <td className="px-4 py-3 whitespace-nowrap"><span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${getStatusColor(item.status, isDarkMode)}`}>{item.status}</span></td> <td className="px-4 py-3 whitespace-nowrap text-right"> <div className="flex gap-1"> <motion.button whileTap={{scale: 0.9}} aria-label="View Submissions" className={`p-1.5 rounded ${isDarkMode ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white' : 'hover:bg-slate-200'}`}><Eye className="w-4 h-4" /></motion.button> <motion.button whileTap={{scale: 0.9}} aria-label="Edit Assignment" className={`p-1.5 rounded ${isDarkMode ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white' : 'hover:bg-slate-200'}`}><Edit className="w-4 h-4" /></motion.button> <motion.button whileTap={{scale: 0.9}} aria-label="Delete Assignment" className={`p-1.5 rounded ${isDarkMode ? 'hover:bg-neutral-800 text-red-400 hover:text-red-500' : 'hover:bg-slate-200 text-red-600'}`}><Trash2 className="w-4 h-4" /></motion.button> </div> </td> </motion.tr>)) : (<tr><td colSpan="6"><EmptyState message="No assignments found matching your criteria." /></td></tr>)} </motion.tbody> </table> </div>
            </div>
        </AnimatedSection>
    );
});

const GradesView = memo(({ isDarkMode, grades }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState('All');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => { if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setDropdownOpen(false); };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredGrades = useMemo(() => grades.filter(grade =>
        grade.student.toLowerCase().includes(searchQuery.toLowerCase()) &&
        (filter === 'All' || grade.subject === filter)
    ), [grades, searchQuery, filter]);
    
    return (
        <AnimatedSection sectionKey="grades">
            <div className={`rounded-xl overflow-hidden ${isDarkMode ? 'bg-black border border-neutral-800' : 'bg-white border'}`}>
                 <div className={`p-5 border-b ${isDarkMode ? 'border-neutral-800' : 'border-slate-200'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-bold tracking-tight">Grade Management</h2>
                            <p className={`text-sm mt-1 ${isDarkMode ? 'text-neutral-400' : 'text-slate-600'}`}>{filteredGrades.length} of {grades.length} grades shown</p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <div className="relative flex-1">
                                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-neutral-500' : 'text-slate-400'}`} />
                                <input type="text" placeholder="Search by student..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full bg-transparent pl-9 pr-3 py-2 text-sm rounded-md focus:outline-none focus:ring-2 transition-all ${isDarkMode ? 'border border-neutral-700 bg-neutral-900 focus:ring-violet-500 focus:border-violet-500 placeholder:text-neutral-500' : 'border bg-slate-50 focus:ring-blue-500 focus:border-blue-500 placeholder:text-slate-400'}`} />
                            </div>
                            <div ref={dropdownRef} className="relative">
                                <button onClick={() => setDropdownOpen(!dropdownOpen)} className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2 text-sm rounded-md font-semibold transition-colors ${isDarkMode ? 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-700' : 'bg-white hover:bg-slate-50 border'}`}>
                                    <Filter className="w-4 h-4" /> <span>Subject: {filter}</span> <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {dropdownOpen && (<div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg py-1 z-50 ${isDarkMode ? 'bg-neutral-900 border border-neutral-700' : 'bg-white border'}`}> {['All', ...new Set(grades.map(g => g.subject))].map(subject => (<a href="#" key={subject} onClick={(e) => { e.preventDefault(); setFilter(subject); setDropdownOpen(false); }} className={`block px-3 py-1.5 text-sm ${isDarkMode ? 'text-neutral-300 hover:bg-neutral-800' : 'text-slate-700 hover:bg-slate-100'}`}>{subject}</a>))} </div>)}
                            </div>
                            <motion.button whileTap={{scale: 0.98}} whileHover={{scale: 1.02}} className={`px-3 py-2 rounded-md font-semibold text-sm flex items-center justify-center gap-1.5 ${isDarkMode ? 'bg-violet-600 hover:bg-violet-500' : 'bg-slate-900 hover:bg-slate-700'} text-white`}><Plus className="w-4 h-4" /> <span>Add Grade</span></motion.button>
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto"><table className="w-full text-sm"> <thead className={`${isDarkMode ? 'bg-neutral-900/50' : 'bg-slate-50'}`}> <tr>{['Student Name', 'Subject', 'Score', 'Grade', 'Term', ''].map((header) => (<th key={header} className={`px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}>{header}</th>))}</tr> </thead> <motion.tbody variants={listAnimation} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} className={`${isDarkMode ? 'divide-y divide-neutral-800' : 'divide-y divide-slate-200'}`}> {filteredGrades.length > 0 ? filteredGrades.map((item) => (<motion.tr variants={itemAnimation} key={item.id} className={`${isDarkMode ? 'hover:bg-neutral-900/60' : 'hover:bg-slate-50'}`}> <td className="px-4 py-3 whitespace-nowrap font-semibold">{item.student}</td> <td className={`px-4 py-3 whitespace-nowrap ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}>{item.subject}</td> <td className={`px-4 py-3 whitespace-nowrap ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}><span className="font-semibold">{item.score}%</span></td> <td className="px-4 py-3 whitespace-nowrap"><span className={`inline-flex px-3 py-1 rounded-md text-sm font-bold ${isDarkMode ? 'bg-violet-500/10 text-violet-400' : 'bg-slate-800 text-white'}`}>{item.grade}</span></td> <td className={`px-4 py-3 whitespace-nowrap ${isDarkMode ? 'text-neutral-400' : 'text-slate-500'}`}><span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${isDarkMode ? 'bg-neutral-800' : 'bg-slate-100'}`}>{item.term}</span></td> <td className="px-4 py-3 whitespace-nowrap text-right"> <div className="flex gap-1"> <motion.button whileTap={{scale: 0.9}} aria-label="View Grade Details" className={`p-1.5 rounded ${isDarkMode ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white' : 'hover:bg-slate-200'}`}><Eye className="w-4 h-4" /></motion.button> <motion.button whileTap={{scale: 0.9}} aria-label="Edit Grade" className={`p-1.5 rounded ${isDarkMode ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white' : 'hover:bg-slate-200'}`}><Edit className="w-4 h-4" /></motion.button> </div> </td> </motion.tr>)) : (<tr><td colSpan="6"><EmptyState message="No grades found matching your criteria." /></td></tr>)} </motion.tbody> </table> </div>
            </div>
        </AnimatedSection>
    );
});

// --- Main Dashboard Component (Unchanged) ---
const PremiumTeacherDashboard = ({ onLogout }) => {
    const [activeSection, setActiveSection] = useState('dashboard');
    const [isDarkMode, setIsDarkMode] = useState(true);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
    const profileDropdownRef = useRef(null);

    const stats = useMemo(() => [
        { value: students.length, label: 'Total Students' }, { value: 4, label: 'Classes Today' },
        { value: assignments.length, label: 'Assignments' }, { value: '98%', label: 'Avg Attendance' },
    ], []);

    const quickActions = useMemo(() => [
        { id: 'students', icon: Users, title: 'Student Directory', description: 'View profiles and track student progress', count: students.length },
        { id: 'attendance', icon: BarChart3, title: 'Attendance', description: 'Manage attendance and generate reports', count: '98%' },
        { id: 'assignments', icon: FileText, title: 'Assignments', description: 'Create, distribute, and evaluate tasks', count: assignments.length },
        { id: 'grades', icon: Award, title: 'Gradebook', description: 'Record and analyze student performance', count: 'A-' },
    ], []);

    useEffect(() => {
        const handleClickOutside = (event) => { if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) setProfileDropdownOpen(false); };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSetActiveSection = useCallback((section) => setActiveSection(section), []);
    const toggleDarkMode = useCallback(() => setIsDarkMode(prev => !prev), []);
    const handleLogout = useCallback((e) => { e.preventDefault(); onLogout?.(); }, [onLogout]);

    const sectionComponents = useMemo(() => ({
        dashboard: <DashboardView isDarkMode={isDarkMode} stats={stats} quickActions={quickActions} setActiveSection={handleSetActiveSection} />,
        students: <StudentsView isDarkMode={isDarkMode} students={students} />,
        attendance: <AttendanceView isDarkMode={isDarkMode} />,
        assignments: <AssignmentsView isDarkMode={isDarkMode} assignments={assignments} />,
        grades: <GradesView isDarkMode={isDarkMode} grades={grades} />,
    }), [isDarkMode, stats, quickActions, handleSetActiveSection]);

    return (
        <div className={`min-h-screen transition-colors duration-300 font-sans ${isDarkMode ? 'bg-black text-gray-200' : 'bg-slate-50 text-slate-800'}`}>
            <ConstellationCanvas isDarkMode={isDarkMode} />
            <div className="relative z-10 flex flex-col min-h-screen">
                <motion.header initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, ease: 'easeOut' }} className={`sticky top-0 z-50 backdrop-blur-lg border-b transition-colors duration-300 ${isDarkMode ? 'bg-black/70 border-neutral-800' : 'bg-slate-50/70 border-slate-200'}`}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6">
                        <div className="flex items-center justify-between h-16">
                             <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-violet-600' : 'bg-slate-800'}`}><GraduationCap className="w-5 h-5 text-white" /></div>
                                <h1 className="text-lg font-bold tracking-tight">Teacher Dashboard</h1>
                            </div>
                            <div className="flex items-center gap-2">
                                <motion.button whileTap={{scale: 0.9}} whileHover={{scale: 1.1}} aria-label="Notifications" className={`p-2 rounded-md transition-colors ${isDarkMode ? 'hover:bg-neutral-800 text-neutral-400 hover:text-white' : 'hover:bg-slate-200 text-slate-500 hover:text-slate-800'}`}><Bell className="w-5 h-5" /></motion.button>
                                <motion.button whileTap={{scale: 0.9}} whileHover={{scale: 1.1}} aria-label="Toggle Dark Mode" onClick={toggleDarkMode} className={`p-2 rounded-md transition-colors ${isDarkMode ? 'hover:bg-neutral-800' : 'hover:bg-slate-200'}`}>{isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-500" />}</motion.button>
                                <div ref={profileDropdownRef} className="relative">
                                    <motion.button whileTap={{scale: 0.98}} onClick={() => setProfileDropdownOpen(p => !p)} className={`flex items-center gap-2 p-1 rounded-md transition-colors ${isDarkMode ? 'hover:bg-neutral-800' : 'hover:bg-slate-200'}`}>
                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center ${isDarkMode ? 'bg-neutral-800' : 'bg-slate-200'}`}><User className="w-4 h-4" /></div>
                                        <span className="font-semibold text-sm hidden sm:block">Prof. Kumar</span>
                                        <ChevronDown className={`w-4 h-4 text-neutral-500 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                                    </motion.button>
                                    <AnimatePresence>
                                        {profileDropdownOpen && (
                                            <motion.div initial={{ opacity: 0, y: -5, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -5, scale: 0.98 }} transition={{ duration: 0.15, ease: 'easeOut' }} className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg py-1 z-50 ${isDarkMode ? 'bg-neutral-900 border border-neutral-700' : 'bg-white border'}`}>
                                                <a href="#" className={`flex items-center gap-2.5 px-3 py-1.5 text-sm ${isDarkMode ? 'text-neutral-300 hover:bg-neutral-800' : 'text-slate-700 hover:bg-slate-100'}`}><UserCircle className="w-4 h-4" /> View Profile</a>
                                                <a href="#" className={`flex items-center gap-2.5 px-3 py-1.5 text-sm ${isDarkMode ? 'text-neutral-300 hover:bg-neutral-800' : 'text-slate-700 hover:bg-slate-100'}`}><Settings className="w-4 h-4" /> Settings</a>
                                                <div className={`my-1 h-px ${isDarkMode ? 'bg-neutral-700' : 'bg-slate-200'}`}></div>
                                                <a href="#" onClick={handleLogout} className={`flex items-center gap-2.5 px-3 py-1.5 text-sm w-full ${isDarkMode ? 'text-red-400 hover:bg-red-400/10' : 'text-red-600 hover:bg-red-500/10'}`}><LogOut className="w-4 h-4" /> Logout</a>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.header>
                <div className={`sticky top-16 z-40 backdrop-blur-lg border-b ${isDarkMode ? 'bg-black/70 border-neutral-800' : 'bg-slate-50/70 border-slate-200'}`}>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6">
                        <nav className="flex gap-2 overflow-x-auto scrollbar-hide">
                            {['dashboard', 'students', 'attendance', 'assignments', 'grades'].map((section) => (
                                <button key={section} onClick={() => handleSetActiveSection(section)} className={`relative px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors duration-200 focus:outline-none focus-visible:ring-2 ${isDarkMode ? 'focus-visible:ring-violet-400' : 'focus-visible:ring-blue-500'} ${activeSection === section ? (isDarkMode ? 'text-white' : 'text-slate-900') : (isDarkMode ? 'text-neutral-400 hover:text-white' : 'text-slate-500 hover:text-slate-900')}`}>
                                    <span className="capitalize">{section}</span>
                                    {activeSection === section && <motion.div layoutId="active-nav-underline" className={`absolute bottom-0 left-0 right-0 h-0.5 ${isDarkMode ? 'bg-white' : 'bg-slate-900'}`} />}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>
                <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-grow w-full">
                    <AnimatePresence mode="wait">
                        {sectionComponents[activeSection]}
                    </AnimatePresence>
                </main>
            </div>
            <style>{`.scrollbar-hide::-webkit-scrollbar { display: none; } .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
        </div>
    );
};

export default PremiumTeacherDashboard;