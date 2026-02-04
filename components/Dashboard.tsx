
import React from 'react';
import { Transaction, TransactionType } from '../types';
import { Plus, UserPlus, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

interface DashboardProps {
  totalOutstanding: number;
  transactions: Transaction[];
  onAddSale: () => void;
  onAddCustomer: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ totalOutstanding, transactions, onAddSale, onAddCustomer }) => {
  const today = new Date().toISOString().split('T')[0];
  
  const paidToday = transactions
    .filter(t => t.date === today && t.type === TransactionType.PAYMENT)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const creditToday = transactions
    .filter(t => t.date === today && t.type === TransactionType.CREDIT)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const recentTransactions = transactions.slice(0, 10);

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500">
      <div className="relative p-6 rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 overflow-hidden shadow-2xl shadow-blue-900/20">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 text-center">
          <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest mb-1">Total Outstanding Balance</p>
          <h2 className="text-4xl font-bold text-white tracking-tight">₹ {totalOutstanding.toLocaleString()}</h2>
          
          <div className="flex justify-center gap-8 mt-8">
            <button onClick={onAddSale} className="flex flex-col items-center gap-2 group">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center group-active:scale-90 transition-transform">
                <Plus className="text-white" size={28} />
              </div>
              <span className="text-[10px] font-bold text-white/90 uppercase tracking-tighter">Add Entry</span>
            </button>
            <button onClick={onAddCustomer} className="flex flex-col items-center gap-2 group">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center group-active:scale-90 transition-transform">
                <UserPlus className="text-white" size={28} />
              </div>
              <span className="text-[10px] font-bold text-white/90 uppercase tracking-tighter">New Cust.</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-emerald-500/20 shadow-sm shadow-emerald-500/5">
          <div className="flex items-center gap-2 text-emerald-400 mb-2">
            <ArrowDownLeft size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Paid Today</span>
          </div>
          <p className="text-xl font-bold text-emerald-400">₹ {paidToday.toLocaleString()}</p>
        </div>
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-rose-500/20 shadow-sm shadow-rose-500/5">
          <div className="flex items-center gap-2 text-rose-400 mb-2">
            <ArrowUpRight size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Credit Today</span>
          </div>
          <p className="text-xl font-bold text-rose-400">₹ {creditToday.toLocaleString()}</p>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="text-lg font-bold tracking-tight">Recent Activity</h3>
        </div>
        <div className="space-y-3">
          {recentTransactions.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between p-4 rounded-2xl bg-zinc-900/30 border border-zinc-800/30 hover:bg-zinc-900/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400 font-bold text-sm">
                  {tx.customerName.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-sm">{tx.customerName}</p>
                  <p className="text-[10px] text-zinc-500 font-medium">{tx.item} • {tx.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold text-sm ${tx.type === TransactionType.PAYMENT ? 'text-emerald-500' : 'text-zinc-100'}`}>
                  {tx.type === TransactionType.PAYMENT ? '-' : '+'}₹{tx.amount}
                </p>
                <p className={`text-[8px] font-black uppercase tracking-tighter ${tx.type === TransactionType.PAYMENT ? 'text-emerald-500/80' : 'text-zinc-600'}`}>
                  {tx.type}
                </p>
              </div>
            </div>
          ))}
          {recentTransactions.length === 0 && (
            <div className="text-center py-12 text-zinc-700 font-medium italic text-sm">No activity recorded today</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
