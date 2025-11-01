# Future Creator Privacy Policy

_Last reviewed: April 2024_

Future Creator is built around a simple promise: the experience, resumes, and career plans you share stay yours. This
privacy policy explains what data we collect, why we collect it, how we protect it, and the controls you have. It is
written to reflect the requirements defined in the product requirements document (PRD §11).

## 1. Data We Collect
- **Account basics**: email address and authentication identifiers from our identity provider (Clerk or Firebase).
- **Resume content**: structured ResumeSchema data, uploaded documents, and AI-generated feedback.
- **Usage and telemetry**: basic analytics events (feature usage, performance metrics) and error traces.
- **Billing details**: minimal payment metadata from Stripe (customer ID, subscription status). We never store full card
  numbers on our servers.

We do **not** ingest third-party data without your consent. Import integrations require explicit uploads or exports that
you initiate.

## 2. How We Use Data
- Deliver core product functionality (editing resumes, generating AI insights, producing exports).
- Provide customer support and troubleshoot issues.
- Improve product quality through anonymized, aggregated metrics.
- Process payments for premium plans.

We only use AI providers that support data retention controls and disable their model training on your content.

## 3. Data Retention & Deletion
- Active workspaces retain data for **30 days** after the last activity by default. You can delete data earlier or extend
  retention from account settings.
- Deleted workspaces and documents are purged from primary storage immediately and from backups within 7 days.
- Payment records required for accounting may be retained for up to 7 years, but are stored with Stripe, not in our
  application database.

## 4. Security & Processing
- All uploads are scanned for viruses and validated for MIME type and size limits.
- Personally identifying information (emails, phone numbers) is redacted before sending content to LLM providers.
- Downloads use signed URLs with short expirations; export responses include `Cache-Control: no-store` headers.
- We enforce Content Security Policy defaults of `default-src 'self'` and restrict external connections to approved API
  hosts.

## 5. Analytics & Error Monitoring
- We use **PostHog** to understand feature adoption and guide product improvements. Events are pseudonymous and focus on
  aggregated metrics (e.g., template usage, conversion steps).
- We run **Sentry** for error tracking to rapidly fix issues. Stack traces may include hashed identifiers but never raw
  document content.
- You can opt-out of analytics via workspace settings or browser-level tracking protection.

## 6. Sharing & Disclosure
We do not sell personal data. We share information only with:
- Infrastructure vendors (cloud hosting, storage, monitoring) under strict data processing agreements.
- Payment processors (Stripe, optional MoMo/ZaloPay) for billing.
- Legal authorities when required by applicable law.

If we ever undergo a merger or acquisition, you will receive notice before your data is transferred and given a chance to
opt out.

## 7. International Transfers
Our primary infrastructure is hosted in the United States with failover in the EU. We rely on Standard Contractual
Clauses (SCCs) or equivalent safeguards for international data transfers.

## 8. Your Choices & Controls
- **Download**: export your data as JSON or PDF at any time.
- **Delete**: permanently remove workspace data via account settings.
- **Restrict**: pause analytics or AI processing per workspace.
- **Support**: email privacy@futurecreator.app for requests. We respond within 7 days.

## 9. Policy Updates
Material changes to this policy trigger in-app notifications and email updates at least 10 days prior to enforcement.
Your continued use of Future Creator after that window constitutes acceptance.

---
For any questions, contact **privacy@futurecreator.app**.
