# API Contracts — Future Creator

_Last updated: 2024-05-23_

All services MUST follow these contracts exactly. Any change requires an entry in `/docs/decisions.md` and synchronized updates across backend, frontend, and tests. Unless stated otherwise, responses use `Content-Type: application/json` and errors conform to:

```json
{
  "error": {
    "code": "string_machine_code",
    "message": "Human readable context",
    "details": { "optional": "extra fields" }
  }
}
```

---

### GET `/health`

- **Purpose:** Lightweight readiness probe for API + CI smoke tests.
- **Request:** none.
- **Response 200:**

```json
{
  "status": "ok",
  "service": "future-creator-api"
}
```

---

### POST `/api/import/linkedin-export`

- **Purpose:** Upload LinkedIn data export archive (ZIP/JSON/CSV) and receive normalized ResumeSchema.
- **Request:** `multipart/form-data` with single file field `file`.
- **Response 200:**

```json
{
  "resume": { /* ResumeSchema */ }
}
```

- **Errors:**
  - `400 linkedin_unsupported_format` when file extension unsupported.
  - `400 linkedin_empty_file` when empty upload.

---

### POST `/api/import/resume-file`

- **Purpose:** Upload resume PDF/DOCX for parsing.
- **Request:** `multipart/form-data` with file field `file`.
- **Response 200:**

```json
{
  "resume": { /* ResumeSchema */ },
  "quality": {
    "textExtracted": true,
    "ocrUsed": false
  }
}
```

- **Errors:** `400 resume_empty_file`, `400 resume_unsupported_format`.

---

### POST `/api/import/manual`

- **Purpose:** Save manual form data coming from the web app.
- **Request JSON:**

```json
{
  "resume": { /* Partial ResumeSchema */ }
}
```

- **Response 200:** Mirrors the sanitized + normalized payload.

```json
{
  "resume": { /* ResumeSchema */ }
}
```

- **Notes:** Backend re-validates + normalizes strings, returning canonical schema for the Improve step.

---

### POST `/api/resume/score`

- **Purpose:** Produce rubric-based AI score + suggestions.
- **Request JSON:** `ResumeScoreRequest`

```json
{
  "resume": { /* ResumeSchema */ },
  "targetRole": "Staff Product Manager",
  "locale": "vi"
}
```

- **Response 200:** `ResumeScoreResponse`

```json
{
  "score": 78,
  "rubric": [
    { "criterion": "impact", "score": 16, "max": 20, "comment": "Tie bullets to metrics." }
  ],
  "missingKeywords": ["growth", "experiments"],
  "suggestions": [
    { "field": "summary", "message": "Add a results-focused opener." }
  ]
}
```

- **Errors:** `422 validation_error` for malformed schema, `503 ai_unavailable` when LLM provider fails.

---

### POST `/api/resume/rewrite`

- **Purpose:** Provide inline AI rewrites for a single resume section or bullet group.
- **Request JSON:** `RewriteRequest`

```json
{
  "section": "summary",
  "text": "Existing summary or bullet text pasted from the editor.",
  "targetRole": "Head of Product",
  "locale": "vi"
}
```

- **Response 200:** `RewriteResponse`

```json
{
  "alternatives": [
    {
      "id": "impact",
      "label": "More impact",
      "text": "Condensed paragraph highlighting measurable outcomes.",
      "rationale": "Calls out metrics and removes filler words."
    },
    {
      "id": "concise",
      "label": "More concise",
      "text": "Shorter version optimized for quick scanning."
    }
  ]
}
```

- **Errors:** `422 validation_error` when section/text invalid, `503 ai_unavailable` when the rewrite model is unavailable. Error envelope matches other AI endpoints.

---

### POST `/api/advice/plan`

- **Purpose:** Generate a 30/60/90-day plan aligned to the user’s stated goal and time budget using the current resume snapshot.
- **Request JSON:** `PlanRequest`

```json
{
  "resume": { /* ResumeSchema snapshot */ },
  "goal": "Transition to data science",
  "timeBudgetPerWeek": 8
}
```

- **Response 200:** `PlanResponse`

