import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Clock, CheckCircle2, AlertCircle, Edit2, Trash2, X, BarChart3, ChevronRight, BrainCircuit } from 'lucide-react';

// --- Constants & Helpers ---

const CONFIDENCE_INTERVALS = {
  1: 1,  // 1 day (Struggling)
  2: 3,  // 3 days (Somewhat Confident)
  3: 7,  // 1 week (Confident)
  4: 14, // 2 weeks (Very Confident)
  5: 30  // 1 month (Mastered)
};

const CONFIDENCE_LABELS = {
  1: "Struggling",
  2: "Hard",
  3: "Good",
  4: "Easy",
  5: "Mastered"
};

const CONFIDENCE_COLORS = {
  1: "bg-red-100 text-red-700 border-red-200",
  2: "bg-orange-100 text-orange-700 border-orange-200",
  3: "bg-yellow-100 text-yellow-700 border-yellow-200",
  4: "bg-blue-100 text-blue-700 border-blue-200",
  5: "bg-emerald-100 text-emerald-700 border-emerald-200"
};

const generateId = () => Math.random().toString(36).substr(2, 9);

const getTodayISO = () => new Date().toISOString().split('T')[0];

const addDays = (dateStr, days) => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const calculateNextReview = (lastReviewDate, confidence) => {
  const daysToAdd = CONFIDENCE_INTERVALS[confidence] || 1;
  return addDays(lastReviewDate, daysToAdd);
};

// --- Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', icon: Icon }) => {
  const baseStyle = "inline-flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1";
  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200 focus:ring-indigo-500",
    secondary: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm focus:ring-slate-400",
    danger: "bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 focus:ring-red-400",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-500 hover:text-slate-700"
  };

  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {Icon && <Icon size={18} className="mr-2" />}
      {children}
    </button>
  );
};

const Badge = ({ confidence }) => (
  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${CONFIDENCE_COLORS[confidence]}`}>
    {CONFIDENCE_LABELS[confidence]}
  </span>
);

const TaskModal = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    confidence: 3,
    lastReviewed: getTodayISO()
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        title: '',
        description: '',
        confidence: 3,
        lastReviewed: getTodayISO()
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-lg font-semibold text-slate-800">
            {initialData ? 'Edit Task' : 'New Task'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Task Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              placeholder="e.g., Memorize React Hooks"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all resize-none"
              placeholder="Add details about what you need to review..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Last Reviewed</label>
              <input
                type="date"
                required
                value={formData.lastReviewed}
                onChange={(e) => setFormData({...formData, lastReviewed: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Confidence Level</label>
              <select
                value={formData.confidence}
                onChange={(e) => setFormData({...formData, confidence: parseInt(e.target.value)})}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white"
              >
                {Object.entries(CONFIDENCE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>{val} - {label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-indigo-50 p-3 rounded-lg flex items-start space-x-3 text-sm text-indigo-700">
            <Clock size={18} className="mt-0.5 shrink-0" />
            <p>
              Based on a confidence of <strong>{formData.confidence}</strong>, the next review will be scheduled for{' '}
              <strong>{calculateNextReview(formData.lastReviewed, formData.confidence)}</strong>.
            </p>
          </div>

          <div className="flex justify-end pt-2 space-x-3">
            <Button variant="secondary" onClick={(e) => { e.preventDefault(); onClose(); }}>Cancel</Button>
            <Button variant="primary" type="submit">Save Task</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const TaskCard = ({ task, onEdit, onDelete, onReviewNow }) => {
  const isOverdue = task.nextReview <= getTodayISO();

  return (
    <div className="group bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-slate-100 hover:border-indigo-100 transition-all duration-300 flex flex-col h-full overflow-hidden">
      <div className={`h-1.5 w-full ${isOverdue ? 'bg-indigo-500' : 'bg-slate-200'}`} />
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <Badge confidence={task.confidence} />
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
            <button onClick={() => onEdit(task)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors">
              <Edit2 size={16} />
            </button>
            <button onClick={() => onDelete(task.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <h4 className="text-lg font-bold text-slate-800 mb-2 line-clamp-2">{task.title}</h4>
        <p className="text-slate-500 text-sm mb-4 line-clamp-3 flex-1">{task.description || "No description provided."}</p>

        <div className="space-y-2 mt-auto pt-4 border-t border-slate-50">
          <div className="flex items-center text-xs text-slate-500">
            <Calendar size={14} className="mr-2 text-slate-400" />
            <span>Last reviewed: {task.lastReviewed}</span>
          </div>
          <div className={`flex items-center text-xs font-medium ${isOverdue ? 'text-indigo-600' : 'text-slate-500'}`}>
            <Clock size={14} className="mr-2" />
            <span>Due: {task.nextReview}</span>
            {isOverdue && <span className="ml-auto text-[10px] uppercase tracking-wider font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">Due Now</span>}
          </div>
        </div>
      </div>
      
      {isOverdue && (
        <button 
          onClick={() => onReviewNow(task)}
          className="w-full py-3 bg-slate-50 hover:bg-indigo-600 hover:text-white text-slate-600 text-sm font-medium transition-colors border-t border-slate-100 flex items-center justify-center gap-2 group-hover/btn"
        >
          <CheckCircle2 size={16} />
          Review & Rate
        </button>
      )}
    </div>
  );
};

const SectionHeader = ({ title, count, icon: Icon, colorClass }) => (
  <div className="flex items-center space-x-3 mb-6">
    <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10`}>
      <Icon size={20} className={colorClass.replace('bg-', 'text-')} />
    </div>
    <h2 className="text-xl font-bold text-slate-800">
      {title}
      <span className="ml-3 text-sm font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded-full">{count}</span>
    </h2>
  </div>
);

