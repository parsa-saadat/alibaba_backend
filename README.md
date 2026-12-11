# Backend

Requires Node.js >=20.19 and MongoDB.

```sh
npm ci
# Fresh install only: copy .env.example to .env and configure it.
# When updating, preserve the existing .env and its secrets.
npm start
```

Development: `npm run dev`. Both commands run src/app.js directly.
app.js loads backend/.env with a file-relative absolute path before application modules.
Existing process environment variables take precedence.
Set MongoDB connection details and replace CHANGE_ME with separate strong random JWT_SECRET and OTP_SECRET values. Never publish .env or use DEV mode on a public production server.
No auxiliary scripts folder, bootstrap, tests or Docker configuration is included.
