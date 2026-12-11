# NexNote — Your AI Notebook

> Ask a question. NexNote explains it and writes a structured answer in your digital notebook.

See [Contributing](CONTRIBUTING.md) for local setup, feature branches, and pull requests.

**Tagline:** Ask. Learn. Write.

---

## Features

- 📐 **KaTeX Math** — Properly typeset equations, integrals, matrices, derivations
- 🎨 **SVG Diagrams** — Accurate labelled diagrams (chloroplast, circuits, and more)
- 💻 **Code Blocks** — Syntax-highlighted code with copy button and line numbers
- 📊 **Tables & Comparisons** — Structured data rendering
- 🎯 **Exam Mode** — 1-mark, 5-mark, detailed, concept, step-by-step answer styles
- 🗂 **Flashcards** — Auto-generated from notebook definitions
- 📅 **Study Planner** — Plan your study sessions
- 📷 **Image Input** — Upload a photo of a question for AI solving
- 💾 **localStorage Persistence** — Pages survive browser refresh
- 🖨 **Print / PDF Export** — Clean print stylesheet
- 📱 **Mobile-first** — Bottom navigation on mobile
- 🔒 **Secure** — API keys never exposed to client code
- 🚀 **Demo Mode** — Works without an API key with rich sample answers

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| Math | KaTeX |
| Code highlighting | react-syntax-highlighter |
| AI | Groq (server-side only; separate text and vision models) |
| Validation | Zod |
| Icons | Lucide React |
| Storage | localStorage (swappable to Supabase) |
| Deployment | Vercel |

---

## Architecture

```
src/
  app/
    page.tsx          ← Landing page
    app/page.tsx      ← Main application
    api/generate/     ← AI generation API route (server-only)
    globals.css       ← Design system

  components/
    layout/           ← Sidebar, TopBar, RightPanel
    notebook/         ← NotebookPage, BlockRenderer, individual blocks
    diagrams/         ← SVG diagram components
    views/            ← Home, Flashcards, Planner, ImageAsk, Syllabus
    ai/               ← GenerationLoader

  lib/
    ai/               ← provider.ts, anthropic.ts, demo.ts, prompts.ts
    storage/          ← localStorage.ts (swappable interface)
    validation/       ← Zod schemas
    subjects.ts       ← Subject detection & metadata

  types/
    notebook.ts       ← All notebook types
    ai.ts             ← AI request/response types
```

---

## Local Setup

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd nexnote

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .envgroq
# Edit .envgroq and add your GROQ_API_KEY

