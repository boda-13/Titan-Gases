# TITAN GASES

## Local development

```bash
npm install
cp .env.example .env
npm run migrate
npm run dev
```

API base URL: `http://localhost:8080`

## Railway PostgreSQL

1. Create a Railway project.
2. Add a PostgreSQL plugin/database.
3. Copy `DATABASE_URL` into the API service variables.
4. Set `PORT=8080`, `PGSSLMODE=require`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_API_TOKEN`, and `FRONTEND_ORIGIN`.
5. Deploy the repository root. Railway runs `npm run migrate && npm start` automatically.

Health check:

`GET https://<railway-domain>/api/health`

## Vercel frontend

1. Import the repository into Vercel.
2. Set Root Directory to `titan-gases` if deploying from the workspace parent.
3. Set the frontend framework preset to Other/Static.
4. Set `TITAN_API_URL` in `js/config.js` to the Railway API domain.
5. Add the Vercel origin domain to Railway `FRONTEND_ORIGIN`.

The frontend remains static HTML/CSS/JavaScript and does not require a build step.
