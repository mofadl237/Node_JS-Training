import type { TLocale } from "@/lib/locale";

export type TCustomerStatus = "ACTIVE" | "BLOCKED" | "MERGED";

export interface IStoreCustomer {
  marketingConsent?: boolean;
  id: string;
  email: string | null;
  phone: string | null;
  firstName: string | null;
  lastName: string | null;
  isGuest: boolean;
  emailVerifiedAt: string | null;
  status: TCustomerStatus;
}

export interface ICustomerAuthResponse {
  customer: IStoreCustomer;
  token: string;
  expiresInDays: number;
}

export interface ICustomerMessageResponse {
  devVerificationLink?: string;
}

export interface IRegisterCustomerPayload {
  marketingConsent?: boolean;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  locale?: TLocale;
}

export interface IVerifyEmailPayload {
  token: string;
}

export interface ICustomerLoginPayload {
  email: string;
  password: string;
}

export interface IForgotPasswordPayload {
  email: string;
  locale?: TLocale;
}

export interface IResendVerificationPayload {
  email: string;
  locale?: TLocale;
}

export interface IResetPasswordPayload {
  token: string;
  password: string;
}

export interface IMergeCartPayload {
  guestToken: string;
}

export interface IMergeCartResult {
  mergedCartId: string | null;
}
