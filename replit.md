# Deu Match - Sales Recruitment Platform

## Overview

Deu Match is a recruitment platform specialized in matching sales talent with companies. It uses behavioral psychology (Big Five personality model) and technical skill matching to score candidate-job fit. The platform is built as a single-page React application with TypeScript, using Vite as the build tool.

The app operates in Portuguese (Brazilian) and targets the Brazilian market, integrating with the IBGE API for location data (states and cities). It features a "Tinder-like" matching metaphor with branded orange/pink gradients.

**Core capabilities:**
- Job posting management with detailed sales role specifications (ICP, tech stack, daily routine)
- Candidate profiles with Big Five psychometric assessments (30-question test with inverted and control items)
- Algorithmic matching engine that scores candidates against role-specific behavioral benchmarks
- Kanban-style recruitment pipeline (Top Talent → Interview → Simulation → Sent to Company → Hired)
- PDF report generation for candidate dossiers using jsPDF
- Public onboarding flow for candidates to self-register and take personality assessments
- Role-play challenge prompts for sales simulation interviews
- PostgreSQL database for persistent storage of all platform data

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Architecture
- **Frontend:** React 19 SPA with TypeScript, built with Vite (served via Express middleware)
- **Backend:** Express server (`server.ts`) running on port 5000, serves the Vite app and provides REST API endpoints
- **Database:** PostgreSQL (Neon-backed via Replit). Schema in `db.ts` with tables: `jobs`, `candidates`, `applications`. Uses JSONB for nested data (bigFive, subTraits, skills, etc.)
- **Styling:** Tailwind CSS loaded via CDN (`cdn.tailwindcss.com`), with custom brand colors (orange `#FF7F47`, pink `#FF0072`, dark grey `#404040`) and Inter font
- **Icons:** Lucide React for all iconography
- **State Management:** React `useState` and `useMemo` hooks — no external state library. State initialized from API calls on mount
- **AI Integration:** Gemini 3.1 Pro API called server-side via `/api/generate-mandate` endpoint for generating tactical job summaries

### Database Schema

**Tables:**
- `jobs` — TEXT PK (`id`), stores role details, company info, salary range (JSONB), required skills (JSONB), culture fit (JSONB), tech stack (JSONB), daily routine (JSONB), tactical mandate, deadlines
- `candidates` — TEXT PK (`id`), stores profile info, Big Five scores (JSONB), 20 sub-traits (JSONB), skills (JSONB), archetype, AI-generated narratives, challenge submissions (JSONB)
- `applications` — SERIAL PK, composite unique on (job_id, candidate_id), status tracking for Kanban pipeline
- `users` — TEXT PK (`id`), unified auth table with `user_role` ('admin'|'company'|'candidate'), stores common auth fields + role-specific fields (cnpj/companyName/segment for companies, cpf/whatsapp/targetRole for candidates, linked_candidate_id for candidates)
- `user_sessions` — TEXT PK (`id`), session tokens with 30-day expiration, FK to users
- `invite_tokens` — TEXT PK (`id`), admin invite system with 7-day expiration

**Key Design Decisions:**
- TEXT primary keys to match existing frontend ID generation (`j${Date.now()}`, `c${Date.now()}`)
- JSONB columns for arrays and nested objects to keep schema simple and aligned with TypeScript types
- Indexes on role, active status, and application foreign keys for query performance
- Auto-seed from `services/mockData.ts` on first startup (idempotent check)
- Unified `users` table with role discrimination instead of separate tables per role
- Candidate users get auto-linked records in the `candidates` table via `linked_candidate_id`

### REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs` | List all jobs |
| GET | `/api/jobs/:id` | Get single job |
| POST | `/api/jobs` | Create job |
| PUT | `/api/jobs/:id` | Update job |
| DELETE | `/api/jobs/:id` | Delete job |
| GET | `/api/candidates` | List all candidates |
| GET | `/api/candidates/:id` | Get single candidate |
| POST | `/api/candidates` | Create candidate |
| PUT | `/api/candidates/:id` | Update candidate |
| DELETE | `/api/candidates/:id` | Delete candidate |
| GET | `/api/applications` | List all applications |
| POST | `/api/applications` | Create application (upsert) |
| PATCH | `/api/applications/:jobId/:candidateId` | Update application status |
| DELETE | `/api/applications/:jobId/:candidateId` | Delete application |
| GET | `/api/stats` | Dashboard statistics (admin only) |
| POST | `/api/generate-mandate` | Generate tactical mandate via Gemini AI (admin/company) |
| POST | `/api/auth/register` | Register user (admin/company/candidate) |
| POST | `/api/auth/login` | Login with email/password |
| GET | `/api/auth/me` | Get current user from session |
| POST | `/api/auth/logout` | Logout / destroy session |
| POST | `/api/auth/invite` | Generate admin invite link |
| GET | `/api/auth/invite/:token` | Validate invite token |
| GET | `/api/auth/setup-status` | Check if first admin needs setup |

