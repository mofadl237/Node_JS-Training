"use client";

import { useSignedImageUpload } from "./useSignedImageUpload";

interface IArgs {
  onUploaded: (url: string) => void;
}

export const useCategoryImageUpload = ({ onUploaded }: IArgs) =>
  useSignedImageUpload({ kind: "category", onUploaded });
