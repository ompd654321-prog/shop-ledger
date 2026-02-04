
import React, { useState } from 'react';
import { Customer, TransactionType, Transaction } from '../types';
import { X, MessageCircle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

interface AddSaleModalProps {
  customers: Customer[];
  shopName: string;
  creditTemplate: string;
  paymentTemplate: string;
  onClose: () => void;
  onAdd: (tx: Omit<Transaction, 'id' | 'date'>) => void;
}

const AddSaleModal: React.FC<AddSaleModalProps> = ({ customers, shopName, creditTemplate, paymentTemplate, onClose, onAdd }) => {
  const [selectedCustId, setSelectedCustId] = useState('');
  const [item, setItem] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.CREDIT);
  const [sendWhatsApp, setSendWhatsApp] = useState(true);

  const formatMessage = (tpl: string, data: any) => {
    return tpl
      .replace(/{name}/g, data.name)
      .replace(/{amount}/g, data.amount)
      .replace(/{item}/g, data.item)
      .replace(/{shopName}/g, data.shopName)
      .replace(/{phone}/g, data.phone);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustId || !amount) return;

    const customer = customers.find(c => c.id === selectedCustId)!;
    const finalItem = item || (type === TransactionType.PAYMENT ? 'Balance Payment' : 'Misc Items');
    const shopPhone = "8552998224";

    onAdd({
      customerId: selectedCustId,
      customerName: customer.name,
      item: finalItem,
      amount: parseFloat(amount),
      type: type
    });

    if (sendWhatsApp) {
      const template = type === TransactionType.CREDIT ? creditTemplate : paymentTemplate;
      const message = formatMessage(template, {
        name: customer.name,
        amount: amount,
        item: finalItem,
        shopName: shopName,
        phone: shopPhone
      });
      
      const url = `https://wa.me/${customer.phone}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="w-full max-w-sm bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden shadow-2xl animate-in slide-in-from-bottom-full duration-300">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
          <h2 className="text-xl font-bold">New Entry</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X size={20} className="text-zinc-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex p-1 bg-zinc-950 rounded-2xl border border-zinc-800">
            <button 
                type="button" 
                onClick={() => setType(TransactionType.CREDIT)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold uppercase transition-all ${type === TransactionType.CREDIT ? 'bg-zinc-800 text-rose-400' : 'text-zinc-500'}`}
            >
                <ArrowUpRight size={14} /> Credit
            </button>
            <button 
                type="button"
                onClick={() => setType(TransactionType.PAYMENT)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold uppercase transition-all ${type === TransactionType.PAYMENT ? 'bg-zinc-800 text-emerald-400' : 'text-zinc-500'}`}
            >
                <ArrowDownLeft size={14} /> Payment
            </button>
          </div>

          <div>
            <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Customer</label>
            <select 
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              value={selectedCustId}
              onChange={(e) => setSelectedCustId(e.target.value)}
              required
            >
              <option value="">Select Customer...</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Details (Optional)</label>
            <input 
              type="text" 
              placeholder={type === TransactionType.CREDIT ? "e.g. Rice, Sugar, Oil" : "Payment Method / Note"} 
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              value={item}
              onChange={(e) => setItem(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Amount (₹)</label>
            <input 
              type="number" 
              placeholder="0.00" 
              className={`w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-black text-xl ${type === TransactionType.PAYMENT ? 'text-emerald-400' : 'text-zinc-100'}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="p-4 rounded-2xl bg-zinc-800/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <MessageCircle size={20} className="text-emerald-500" />
              </div>
              <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">WhatsApp Alert</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={sendWhatsApp} 
                onChange={(e) => setSendWhatsApp(e.target.checked)} 
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

          <button 
            type="submit" 
            className={`w-full py-4 rounded-2xl font-black text-white shadow-lg active:scale-95 transition-all uppercase tracking-widest text-xs ${type === TransactionType.PAYMENT ? 'bg-emerald-600 shadow-emerald-500/20' : 'bg-blue-600 shadow-blue-500/20'}`}
          >
            Confirm {type === TransactionType.PAYMENT ? 'Payment' : 'Credit'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddSaleModal;
