import type { EOrderStatus, EShipmentStatus } from "@prisma/client";
import type { TAuthLocale } from "../modules/store/auth/types.js";

export type TCustomerOrderEvent = EOrderStatus | `SHIPMENT_${EShipmentStatus}`;
type TMessage = readonly [heading: string, detail: string];

const AR = {
  RECEIVED: ["طلبك اتسجّل عندنا", "شكرًا لاختيارك أم إيمان. هنراجع تفاصيل طلبك ونبعت لك أول ما يتأكد."],
  CONFIRMED: ["أكدنا طلبك", "راجعنا الطلب وأكدناه. الخطوة الجاية هي تجهيز المنتجات وتعبئتها."],
  PREPARING: ["بنجهّز طلبك", "بنجهّز المنتجات اللي اخترتها بعناية. طلبك لسه ما خرجش للشحن."],
  SHIPPED: ["طلبك اتشحن", "شركة الشحن استلمت طلبك. هنبلغك لما يخرج مع المندوب للتسليم."],
  DELIVERED: ["تم تسليم طلبك", "بالهنا والشفا! لو محتاج مساعدة أو عايز تستفسر عن الاسترجاع، كلّمنا من تفاصيل الطلب في حسابك."],
  CANCELED: ["تم إلغاء الطلب", "لو عندك أي استفسار عن الإلغاء أو المبلغ المدفوع، تواصل معانا من حسابك."],
  FAILED_DELIVERY: ["تعذّر تسليم طلبك", "المندوب ما قدرش يسلّم الطلب. كلّمنا من حسابك عشان نراجع معاك الخطوة الجاية."],
  SHIPMENT_PENDING: ["الشحنة في انتظار التجهيز", "سجّلنا الشحنة عندنا ولسه ما اتسلّمتش لشركة الشحن."],
  SHIPMENT_PREPARING: ["بنجهّز الشحنة للتسليم لشركة الشحن", "طلبك في مرحلة التغليف النهائية. هنبعت لك لما شركة الشحن تستلمه."],
  SHIPMENT_IN_TRANSIT: ["شحنتك في الطريق", "الشحنة بتتنقل مع شركة الشحن. هنبعت لك لما تخرج مع مندوب التوصيل."],
  SHIPMENT_OUT_FOR_DELIVERY: ["طلبك خرج للتسليم", "طلبك دلوقتي مع مندوب التوصيل. خلّي تليفونك قريب عشان يقدر يتواصل معاك."],
  SHIPMENT_CANCELED: ["تم إلغاء الشحنة", "الإلغاء يخص الشحنة فقط. تابع حالة الطلب نفسه من حسابك أو تواصل معانا."],
} as const;

const EN = {
  RECEIVED: ["We received your order", "Thank you for choosing Om Eman. We’ll review your order and let you know when it’s confirmed."],
  CONFIRMED: ["Your order is confirmed", "We’ve checked your order. Next, we’ll prepare and pack your items."],
  PREPARING: ["We’re preparing your order", "We’re getting your items ready. Your order hasn’t shipped yet."],
  SHIPPED: ["Your order has shipped", "The carrier has collected your order. We’ll let you know when it’s out for delivery."],
  DELIVERED: ["Your order was delivered", "Enjoy! For help or a return enquiry, contact us from your order details."],
  CANCELED: ["Your order was cancelled", "If you have questions about the cancellation or your payment, contact us from your account."],
  FAILED_DELIVERY: ["Delivery was unsuccessful", "The courier couldn’t deliver your order. Contact us from your account to discuss the next step."],
  SHIPMENT_PENDING: ["Shipment pending", "Your shipment is registered but hasn’t been handed to the carrier yet."],
  SHIPMENT_PREPARING: ["Getting ready for pickup", "Your parcel is being packed. We’ll let you know when the carrier collects it."],
  SHIPMENT_IN_TRANSIT: ["Your parcel is in transit", "Your parcel is moving through the carrier’s network. We’ll let you know when it’s out for delivery."],
  SHIPMENT_OUT_FOR_DELIVERY: ["Out for delivery", "Your parcel is with the courier. Please keep your phone handy so they can reach you."],
  SHIPMENT_CANCELED: ["Shipment cancelled", "This applies to the shipment only. Check your account for your order status or contact us for help."],
} as const;

const messages: Record<TAuthLocale, Record<TCustomerOrderEvent, TMessage>> = {
  ar: { ...AR, SHIPMENT_PICKED_UP: AR.SHIPPED, SHIPMENT_FAILED: AR.FAILED_DELIVERY, SHIPMENT_DELIVERED: AR.DELIVERED },
  en: { ...EN, SHIPMENT_PICKED_UP: EN.SHIPPED, SHIPMENT_FAILED: EN.FAILED_DELIVERY, SHIPMENT_DELIVERED: EN.DELIVERED },
};

export const customerOrderCopy = (locale: TAuthLocale, event: TCustomerOrderEvent): TMessage =>
  messages[locale][event];
