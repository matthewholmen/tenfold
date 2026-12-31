# The iPhone version, and what to tidy first (Dec 30 2026, last changed Dec 31)

A plan by Claude, written overnight. Matt hasn't agreed to any of it yet, except that the iPhone version is next and that he aims to release in the next week or so.

## Short
- **Put the game as it is inside a small native app.** Don't rebuild it in Swift. All the drawing, rules and saves stay the same code, so the website and the app never drift apart.
- **It works already**: a trial app (`tools/iphone-trial/`, about 50 lines of Swift) ran in the simulator on Dec 30: Home, level 1, a move, and the save was still there after a restart. 1.6 MB.
- **Apple is the slow part, not the code.** The developer account is the one thing to start today: some people wait weeks for it. A first test on Matt's own phone doesn't need it.
- **It's a plan of its own**, apart from the clean-up. The clean-up only made the game smaller; the app can start with or without it.
- **First decide what 1.0 is.** Live is still the version of Dec 29. The new names (block, trap, rune), the redone Decay, runes, two-way blocks, Maw, Pedestal, Deadfall, Coin pouch and Loaded dice are only on dev. The app gets the live files, so what should be in it goes live first.

## Only Matt can do these
1. **Apple Developer Program**, $99 a year. No signing identity was found on this Mac, so either there's no membership or Xcode isn't signed in. Use your exact legal name; Apple says to write to them if nothing has come 24 hours after paying, and on its forum some waited weeks. *Start here.*
2. **Reserve the name** in App Store Connect. "Tenfold" may be taken; have a second choice ready ("Tenfold: Coin Sort").
3. **Try it on your own phone.** Speed, heat and battery have never been measured on one.
4. Decide: free or paid, which countries, and whether the friends' test ends before the release.
5. A support address and a page with the privacy policy (one paragraph if nothing is collected).

## Order of work

| Step | What | Who |
|---|---|---|
| 1 | Enrol, reserve the name | Matt |
| 2 | Finish the friends' test, read the sheet together, freeze what's in version 1.0 | both |
| 3 | Real Xcode project with icon and launch screen; the build copies the live files in | Claude |
| 4 | On Matt's phone: speed, battery, the top and bottom edges, saves, sound off, phone calls | Matt |
| 5 | TestFlight: Matt and family at once, the friends after Apple's short check | both |
| 6 | Screenshots, text, privacy answers, age rating, submit | both |

A week is possible only if Apple is quick with step 1 and step 4 shows no surprises. Two is safer. Steps 3 and 4 don't wait for step 1: an app can go on Matt's own phone with a free Apple account (it stops working after 7 days, then it's put on again), so speed and battery can be measured right away.

## What the app needs that the website doesn't
- **Its own letters.** The Skranji font comes from Google each time. In the app it has to be in the files (its license, OFL, allows that; the license text goes along). Better for the website too: no wait, no call to Google.
- **No tester script.** `tester.js` sends to Matt's sheet. Left in, the privacy answers have to say so. TestFlight has its own feedback button.
- **No Dev tools and no other modes**: the app must open as live does. The trial did that by itself, since it isn't opened at `/dev/`.
- **The strip at the top goes.** `#topedge` hides a blur that Safari puts there. In an app there's no blur and the strip shows as a seam under the clock. Removed in the trial: gone.
- **A second copy of the saves.** The page's storage is under one fixed address in the app, so it stays put. But people do report storage that got lost in apps like this, without a known cause, and a lost campaign is the worst thing that can happen to a player. So after every save the app also keeps a copy in its own storage, and puts it back if the page's is empty.
- **The offline copy (`sw.js`) isn't needed**: the files are in the app. An update comes through the App Store only.
- **Feeling like an app.** Apple turns down apps that are only a website in a frame (guideline 4.2). This one is a full game that works offline, which helps. Cheap extras that help more: a tap you can feel at a merge and at a boss, and the share sheet for a daily puzzle.
- **VoiceOver**: the trays are unseen buttons under the picture. Whether VoiceOver can reach them on a phone has never been tried.
- **Credits**: DM Sans and Skranji (OFL), Tabler icons (MIT).

## Saves from the website don't come along
Someone who played on the website starts fresh in the app. For the friends in the test: tell them. A code to carry a save over is possible, but not for 1.0.

## Checked on Apple's pages, Dec 30 2026
- Uploads must be built with Xcode 26 or later. This Mac has 26.6. ([Apple](https://developer.apple.com/news/upcoming-requirements/?id=04282026a))
- TestFlight: up to 100 people on your own team, up to 10,000 others by link; the first build for others is checked by Apple; a build works for 90 days. ([Apple](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/))
- Checked Dec 31: $99 a year, no promise about how long enrolling takes. ([Apple](https://developer.apple.com/help/account/membership/program-enrollment/))
- Checked Dec 31: guideline 4.2 asks for more than a repackaged website. On the forum, apps that did the same as a web page were turned down under it; a game whose files are all in the app is less at risk, not free of it. ([Apple](https://developer.apple.com/app-store/review/guidelines/))
- Checked Dec 31: a free Apple account can put your own app on your own phone from Xcode, for 7 days at a time. ([Apple](https://developer.apple.com/support/compare-memberships/))
- Not checked: how long a review takes now, and whether the name is free.

# The code: what was done and what to leave

**Done on Dec 30**, on dev since Dec 31: the plain look, light mode and the unseen second board are out; no unused names or styles are left; the page and its scripts are always of the same version. About 9% smaller. More in [history.md](history.md).

**Don't split `index.html` before the release.** It's 516 KB with the styles, the rules and the interface in one file. Three files (`style.css`, `rules.js`, `game.js`) would be nicer to work in, but players notice nothing and every test, the ship script and the offline copy have to change with it. Good first job after 1.0:
1. Rules first: they're already apart between two marks, and the sims load only them.
2. Then the styles.
3. Then the interface, by screen: Home, shop, Guide, end of a level, Dev tools.

**Leave out next, if Matt agrees** (dev only, nobody else sees them):
- Adventure, Bag, Classic, Sandbox: four old modes, spread thinly through the code. Out before the split, not before the release.
- Switches under Dev tools for things that are settled: Traps last, Three prizes, Pools, New pieces, Moves cost, and Two-way blocks once Matt has picked. Each keeps an older set of rules alive.
- Lift, Snake, Echo and the Bomb coin: only for older saves and the builder.

**Big things in the folder, not in the game**: `sketches/` is 44 MB. Four mock-ups there were already broken before the clean-up: `dark-side`, `level-walk`, `scenery-kit`, `scenery-wear`. Seven old branches hold nothing that isn't in `main`.
