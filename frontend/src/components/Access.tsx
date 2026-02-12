'use client';


import React from 'react';
import { Shield, Key, Lock, Globe, Eye, History, Smartphone, AlertCircle } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';

const Access: React.FC = () => {
  const { isDarkMode } = useTheme();

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Security & Access</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">Configure authentication and view audit logs</p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-bold uppercase flex items-center gap-2">
          <Shield size={16} />
          System Secure
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <GlassCard>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500"><Lock size={20} /></div>
              <h3 className="font-bold dark:text-white">Authentication Settings</h3>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold dark:text-white">Two-Factor Authentication</h4>
                  <p className="text-xs text-gray-500">Require an OTP code for all admin logins</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className={`w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-orange-500 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold dark:text-white">Device Whitelisting</h4>
                  <p className="text-xs text-gray-500">Limit access to recognized hardware only</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className={`w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-orange-500 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                </label>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500"><Key size={20} /></div>
              <h3 className="font-bold dark:text-white">API Keys</h3>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-dashed border-gray-300 dark:border-white/10 text-center">
                <p className="text-xs text-gray-500 mb-2">Primary Production Key</p>
                <code className="text-sm font-mono dark:text-white">atc_live_â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢7x2f</code>
                <div className="flex justify-center gap-2 mt-4">
                  <button className="p-2 rounded-lg hover:bg-white dark:hover:bg-white/10 transition-colors text-gray-400"><Eye size={16} /></button>
                  <button className="p-2 rounded-lg hover:bg-white dark:hover:bg-white/10 transition-colors text-gray-400"><History size={16} /></button>
                </div>
              </div>
              <button className="w-full py-3 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all">Generate New Token</button>
            </div>
          </GlassCard>
        </div>

        <GlassCard className="flex flex-col h-full" noPadding>
          <div className="px-6 py-5 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History size={18} className="text-gray-400" />
              <h3 className="font-bold dark:text-white">Security Event Log</h3>
            </div>
            <button className="text-[10px] font-bold text-blue-600 dark:text-orange-500 uppercase tracking-widest">View All</button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {[
              { type: 'login', icon: Smartphone, title: 'New Login', desc: 'Sarah J logged in from iPhone 15', time: '5m ago', color: 'text-blue-500' },
              { type: 'alert', icon: AlertCircle, title: 'Failed Login', desc: '3 failed attempts from IP 192.168.1.1', time: '1h ago', color: 'text-red-500' },
              { type: 'config', icon: Lock, title: 'Config Change', desc: 'MFA was enabled globally', time: '3h ago', color: 'text-orange-500' },
              { type: 'api', icon: Globe, title: 'API Access', desc: 'External sync with Marriott-EMS', time: '5h ago', color: 'text-emerald-500' },
            ].map((event, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer group">
                <div className={`p-2 rounded-lg bg-black/5 dark:bg-white/5 ${event.color}`}>
                  <event.icon size={18} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-0.5">
                    <h4 className="text-sm font-bold dark:text-white">{event.title}</h4>
                    <span className="text-[10px] text-gray-400 font-mono">{event.time}</span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">{event.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Access;
