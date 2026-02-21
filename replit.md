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

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend-Only SPA
- **Framework:** React 19 with TypeScript, built with Vite
- **Styling:** Tailwind CSS loaded via CDN (`cdn.tailwindcss.com`), with custom brand colors (orange `#FF7F47`, pink `#FF0072`, dark grey `#404040`) and Inter font
- **Icons:** Lucide React for all iconography
- **State Management:** React `useState` and `useMemo` hooks — no external state library. All state lives in `App.tsx` as the top-level orchestrator
- **No backend or database** — all data is in-memory using mock data from `services/mockData.ts`

### Key Architectural Decisions

1. **Matching Engine (`services/matchLogic.ts`):**
   - Each sales role (SDR, BDR, Closer, AE, CS, etc.) has a defined "ideal" Big Five profile benchmark with weighted importance per trait
   - Match scores are calculated as weighted distance from ideal profile, producing a 0-100 score
   - Returns strongest/weakest trait analysis alongside the numeric score

2. **Psychometric System (`types.ts` + `services/aiSimulation.ts`):**
   - Big Five model with 5 top-level traits: Openness, Conscientiousness, Extraversion, Agreeableness, Stability
   - 20 sub-traits (facets) calculated deterministically from the Big Five scores with controlled randomization
   - AI narrative generation is simulated locally (no actual AI calls in current code), producing archetype labels, behavioral predictions, and sales DNA narratives

3. **Onboarding Flow (`components/OnboardingFlow.tsx`):**
   - 30-question psychometric assessment organized in 5 pages of 6 questions
   - Includes inverted items and "lie scale" control questions for validity checking
   - Role-play challenges pulled from `services/roleChallenges.ts` with role-specific sales scenarios

4. **PDF Generation (`services/pdfGenerator.ts`):**
   - Uses jsPDF to generate A4 candidate dossier reports
   - Includes Big Five scores, sub-trait breakdowns, and narrative analysis
   - Custom visual layout with brand colors and card-based design

5. **Component Architecture:**
   - `App.tsx` — Root component, holds all state, manages tab navigation (Jobs, Talent Pool, Onboarding)
   - `components/` — Presentational components: `JobCard`, `CandidateCard`, `KanbanBoard`, `Modal`, `Badge`, `MatchRing`, `BigFiveRadar`, `BigFiveStats`, `CandidateDossier`, `AddJobForm`, `AddCandidateForm`, `JobDetailView`, `TalentMatchView`, `OnboardingFlow`, `RecruiterDashboard`
   - `services/` — Business logic and data: `matchLogic.ts`, `aiSimulation.ts`, `mockData.ts`, `locations.ts`, `pdfGenerator.ts`, `roleChallenges.ts`

6. **Routing:** No router library — navigation is handled via state (`activeTab`, modal visibility flags) in `App.tsx`

7. **Gemini API Key:** The Vite config exposes `GEMINI_API_KEY` as `process.env.API_KEY`, but the current codebase does not appear to make actual Gemini API calls — AI analysis is simulated locally. The key is prepared for future integration.

### Data Model (defined in `types.ts`)
- **Job:** Role, seniority, location, salary range, company details, ICP, tech stack, daily routine, psychometric requirements
- **Candidate:** Name, role, seniority, location, skills, Big Five scores, 20 sub-traits, archetype, behavioral narratives
- **Application:** Links candidate to job with a Kanban status
- **Roles:** SDR, BDR, Closer, Account Executive, CS, Sales Manager, Farmer, Head Comercial, COO, Sales Ops, RevOps
- **Seniority:** Júnior, Pleno, Sênior

## External Dependencies

### Runtime Dependencies
- **React 19** + **React DOM** — UI framework
- **Lucide React** — Icon library
- **jsPDF** — Client-side PDF generation for candidate reports

### Dev Dependencies
- **Vite 6** — Build tool and dev server (port 5000)
- **@vitejs/plugin-react** — React Fast Refresh
- **TypeScript 5.8** — Type checking

### External APIs
- **IBGE API** (`servicodados.ibge.gov.br`) — Fetches Brazilian states and cities for location dropdowns. Results are cached in memory to minimize requests.
- **UI Avatars** (`ui-avatars.com`) — Generates avatar images from initials for mock candidate data
- **Gemini API** — API key is configured in Vite but not actively used in current code. Prepared for future AI integration via `.env.local`.

### No Database
The application currently has no persistent storage. All data lives in React state initialized from `services/mockData.ts`. If adding persistence, the data model in `types.ts` should guide schema design.