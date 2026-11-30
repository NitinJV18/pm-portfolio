# Nitin Jeremiah Vedanand — Engineering Management Portfolio

Personal portfolio for **Nitin Jeremiah Vedanand** spanning **Engineering Management, Product Management, Project Management, and Technical Program Management (TPM)**.

**Live Site:** https://nitinjv18.github.io/pm-portfolio/

---

## Highlights

- **4-Pillar Engineering Management Positioning:** Maps verified metrics, work experience, and coursework across Product, Project, Program, and Engineering Management.
- **9 Interactive Case Study Dossiers:** Filterable by domain (*Technical & AI Builds*, *Product & GTM Strategy*, *Systems, PLM & Supply Chain*), each opening a 4-tab modal (Executive Summary, Architecture, Execution/GTM, Financials & Tradeoffs) with shareable deep links (`#projects/<id>`).
- **Ask My Portfolio AI (Recruiter Assistant):** Multi-turn Gemini-powered chat backed by an Express proxy (`server/`) with automatic Render cold-start wake-up on page load, Markdown response rendering, CORS allowlisting, and IP rate limiting.
- **Multi-Device Responsive UI:** Dark-mode-first design with Light/Dark theme persistence, solid sticky header + scroll progress bar, desktop/tablet floating AI launcher, and a native-style mobile bottom tab bar.

## Tech Stack

- **Frontend:** React 19, Vite 8, Lucide Icons, Custom CSS Design System (`Plus Jakarta Sans`, `Newsreader`, `JetBrains Mono`)
- **Backend (`server/`):** Node.js, Express, CORS, Gemini API (`gemini-3.7-flash`)
- **Tooling & CI/CD:** Oxlint, GitHub Actions → GitHub Pages (`.github/workflows/deploy.yaml`)

## Local Development

```bash
# Install and run frontend
npm install
npm run dev

# Lint and production build
npm run lint
npm run build
```

### AI Backend Proxy (`server/`)

```bash
cd server
npm install
# Set GEMINI_API_KEY in server/.env
npm start
```
