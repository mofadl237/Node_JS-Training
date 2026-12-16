import { prepareShipping } from "./prepare-shipping.js";

try {
  const result = await prepareShipping();
  console.info("Shipping ready:", result);
} catch (error) {
  console.error("Shipping setup failed:", error instanceof Error ? error.message : "unknown error");
  process.exitCode = 1;
}
