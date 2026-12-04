# Genesis-Parent-Portal-Conference-Detector
A lightweight browser userscript that automatically monitors the **Genesis Parent Portal** (`parents.edison.k12.nj.us`) for open parent-teacher conference time slots and alerts you the moment a spot becomes available.

## How It Works
Instead of repeatedly refreshing a static page, this bot simulates normal navigation so session states stay fresh:
1. Opens your **Conferences** list page.
2. Automatically clicks into each scheduled conference event link (`calendarEvent`).
3. Scans the page to check if the *"No available conferences have been found"* message is still present.
4. Loops back to the list and repeats at a configurable interval (default: **30 seconds**).
5. **When a slot opens:** The bot immediately stops navigating, stays on the booking page, turns the status widget green, updates the browser tab title, plays an audio alert, and triggers a desktop notification.

## Features
- **Hands-Free Sweeping:** Automatically cycles through all listed conference events for the active student ID.
- **Customizable Pacing:** Choose between `5s`, `10s`, `15s`, `30s` (default), or `60s` intervals between page steps.
- **Multi-Alert System:** Visual status badge, tab title change, Web Audio API chime, and browser push notifications.
- **Persistent State:** Remembers active/paused status, cycle count, and event rotation index across page reloads via `sessionStorage`.
- **Year-to-Year Reusable:** Dynamically reads the `studentid` and event links from the page URL, requiring no code edits for future school years.

## Installation & Setup
1. Install a userscript manager extension in your browser, such as [Tampermonkey](https://tampermonkey.net) or [Violentmonkey](https://github.io).
2. Open the extension dashboard and create a **New Script**.
3. Copy and paste the contents of the `.user.js` file into the editor and save (`Ctrl+S` / `Cmd+S`).
4. Log in to the Genesis Parent Portal and navigate to **Student Data > Conferences > Conferences**.
5. The floating control panel will appear in the bottom-right corner and begin checking automatically.

## Controls
- **Step Dropdown:** Adjust the delay between page navigations.
- **Start / Stop Bot:** Pause or resume automated sweeping.
- **Check Now:** Manually scan the current page without navigating.
- **Test Sound:** Preview the alert chime and unlock browser audio permissions.
- **Go to List:** Jump directly back to the main Conferences overview page.
- **Hide:** Stop the bot and dismiss the floating UI widget.

## Disclaimer
This tool is intended for personal convenience to assist parents in booking school conference slots. Keep polling intervals reasonable (30s+ recommended) to avoid rate-limiting or session timeouts.
