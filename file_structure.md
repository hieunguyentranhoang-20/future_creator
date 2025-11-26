.
├── AGENTS.md
├── apps
│   ├── __init__.py
│   ├── __pycache__
│   │   └── __init__.cpython-313.pyc
│   ├── api
│   │   ├── __init__.py
│   │   ├── __pycache__
│   │   │   ├── __init__.cpython-313.pyc
│   │   │   ├── config.cpython-313.pyc
│   │   │   ├── main.cpython-313.pyc
│   │   │   └── telemetry.cpython-313.pyc
│   │   ├── config.py
│   │   ├── db
│   │   │   ├── __init__.py
│   │   │   ├── __pycache__
│   │   │   │   ├── __init__.cpython-313.pyc
│   │   │   │   └── storage.cpython-313.pyc
│   │   │   └── storage.py
│   │   ├── main.py
│   │   ├── models
│   │   │   ├── __init__.py
│   │   │   ├── __pycache__
│   │   │   │   ├── __init__.cpython-313.pyc
│   │   │   │   ├── ai.cpython-313.pyc
│   │   │   │   ├── export.cpython-313.pyc
│   │   │   │   └── resume.cpython-313.pyc
│   │   │   ├── ai.py
│   │   │   ├── export.py
│   │   │   └── resume.py
│   │   ├── requirements.txt
│   │   ├── routers
│   │   │   ├── __init__.py
│   │   │   ├── __pycache__
│   │   │   │   ├── __init__.cpython-313.pyc
│   │   │   │   ├── ai.cpython-313.pyc
│   │   │   │   ├── billing.cpython-313.pyc
│   │   │   │   ├── core.cpython-313.pyc
│   │   │   │   ├── exports.cpython-313.pyc
│   │   │   │   ├── imports.cpython-313.pyc
│   │   │   │   ├── linkedin.cpython-313.pyc
│   │   │   │   └── templates.cpython-313.pyc
│   │   │   ├── ai.py
│   │   │   ├── billing.py
│   │   │   ├── core.py
│   │   │   ├── exports.py
│   │   │   ├── imports.py
│   │   │   ├── linkedin.py
│   │   │   └── templates.py
│   │   ├── services
│   │   │   ├── __init__.py
│   │   │   ├── __pycache__
│   │   │   │   ├── __init__.cpython-313.pyc
│   │   │   │   ├── normalize.cpython-313.pyc
│   │   │   │   ├── persistence.cpython-313.pyc
│   │   │   │   └── templates.cpython-313.pyc
│   │   │   ├── ai
│   │   │   │   ├── __init__.py
│   │   │   │   ├── __pycache__
│   │   │   │   │   ├── __init__.cpython-313.pyc
│   │   │   │   │   ├── exceptions.cpython-313.pyc
│   │   │   │   │   ├── linkedin.cpython-313.pyc
│   │   │   │   │   ├── planner.cpython-313.pyc
│   │   │   │   │   ├── rewrite.cpython-313.pyc
│   │   │   │   │   ├── scorer.cpython-313.pyc
│   │   │   │   │   └── utils.cpython-313.pyc
│   │   │   │   ├── exceptions.py
│   │   │   │   ├── linkedin.py
│   │   │   │   ├── planner.py
│   │   │   │   ├── rewrite.py
│   │   │   │   ├── scorer.py
│   │   │   │   └── utils.py
│   │   │   ├── normalize.py
│   │   │   ├── parsers
│   │   │   │   ├── __pycache__
│   │   │   │   │   ├── linkedin.cpython-313.pyc
│   │   │   │   │   └── resume_file.cpython-313.pyc
│   │   │   │   ├── linkedin.py
│   │   │   │   └── resume_file.py
│   │   │   ├── persistence.py
│   │   │   └── templates.py
│   │   ├── telemetry.py
│   │   └── workers
│   │       └── __init__.py
│   └── web
│       ├── app
│       │   ├── api
│       │   │   ├── export
│       │   │   │   └── pdf
│       │   │   │       └── route.ts
│       │   │   ├── import
│       │   │   │   ├── sample
│       │   │   │   │   └── route.ts
│       │   │   │   └── text
│       │   │   │       └── route.ts
│       │   │   ├── resume
│       │   │   │   └── score
│       │   │   │       └── route.ts
│       │   │   └── templates
│       │   │       └── route.ts
│       │   ├── export
│       │   │   └── page.tsx
│       │   ├── globals.css
│       │   ├── import
│       │   │   └── page.tsx
│       │   ├── improve
│       │   │   └── page.tsx
│       │   ├── layout.tsx
│       │   ├── linkedin
│       │   │   └── page.tsx
│       │   ├── page.tsx
│       │   ├── privacy
│       │   │   └── page.tsx
│       │   └── providers.tsx
│       ├── components
│       │   ├── APIHealth.tsx
│       │   ├── pdf
│       │   │   └── TemplatePreviewFrame.tsx
│       │   ├── PlannerCard.tsx
│       │   ├── ResumeForm.tsx
│       │   ├── RewriteSuggestionsDialog.tsx
│       │   ├── ScoreCard.tsx
│       │   ├── TemplatePicker.tsx
│       │   ├── templates
│       │   │   ├── clean.tsx
│       │   │   ├── compact.tsx
│       │   │   ├── index.ts
│       │   │   ├── modern.tsx
│       │   │   └── types.ts
│       │   └── ThemeToggle.tsx
│       ├── hooks
│       │   └── useExportResume.ts
│       ├── lib
│       │   ├── analytics
│       │   ├── api.ts
│       │   ├── linkedin.ts
│       │   ├── resume.ts
│       │   ├── sample-resume.ts
│       │   ├── store
│       │   └── templates.ts
│       ├── next-env.d.ts
│       ├── next.config.mjs
│       ├── package.json
│       ├── postcss.config.js
│       ├── sentry.client.config.ts
│       ├── sentry.server.config.ts
│       ├── styles
│       ├── tailwind.config.ts
│       ├── tsconfig.json
│       └── tsconfig.tsbuildinfo
├── auto_commit.sh
├── docs
│   ├── api_contracts.md
│   ├── changelog.md
│   ├── decisions.md
│   ├── privacy.md
│   ├── runbook.md
│   └── schema.md
├── infra
│   ├── api.Dockerfile
│   └── docker-compose.yml
├── package.json
├── packages
│   ├── types
│   │   ├── package.json
│   │   ├── resume.ts
│   │   └── src
│   │       └── index.ts
│   └── ui
│       ├── package.json
│       ├── src
│       │   ├── components
│       │   │   ├── Button.tsx
│       │   │   ├── Card.tsx
│       │   │   └── TemplatePreview.tsx
│       │   ├── index.ts
│       │   └── templates
│       │       ├── clean.tsx
│       │       ├── index.ts
│       │       ├── registry.ts
│       │       └── types.ts
│       └── tsconfig.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── requirements-dev.txt
├── requirements.txt
├── scripts
│   ├── agent_runner.py
│   ├── bootstrap.sh
│   ├── commit.sh
│   ├── dev_simple.sh
│   ├── dev.sh
│   └── render-template.mjs
├── templates
│   └── registry.json
├── tests
│   ├── __init__.py
│   ├── __pycache__
│   │   ├── __init__.cpython-313.pyc
│   │   ├── smoke_api.cpython-313-pytest-8.2.1.pyc
│   │   ├── test_ai_helpers.cpython-313-pytest-8.4.2.pyc
│   │   ├── test_ai_routes.cpython-313-pytest-8.2.1.pyc
│   │   ├── test_ai_routes.cpython-313-pytest-8.4.2.pyc
│   │   ├── test_ai_types.cpython-313-pytest-8.4.2.pyc
│   │   ├── test_imports.cpython-313-pytest-8.2.1.pyc
│   │   ├── test_imports.cpython-313-pytest-8.4.2.pyc
│   │   ├── test_schema.cpython-313-pytest-8.2.1.pyc
│   │   ├── test_schema.cpython-313-pytest-8.4.2.pyc
│   │   └── test_system_endpoints.cpython-313-pytest-8.4.2.pyc
│   ├── fixtures
│   │   ├── linkedin_export_sample.json
│   │   └── resume_sample.pdf
│   ├── smoke_api.py
│   ├── smoke_flow.py
│   ├── test_ai_helpers.py
│   ├── test_ai_routes.py
│   ├── test_ai_types.py
│   ├── test_imports.py
│   ├── test_schema.py
│   └── test_system_endpoints.py
└── tsconfig.base.json

56 directories, 166 files