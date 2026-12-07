# TLC1 / QYY7 Tampermonkey Tools

Tools for the TLC1 and QYY7 floor teams. Built by **Justice Menyah (jmenyah)**.

> **Internal use only.** These scripts work on internal Amazon sites (FCLM, Zone RA, Rodeo, SSP).
> They only run for people who are signed in with Midway. Keep this repository **private**.

| Script | Where it runs | What it does | Version |
|---|---|---|---|
| **TLC1 / QYY7 Command Center** | FCLM, Rodeo, SSP, Inbound Hub | One dashboard: Flow charts, IB/OB rates, top performers, daily plan, EOS report, weekly plan upload | 1.73.1 |
| **TLC1/QYY7 ZoneRa** | zone-ra.amazon.dev/roster/* | Move an AA from one path to another in one step, rates under each AA picture, top 3 per path, shift goal by volume, goal per AA by headcount | 1.5.2 |

## Install (one time)

1. Install **Tampermonkey** in your browser (Chrome, Edge or Firefox).
2. Open the link below for the script you want.
3. Tampermonkey opens an install page. Click **Install**.
4. The first time, Tampermonkey asks for permission to connect to `fclm-portal.amazon.com` (and other sites). Click **Always allow**.

Install links (you must be signed in to GitHub and have access to this private repo):

- Command Center: `TLC1_QYY7_Command_Center.user.js` -> open the file in GitHub and click **Raw**
- TLC1/QYY7 ZoneRa: `TLC1_QYY7_ZoneRa.user.js` -> open the file in GitHub and click **Raw**

## Updates

- Each script has `@updateURL` / `@downloadURL` pointing to the file in this repo.
- To check now: Tampermonkey -> **Dashboard** -> **Utilities** -> **Check for userscript updates**.
- Tampermonkey only updates when the `@version` number in the file goes up.
- **Private repo:** automatic updates need a link that works without signing in. If updates fail, reinstall from the **Raw** link.

## TLC1/QYY7 ZoneRa: how to use

1. Open any Zone RA roster page (Sort, OB Dock, Receive and Prep, Stow, ICQA, Pick, Learning).
2. Click the blue **⇄** on an AA card. A small window opens next to your mouse.
3. Type part of the path name (for example `linea1`), pick the path, then click **Move** (or double-click the path).
4. The script removes the AA from the old path and adds them to the new one. If adding fails, it puts the AA back.
5. **📅 Plan** tab: upload the weekly plan PDF (LP_Wxx.pdf) once a week. The goals for every day and night shift are saved.
6. **📜 Log** tab: every move, with **Undo**.

**Goal per AA:** volume goal from the weekly plan / (shift hours without breaks x AAs staffed now).
More AAs -> lower goal per AA. Fewer AAs -> higher goal per AA.

Colors: green >= 95%, yellow >= 85%, red < 85%.

## Rules for changes

1. Change the code.
2. Raise `@version` (for example 1.5.0 -> 1.5.1) - otherwise nobody gets the update.
3. Add a line to `CHANGELOG.md`.
4. Commit and push to `main`.

## Support

Open an issue in this repo or message jmenyah on Slack.
