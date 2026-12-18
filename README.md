<div align="center">

<img src=".github/assets/hero-banner.svg" alt="PeerPick — Student-to-Student Campus Marketplace" width="100%" />

[![React](https://img.shields.io/badge/React-19-1F2937?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-1F2937?style=flat-square&logo=vite&logoColor=FFD62E)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-1F2937?style=flat-square&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4.x-4A6B4D?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-4A6B4D?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Cloudinary](https://img.shields.io/badge/Media-Cloudinary-D9A441?style=flat-square&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Google OAuth](https://img.shields.io/badge/Auth-Google_OAuth-D9A441?style=flat-square&logo=google&logoColor=white)](https://developers.google.com/identity)

**A non-profit, zero-commission campus marketplace built for MITS Gwalior (`@mitsgwl.ac.in`).**  
Buy, sell, and discover campus shops directly with verified students — with privacy-gated contact handovers and full admin moderation.

[Highlights](#highlights) • [Transaction Flow](#p2p-transaction-flow) • [Quick Start](#quick-start) • [API Surface](#api-surface)

</div>

---

## Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <img src=".github/assets/icons/verify-3d.svg" width="32" height="32" valign="middle" alt="Campus Verification" /> &nbsp;<strong>Campus-Verified Access</strong><br/>
      <sub>Google OAuth &amp; email auth auto-verify <code>@mitsgwl.ac.in</code> accounts to keep listings strictly student-only.</sub>
    </td>
    <td width="50%" valign="top">
      <img src=".github/assets/icons/market-3d.svg" width="32" height="32" valign="middle" alt="Zero-Fee Marketplace" /> &nbsp;<strong>Zero-Commission Listings</strong><br/>
      <sub>Searchable student catalog with condition tags, campus pickup spots, wishlists, and Cloudinary media uploads.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src=".github/assets/icons/transaction-3d.svg" width="32" height="32" valign="middle" alt="P2P Transactions" /> &nbsp;<strong>Privacy-Gated Connect Flow</strong><br/>
      <sub>Phone and email stay masked during <code>pending</code> requests and unlock only once the seller accepts.</sub>
    </td>
    <td width="50%" valign="top">
      <img src=".github/assets/icons/campus-3d.svg" width="32" height="32" valign="middle" alt="Campus Shops" /> &nbsp;<strong>Campus Shops &amp; Maps</strong><br/>
      <sub>Curated local stores (tiffins, essentials, cycle repair) with Leaflet coordinates, tags, and product catalogs.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src=".github/assets/icons/admin-3d.svg" width="32" height="32" valign="middle" alt="Admin Console" /> &nbsp;<strong>Admin Command Center</strong><br/>
      <sub>Unified <code>/admin</code> portal with Recharts analytics, user/listing moderation, reports, and immutable <code>AuditLog</code>.</sub>
    </td>
    <td width="50%" valign="top">
      <img src=".github/assets/icons/security-3d.svg" width="32" height="32" valign="middle" alt="Security" /> &nbsp;<strong>Production Hardened</strong><br/>
      <sub>HttpOnly JWT cookies with Bearer fallback (iOS Safari ITP), Helmet headers, CORS allowlist, and rate limiting.</sub>
    </td>
  </tr>
</table>

---

## P2P Transaction Flow

<div align="center">
  <img src=".github/assets/transaction-flow.svg" alt="PeerPick P2P Connect-Request Transaction Lifecycle" width="100%" />
</div>

- **Escrowed Contact Privacy:** Buyers submit a `ConnectRequest` (`pending`); both parties' phone and email remain hidden (`null`) until `PATCH /api/v1/requests/:id/accept`.
- **Real-Time Notifications:** Every state transition (`request_received`, `request_accepted`, `request_rejected`) triggers an in-app `Notification` record.
- **Zero-Fee Settlement:** Once accepted, students coordinate pickup directly on campus and mark the item `sold` (`closed_sold`).

---

## Stack & Structure

```text
PeerPick/
├── frontend/       # React 19 + Vite 8 + Tailwind v4 (Student App & /admin UI, Leaflet, Recharts)
├── backend/        # Express + Mongoose 8 REST API (Public /api/v1 + Admin /api/admin, Cloudinary)
├── vercel.json     # Frontend build & /api/* rewrite proxy
└── .github/assets/ # 3D SVG icons & animated README diagrams
```

---

## Quick Start

### 1. Backend (`http://localhost:5000`)

```bash
cd backend
npm install
cp .env.example .env
# Add MONGO_URI, JWT_SECRET, GOOGLE_CLIENT_ID, COLLEGE_DOMAIN, and CLOUDINARY_* keys
npm run seed   # Optional: creates initial admin from SEED_ADMIN_* env vars
npm run dev
```

### 2. Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
# Create .env with: VITE_API_BASE_URL=http://localhost:5000/api/v1, VITE_GOOGLE_CLIENT_ID, VITE_COLLEGE_DOMAIN
npm run dev
```

---

## API Surface

<details>
<summary><strong>View Public (<code>/api/v1</code>) &amp; Admin (<code>/api/admin</code>) Endpoints</strong></summary>

| Scope | Base Path | Key Modules |
| :--- | :--- | :--- |
| **Health** | `GET /health` | Server status check |
| **Public** | `/api/v1` | `/auth` · `/listings` · `/shops` · `/users` · `/categories` · `/upload` · `/requests` · `/notifications` |
| **Admin** | `/api/admin` | `/auth` · `/dashboard` · `/users` · `/listings` · `/requests` · `/shops` · `/categories` · `/reports` |

</details>

---

<div align="center">
  <sub>Built for campus communities • <strong>PeerPick</strong> (MITS Gwalior)</sub>
</div>
