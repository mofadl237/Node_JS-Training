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

export interface IAdminPaymentSummary {
  cod: string;
  online: string;
  instapay: string;
  bank: string;
  wallets: string;
  unclassified: string;
  currency: string;
}