### Key Architectural Decisions

1. **Matching Engine (`services/matchLogic.ts`):**
   - Each sales role (SDR, BDR, Closer, AE, CS, etc.) has a defined "ideal" Big Five profile benchmark with weighted importance per trait
   - Match scores are calculated as weighted distance from ideal profile, producing a 0-100 score
   - Returns strongest/weakest trait analysis alongside the numeric score

2. **Psychometric System (`types.ts` + `services/aiSimulation.ts`):**
   - Big Five model with 5 top-level traits: Openness, Conscientiousness, Extraversion, Agreeableness, Stability
   - 20 sub-traits (facets) calculated deterministically from the Big Five scores with controlled randomization
   - AI narrative generation is simulated locally, producing archetype labels, behavioral predictions, and sales DNA narratives

3. **Onboarding Flow (`components/OnboardingFlow.tsx`):**
   - 30-question psychometric assessment organized in 5 pages of 6 questions
   - Includes inverted items and "lie scale" control questions for validity checking
   - Role-play challenges pulled from `services/roleChallenges.ts` with role-specific sales scenarios

4. **PDF Generation (`services/pdfGenerator.ts`):**
   - Uses jsPDF to generate A4 candidate dossier reports
   - Includes Big Five scores, sub-trait breakdowns, and narrative analysis
   - Custom visual layout with brand colors and card-based design

5. **Component Architecture:**
   - `App.tsx` — Root component, holds admin state, manages tab navigation (Jobs, Talent Pool, Onboarding). Routes to role-specific dashboards based on `authUser.userRole`.
   - `components/LoginPage.tsx` — Unified login/registration page with role selection (Vendedor/Empresa), brand gradient design
   - `components/CompanyDashboard.tsx` — Company-specific dashboard (job management, pipeline, matches)
   - `components/CandidatePortal.tsx` — Candidate portal (profile view, assessment trigger)
   - `components/` — Shared presentational components: `JobCard`, `CandidateCard`, `KanbanBoard`, `Modal`, `Badge`, `MatchRing`, `BigFiveRadar`, `BigFiveStats`, `CandidateDossier`, `AddJobForm`, `AddCandidateForm`, `JobDetailView`, `TalentMatchView`, `OnboardingFlow`, `RecruiterDashboard`
   - `services/` — Business logic and data: `matchLogic.ts`, `aiSimulation.ts`, `mockData.ts`, `locations.ts`, `pdfGenerator.ts`, `roleChallenges.ts`, `geminiService.ts`
   - `db.ts` — Database access layer with CRUD functions and row mappers (snake_case DB → camelCase TypeScript)

6. **Routing:** No router library — role-based routing via `authUser.userRole` in `App.tsx` (admin → full dashboard, company → CompanyDashboard, candidate → CandidatePortal). Navigation within each view is state-driven (`activeTab`, modal visibility).

7. **Gemini API Integration:** The `GEMINI_API_KEY` secret is used server-side only (in `server.ts`). The `/api/generate-mandate` endpoint calls Gemini 3.1 Pro to auto-generate a "Resumo Tático da Vaga" whenever a new job is created or edited. The API key is never exposed to the client.

### Data Model (defined in `types.ts`)
- **Job:** Role, seniority, location, salary range, company details, ICP, tech stack, daily routine, psychometric requirements
- **Candidate:** Name, role, seniority, location, skills, Big Five scores, 20 sub-traits, archetype, behavioral narratives
- **Application:** Links candidate to job with a Kanban status
- **Roles:** SDR, BDR, Closer, Account Executive, CS, Sales Manager, Farmer, Head Comercial, COO, Sales Ops, RevOps
- **Seniority:** Júnior, Pleno, Sênior

## External Dependencies

