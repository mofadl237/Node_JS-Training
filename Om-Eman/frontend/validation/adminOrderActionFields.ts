import { z } from "zod";

export const ORDER_ACTION_REASON_MAX = 1000;
export const ORDER_ACTION_NOTE_MAX = 2000;

export const orderActionReasonSchema = z.string().trim()
  .min(1, "dashboard.validation.required")
  .max(ORDER_ACTION_REASON_MAX, "dashboard.validation.tooLong");

export const orderActionNoteSchema = z.string().trim()
  .max(ORDER_ACTION_NOTE_MAX, "dashboard.validation.tooLong");
