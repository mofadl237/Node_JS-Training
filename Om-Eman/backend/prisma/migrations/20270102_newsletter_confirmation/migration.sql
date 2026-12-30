CREATE TABLE "NewsletterConfirmation" (
  email text PRIMARY KEY,
  digest text,
  expires timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  subscriber text REFERENCES "Customer"(id) ON DELETE SET NULL
);
