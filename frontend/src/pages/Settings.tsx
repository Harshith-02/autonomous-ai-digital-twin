import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, Eye, EyeOff } from 'lucide-react';

export const Settings: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = () => {
    // Commit key to localStorage for the API headers
    localStorage.setItem('openai_api_key', apiKey);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto glass-panel p-6 rounded-xl border border-slate-800 font-mono space-y-6">
      <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3 mb-4">
        <SettingsIcon className="w-5 h-5" />
        <h2 className="text-sm font-bold uppercase tracking-wider">System Configuration</h2>
      </div>

      <div className="space-y-4 text-xs">
        <div>
          <label className="text-[10px] text-slate-500 uppercase block mb-1">OpenAI API Key (Optional)</label>
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs focus:outline-none focus:border-cyan-500 text-slate-200"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              onClick={handleSave}
              className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold px-4 py-2 rounded text-xs flex items-center space-x-1 transition-all"
            >
              <Save className="w-4.5 h-4.5" />
              <span>SAVE</span>
            </button>
          </div>
          <span className="text-[9px] text-slate-500 mt-2 block leading-normal">
            Leaves API queries to run using the local Heuristic Semantic reasoning engine if blank.
          </span>
        </div>

        {success && (
          <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 rounded-lg">
            Configuration parameters committed successfully.
          </div>
        )}
      </div>
    </div>
  );
};