// --- Main App Component ---

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false); // Simple visual feedback trigger

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('srs-tasks');
    if (saved) {
      setTasks(JSON.parse(saved));
    } else {
      // Seed some demo data if empty
      setTasks([
        { id: '1', title: 'Spanish Vocabulary: Kitchen', description: 'Review basic utensils: tenedor, cuchara, cuchillo.', confidence: 2, lastReviewed: '2023-01-01', nextReview: '2023-01-02' },
        { id: '2', title: 'React useEffect Hook', description: 'Understand dependency array nuances and cleanup functions.', confidence: 4, lastReviewed: getTodayISO(), nextReview: addDays(getTodayISO(), 14) },
      ]);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('srs-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleSaveTask = (taskData) => {
    const nextReview = calculateNextReview(taskData.lastReviewed, taskData.confidence);
    
    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, ...taskData, nextReview } : t));
    } else {
      setTasks([...tasks, { ...taskData, id: generateId(), nextReview }]);
    }
    setEditingTask(null);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this task?')) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const openNewTaskModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleQuickReview = (task) => {
    // For a quick review action (clicking the button on the card), 
    // we open the modal pre-filled with today's date so they can just update confidence
    setEditingTask({
      ...task,
      lastReviewed: getTodayISO()
    });
    setIsModalOpen(true);
  };

  // Sorting Logic
  const today = getTodayISO();
  
  const dueTasks = tasks
    .filter(t => t.nextReview <= today)
    .sort((a, b) => new Date(a.nextReview) - new Date(b.nextReview)); // Oldest due first
    
  const upcomingTasks = tasks
    .filter(t => t.nextReview > today)
    .sort((a, b) => new Date(a.nextReview) - new Date(b.nextReview)); // Soonest upcoming first

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <BrainCircuit className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-700 to-indigo-500 bg-clip-text text-transparent">
              Memoz
            </h1>
          </div>
          <Button onClick={openNewTaskModal} icon={Plus}>Add Task</Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome / Stats Banner (Simple) */}
        {tasks.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="text-slate-400" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">No tasks yet</h3>
            <p className="text-slate-500 mb-6 max-w-sm mx-auto">Start adding things you want to remember. We'll handle the scheduling.</p>
            <Button onClick={openNewTaskModal} variant="primary">Create First Task</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Due for Review */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-2xl border border-indigo-100 p-6 shadow-sm">
                <SectionHeader 
                  title="Due for Review" 
                  count={dueTasks.length} 
                  icon={AlertCircle} 
                  colorClass="text-indigo-600 bg-indigo-600" 
                />
                
                {dueTasks.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {dueTasks.map(task => (
                      <TaskCard 
                        key={task.id} 
                        task={task} 
                        onEdit={openEditModal} 
                        onDelete={handleDelete}
                        onReviewNow={handleQuickReview}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center bg-indigo-50/50 rounded-xl border border-indigo-50">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3">
                      <CheckCircle2 className="text-emerald-500" size={24} />
                    </div>
                    <p className="font-medium text-slate-800">All caught up!</p>
                    <p className="text-sm text-slate-500">You've reviewed everything due for today.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Upcoming */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-transparent pl-2">
                <SectionHeader 
                  title="Upcoming" 
                  count={upcomingTasks.length} 
                  icon={Calendar} 
                  colorClass="text-emerald-600 bg-emerald-600" 
                />
                
                {upcomingTasks.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingTasks.map(task => (
                      <div key={task.id} className="group bg-white rounded-xl border border-slate-200 p-4 hover:border-indigo-300 transition-all shadow-sm hover:shadow-md flex items-center justify-between">
                        <div className="min-w-0 flex-1 pr-4">
                          <h4 className="font-semibold text-slate-800 truncate">{task.title}</h4>
                          <div className="flex items-center text-xs text-slate-500 mt-1 space-x-2">
                            <span className="flex items-center">
                              <Clock size={12} className="mr-1" /> {task.nextReview}
                            </span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                            <span className={`font-medium ${CONFIDENCE_COLORS[task.confidence].split(' ')[1]}`}>
                              {CONFIDENCE_LABELS[task.confidence]}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity space-x-1">
                          <button 
                            onClick={() => openEditModal(task)} 
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(task.id)} 
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 text-sm italic pl-2">No upcoming reviews.</p>
                )}
              </div>
            </div>

          </div>
        )}
      </main>

      {/* Modals */}
      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveTask}
        initialData={editingTask}
      />

    </div>
  );
};

export default App;
