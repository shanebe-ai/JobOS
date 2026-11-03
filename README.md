# JobOS

I built JobOS because my own job search was turning into a mess of spreadsheets, browser tabs and notes I could not find again. It is the workspace I run my search out of now. Pipeline, contacts, follow ups, daily routine, all in one place, with AI help from my LetsMCP service when I want it.

It started as a tool for me and it is still that, just more finished. Everything lives in your browser, in local storage, kept separate per Google account. There is no JobOS server holding your data. That is a limitation and also kind of the point. My applications and my notes are mine.

> **Portfolio status:** Active project, currently intended for local installation. No public live demo is claimed.

## Product tour

Screenshots from a local run with demo data (September 2026).

**Daily dashboard**: daily goal progress, active pipeline, response rate, application streak, follow-up reminders, and the daily routine.

![JobOS daily dashboard](docs/screenshots/jobos-1-dashboard.png)

**Job board**: kanban-style pipeline from Saved to Applied, with per-card status, company, location, and quick actions.

![JobOS job board](docs/screenshots/jobos-2-board.png)

**Job detail**: overview, company research, and interview prep tabs, plus AI suggested actions and the Resume Analyst (powered by [LetsMCP](https://github.com/shanebe-ai/letsmcp)).

![JobOS job detail view](docs/screenshots/jobos-3-detail.png)

## Architecture

```mermaid
flowchart LR
  U[User] --> W[JobOS React + TypeScript]
  X[Chrome extension] --> W
  W --> A[Google OAuth]
  W --> D[Local browser storage]
  W --> M[LetsMCP REST service]
  M --> P[Configured AI provider]
  M --> B[Browser extraction when enabled]
```

## What it does

Sign in with Google and everything is yours alone. Jobs, contacts, streak, profile, all namespaced in local storage by Google account ID. Signed out, you get a login page and nothing else.

The Chrome extension is the piece I use most. It is called LinkedIn for JobOS. On a LinkedIn job posting it adds a Save to JobOS button, and the job shows up on your board by itself, title, company, location, work type and the description with its formatting intact. On your own LinkedIn profile page it can save your profile and have the AI parse it into your JobOS profile, which saves a lot of typing.

The board is a kanban pipeline, Saved through to Offer. The dashboard is where I actually live day to day: active applications, response rate, the streak, who I owe a follow up. Contacts and an engagement log cover recruiters, hiring managers and referrals, plus every outreach and follow up I have sent. My Routine is a daily habit tracker with a streak counter. It is a small thing and it works on me anyway.

Data wise you can export everything to a JSON backup, import it back, or reset the workspace entirely.

The AI parts run through [LetsMCP](https://github.com/shanebe-ai/letsmcp) and need it running:

* Magic Paste pulls job details out of pasted text or a LinkedIn URL.
* The Outreach Drafter writes cold outreach emails and follow ups.
* The Resume Analyst reads your resume against a job description and points at the gaps and the missing keywords.
* The Profile Parser turns a LinkedIn profile into structured data.

## Tech stack

* Frontend: React 19, TypeScript
* Build tool: Vite
* Auth: Google Identity Services (GSI). Client side JWT, no backend required
* Styling: Modern CSS3 (variables, Flexbox and Grid)
* State: React Hooks and Context
* Testing: Vitest, React Testing Library
* Linting: ESLint

## Getting started

### Prerequisites

* Node.js (v18 or higher)
* npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/shanebe-ai/jobos.git
   cd jobos
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables: copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   | Variable | Description |
   |---|---|
   | `VITE_GOOGLE_CLIENT_ID` | Google OAuth 2.0 Web Client ID |

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser at `http://localhost:8080`.
   * The app proxies `/api/*` requests to the backend at `http://localhost:3002`. Ensure [letsmcp](https://github.com/shanebe-ai/letsmcp) is running there for AI features.

### Google OAuth setup

JobOS uses Google Sign-In for authentication. To configure it:

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials**
2. Create an **OAuth 2.0 Client ID** → Web application
3. Add your domain to **Authorized JavaScript origins**:
   * Local dev: `http://localhost:8080`
   * Remote server: use a domain (Google does not accept raw IPs, see the nip.io tip below)
4. Copy the Client ID into your `.env`:
   ```
   VITE_GOOGLE_CLIENT_ID=your_client_id_here
   ```

> **Tip: Hosting on a raw IP?** Google OAuth requires a domain name. Use [nip.io](https://nip.io). If your server IP is `1.2.3.4`, your domain becomes `1.2.3.4.nip.io` (resolves automatically). Add `http://1.2.3.4.nip.io:8080` as your authorized origin and set `allowedHosts: ['1.2.3.4.nip.io']` in `vite.config.ts`.

### Chrome extension setup

The **LinkedIn for JobOS** extension lets you save jobs and sync your profile directly from LinkedIn.

1. **Download** `LinkedInJobOS.zip` from the JobOS dashboard (Extension Install page) or from `/public/LinkedInJobOS.zip`

2. **Install** in Chrome:
   * Open `chrome://extensions`
   * Enable "Developer mode" (toggle in top right)
   * Click "Load unpacked"
   * Select the extracted `LinkedInJobOS` folder

3. **Usage**:
   * On any **LinkedIn job posting**: click "Save to JobOS" (bottom right)
   * On your **own LinkedIn profile**: click "Save Profile to JobOS" to import your info

## Running tests

```bash
npm test
```

## Contributing

JobOS is mostly a one person project, built for my own search and kept public as a portfolio piece. Issues and pull requests are welcome anyway. If something is broken, an issue with steps to reproduce helps more than anything else.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