# 4. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page.
Open [http://localhost:3000/app](http://localhost:3000/app) for the notebook app.

On Windows PowerShell, use `Copy-Item .env.example .envgroq` instead of `cp`.
Use plain `NAME=value` entries in `.envgroq`, without the Windows `set` command.
Restart the server after changing this file. It is ignored by Git and loaded only
on the server by `next.config.ts`.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `AI_PROVIDER` | Optional | Defaults to `groq`. |
| `GROQ_API_KEY` | Yes, for Groq | Groq API key, stored locally in `.envgroq`. |
| `GROQ_MODEL` | Optional | Text model; defaults to `openai/gpt-oss-120b`. |
| `GROQ_VISION_MODEL` | Optional | Image model; defaults to `qwen/qwen3.8-27b`. |
| `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY` | Optional | Keys for providers explicitly selected in Settings. |

**Never** use `NEXT_PUBLIC_` prefix for API keys.

---

## Development Commands

```bash
npm run dev       # Start development server
npm run build     # Production build
npm run start     # Start production server
npm run lint      # ESLint
npm run typecheck # TypeScript type checking
```

---

## Vercel Deployment

1. Push to GitHub
2. Connect repo to Vercel
3. Add `AI_PROVIDER=groq` and `GROQ_API_KEY` in Vercel project settings → Environment Variables. Optionally set `GROQ_MODEL` and `GROQ_VISION_MODEL`.
4. Deploy

Configure deployment environment variables directly; the ignored `.envgroq` file
is not pushed to Git. Missing credentials and Groq API failures return an error.

---

## AI Provider Configuration

The AI layer is abstracted in `src/lib/ai/provider.ts`. Groq is the default,
using its OpenAI-compatible endpoint through `src/lib/ai/openai.ts`. Image
questions use the configured vision model and include the uploaded image.
The notebook engine asks the selected model for a question-specific answer, then
validates its structure. Detailed modes and answers with visuals can receive a
second review when time and provider limits allow. Direct numeric equations can
be checked locally. Custom diagrams are drawn from validated shapes and labels.
Live provider errors are shown in the app. Sample answers are available through
the explicit demo action.
Groq text generation can retry with its Qwen model when the primary GPT-OSS
model reaches its rate limit or returns an unusable answer.

Settings can explicitly select Groq, OpenAI, Gemini, or Anthropic. Groq uses the
server key from `.envgroq`; it does not require a key in the browser. Legacy
Ollama/autonomous preferences resolve to the configured server provider.

---

## Demo Mode

The app's explicit demo action serves sample answers for:
- **Mathematics** — Quadratic equation with step-by-step KaTeX
- **Physics** — Kirchhoff's Laws with circuit diagram
- **Biology** — Photosynthesis with chloroplast SVG
- **Computer Science** — Binary search with code + complexity

Demo answers are clearly marked with a "Demo Mode" badge.
Groq failures never silently substitute a demo answer.

---

## NexScript handwriting

Open **Handwriting** (the pen icon) in the notebook toolbar. Pick typed mode, one of the six handwriting presets, or a personal font. Ink, size, and line spacing update the page immediately. **Save preferences** stores the writing settings for the current page. Saving from a blank page sets the defaults for new answers.

Open **Page layout** in the toolbar to choose Cream, White, Sand, Mist, or Sage paper and pair it with a pen color. For a practical notebook look, choose **White**, **Black** or **Blue**, and **Ruled** with the notebook margin on. Apply the layout to an existing page, or open a blank page to set the default for new pages. The paper and ink carry through to PNG and print/PDF. Guides follow the text baseline in questions, paragraphs, and lists.

- **Import a font** accepts TTF and OTF files up to 5 MB. Give the profile a name and confirm you have permission to use the font.
- **Upload handwriting sample** accepts a JPG, PNG, or scanned PDF of handwriting you already have. Click **Choose photo or PDF**, allow local processing, and click **Analyze handwriting**. NexScript corrects modest page tilt and uneven lighting, compares recognition passes, and estimates letter size per line so titles and body text can share one font. Review the characters marked **Check** and select alternate shapes where available. You can analyze another page of a PDF or add letters manually. Check **Use this handwriting for future answers** to apply the font when saving, or activate a saved font later from the **Handwriting library**. The sample stays in memory in your browser. The resulting font is saved to the database. Existing NexScript fonts use corrected size and baseline metrics when loaded. Separate letters generally give higher fidelity. Connected cursive often needs review, and missing characters use a fallback.
- **Create from handwriting** downloads a printable A4 grid. Fill one character per box with a dark pen and photograph the whole sheet under even lighting. After consenting, upload a JPG or PNG up to 15 MB. Align the four black squares and review the extracted cells. Individual glyphs can be cropped, adjusted, replaced or excluded. Preview the editable sample before saving the OTF profile.
- **Tools → Export PDF** opens the browser print dialog. Select **Save as PDF**. The browser prints the selected font, ink and paper pattern and normally embeds selectable text. Font files with embedding restrictions or particular browser print engines can limit embedding or selection.

The notebook keeps its structured, editable blocks. KaTeX and code retain their own typography. NexScript processes the source photo in the browser with Canvas, adaptive thresholding and perspective correction. ImageTracerJS smooths glyph outlines, with pixel boundaries retained when smoothing would merge strokes or remove holes. OpenType.js writes the resulting outlines into an OTF. Source images are discarded when the wizard finishes or closes. NexScript uses a guided template, and the wizard asks users to leave out signatures. Missing characters use a fallback. The generated font reflects the submitted glyph shapes and spacing, and does not learn ligatures or reproduce handwriting from arbitrary photographs.

### Local handwriting database

Run NexNote with Node.js 22.13 or newer for the built-in SQLite driver. The app creates `.nexnote-data/handwriting.sqlite` when the handwriting library is first accessed. Set `NEXNOTE_HANDWRITING_DB_PATH` to use a different writable path. Back up the database using a SQLite backup tool or copy it while the app is stopped. The database holds font files, profile names, supported characters and the optional default for future answers. An HTTP-only cookie identifies the browser's private library. Keep using the same browser profile and localhost address to reach it. Clearing the cookie removes that browser's access to its local library. Save fonts to the optional private Supabase account if you need access across devices. Existing IndexedDB profiles are moved into the database when you open the app.

### Optional private Supabase storage

Hosted Vercel deployments use private Supabase storage for fonts. Local installs can also use a private account. To enable it:

1. Apply [the handwriting migration](supabase/migrations/20261207000000_handwriting_profiles.sql) to your Supabase project. It creates the profile table and the private `handwriting-fonts` bucket. Row-level security restricts table rows and file paths to the signed-in owner. [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)
2. Enable email authentication and put the `{{ .Token }}` placeholder in the relevant Supabase sign-in email template so it sends an email code. [Supabase email OTP setup](https://supabase.com/docs/reference/javascript/auth-signinwithotp)
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`, then rebuild or restart your local dev server. For Vercel, set both values in the target environment before building an updated deployment. Use a publishable key. [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)
4. In **Handwriting → Personal handwriting → Private font account**, sign in with the code and choose **Save new fonts to my private account** before importing or creating a font. Cloud storage receives the font file and its character metadata. The notebook pages and their preferences remain in their original browser storage.

### Verification

Run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`. Tests cover character coverage, projective mapping, noise cleanup, detached strokes and counter winding, baseline handling, OTF round-trip, and invalid font files. For a browser smoke test, style a notebook, reload it, import a font, run through the template wizard, and export with **Tools → Export PDF**. Check that the printed page keeps its font and paper and that the answer text can be selected.

## Known Limitations

- Flashcard flip animation requires CSS `backface-visibility` support
- Math rendering is client-side (KaTeX loads dynamically)
- Mermaid flowcharts use a simple text renderer (full Mermaid planned for v2)
- Storage is localStorage only — pages are device-specific (Supabase in v2)

---

## Roadmap

### v2
- Supabase authentication + cloud notebooks
- PDF/DOCX RAG (syllabus-aware answers)
- Handwriting recognition
- Voice input
- Full Mermaid diagram rendering

### v3
- Personalized learning profile
- Spaced repetition flashcards
- Adaptive practice tests
- University-specific curricula
- Collaborative notebooks

---

## License

MIT
