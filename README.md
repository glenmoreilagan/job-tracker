# Job Tracker

Track applications you have already sent, employer responses and the next date you need to act. The app does not send applications, emails, or background reminders.

## Open the tracker

Keep index.html, style.css and app.js together. Open **index.html** directly in a modern browser. No installation, account or internet connection is required. For a phone, serve the same files on a trusted static site and bookmark the page. You can preview locally with `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000 on that computer.

**Upgrading from the original tracker?** Open the same file path or site address in the same browser profile first. The app reads the existing `jobs` array without a migration. File URL storage varies by browser. Changing location, port, browser or device can show an empty list. Return to the original location and use **My data** to transfer a backup.

## Daily workflow

1. Choose **Add application**. Enter the company and job title. Record the date applied, contact, posting link, expected salary and remarks as needed. Use Notes for the résumé version, cover letter or response details. No documents are uploaded.
2. Pick a follow-up date and describe the next step. A next step without a date stays on the application and does not enter the schedule.
3. Tap the status on a row to change it. Tap the company to edit details and see dated activity. The chevron opens more actions, including the posting link if supplied.
4. Tap a stage count to filter, then tap it again to clear. Counts cover the full list. Search checks the employer, role, contact and next step. Newest and oldest use the application date.
5. Open **Follow-ups** for a schedule sorted earliest first. Its badge counts overdue items and items due today using your device calendar. The schedule opens on **All dates** when anything is overdue. Otherwise it opens on **Upcoming**, starting today. Tap any of the five dates to see that day and later follow-ups, or use the filter for today alone. The sort control changes the order. Tap a card’s next action to reschedule or mark the task complete. Each application has one pending follow-up. Completing it keeps the action in Activity. Changing status leaves that date intact, so you can still follow up on a rejection or an offer.

On an empty tracker, **Try sample data** opens fictional examples in memory. Tap **Sample data** or use **My data → Exit sample** before entering real applications.

## Backup and recovery

Records live in this browser's local storage, with no automatic sync. Clearing site data or leaving private browsing can erase them. Use **My data → Download JSON backup** regularly and before moving devices. Backups are plain text containing personal information. Store them privately and keep them out of the project directory.

**Restore JSON backup** validates the file and asks before replacing the entire list. It does not merge records. Save the current list first. If another tab changes your data, reload before retrying a blocked save.

## Development

The app runs from static files. The UI uses [daisyUI 5](https://daisyui.com/docs/install/) with the [Tailwind CSS 4 CLI](https://tailwindcss.com/docs/installation/tailwind-cli). Node.js and npm are only needed to develop or test. From the project folder run

```sh
npm ci
npm run build
```

Edit **ui.css** for theme tokens and layouts. The build scans **index.html** and **app.js** for component classes. Keep class names complete in templates so Tailwind can detect them. Run `npm run dev` to watch for changes while editing. This watches CSS and does not start a web server. Include the generated **style.css** with every release so the tracker works offline.

Run `npm test` with Microsoft Edge installed to rebuild and run Playwright in a temporary profile. Tests cover legacy data, mobile and desktop layouts, follow-ups, cancellation, deletion and backup restoration. PRODUCT.md describes the use case and DESIGN.md documents the interface.

## Phone preview

These examples use temporary sample records.

<img src="docs/applications.png" width="320" alt="Applications with inline status and dates"> <img src="docs/follow-ups.png" width="320" alt="Follow-ups ordered by due date">

## Desktop preview

![Follow-ups grouped by date on a wide display](docs/desktop.png)
