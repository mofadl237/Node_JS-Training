import { prepareShipping } from "./prepare-shipping.js";
import { preparePayments } from "./prepare-payments.js";

try {
  const result = await prepareShipping();
  console.info("Shipping ready:", result);
  if (process.argv.includes("--payments")) {
    await preparePayments();
    await import("./prepare-operations.js");
    console.info("Payment profit snapshots ready");
  }
} catch (error) {
  console.error("Database setup failed:", error instanceof Error ? error.message : "unknown error");
  process.exitCode = 1;
}
