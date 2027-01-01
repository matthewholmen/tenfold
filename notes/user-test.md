# The test with friends (Dec 29 2026)

One link for everyone: `https://matthewholmen.github.io/tenfold/?test`. It asks for a name once, then every step of their game becomes a row in Matt's Google Sheet. `?test=family` does the same and fills in the group. The normal link never asks and sends nothing.

**Now:** live since Dec 29 2026, connected to Matt's sheet (`SHEET`, top of `dev/tester.js`). To stop the test: empty `SHEET` and ship. Don't change the game while friends are testing, or the numbers don't compare. **Live changed on Jan 1 2027** (Matt's choice, halfway through the test): read the rows from before and after it apart.

## Set up the sheet (once, on a computer)
1. Go to https://sheets.new and name the sheet Tenfold test.
2. Extensions → Apps Script. Delete what's there, paste all of [tools/tester-sheet.gs](../tools/tester-sheet.gs), save.
3. Choose `setup` at the top and press Run. Google asks for permission: pick your account. It warns that the app isn't verified, because you just wrote it yourself: Advanced → Go to… → Allow. The sheet now has the tabs Log and People.
4. Deploy → New deployment → the cog → Web app. Execute as: **Me**. Who has access: **Anyone** (not "Anyone with a Google account"). Deploy.
5. Copy the Web app link (it ends in `/exec`). Opened in a browser it says "Tenfold is listening."

Changed the script later? Deploy → Manage deployments → pencil → New version. A new deployment would get another link.

## What's in it
- **People**: one row a person: days played, visits, minutes, how far, levels done, losses, where they last lost and the last thing they did.
- **Log**: Opened the game, Started, Level done, Lost (and why), Tried again, Kept going, Restarted, New game, Won, Finished, Opened the Guide, Left. With seconds, moves, deals and gold.
- Someone who gives up: the last rows are Lost, Left, and no Opened after it.
- Site says live, preview or dev, so your own tries are easy to leave out.

## Good to know
- No connection: rows wait on the phone and come later; the script drops rows that arrive twice (`n`).
- Another browser, or the one inside a chat app, has saves of its own: the same person asks for a name again and gets a second row.
- The sheet's link is in public code. It can only add rows, never read; at worst someone adds rubbish. Then deploy again and swap the link.
- Try it as a new player: `/dev/?live&test`. Ask for the name again: Dev tools → Test link.
- Checked with Google itself: rows arrive in about ten seconds. The rows of "Test (Claude)" can go.

## Questions to text them after a day or two
- What were you trying to do in the first minute?
- Where did you get annoyed or confused?
- Did you open it again without me asking? Why, or why not?
