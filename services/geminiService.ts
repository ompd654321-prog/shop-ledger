
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { Customer, Transaction, TransactionType } from "../types";

export const getGeminiResponse = async (
  prompt: string,
  customers: Customer[],
  transactions: Transaction[],
  shopName: string
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

  const SYSTEM_INSTRUCTION = `
You are ShopBot AI, a helpful assistant for the shopkeeper of "${shopName}".
You have access to the shop's records (customers and transactions).
Transactions are either CREDIT (customer owes money) or PAYMENT (customer paid money).

Total debt for a customer = Sum of CREDIT amounts - Sum of PAYMENT amounts.

Your goal is to answer questions about debts, outstanding balances, and customer history.
Always provide concise, clear answers.
When a user asks about a specific person, search for their name in the records.
Refer to the shop as "${shopName}" when relevant.
`;

  const getCustomerDebt: FunctionDeclaration = {
    name: 'getCustomerDebt',
    parameters: {
      type: Type.OBJECT,
      description: 'Get total outstanding debt for a customer.',
      properties: {
        customerName: { type: Type.STRING, description: 'Name of the customer' },
      },
      required: ['customerName'],
    },
  };

  const getShopSummary: FunctionDeclaration = {
    name: 'getShopSummary',
    parameters: {
      type: Type.OBJECT,
      description: 'Get a summary of total outstanding money in the shop.',
      properties: {},
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ functionDeclarations: [getCustomerDebt, getShopSummary] }],
    },
  });

  const calls = response.functionCalls;
  if (calls && calls.length > 0) {
    const call = calls[0];
    if (call.name === 'getCustomerDebt') {
      const name = (call.args as any).customerName.toLowerCase();
      const customer = customers.find(c => c.name.toLowerCase().includes(name));
      if (!customer) return { text: `I couldn't find a customer named "${name}" in ${shopName}'s records.` };

      const custTxs = transactions.filter(t => t.customerId === customer.id);
      const totalDebt = custTxs.reduce((sum, t) => {
        return t.type === TransactionType.CREDIT ? sum + t.amount : sum - t.amount;
      }, 0);
      
      const lastTx = custTxs.length > 0 ? custTxs[0] : null;

      return {
        text: `${customer.name} has an outstanding balance of ₹${totalDebt} at ${shopName}.`,
        dataCard: {
          name: customer.name,
          debt: totalDebt,
          phone: customer.phone,
          lastPurchase: lastTx ? lastTx.date : 'None',
        }
      };
    }

    if (call.name === 'getShopSummary') {
      const total = transactions.reduce((sum, t) => {
        return t.type === TransactionType.CREDIT ? sum + t.amount : sum - t.amount;
      }, 0);
      
      const debtors = new Set(transactions.map(t => t.customerId)).size;
      return { text: `The total outstanding balance for ${shopName} is ₹${total.toLocaleString()} across ${debtors} active customers.` };
    }
  }

  return { text: response.text || "I'm not sure how to help with that." };
};
