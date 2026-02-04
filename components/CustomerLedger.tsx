
import React, { useState } from 'react';
import { Customer, Transaction, TransactionType } from '../types';
import { Search, ChevronRight, Filter, Trash2, CreditCard, ReceiptText } from 'lucide-react';

interface CustomerLedgerProps {
  customers: Customer[];
  transactions: Transaction[];
  onDeleteCustomer: (id: string) => void;
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
}

const CustomerLedger: React.FC<CustomerLedgerProps> = ({ customers, transactions, onDeleteCustomer, onAddTransaction }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [payAmount, setPayAmount] = useState('');

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCustomerStats = (id: string) => {
    const custTxs = transactions.filter(t => t.customerId === id);
    const debt = custTxs.reduce((s, t) => {
      return t.type === TransactionType.CREDIT ? s + t.amount : s - t.amount;
    }, 0);
    return { debt, transactions: custTxs };
  };

  const handleAddPayment = (e: React.FormEvent, customer: Customer) => {
    e.preventDefault();
    if (!payAmount || isNaN(parseFloat(payAmount))) return;
    
    onAddTransaction({
      customerId: customer.id,
      customerName: customer.name,
      item: 'Balance Payment',
      amount: parseFloat(payAmount),
      type: TransactionType.PAYMENT
    });
    setPayAmount('');
    setShowPaymentForm(false);
  };

  if (selectedCustomerId) {
    const customer = customers.find(c => c.id === selectedCustomerId);
    if (!customer) {
        setSelectedCustomerId(null);
        return null;
    }
    const stats = getCustomerStats(selectedCustomerId);

    return (
      <div className="p-4 animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={() => setSelectedCustomerId(null)}
            className="text-blue-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1"
          >
            &larr; Back
          </button>
          <button 
            onClick={() => {
              onDeleteCustomer(customer.id);
              setSelectedCustomerId(null);
            }}
            className="text-rose-500/50 hover:text-rose-500 transition-colors p-2"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <img src={customer.avatar} className="w-16 h-16 rounded-3xl object-cover border-2 border-zinc-800" />
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{customer.name}</h2>
            <p className="text-zinc-500 text-xs font-medium">{customer.phone}</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 mb-8 text-center relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Current Outstanding</p>
            <p className={`text-4xl font-black ${stats.debt > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>₹ {stats.debt.toLocaleString()}</p>
            
            {!showPaymentForm ? (
                <button 
                    onClick={() => setShowPaymentForm(true)}
                    className="mt-4 px-6 py-2 bg-emerald-600 rounded-xl text-xs font-bold uppercase tracking-widest active:scale-95 transition-transform"
                >
                    Record Payment
                </button>
            ) : (
                <form onSubmit={(e) => handleAddPayment(e, customer)} className="mt-4 space-y-2 animate-in slide-in-from-top-2 duration-200">
                    <input 
                        type="number" 
                        placeholder="Enter amount paid"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm text-center focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        autoFocus
                    />
                    <div className="flex gap-2">
                        <button type="submit" className="flex-1 bg-emerald-600 py-2 rounded-xl text-xs font-bold uppercase">Save</button>
                        <button type="button" onClick={() => setShowPaymentForm(false)} className="px-4 py-2 bg-zinc-800 rounded-xl text-xs font-bold uppercase">Cancel</button>
                    </div>
                </form>
            )}
          </div>
        </div>

        <h3 className="font-bold text-xs uppercase tracking-widest text-zinc-500 mb-4 px-1">Passbook Entries</h3>
        
        <div className="space-y-2">
          {stats.transactions.map((tx) => (
            <div key={tx.id} className={`p-4 rounded-2xl border ${tx.type === TransactionType.PAYMENT ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-zinc-900/30 border-zinc-800/20'}`}>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${tx.type === TransactionType.PAYMENT ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-500'}`}>
                    {tx.type === TransactionType.PAYMENT ? <ReceiptText size={16} /> : <CreditCard size={16} />}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{tx.item}</p>
                    <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">{tx.date}</p>
                  </div>
                </div>
                <p className={`font-black text-sm ${tx.type === TransactionType.PAYMENT ? 'text-emerald-500' : 'text-zinc-100'}`}>
                  {tx.type === TransactionType.PAYMENT ? '-' : '+'}₹{tx.amount}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-col h-full space-y-4 animate-in fade-in duration-500">
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-500 transition-colors" size={18} />
        <input 
          type="text" 
          placeholder="Search Customer Name..." 
          className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 p-1 hover:bg-zinc-800 rounded-lg">
          <Filter size={18} />
        </button>
      </div>

      <div className="space-y-3">
        {filteredCustomers.map((cust) => {
          const stats = getCustomerStats(cust.id);
          return (
            <button 
              key={cust.id} 
              onClick={() => setSelectedCustomerId(cust.id)}
              className="w-full flex items-center justify-between p-4 rounded-3xl bg-zinc-900/30 border border-zinc-800/50 hover:bg-zinc-900/60 transition-all text-left active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                    <img src={cust.avatar} className="w-12 h-12 rounded-2xl object-cover shadow-lg" />
                    {stats.debt > 0 && <div className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full border-2 border-zinc-950"></div>}
                </div>
                <div>
                  <p className="font-bold tracking-tight">{cust.name}</p>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-black">Balance: <span className={stats.debt > 0 ? 'text-rose-400' : 'text-emerald-500'}>₹{stats.debt.toLocaleString()}</span></p>
                </div>
              </div>
              <ChevronRight size={18} className="text-zinc-700" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CustomerLedger;
