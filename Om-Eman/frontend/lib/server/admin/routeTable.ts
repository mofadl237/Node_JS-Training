import { authRoutes } from "./routes/authRoutes";
import { catalogRoutes } from "./routes/catalogRoutes";
import { imageRoutes } from "./routes/imageRoutes";
import { invoiceRoutes } from "./routes/invoiceRoutes";
import { merchantSettingsRoutes } from "./routes/merchantSettingsRoutes";
import { orderRoutes } from "./routes/orderRoutes";
import { operationRoutes } from "./routes/operationRoutes";
import { packageRoutes } from "./routes/packageRoutes";
import { paymentRoutes } from "./routes/paymentRoutes";
import { productRoutes } from "./routes/productRoutes";
import { promotionRoutes } from "./routes/promotionRoutes";
import { shipmentRoutes } from "./routes/shipmentRoutes";
import { shippingRoutes } from "./routes/shippingRoutes";
import { uploadRoutes } from "./routes/uploadRoutes";
import type { IAdminProxyRoute } from "./routeTypes";

export const adminRoutes: readonly IAdminProxyRoute[] = [
  ...authRoutes,
  ...productRoutes,
  ...packageRoutes,
  ...catalogRoutes,
  ...promotionRoutes,
  ...imageRoutes,
  ...uploadRoutes,
  ...merchantSettingsRoutes,
  ...orderRoutes,
  ...operationRoutes,
  ...paymentRoutes,
  ...shippingRoutes,
  ...shipmentRoutes,
  ...invoiceRoutes,
];
