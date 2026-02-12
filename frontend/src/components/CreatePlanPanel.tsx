'use client';


import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, Plus, Trash2, Check, ChevronDown, Sparkles, AlertCircle, Layout, Monitor, Headphones, FileText } from 'lucide-react';
import { useTheme } from '@/providers/ThemeProvider';

interface CreatePlanPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreatePlanPanel: React.FC<CreatePlanPanelProps> = ({ isOpen, onClose }) => {
  const { isDarkMode } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  
  const modules = [
    "Front Desk", "Guest Registry", "Room Management", "Basic Billing",
    "Advanced Reports", "Inventory Tracking", "Staff Management", 
    "Multi-property Support", "API Access", "Custom Branding"
  ];

  const [selectedModules, setSelectedModules] = useState<string[]>(["Front Desk", "Guest Registry"]);

  useEffect(() => {
    if (isOpen) setIsVisible(true);
    else setTimeout(() => setIsVisible(false), 300);
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  const toggleModule = (module: string) => {
    setSelectedModules(prev => 
      prev.includes(module) ? prev.filter(m => m !== module) : [...prev, module]
    );
  };

  const inputClass = `w-full px-4 py-3 rounded-xl outline-none transition-all duration-200 text-sm font-bold border
    ${isDarkMode 
      ? 'bg-black/40 border-white/10 text-white placeholder-gray-500 focus:border-orange-500/50' 
      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10'
    }`;
    
  const labelClass = `block text-[10px] font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`;
  const sectionHeaderClass = `text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-2 mb-6 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`;
  
  return ReactDOM.createPortal(
    <>
      <div 
        className={`fixed inset-0 z-[9998] transition-opacity duration-300 ${isOpen ? 'opacity-100 bg-black/60 backdrop-blur-sm' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      <div 
        className={`
          fixed inset-y-0 right-0 z-[9999] w-full max-w-lg 
          transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) shadow-2xl
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
          backdrop-blur-2xl
          ${isDarkMode 
            ? 'bg-surface-dark/95 border-l border-white/10' 
            : 'bg-white/95 border-l border-gray-200'
          }
        `}
      >
        <div className="h-full flex flex-col relative overflow-hidden">
            
            {/* Header */}
            <div className={`px-8 py-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-200/50'}`}>
                <div>
                    <h2 className="text-2xl font-black dark:text-white tracking-tighter">Define New Offering</h2>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Catalog Entry Form</p>
                </div>
                <button onClick={onClose} className="p-3 rounded-full hover:bg-white/10 transition-colors text-gray-400">
                    <X size={24} />
                </button>
            </div>

            {/* Scrollable Form */}
            <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                
                {/* 1. Basic Plan Identity */}
                <section>
                    <div className={sectionHeaderClass}>
                        <Sparkles size={14} className="text-orange-500" />
                        <span>Identity & Price</span>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="col-span-2">
                            <label className={labelClass}>Plan Public Name *</label>
                            <input type="text" placeholder="e.g. Starter, Premium, Ultimate" className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Monthly Price (INR) *</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">â‚¹</span>
                                <input type="number" className={`${inputClass} pl-8`} placeholder="0" />
                            </div>
                        </div>
                        <div>
                            <label className={labelClass}>Annual Price (Optional)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">â‚¹</span>
                                <input type="number" className={`${inputClass} pl-8`} placeholder="0" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Hardware & Unit Limits */}
                <section>
                    <div className={sectionHeaderClass}>
                        <Layout size={14} className="text-blue-500" />
                        <span>Unit Limits</span>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className={labelClass}>Max Rooms Capability *</label>
                            <input type="number" className={inputClass} placeholder="e.g. 50" />
                        </div>
                        <div>
                            <label className={labelClass}>Max Kiosk Units *</label>
                            <input type="number" className={inputClass} placeholder="e.g. 2" />
                        </div>
                    </div>
                </section>

                {/* 3. Included Modules */}
                <section>
                    <div className={sectionHeaderClass}>
                        <Monitor size={14} className="text-emerald-500" />
                        <span>Modules Included</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {modules.map((module) => (
                            <button
                                key={module}
                                onClick={() => toggleModule(module)}
                                className={`
                                    flex items-center justify-between p-3 rounded-xl border transition-all text-[11px] font-bold uppercase tracking-wider
                                    ${selectedModules.includes(module) 
                                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20' 
                                        : 'bg-transparent border-white/10 text-gray-500 hover:border-white/20'
                                    }
                                `}
                            >
                                {module}
                                {selectedModules.includes(module) && <Check size={12} strokeWidth={4} />}
                            </button>
                        ))}
                    </div>
                </section>

                {/* 4. Support & Notes */}
                <section>
                    <div className={sectionHeaderClass}>
                        <Headphones size={14} className="text-purple-500" />
                        <span>Logistics & Notes</span>
                    </div>
                    <div className="space-y-6">
                        <div>
                            <label className={labelClass}>Support Level Selection</label>
                            <div className="relative">
                                <select className={`${inputClass} appearance-none cursor-pointer`}>
                                    <option>Email Only</option>
                                    <option>Standard (Phone + Email)</option>
                                    <option>Priority 24/7</option>
                                    <option>Dedicated Account Manager</option>
                                </select>
                                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
                            </div>
                        </div>
                        <div>
                            <label className={labelClass}>Internal Catalog Notes</label>
                            <textarea rows={3} placeholder="Pricing justification, sales strategy..." className={`${inputClass} font-medium leading-relaxed resize-none`} />
                        </div>
                    </div>
                </section>

            </div>

            {/* Footer */}
            <div className={`px-8 py-6 border-t shrink-0 flex justify-end gap-3 ${isDarkMode ? 'border-white/10 bg-black/20' : 'border-gray-200/50 bg-white/50'}`}>
                <button onClick={onClose} className="px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors">
                    Discard Draft
                </button>
                <button 
                  onClick={onClose}
                  className="px-10 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-gray-900 dark:bg-white text-white dark:text-black shadow-2xl hover:scale-105 active:scale-95 transition-all"
                >
                    Save & Publish Plan
                </button>
            </div>
            
        </div>
      </div>
    </>
  , document.body);
};

export default CreatePlanPanel;
