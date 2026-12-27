# On Paper

A free page that turns a plain note ("ran our weekly society meetings") into a CV line and an interview answer.

Live at `https://anisanorzri.github.io/onpaper/` once this folder is on the `master` branch.

One screen at a time: one question about job hunting to get in, then the questions about the win (win, place, word, number, result), then the reveal, then the wardrobe of saved wins. The look is a 90s wardrobe computer, drawn in code with no film images, logo or characters.

## Collecting the job-hunt answers

The job-hunt question is always the first screen. **Connect the Sheet before sharing the link:** until then an answer only waits in that visitor's own browser, and reaches you only if they come back after it is connected. One-time setup, about 5 minutes:

1. Create a new Google Sheet, for example "On Paper answers". Do not reuse the Go Offscript sign-ups Sheet.
2. **Extensions → Apps Script.** Delete what is there, paste in `google-sheet-script.gs` from this folder, save.
3. **Deploy → New deployment → Web app.** Execute as: **Me**. Who has access: **Anyone**. Deploy and allow the permissions.
4. Copy the web app URL (it ends in `/exec`) into `const SHEET_URL = '';` in `index.html`.

The first answer creates two tabs: `answers` (when, worst part, in their words, where they are at, source) and `summary` (counts that update themselves).

- Each person is asked once, before they can use the tool. Picking an answer is required; the story and where they are at are optional.
- Add `?src=` to the link to see which post an answer came from, for example `/onpaper/?src=reel1`.
- To test the page, open it with `#preview` on the end. It asks every time and sends nothing.
- If you change the answer choices, change `PAINS` in both `index.html` and the script, then redeploy the script.

## How it works

- `index.html` is the page. The opening questions are in `PROMPTS`. `engine.js` holds the wording rules: which verbs are offered, how results are phrased, and which interview question each kind of win answers.
- It uses rules, not AI. It only rearranges what the visitor typed and never adds a fact or a number.
- Lines are saved in the visitor's own browser (localStorage). Only the job-hunt answer is sent, with no name or email. Fonts load from Google Fonts.

To add a word: put what people type in `T` and the CV verbs to offer in `G`, both at the top of `engine.js`.
