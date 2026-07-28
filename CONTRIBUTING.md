# Contributing

## Development Checks

```powershell
npm ci
npm run lint
npx tsc --noEmit
npm run build
```

Changes to parsing or calculations should include representative synthetic data and tests for missing, ambiguous, and malformed values. Do not commit customer files, exported dashboards containing real business data, or credentials.

Keep deterministic analysis separate from any future AI integration. External processing must be opt-in and document exactly which data leaves the browser.

