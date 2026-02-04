
import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_CUSTOMERS, INITIAL_TRANSACTIONS } from './constants';
import { Customer, Transaction, TransactionType } from './types';
import Dashboard from './components/Dashboard';
import CustomerLedger from './components/CustomerLedger';
import Chatbot from './components/Chatbot';
import Profile from './components/Profile';
import AddSaleModal from './components/AddSaleModal';
import AddCustomerModal from './components/AddCustomerModal';
import { Home, Users, MessageSquare, ClipboardList, User } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'ledger' | 'chat' | 'profile'>('home');
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [shopName, setShopName] = useState('Om\'s General Store');
  
  const [creditTemplate, setCreditTemplate] = useState('Hi {name}, a CREDIT entry for ₹{amount} ({item}) has been added to your ledger at {shopName}. Contact: {phone}');
  const [paymentTemplate, setPaymentTemplate] = useState('Hi {name}, we received a PAYMENT of ₹{amount} at {shopName}. Your ledger has been updated. Thank you! Contact: {phone}');

  const [showAddSaleModal, setShowAddSaleModal] = useState(false);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);

  useEffect(() => {
    const savedTx = localStorage.getItem('shop_transactions_v2');
    const savedCust = localStorage.getItem('shop_customers_v2');
    const savedName = localStorage.getItem('shop_name_v2');
    const savedCreditTpl = localStorage.getItem('shop_credit_tpl');
    const savedPaymentTpl = localStorage.getItem('shop_payment_tpl');

    if (savedTx) setTransactions(JSON.parse(savedTx));
    if (savedCust) setCustomers(JSON.parse(savedCust));
    if (savedName) setShopName(savedName);
    if (savedCreditTpl) setCreditTemplate(savedCreditTpl);
    if (savedPaymentTpl) setPaymentTemplate(savedPaymentTpl);
  }, []);

  useEffect(() => {
    localStorage.setItem('shop_transactions_v2', JSON.stringify(transactions));
    localStorage.setItem('shop_customers_v2', JSON.stringify(customers));
    localStorage.setItem('shop_name_v2', shopName);
    localStorage.setItem('shop_credit_tpl', creditTemplate);
    localStorage.setItem('shop_payment_tpl', paymentTemplate);
  }, [transactions, customers, shopName, creditTemplate, paymentTemplate]);

  const addTransaction = (tx: Omit<Transaction, 'id' | 'date'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `t${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const addCustomer = (name: string, phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const newCust: Customer = {
      id: `c${Date.now()}`,
      name,
      phone: cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`,
      avatar: `https://picsum.photos/seed/${Date.now()}/200`
    };
    setCustomers(prev => [...prev, newCust]);
  };

  const deleteCustomer = (id: string) => {
    if (window.confirm("Are you sure? This will delete the customer and all their records.")) {
      setCustomers(prev => prev.filter(c => c.id !== id));
      setTransactions(prev => prev.filter(t => t.customerId !== id));
    }
  };

  const totalOutstanding = useMemo(() => {
    return transactions.reduce((acc, t) => {
      return t.type === TransactionType.CREDIT ? acc + t.amount : acc - t.amount;
    }, 0);
  }, [transactions]);

  return (
    <div className="flex flex-col h-[100dvh] max-w-md mx-auto bg-zinc-950 text-zinc-100 overflow-hidden border-x border-zinc-800 shadow-2xl relative">
      <header className="p-4 pt-6 flex justify-between items-center bg-zinc-950/80 backdrop-blur-md sticky top-0 z-20 border-b border-zinc-900">
        <div className="flex-1 min-w-0 pr-4">
          <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest truncate">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </p>
          <h1 className="text-xl font-bold tracking-tight truncate">{shopName}</h1>
        </div>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center border transition-all active:scale-95 ${activeTab === 'profile' ? 'bg-blue-600 border-blue-500 shadow-lg shadow-blue-500/20' : 'bg-zinc-800 border-zinc-700'}`}
        >
          <User size={20} className={activeTab === 'profile' ? 'text-white' : 'text-zinc-400'} />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-24">
        {activeTab === 'home' && (
          <Dashboard 
            totalOutstanding={totalOutstanding}
            transactions={transactions}
            onAddSale={() => setShowAddSaleModal(true)}
            onAddCustomer={() => setShowAddCustomerModal(true)}
          />
        )}
        {activeTab === 'ledger' && (
          <CustomerLedger 
            customers={customers}
            transactions={transactions}
            onDeleteCustomer={deleteCustomer}
            onAddTransaction={addTransaction}
          />
        )}
        {activeTab === 'chat' && (
          <Chatbot 
            customers={customers}
            transactions={transactions}
            shopName={shopName}
          />
        )}
        {activeTab === 'profile' && (
          <Profile 
            customers={customers}
            transactions={transactions}
            totalOutstanding={totalOutstanding}
            shopName={shopName}
            onShopNameChange={setShopName}
            creditTemplate={creditTemplate}
            setCreditTemplate={setCreditTemplate}
            paymentTemplate={paymentTemplate}
            setPaymentTemplate={setPaymentTemplate}
          />
        )}
      </main>

      {activeTab !== 'chat' && (activeTab === 'home' || activeTab === 'ledger') && (
        <button 
          onClick={() => setActiveTab('chat')}
          className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/40 z-30 transform hover:scale-110 transition-transform active:scale-90"
        >
          <MessageSquare className="text-white" fill="white" size={24} />
        </button>
      )}

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-zinc-900/90 backdrop-blur-xl border-t border-zinc-800 px-6 py-4 flex justify-between items-center z-40">
        <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-blue-500' : 'text-zinc-500'}`}>
          <Home size={22} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Home</span>
        </button>
        <button onClick={() => setActiveTab('ledger')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'ledger' ? 'text-blue-500' : 'text-zinc-500'}`}>
          <ClipboardList size={22} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Ledger</span>
        </button>
        <button onClick={() => setActiveTab('chat')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'chat' ? 'text-blue-500' : 'text-zinc-500'}`}>
          <MessageSquare size={22} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">AI Chat</span>
        </button>
        <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'profile' ? 'text-blue-500' : 'text-zinc-500'}`}>
          <Users size={22} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Profile</span>
        </button>
      </nav>

      {showAddSaleModal && (
        <AddSaleModal 
          customers={customers} 
          shopName={shopName}
          creditTemplate={creditTemplate}
          paymentTemplate={paymentTemplate}
          onClose={() => setShowAddSaleModal(false)}
          onAdd={addTransaction}
        />
      )}

      {showAddCustomerModal && (
        <AddCustomerModal 
          onClose={() => setShowAddCustomerModal(false)}
          onAdd={addCustomer}
        />
      )}
    </div>
  );
};

export default App;
