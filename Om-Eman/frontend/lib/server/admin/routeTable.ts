import { authRoutes } from "./routes/authRoutes";
import { categoryRoutes } from "./routes/categoryRoutes";
import { packageRoutes } from "./routes/packageRoutes";
import { productRoutes } from "./routes/productRoutes";
import type { IAdminProxyRoute } from "./routeTypes";

export const adminRoutes: readonly IAdminProxyRoute[] = [
  ...authRoutes,
  ...productRoutes,
  ...packageRoutes,
  ...categoryRoutes,
];
