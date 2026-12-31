"use client";

export default function storeImageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
}): string {
  const match = src.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)((?:v\d+\/|om-eman\/).+)$/);
  if (!match) return src;
  const quality = width <= 640 ? "q_auto:eco" : "q_auto";
  return `${match[1]}c_limit,w_${width},f_auto,${quality}/${match[2]}`;
}
