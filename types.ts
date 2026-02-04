
export enum TransactionType {
  CREDIT = 'CREDIT', // Customer took items on credit
  PAYMENT = 'PAYMENT' // Customer paid some amount
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  item: string;
  amount: number;
  date: string;
  type: TransactionType;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  avatar: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  dataCard?: any;
}
