import type { IStorefrontImage } from "@/interface";
import { HOME_OG_ASSET } from "@/lib/brandAssets";
import { SITE_URL } from "@/lib/config";
import { pickLocalized } from "@/lib/localized";
import type { ISeoImage } from "@/lib/seo";

const PREVIEW_SIZE = 800;
const CLOUDINARY_UPLOAD = /^(\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;

export const productShareImage = (
  images: IStorefrontImage[], locale: string, name: string,
): ISeoImage => {
  const ordered = [...images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  for (const image of ordered) {
    const src = image.url.trim();
    if (!src || !URL.canParse(src, SITE_URL)) continue;
    const url = new URL(src, SITE_URL);
    if (url.protocol !== "https:" && url.protocol !== "http:") continue;
    const alt = pickLocalized(locale, image.altAr, image.altEn) || name;
    const upload = url.pathname.match(CLOUDINARY_UPLOAD);
    if (url.hostname === "res.cloudinary.com" && upload) {
      const transform = `c_pad,w_${PREVIEW_SIZE},h_${PREVIEW_SIZE},b_white,f_jpg,q_auto:good`;
      url.pathname = `${upload[1]}${transform}/${upload[2]}`;
      return { url: url.href, alt, width: PREVIEW_SIZE, height: PREVIEW_SIZE };
    }
    return { url: url.href, alt };
  }

  return { ...HOME_OG_ASSET, url: new URL(HOME_OG_ASSET.url, SITE_URL).href, alt: name };
};
