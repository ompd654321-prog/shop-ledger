
import { Customer, Transaction, TransactionType } from './types';

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: '1', name: 'Rahul Verma', phone: '918552998224', avatar: 'https://picsum.photos/seed/rahul/200' },
  { id: '2', name: 'Sneha Singh', phone: '919876543211', avatar: 'https://picsum.photos/seed/sneha/200' },
  { id: '3', name: 'Amita Singh', phone: '919876543212', avatar: 'https://picsum.photos/seed/amita/200' },
  { id: '4', name: 'Priya Patel', phone: '919876543213', avatar: 'https://picsum.photos/seed/priya/200' },
  { id: '5', name: 'Mohit Sharma', phone: '919876543214', avatar: 'https://picsum.photos/seed/mohit/200' },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 't1', customerId: '1', customerName: 'Rahul Verma', item: 'Rice, Oil', amount: 900, date: '2024-05-20', type: TransactionType.CREDIT },
  { id: 't2', customerId: '1', customerName: 'Rahul Verma', item: 'Cash Payment', amount: 400, date: '2024-05-21', type: TransactionType.PAYMENT },
  { id: 't3', customerId: '2', customerName: 'Sneha Singh', item: 'Snacks', amount: 120, date: '2024-05-20', type: TransactionType.CREDIT },
  { id: 't4', customerId: '3', customerName: 'Amita Singh', item: 'Pulse, Flour', amount: 1300, date: '2024-05-24', type: TransactionType.CREDIT },
];