### Runtime Dependencies
- **React 19** + **React DOM** — UI framework
- **Express** — Backend HTTP server
- **pg** — PostgreSQL client for Node.js
- **Lucide React** — Icon library
- **jsPDF** — Client-side PDF generation for candidate reports
- **bcryptjs** — Password hashing for admin authentication

### Dev Dependencies
- **Vite 6** — Build tool and dev server (served via Express middleware)
- **@vitejs/plugin-react** — React Fast Refresh
- **TypeScript 5.8** — Type checking
- **tsx** — TypeScript execution for server.ts
- **@types/pg** — TypeScript types for pg

### External APIs
- **IBGE API** (`servicodados.ibge.gov.br`) — Fetches Brazilian states and cities for location dropdowns. Results are cached in memory to minimize requests.
- **UI Avatars** (`ui-avatars.com`) — Generates avatar images from initials for candidate data
- **Gemini 3.1 Pro API** — Called server-side to generate tactical job summaries ("Resumo Tático da Vaga") when jobs are created or edited.

## Recent Changes
- **2026-02-26:** Implemented post-registration onboarding flows for both user types. **Candidate "Jornada do Guerreiro"**: auto-redirects to assessment (Big Five + Arena + Challenge) immediately after registration; upon completion shows "VOCÊ ESTÁ NO RANKING DE ELITE!" success screen with crown icon, archetype badge, and XP stats before accessing profile. **Company "Configuração do QG"**: two-step guided onboarding — Step 1 collects company profile (CNPJ pre-filled, Nome Fantasia, logo upload, Bio, product/nicho description, ICP, sector challenges) with neon glow fields; Step 2 is interactive tutorial with animated tooltips highlighting "Nova Vaga" and "Matches" features. Finishes with "QG ATIVADO" welcome banner. Added `company_bio`, `company_logo`, `product_description`, `icp_description`, `sector_challenges`, `onboarding_completed`, `trade_name` columns to `users` table. Created `CompanyOnboarding.tsx` component. Added `PUT /api/auth/profile` endpoint and `updateUserProfile` function in db.ts. Role-based API security: candidates blocked from listing all candidates/applications, delete operations restricted to admin, job creation limited to admin/company roles. Server-side validation for role-specific registration fields.
- **2026-02-26:** Implemented 3-level auth system (Admin/Company/Candidate). Migrated from `admin_users` to unified `users` table with `user_role` column. New LoginPage with role selection (Sou Vendedor / Sou Empresa) and role-specific registration forms (Company: CNPJ, company name, segment; Candidate: CPF, WhatsApp, cargo). Created `CompanyDashboard.tsx` (job management, pipeline, matches) and `CandidatePortal.tsx` (profile view, assessment trigger). Role-based routing in App.tsx. Auth middleware protects API routes with role checks. Candidate registration auto-creates linked `candidates` record. Neon border micro-interactions on valid form fields.
- **2026-02-21:** Enhanced CandidateCard with `generateBehavioralHub` function providing practical day-to-day behavioral insights (potency zones, attention points, daily behavior analysis). Added 20 sub-traits grouped grid display in Hub Comportamental tab. Added prestige badge system for Arena 85%+ candidates with crown icon and amber gradients across all card variants.
- **2026-02-21:** Added Arena de Decisão module — a gamified scenario-based assessment with branching choices tailored to 3 role categories (SDR/Hunter, Closer/AE, Gestor/Líder). Includes 15 scenarios (5 per category) in `services/arenaScenarios.ts`, shuffled response options, XP progress bars, and tier reveals. Arena data stored in `arena_submission` JSONB column in DB. Added AI cross-reference feedback (`generateArenaFeedback` in `aiSimulation.ts`) that identifies GAPs between Big Five psychometric scores and Arena simulation performance. CandidateDossier now shows Arena results with per-scenario tier badges and dark-panel AI analysis. Onboarding flow restructured to 5 steps: Profile → Big Five → Arena → Audio Challenge → Success.
- **2026-02-21:** Integrated PostgreSQL database for persistent storage. Created `db.ts` with full CRUD operations for jobs, candidates, and applications. Added REST API endpoints in `server.ts`. Frontend now loads data from API on mount and persists all changes (create/update job, create/update candidate, pipeline moves, invites). Database auto-seeds from mock data on first startup. Added dashboard stats endpoint.
