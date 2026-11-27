# Guday Geday (ጉዳይ ጌዳይ)
### Errand & Service Marketplace | Addis Ababa MVP

Guday Geday is a digital service marketplace connecting individuals and businesses with trusted, verified local service providers (**Bale Guday**) for everyday errands, office tasks, queuing, market purchasing, and tech errands across the sub-cities of Addis Ababa.

---

## ⚡ Deployment: Vercel + Supabase (Recommended)

This stack gives you:
- **Zero cold starts**: Serverless Edge deployment via Vercel.
- **Persistent Managed PostgreSQL**: Supabase with built-in connection pooling (`pgbouncer`).
- **Free tier forever**: No 15-minute idling spin-downs.

### 1. Set Up Supabase Database
1. Go to [supabase.com](https://supabase.com/) and create a free project.
2. Choose a region close to your users (e.g., `Central EU (Frankfurt)`).
3. Set a database password and save it.
4. Once the project is created, go to **Project Settings** (gear icon) → **Database** → scroll to **Connection Strings**:
   - Select **URI** tab.
   - Mode: **Transaction** (port 6543) → This is your `DATABASE_URL` (add `?pgbouncer=true` to the end).
   - Mode: **Session / Direct** (port 5432) → This is your `DIRECT_URL`.

### 2. Push Schema & Seed Supabase from Your Machine
Create a `.env` file locally:
```env
DATABASE_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
JWT_SECRET="your-secure-random-32-char-key"
```

Then push your tables and seed data:
```bash
npx prisma db push
node prisma/seed.js
```

### 3. Deploy to Vercel
1. Push your repository to GitHub.
2. Go to [vercel.com](https://vercel.com/) and click **Add New...** → **Project**.
3. Import your `guday-geday` GitHub repository.
4. In the **Environment Variables** section, add:
   - `DATABASE_URL`: Your Supabase Transaction connection string.
   - `DIRECT_URL`: Your Supabase Direct connection string.
   - `JWT_SECRET`: A secure random secret string.
5. Click **Deploy**.

Vercel will build your application, generate the Prisma Client via `"postinstall": "prisma generate"`, and give you a live production URL (e.g. `https://guday-geday.vercel.app`).

---

## 🚀 Local Development

```bash
# 1. Start development server
npm run dev

# 2. Open in browser
http://localhost:3000
```

---

## 👥 Seeded Demo Accounts (1-Click Login Available)

| Role | Name | Email | Password | Details |
| :--- | :--- | :--- | :--- | :--- |
| **Client** | Solomon Getachew | `client.solomon@gmail.com` | `password123` | Architect with active, in-progress, and completed tasks |
| **Provider (Bale Guday)** | Dawit Haile | `bale.dawit@gmail.com` | `password123` | **Highly Rated** provider (4.9 ★, 42 completed errands) |
| **Provider (Bale Guday)** | Selamawit Bekele | `bale.selam@gmail.com` | `password123` | **Experienced** provider (Mercato market specialist) |
| **Provider (Bale Guday)** | Abebe Kassaye | `bale.abebe@gmail.com` | `password123` | **New** provider with pending tasks and dispute demo |
| **Platform Admin** | Tadesse Kebede | `admin@gudaygeday.et` | `admin123` | Full access to user management, provider levels, categories & audit logs |
| **Support Moderator** | Rahel Alemu | `moderator@gudaygeday.et` | `admin123` | Dispute resolution, chat evidence inspection, warning & outcome enforcement |

---

## 📋 Requirements & Feature Implementation Matrix

| Requirement ID | Requirement Description | Implementation in Guday Geday |
| :--- | :--- | :--- |
| **FR-01** | Register, sign in/out, credential management | JWT session cookies, password hashing (`bcryptjs`), login/register forms with role selection. |
| **FR-02** | Contact verification before posting or applying | 6-digit OTP code simulator. Users can enter `123456` or generated code to verify phone/email before posting errands or applying. |
| **FR-03** | Dual role support (one account acts as Client & Provider) | Dynamic role toggle in the navigation header & profile settings allowing instant switching between "Client Mode" and "Bale Guday Mode". |
| **FR-04 & FR-05** | Public Profile with bio, occupation, area, and provider levels | Profile page with bio, sub-city selector (Bole, Kirkos, Arada, etc.), service categories, avatar, completed task count, and rating metrics. |
| **FR-06 & FR-07** | Task creation, editing, pausing, cancel | Errand creation screen with title, category, Addis Ababa sub-city, budget (ETB), deadline, detailed instructions, and draft option. |
| **FR-08** | Task feed & multi-filter search | Browse feed with real-time filters by category, sub-city area, status (Open, Assigned, In Progress, Completed), and text search. |
| **FR-09** | Provider application & withdrawal | Providers can apply with proposed message and availability timeframe, or withdraw before client selection. |
| **FR-10** | Client applicant review & provider selection | Client views applicant cards with trust badges (New, Verified, Experienced, Highly Rated), reviews, and selects one provider. Other applications are closed. |
| **FR-11** | Task lifecycle state machine | Full transition: `DRAFT` → `OPEN` → `ASSIGNED` → `IN_PROGRESS` → `COMPLETION_REQUESTED` → `COMPLETED` (or `DISPUTED` / `CANCELLED`). |
| **FR-12** | Private task-linked chat | Private chat interface between client and selected provider. Authorized moderators can access chat history only in reported dispute cases. |
| **FR-13** | Completion request & client confirmation | Provider marks task as "Completion Requested"; client confirms completion to finalize task and unlock reviews. |
| **FR-14** | Two-way rating & review system | Both parties submit a 1 to 5 star rating and comment once task is completed. Updates average rating metrics. |
| **FR-15 & FR-16** | Report/Dispute flow & Moderator Portal | Either party can report issues (delay, payment disagreement, behavior). Moderator investigates chat history, records notes, outcomes, and penalty actions. |
| **FR-17** | Provider level assignment & verification badges | Admin portal to assign provider badges: `NEW`, `VERIFIED`, `EXPERIENCED`, `HIGHLY_RATED` and approve private ID documents. |
| **FR-18** | Account suspension & warning enforcement | Admin/moderator can warn, suspend, or block accounts with mandatory justification. |
| **FR-19** | Category management & Prohibited rules | Curated Addis Ababa categories and prohibited directives (no bribery, no forged documents, no narcotics). |
| **FR-20** | Immutable Admin Audit Log | All administrative level actions, suspensions, and dispute resolutions are logged with timestamp, admin identity, target, and reason. |
| **FR-21 & FR-22** | Transparent commission & payment roadmap | Disclosed in UI and policies: MVP operates on direct party settlement with 0% commission; 12% commission roadmap planned for Phase 2 with digital payments. |

---

## 🛡️ Trust, Safety & Regulatory Compliance

1. **Ethiopian Personal Data Protection Proclamation No. 1321/2024**:
   - Government ID numbers, private phone numbers, and evidence documents are never displayed publicly.
   - Private chats are accessible only to participants, and to moderators exclusively when a formal dispute is lodged.
2. **Prohibited Task Directives**:
   - Explicit ban on bribery, public officer impersonation, unlawful document procurement or stamp counterfeiting, contraband transport, and physical harassment.
3. **Phased Business Model**:
   - MVP: Free registration, open posting, direct settlement between parties.
   - Phase 2: Integrated payment gateways (Telebirr, CBE Birr) with 12% provider commission.
4. **Bilingual Ready**:
   - English MVP with instant Amharic localization toggle (አማርኛ) across the interface.
