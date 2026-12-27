export type TOnlinePaymentChannel = "BANK_TRANSFER" | "INSTAPAY" | "WALLET" | "VODAFONE_CASH";

export interface IOnlinePaymentOption {
  id: string;
  channel: TOnlinePaymentChannel;
  label: string;
}

export interface IOnlinePaymentInstructions {
  id?: string;
  label?: string;
  channel: TOnlinePaymentChannel;
  destination: string;
  link: string | null;
  qr: string | null;
  beneficiary?: string | null;
}

export interface IOnlinePaymentDestination extends IOnlinePaymentOption {
  destination: string;
  beneficiary: string | null;
  link: string | null;
  qr: string | null;
  enabled: boolean;
}

export interface IOnlinePaymentDestinationsPayload {
  methods: IOnlinePaymentDestination[];
}

interface IReceiptOrder {
  orderId: string;
  orderNumber: string;
  amount: string;
}

export interface IAdminPaymentSummary {
  cod: string;
  online: string;
  instapay: string;
  bank: string;
  wallets: string;
  unclassified: string;
  currency: string;
  total: string;
  shipping: string;
  tax: string;
  sales: string;
  cost: string;
  profit: string;
  partner: string;
  owner: string;
  outstanding: string;
  receiptCount: number;
  incomplete: number;
  expenses: string;
  purchases: string;
  externalSales: string;
  externalProfit: string;
  externalPartner: string;
  receipts: (IReceiptOrder & { method: "COD" | "PICKUP" | "BULK" | "ONLINE_TRANSFER"; at: string })[];
  pending: (IReceiptOrder & { carrier: string; delivered: string; due: string })[];
  products: {
    sku: string;
    name: string;
    nameEn: string | null;
    quantity: string;
    unitPrice: string;
    listPrice: string | null;
    unitCost: string | null;
    sales: string | null;
    discounts: string | null;
    profit: string | null;
    partner: string | null;
    owner: string | null;
  }[];
}
