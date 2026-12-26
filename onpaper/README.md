# On Paper

A free page that turns a plain note ("ran our weekly society meetings") into a CV line and an interview answer.

Live at `https://anisanorzri.github.io/onpaper/` once this folder is on the `master` branch.

It asks six short questions (win, place, word, number, result, story). The look is a 90s wardrobe computer: the win is an outfit that says "Mis-match" until it has a strong word (jacket), a number (skirt) and a result (shoes). Everything is drawn in code, with no film images, logo or characters.

- `index.html` is the page. The opening questions are in `PROMPTS`. `engine.js` holds the wording rules: which verbs are offered, how results are phrased, and which interview question each kind of win answers.
- It uses rules, not AI. It only rearranges what the visitor typed and never adds a fact or a number.
- Lines are saved in the visitor's own browser (localStorage). Nothing they type is sent anywhere, so there is also no list of users or emails. Fonts load from Google Fonts.
- The society and café lines shown before the first entry are made-up examples, labelled on the page.

To add a word: put what people type in `T` and the CV verbs to offer in `G`, both at the top of `engine.js`.
