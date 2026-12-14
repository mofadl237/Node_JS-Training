import { getOnlinePaymentOptions, type IOnlinePaymentInstructions } from "../config/online-payment.js";
import { env } from "../config/env.js";
import { EEnvironment } from "../enums/EEnvironment.js";
import { BadRequestError } from "../shared/errors.js";
import type { IGuestCheckoutInput } from "./checkout-contracts.js";

export const checkoutDestinationFingerprint = (instructions?: IOnlinePaymentInstructions): string | undefined =>
  instructions ? JSON.stringify([instructions.id, instructions.channel, instructions.destination, instructions.link, instructions.qr]) : undefined;

export function resolveCheckoutPaymentInstructions(
  input: Pick<IGuestCheckoutInput, "paymentMethod" | "onlinePaymentChannel" | "onlinePaymentMethodId">,
  storedDestinations?: unknown,
): IOnlinePaymentInstructions | undefined {
  const { paymentMethod, onlinePaymentChannel, onlinePaymentMethodId } = input;
  if (paymentMethod === "COD") {
    if (onlinePaymentChannel || onlinePaymentMethodId) throw new BadRequestError("COD does not use a transfer channel", "PAYMENT_CHANNEL_UNAVAILABLE");
    return undefined;
  }

  const options = getOnlinePaymentOptions(storedDestinations);
  if (storedDestinations === undefined && !onlinePaymentMethodId && !onlinePaymentChannel && !options.length && env.NODE_ENV !== EEnvironment.PRODUCTION) return undefined;
  if (options.length === 0) throw new BadRequestError("Online payment is unavailable", "PAYMENT_CHANNEL_UNAVAILABLE");
  if (!onlinePaymentChannel && !onlinePaymentMethodId) throw new BadRequestError("Choose a transfer channel", "PAYMENT_CHANNEL_REQUIRED");
  const matches = options.filter(({ channel, id }) => onlinePaymentMethodId ? id === onlinePaymentMethodId : channel === onlinePaymentChannel);
  if (matches.length > 1) throw new BadRequestError("Choose a specific transfer account", "PAYMENT_CHANNEL_REQUIRED");
  const selected = matches[0];
  if (!selected || (onlinePaymentChannel && selected.channel !== onlinePaymentChannel)) {
    throw new BadRequestError("Transfer channel is unavailable", "PAYMENT_CHANNEL_UNAVAILABLE");
  }
  return selected;
}
