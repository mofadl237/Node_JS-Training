import { env } from "../../config/env.js";
import { logger } from "../../utils/logger/index.js";
import { reconcileImages } from "./cloud.js";

export function startImageSync() {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) return;
  const sync = async () => {
    try {
      const { removed } = await reconcileImages();
      if (removed) logger.info("Removed missing Cloudinary product images", { removed });
    } catch {
      logger.warn("Cloudinary image sync interrupted; will retry in five minutes");
    } finally {
      setTimeout(() => void sync(), 5 * 60_000).unref();
    }
  };
  void sync();
}
