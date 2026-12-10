# Contributing to NexNote

## Get set up

1. Accept the GitHub collaborator invitation. Install Git and Node.js 24.
2. Clone the private repository and install the locked dependencies.

   ```sh
   git clone https://github.com/sripadraj187/nexnote.git
   cd nexnote
   npm ci
   npm run dev
   ```

3. Open [the local notebook](http://localhost:3000/app). Try a sample answer to work on the interface, paper layouts, or handwriting without an AI key.
4. To test live AI answers, copy `.env.example` to `.envgroq`, add your own Groq API key, and restart the server. In PowerShell, use `Copy-Item .env.example .envgroq`. On macOS or Linux, use `cp .env.example .envgroq`. Keep live credentials, notebook data, and personal handwriting samples out of commits, issues, and screenshots.

## Make a change

1. Agree on one issue and write down what should work when it is finished.
2. Create a branch from the latest `main`.

   ```sh
   git switch main
   git pull --ff-only
   git switch -c feat/review-this-page
   ```

3. Run the checks. For interface changes, try a sample page on desktop and mobile and reload to check saved preferences.

   ```sh
   npm test
   npm run lint
   npm run typecheck
   npm run build
   ```

4. Review `git diff`, stage the files you changed by name, and review `git diff --cached`. Commit and push your branch.

   ```sh
   git commit -m "Add a review action to notebook pages"
   git push -u origin feat/review-this-page
   ```

5. Open a pull request into `main`. Link the issue, describe the change and checks, and include screenshots for visual changes. Ask the other contributor to review before merging.

## A first contribution

- Add a **Review this page** action to a saved notebook page. Start with the definitions and takeaways the flashcards view already uses.
- Show one question at a time and reveal the answer on demand. Save missed items for another review and verify that they survive a reload.
- The notebook is in `src/app/app` and `src/components/notebook`. Flashcards are in `src/components/views/FlashcardsView.tsx`. Local persistence is in `src/lib/storage`. Read `AGENTS.md` and the relevant installed Next.js guide before changing framework code.
