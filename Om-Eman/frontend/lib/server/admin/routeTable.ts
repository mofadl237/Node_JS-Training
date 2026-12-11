import { authRoutes } from "./routes/authRoutes";
import { catalogRoutes } from "./routes/catalogRoutes";
import { imageRoutes } from "./routes/imageRoutes";
import { merchantSettingsRoutes } from "./routes/merchantSettingsRoutes";
import { packageRoutes } from "./routes/packageRoutes";
import { productRoutes } from "./routes/productRoutes";
import { uploadRoutes } from "./routes/uploadRoutes";
import type { IAdminProxyRoute } from "./routeTypes";

export const adminRoutes: readonly IAdminProxyRoute[] = [
  ...authRoutes,
  ...productRoutes,
  ...packageRoutes,
  ...catalogRoutes,
  ...imageRoutes,
  ...uploadRoutes,
  ...merchantSettingsRoutes,
];