```json
{
  "plan30": [
    {
      "id": "wk1",
      "title": "Define success metrics",
      "description": "Clarify data KPIs",
      "deliverable": "Outcome brief",
      "estimateHours": 4,
      "focusArea": "diagnose",
      "links": [
        { "title": "Goal template", "url": "https://example.com/goal-template" }
      ]
    }
  ],
  "plan60": [],
  "plan90": [],
  "resources": [
    { "title": "ATS checklist", "url": "https://example.com/cv-rubric" }
  ]
}
```

- **Notes:** `plan30`, `plan60`, and `plan90` always return arrays (possibly empty) so the UI can render columns deterministically. `resources` is a curated list of `{ title, url }`.
### POST `/api/linkedin/format`

- **Purpose:** Generate bilingual (EN + VI) headline/about/experience copy for LinkedIn or public profile pages.
- **Request JSON:** `LinkedInProfileRequest`

```json
{
  "resume": { /* ResumeSchema */ },
  "targetRole": "Head of Product",
  "locale": "en"
}
```

- **Response 200:** `LinkedInProfileResponse`

```json
{
  "profile": {
    "headlineEn": { "text": "Head of Product · Scaling AI Ops" },
    "headlineVi": { "text": "Head of Product · Mở rộng vận hành AI" },
    "aboutEn": { "text": "About paragraph..." },
    "aboutVi": { "text": "Giới thiệu..." },
    "experienceEn": [
      {
        "title": "Director of Product",
        "company": "Future Creator",
        "location": "Ho Chi Minh City",
        "startDate": "2021-01",
        "endDate": null,
        "description": "Narrative paragraph for LinkedIn."
      }
    ],
    "experienceVi": [
      {
        "title": "Giám đốc Sản phẩm",
        "company": "Future Creator",
        "location": "TP.HCM",
        "startDate": "2021-01",
        "endDate": null,
        "description": "Bản mô tả bằng tiếng Việt."
      }
    ],
    "skillsEn": ["Product strategy", "AI roadmap"],
    "skillsVi": ["Chiến lược sản phẩm", "Lộ trình AI"]
  }
}
```

- **Notes:** Endpoint is side-effect free—clients may request multiple drafts. Locale defaults to `"en"` but both EN and VI payloads are returned every time to keep the UI in sync.
- **Errors:** `503 ai_unavailable` when the underlying LLM pipeline fails.

---

### GET `/api/templates`

- **Purpose:** List available resume export templates.
- **Response 200:**

```json
{
  "templates": [
    {
      "id": "clean",
      "name": "Clean ATS",
      "description": "Two-column, EN/VN ready",
      "supportedLocales": ["en", "vi"],
      "defaultPaper": "A4",
      "previewUrl": "https://cdn.example.com/templates/clean.png"
    }
  ]
}
```

- **Notes:** Keep response cacheable for 5 minutes max (template previews update infrequently).

---

### POST `/api/export/pdf`

- **Purpose:** Render resume into selected template + return signed download URL.
- **Request JSON:**

```json
{
  "resume": { /* ResumeSchema */ },
  "templateId": "clean",
  "paper": "A4"
}
```

- **Response 200:**

```json
{
  "downloadUrl": "/api/export/pdf/abcdef123456",
  "templateId": "clean",
  "paper": "A4",
  "expiresIn": 900
}
```

- **Errors:** `400 export_unknown_template`, `502 export_render_failed`.

### GET `/api/export/pdf/{token}`

- **Purpose:** Stream a previously rendered PDF returned by the POST endpoint.
- **Response:** `application/pdf` binary stream. Returns `404 export_not_found` when token expired or missing.

---

### POST `/api/billing/checkout` (stub)

- **Purpose:** Create or stub a Stripe Checkout session for subscriptions.
- **Request JSON:**

```json
{
  "planId": "price_123",
  "customerEmail": "alex@example.com",
  "successUrl": "https://app.futurecreator.dev/billing/success",
  "cancelUrl": "https://app.futurecreator.dev/billing/cancel"
}
```

- **Response 200:**

```json
{
  "checkoutUrl": "https://checkout.example.com/mock/price_123?token=abc",
  "liveMode": false,
  "message": "Stripe secret missing; returning stub checkout URL."
}
```

- **Notes:** When Stripe credentials are present, proxy the returned `Session.url` + `livemode`. Always set `Cache-Control: no-store`.
