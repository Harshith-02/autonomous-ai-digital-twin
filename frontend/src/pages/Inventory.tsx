import React from 'react';
import { Warehouse } from '../types';
import { 
  Package, AlertTriangle, ChevronRight, HardHat 
} from 'lucide-react';

interface InventoryProps {
  warehouse: Warehouse;
}

export const Inventory: React.FC<InventoryProps> = ({ warehouse }) => {
  const raw = warehouse.raw_materials;
  const stamped = warehouse.stamped_parts;
  const finished = warehouse.finished_goods;
  const cap = warehouse.storage_capacity;
  
  const total = raw + stamped + finished;
  const util = cap > 0 ? (total / cap) * 100 : 0;

  const items = [
    { name: 'Raw Sheets Stock', value: raw, warningLimit: 4000, description: 'Sheet-metal plates loaded onto Cutting lines.' },
    { name: 'Stamped Parts Buffer', value: stamped, warningLimit: 2000, description: 'Drilled bracket frames awaiting Welding.' },
    { name: 'Finished Products', value: finished, warningLimit: 1000, description: 'Packaged crates ready at Loading Dock.' }
  ];

  const suppliers = [
    { name: 'SteelCorp Ltd.', lead: '3 days', rating: '96%', cost: 'Economy' },
    { name: 'Apex Machining Parts', lead: '1 day (Express)', rating: '99%', cost: 'Premium' },
    { name: 'Global Alloy Logistics', lead: '5 days', rating: '92%', cost: 'Bulk Discount' }
  ];

  return (
    <div className="space-y-6 font-mono">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Utilization Gauge */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between h-[200px]">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 mb-2">
              <Package className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Storage Volume</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase">WAREHOUSE CAPACITY UTILIZATION</p>
          </div>
          <div>
            <div className="text-3xl font-bold font-sans text-slate-200 text-font-orbitron">{util.toFixed(1)}%</div>
            <div className="w-full bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
              <div className="bg-cyan-500 h-2 rounded-full" style={{ width: `${util}%` }}></div>
            </div>
            <span className="text-[9px] text-slate-500 mt-2 block">
              {total.toLocaleString()} / {cap.toLocaleString()} units stored.
            </span>
          </div>
        </div>

        {/* Shortage Alarm card */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between h-[200px]">
          <div>
            <div className="flex items-center space-x-2 text-amber-500 mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Stockout Risk</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase">DEPLETION AUDIT</p>
          </div>
          <div>
            {raw < 4000 ? (
              <span className="text-xs font-bold text-red-400 animate-pulse uppercase">
                CRITICAL SHORTAGE WARNING
              </span>
            ) : (
              <span className="text-xs font-bold text-emerald-400 uppercase">
                STOCK LEVELS NORMAL
              </span>
            )}
            <p className="font-sans text-[11px] text-slate-400 mt-2">
              Raw sheet depletion rate: ~120 units/hour. Remaining stock lasts ~{((raw / 120) / 24).toFixed(1)} days.
            </p>
          </div>
        </div>

        {/* Procurement Quick Dispatch */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between h-[200px]">
          <div>
            <div className="flex items-center space-x-2 text-purple-400 mb-2">
              <HardHat className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Auto-Reorder Status</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase">PROCUREMENT AUTOMATION</p>
          </div>
          <div className="text-xs space-y-1">
            <div className="flex justify-between">
              <span>Trigger Point:</span>
              <span className="text-slate-200">5,000 units</span>
            </div>
            <div className="flex justify-between">
              <span>Standard Order:</span>
              <span className="text-slate-200">10,000 units</span>
            </div>
            <div className="flex justify-between text-cyan-400 border-t border-slate-800 pt-1 mt-1">
              <span>Next Supplier:</span>
              <span>SteelCorp Ltd.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Details layout: Stocks table and supplier list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock status table */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800">
          <h3 className="text-xs uppercase text-slate-300 font-bold mb-4">Stock Breakdown</h3>
          <div className="space-y-4">
            {items.map((item, idx) => {
              const isLow = item.value < item.warningLimit;
              return (
                <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-200 uppercase">{item.name}</span>
                    <p className="font-sans text-[10px] text-slate-500 mt-0.5">{item.description}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold text-font-orbitron ${isLow ? 'text-red-400 animate-pulse' : 'text-slate-200'}`}>
                      {item.value.toLocaleString()}
                    </span>
                    <span className="text-[8px] text-slate-600 block mt-0.5">
                      WARN &lt; {item.warningLimit.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Suppliers List */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800">
          <h3 className="text-xs uppercase text-slate-300 font-bold mb-4">Preferred Vendor Registry</h3>
          <div className="space-y-3">
            {suppliers.map((sup, idx) => (
              <div key={idx} className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-lg flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-300">{sup.name}</span>
                  <div className="flex space-x-3 text-[10px] text-slate-500 mt-1">
                    <span>Lead: {sup.lead}</span>
                    <span>Score: {sup.rating}</span>
                  </div>
                </div>
                <span className="text-[10px] text-cyan-400 font-bold px-2 py-0.5 rounded bg-cyan-950/20 border border-cyan-500/10">
                  {sup.cost}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
