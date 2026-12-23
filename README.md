# Bulganins UAE — CMS Admin Panel

Standalone Vite + React 19 + TypeScript + Tailwind CSS v4 admin dashboard powered by `bulganins-uae-backend`.

## Quick Start

```bash
cd bulganins-uae-admin
cp .env.example .env    # defaults to http://localhost:5000
npm install
npm run dev             # http://localhost:3001
```

Sign in with your seeded Super Admin credentials (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from the backend `.env`).

## Included Modules

- **Dashboard:** KPIs, PropertyAster API status, recent activities, recent sync history
- **Secondary Properties:** Search, filters, pagination, CRUD, SEO & override fields, single-item sync
- **Off-Plan Projects:** Dedicated CRUD, payment plans, handover dates, unit types, single-project sync
- **Developers, Areas & Communities, Agents, Internal Team:** Full CRUD with SEO and featured/publish flags
- **Blogs & Market Intelligence:** Draft/published/scheduled articles, tags, SEO metadata
- **Enquiries & Leads:** Pipeline statuses, internal notes, CSV export, Newsletter Subscribers tab
- **Pages & Homepage:** Structured pages (JSON sections) and homepage section editor
- **Navigation & Footer:** Header and footer links grouped by location
- **Site Content & Settings:** Services, Careers, Testimonials, FAQs, Global Settings
- **Media Library:** Multipart image/PDF upload, preview, copy URL, delete
- **PropertyAster Integrations & Sync:** Separate encrypted configs for Secondary & Off-Plan APIs, manual sync triggers, sync logs
- **Users, Roles & Audit Logs:** User management, RBAC role matrix, activity log viewer
