
import React, { useState } from 'react';
import { Customer, Transaction } from '../types';
import { Settings, Shield, HelpCircle, LogOut, FileSpreadsheet, Store, ChevronRight, CheckCircle2, Edit2, Check, X as CloseIcon, MessageSquare } from 'lucide-react';

interface ProfileProps {
  customers: Customer[];
  transactions: Transaction[];
  totalOutstanding: number;
  shopName: string;
  onShopNameChange: (newName: string) => void;
  creditTemplate: string;
  setCreditTemplate: (val: string) => void;
  paymentTemplate: string;
  setPaymentTemplate: (val: string) => void;
}

const Profile: React.FC<ProfileProps> = ({ 
  customers, 
  transactions, 
  totalOutstanding, 
  shopName, 
  onShopNameChange,
  creditTemplate,
  setCreditTemplate,
  paymentTemplate,
  setPaymentTemplate
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [isEditingShopName, setIsEditingShopName] = useState(false);
  const [tempShopName, setTempShopName] = useState(shopName);
  
  const [isEditingTemplates, setIsEditingTemplates] = useState(false);
  const [tempCredit, setTempCredit] = useState(creditTemplate);
  const [tempPayment, setTempPayment] = useState(paymentTemplate);

  const handleExportToExcel = () => {
    setIsExporting(true);
    
    // Generate CSV content
    const headers = ['Date', 'Customer Name', 'Item Description', 'Amount (INR)', 'Type'];
    const rows = transactions.map(t => [
      t.date,
      `"${t.customerName}"`,
      `"${t.item}"`,
      t.amount,
      t.type
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${shopName.replace(/\s+/g, '_')}_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    
    setTimeout(() => {
      link.click();
      document.body.removeChild(link);
      setIsExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    }, 1000); // Simulate processing
  };

  const saveShopName = () => {
    if (tempShopName.trim()) {
      onShopNameChange(tempShopName.trim());
      setIsEditingShopName(false);
    }
  };

  const saveTemplates = () => {
    setCreditTemplate(tempCredit);
    setPaymentTemplate(tempPayment);
    setIsEditingTemplates(false);
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500">
      {/* Shop Info Card */}
      <div className="flex flex-col items-center py-6">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-xl mb-4 relative">
          <Store size={48} className="text-white" />
          <button 
            onClick={() => {
              setTempShopName(shopName);
              setIsEditingShopName(true);
            }}
            className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-blue-400 shadow-lg active:scale-90 transition-transform"
          >
            <Edit2 size={14} />
          </button>
        </div>
        
        {isEditingShopName ? (
          <div className="w-full max-w-[280px] space-y-2 mt-2">
            <div className="flex gap-2">
              <input 
                autoFocus
                type="text"
                value={tempShopName}
                onChange={(e) => setTempShopName(e.target.value)}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                placeholder="Shop Name"
              />
              <button 
                onClick={saveShopName}
                className="bg-blue-600 text-white rounded-xl px-3 flex items-center justify-center active:scale-90"
              >
                <Check size={18} />
              </button>
              <button 
                onClick={() => setIsEditingShopName(false)}
                className="bg-zinc-800 text-zinc-400 rounded-xl px-3 flex items-center justify-center active:scale-90"
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <p className="text-[10px] text-zinc-500 text-center font-bold uppercase tracking-widest">Type your new shop name</p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-center px-4">{shopName}</h2>
            <p className="text-zinc-500 text-sm">Official Merchant Account</p>
          </>
        )}
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-center shadow-sm">
          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Total Customers</p>
          <p className="text-xl font-bold">{customers.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-center shadow-sm">
          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Net Balance</p>
          <p className={`text-xl font-bold ${totalOutstanding > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>₹{Math.abs(totalOutstanding).toLocaleString()}</p>
        </div>
      </div>

      {/* Menu Options */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-2 mb-3">Settings</h3>
        
        {isEditingTemplates ? (
          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-4 animate-in slide-in-from-top-2">
            <div>
              <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Credit Alert Template</label>
              <textarea 
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[80px]"
                value={tempCredit}
                onChange={(e) => setTempCredit(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Payment Alert Template</label>
              <textarea 
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 min-h-[80px]"
                value={tempPayment}
                onChange={(e) => setTempPayment(e.target.value)}
              />
            </div>
            <p className="text-[9px] text-zinc-600 font-medium">Use placeholders: {'{name}, {amount}, {item}, {shopName}, {phone}'}</p>
            <div className="flex gap-2 pt-2 border-t border-zinc-800">
              <button 
                onClick={saveTemplates}
                className="flex-1 bg-blue-600 py-2 rounded-xl text-xs font-bold uppercase"
              >
                Save Templates
              </button>
              <button 
                onClick={() => setIsEditingTemplates(false)}
                className="px-4 bg-zinc-800 py-2 rounded-xl text-xs font-bold uppercase"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => {
              setTempCredit(creditTemplate);
              setTempPayment(paymentTemplate);
              setIsEditingTemplates(true);
            }}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:bg-zinc-900 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                <MessageSquare size={20} />
              </div>
              <span className="font-medium text-sm">WhatsApp Message Template</span>
            </div>
            <ChevronRight size={16} className="text-zinc-700 group-hover:translate-x-1 transition-transform" />
          </button>
        )}

        <button 
          onClick={handleExportToExcel}
          disabled={isExporting}
          className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group ${exportSuccess ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-zinc-900/50 border-zinc-800/50 hover:bg-zinc-900'}`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl transition-colors ${exportSuccess ? 'bg-emerald-500 text-white' : 'bg-emerald-500/10 text-emerald-500'}`}>
              {isExporting ? <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div> : exportSuccess ? <CheckCircle2 size={20} /> : <FileSpreadsheet size={20} />}
            </div>
            <span className={`font-medium text-sm ${exportSuccess ? 'text-emerald-500' : ''}`}>
              {isExporting ? 'Preparing Ledger...' : exportSuccess ? 'Exported Successfully!' : 'Export Ledger (.csv)'}
            </span>
          </div>
          {!isExporting && !exportSuccess && <ChevronRight size={16} className="text-zinc-700 group-hover:translate-x-1 transition-transform" />}
        </button>

        <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:bg-zinc-900 transition-all group">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Shield size={20} />
            </div>
            <span className="font-medium text-sm">Security & Backup</span>
          </div>
          <ChevronRight size={16} className="text-zinc-700 group-hover:translate-x-1 transition-transform" />
        </button>

        <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:bg-zinc-900 transition-all group">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-zinc-500/10 text-zinc-400">
              <HelpCircle size={20} />
            </div>
            <span className="font-medium text-sm">Support Center</span>
          </div>
          <ChevronRight size={16} className="text-zinc-700 group-hover:translate-x-1 transition-transform" />
        </button>

        <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 hover:bg-rose-500/10 transition-all group mt-6">
          <div className="flex items-center gap-3 text-rose-500">
            <div className="p-2 rounded-xl bg-rose-500/10">
              <LogOut size={20} />
            </div>
            <span className="font-bold text-sm">Log Out</span>
          </div>
        </button>
      </div>

      <div className="text-center pt-4">
        <p className="text-[10px] text-zinc-700 font-bold uppercase tracking-widest">ShopBot v1.0.6 Platinum Edition</p>
      </div>
    </div>
  );
};

export default Profile;
