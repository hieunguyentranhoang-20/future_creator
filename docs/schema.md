# Future Creator Shared Schemas

The following structures are the single source of truth for payloads exchanged between backend, frontend, workers, and AI services. Any deviation must be recorded in `/docs/decisions.md`.

## ResumeSchema

```jsonc
{
  "basics": {
    "name": "string",
    "title": "string",
    "email": "string",
    "phone": "string",
    "location": "string",
    "links": ["string"]
  },
  "summary": "string",
  "experience": [
    {
      "company": "string",
      "role": "string",
      "start": "YYYY-MM",
      "end": "YYYY-MM | null",
      "bullets": ["string"],
      "tech": ["string"]
    }
  ],
  "projects": [
    {
      "name": "string",
      "url": "string",
      "bullets": ["string"],
      "tech": ["string"],
      "impact": "string"
    }
  ],
  "education": [
    {
      "school": "string",
      "degree": "string",
      "start": "YYYY",
      "end": "YYYY"
    }
  ],
  "skills": ["string"],
  "locale": "en | vi"
}
```

Notes:
- `links` are normalized URLs (strings), not objects.
- Missing dates should be `null` in API responses; clients may display `Present`.
- Locale is derived automatically (`en` fallback) but can be overridden manually before export.

## Manual Import Payload

`POST /api/import/manual`

```json
{
  "resume": Partial<ResumeSchema>
}
```

Response: normalized `ResumeSchema` identical to parser outputs.

## Template Metadata (`TemplateMeta`)

```jsonc
{
  "id": "clean",
  "name": "Clean Professional",
  "description": "Single-column layout optimized for clarity.",
  "supportedLocales": ["en", "vi"],
  "defaultPaper": "A4"
}
```

GET `/api/templates` returns `{ "templates": TemplateMeta[] }`.

## Export PDF API

`POST /api/export/pdf`

```jsonc
{
  "resume": ResumeSchema,
  "templateId": "clean",
  "paper": "A4 | Letter" // optional override, defaults to template default
}
```

Response:

```jsonc
{
  "downloadUrl": "/api/export/pdf/{token}",
  "templateId": "clean",
  "paper": "A4",
  "expiresIn": 900 // seconds, optional
}
```

`GET /api/export/pdf/{token}` returns the binary PDF (`application/pdf`). Tokens map to files stored under `tmp/exports` and expire when cleaned up.

Any schema changes must keep this file, `/docs/api_contracts.md`, and `packages/types` in sync.

## Resume Score Payloads

```jsonc
// ResumeScoreRequest
{
  "resume": { /* ResumeSchema */ },
  "targetRole": "Staff Product Manager",
  "locale": "en"
}

// ResumeScoreResponse
{
  "score": 0, // 0-100
  "rubric": [
    {
      "criterion": "impact | clarity | keywords | quantification | format",
      "score": 0,
      "max": 20,
      "comment": "Actionable feedback tied to the rubric"
    }
  ],
  "missingKeywords": ["growth", "experiments"],
  "suggestions": [
    {
      "field": "summary | experience | projects | skills | education | formatting | overall",
      "message": "Plain-language tip the UI can render"
    }
  ]
}
```

- `suggestions` should be limited to 3 concise items.
- `missingKeywords` are de-duplicated strings suitable for badges in the UI.

## Rewrite API Payloads

Used by inline AI feedback to propose alternative text for a given section/bullet.

```jsonc
// RewriteRequest
{
  "section": "summary | experience | project | skills",
  "text": "Existing paragraph or bullet(s) to rewrite.",
  "targetRole": "Senior Product Manager",
  "locale": "vi"
}

// RewriteResponse
{
  "alternatives": [
    {
      "id": "concise",
      "label": "More concise",
      "text": "Rewritten copy ready to paste back into the editor.",
      "rationale": "Removes filler phrases and highlights quantifiable impact."
    }
  ]
}
```

- `targetRole` guides tone/keywords but is optional; defaults to the UI’s active target if omitted.
- `locale` defaults to the resume locale; when `"vi"` we expect the rewritten text + rationale in Vietnamese.
- Responses contain 2–3 alternatives max so the editor UI stays manageable.

## AI Planner Payloads (30/60/90)

```jsonc
// PlanRequest
{
  "resume": { /* ResumeSchema snapshot at request time */ },
  "goal": "Transition to data science",
  "timeBudgetPerWeek": 8
}

// PlanResponse
{
  "plan30": [
    {
      "id": "wk1",
      "title": "Weeks 1-2",
      "description": "Audit resume vs target role and capture metric gaps.",
      "deliverable": "Resume audit doc",
      "estimateHours": 4,
      "focusArea": "diagnose",
      "links": [
        { "title": "Audit template", "url": "https://example.com/audit" }
      ]
    }
  ],
  "plan60": [],
  "plan90": [],
  "resources": [
    { "title": "ATS checklist", "url": "https://example.com/ats" }
  ]
}
```

- The resume snapshot in the request ensures AI plans align with the current editor state; no persistence happens server-side.
- `plan30`, `plan60`, `plan90` explicitly map to weeks 1–4, 5–8, 9–12 so the UI can render columns without guessing.
- Every `PlanTask` includes `id`, `title`, `description`, `deliverable`, and optional `estimateHours`, `focusArea`, and `links[]`.
- `resources` is a curated link list (title + URL) rendered under the plan summary.

## LinkedIn / Online Profile Schema

The LinkedIn optimizer returns bilingual copy so users can copy/paste into LinkedIn, TopCV, or other online profiles.

```jsonc
// LinkedInProfileRequest
{
  "resume": { /* ResumeSchema */ },
  "targetRole": "Head of Product",
  "locale": "en"
}

// LinkedInProfileResponse
{
  "profile": {
    "headlineEn": { "text": "Head of Product — Scaling AI collaborations" },
    "headlineVi": { "text": "Head of Product — Xây dựng sản phẩm AI" },
    "aboutEn": { "text": "Paragraph ready for LinkedIn About." },
    "aboutVi": { "text": "Đoạn giới thiệu bằng tiếng Việt." },
    "experienceEn": [
      {
        "title": "Director of Product",
        "company": "Future Creator",
        "location": "Ho Chi Minh City",
        "startDate": "2021-01",
        "endDate": null,
        "description": "Story-focused paragraph summarizing impact."
      }
    ],
    "experienceVi": [
      {
        "title": "Giám đốc Sản phẩm",
        "company": "Future Creator",
        "location": "TP.HCM",
        "startDate": "2021-01",
        "endDate": null,
        "description": "Bản dịch phù hợp với LinkedIn tiếng Việt."
      }
    ],
    "skillsEn": ["Product strategy", "AI roadmap"],
    "skillsVi": ["Chiến lược sản phẩm", "Lộ trình AI"]
  }
}
```

- Headline/About fields are single objects with `text` so future metadata (tone, length) can be added without breaking the contract.
- `experience` arrays contain high-level paragraphs rather than bullets, enabling easy copy into LinkedIn’s description boxes.
- Both English and Vietnamese variants return simultaneously to minimize repeated LLM calls.
- `skillsEn`/`skillsVi` must contain between 10 and 20 items, ordered by relevance to the target role.
