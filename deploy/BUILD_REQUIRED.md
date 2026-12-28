# Frontend production build required

The supplied project already contains a previously compiled React bundle in `/app`. The React/TypeScript source has been updated in this handoff, but the existing bundle cannot be regenerated in this environment because the npm registry could not be resolved and the installed PHP runtime has no `pdo_mysql` extension.

Before deploying the new source changes, run from `frontend/` on a machine with network access:

```bash
npm ci
npm run build
```

Vite writes the refreshed bundle into `../app`. Upload the updated `app/` directory together with the PHP and source changes. Do not assume the pre-existing bundle contains the new cart or About-page updates.
