# TLC1/QYY7 ZoneRa

One Tampermonkey script for the TLC1 and QYY7 floor teams.
Built by **Justice Menyah (jmenyah)**.

> **Internal use only.** It works on internal Amazon sites (FCLM, Zone RA, Rodeo, SSP) and only for people signed in with Midway.

**Version:** 2.0.0
**File to install:** `TLC1_QYY7_ZoneRa.user.js` (the only script)

## What it does

| Where | What you get |
|---|---|
| **FCLM, Rodeo, SSP, Inbound Hub** | Dashboard: Flow charts, IB/OB rates, top performers, daily plan, EOS report, weekly plan upload |
| **Zone RA** (`zone-ra.amazon.dev/roster/*`) | Move an AA to another path in one step, rate under each AA photo, top 3 per path, shift goal by volume, goal per AA by headcount |

## Install (one time)

1. Install **Tampermonkey** in Chrome, Edge or Firefox.
2. Open this link and click **Install**:
   https://raw.githubusercontent.com/justicemenyah/TLC1-QYY7-ZoneRa/main/TLC1_QYY7_ZoneRa.user.js
3. If Tampermonkey asks to connect to a site (FCLM, Zone RA, GitHub), click **Always allow**.
4. If you have an older version of this script (**TLC1 / QYY7 Command Center** by Justice Menyah, or **ZoneRa Quick Move**), delete it (Tampermonkey → Dashboard → 🗑). Otherwise you will see two dashboards.

## Updates

- When a new version is ready, a **green flashing ⬆ v2.x.x** button shows the new version. Click it, then click **Update** in Tampermonkey.
- Or: Tampermonkey → Dashboard → Utilities → **Check for userscript updates**.
- Your settings, goals and weekly plan stay after an update.

## Weekly plan

Upload the weekly plan PDF (LP_Wxx.pdf) **once a week**, in the dashboard or in the 📅 Plan tab on Zone RA. Both use the same saved plan, and it picks the current day or night shift by itself.

## Zone RA: how to use

1. Open any Zone RA roster page (Sort, OB Dock, Receive and Prep, Stow, ICQA, Pick, Learning).
2. Click the blue **⇄** on an AA card. A small window opens next to your mouse.
3. Type part of the path name (for example `linea1`), pick the path, then click **Move** (or double-click the path).
4. The script removes the AA from the old path and adds them to the new one. If adding fails, it puts the AA back.
5. **📜 Log** tab: every move, with **Undo**.

**Goal per AA** = volume goal from the weekly plan ÷ (shift hours without breaks × AAs staffed now).
More AAs → lower goal per AA. Fewer AAs → higher goal per AA.

**Colors:** green ≥ 95%, yellow ≥ 85%, red < 85%.

## How to make a change

1. Edit `TLC1_QYY7_ZoneRa.user.js` in GitHub (✏️ **Edit**).
2. Raise `// @version` near the top (for example 2.0.0 → 2.0.1). If the number does not go up, nobody gets the update.
3. Add a line to **Changes** below.
4. Click **Commit changes**.

## Changes

- **2.0.0** - New name: **TLC1/QYY7 ZoneRa** (file `TLC1_QYY7_ZoneRa.user.js`). One script for the dashboard and the Zone RA tools, one update. Shared weekly plan. Green flashing ⬆ update button.
- **Before 2.0.0** - Dashboard (FCLM, Rodeo, SSP) and Zone RA tools were two separate scripts: one-step move, rates under each AA, path goals, weekly plan upload, goal per AA by headcount, round icon, update check.
