# CareerPak

Pakistan job portal for seekers, employers, and admins — find IT, banking, government, and software jobs in Karachi, Lahore, Islamabad, and remote.

**Built by Ali Raza** ([@Ali-Raza-161](https://github.com/Ali-Raza-161))

## Features

- Job seeker dashboard: profile, resume, applications, alerts, notifications
- Employer tools: post, edit, close, and renew jobs
- Admin panel: analytics, users, jobs, companies, reports, announcements

## Stack

Next.js, Express, MongoDB, JWT, Tailwind CSS

## Local development

Copy `.env.example` to `.env` and start MongoDB locally, then:

```bash
npm install
npm run dev:all
```

- Web: [http://localhost:3000](http://localhost:3000)
- API: [http://localhost:4000](http://localhost:4000)

Or run them separately with `npm run dev` and `npm run dev:api`.

## Production deploy

1. Create a **MongoDB Atlas** cluster and copy the connection string into `MONGODB_URI`.
2. Deploy the **API** on Render (`render.yaml`, start command `npm run start:api`). Set `JWT_SECRET`, `MONGODB_URI`, and `CLIENT_URL` (your Vercel URL).
3. Deploy the **frontend** on Vercel. Set `API_URL` to the Render URL (no trailing slash) and `CLIENT_URL` to the Vercel URL.

The Next.js rewrite in `next.config.ts` proxies `/api/*` to `API_URL`, so the browser keeps using same-origin `/api` calls.

## Author

**Ali Raza**  
GitHub: [github.com/Ali-Raza-161](https://github.com/Ali-Raza-161)  
Repo: [github.com/Ali-Raza-161/CareerPak](https://github.com/Ali-Raza-161/CareerPak)
