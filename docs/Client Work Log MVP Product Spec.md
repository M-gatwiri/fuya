# Client Work Log: MVP Product Spec

Draft v0.1 · December 17, 2026

## Overview

People who do work for clients often need to send each one a report at the end of the month, and by then it is hard to remember what was done and when. This app lets them note work as it happens, then export a clean PDF for any client and period.

**Goal for the MVP:** a user can go from noting the work to holding a finished monthly report in a few minutes, without relying on memory.

“Client Work Log” is a working name.

## Users and terms

- **User:** the person doing the work, such as a freelancer or consultant. Only the user logs in.
- **Client:** a person or company the user works for. Clients receive reports but do not use the app.
- **Work entry:** a dated note of something done for one client.
- **Report:** the entries for one client over a chosen period.

## Main flow

1. The user logs in.
2. They add one or more clients.
3. Whenever they do some work, they pick the client and write it down.
4. At month end, or any other time, they pick a client and a date range.
5. They preview the report, download the PDF and send it themselves.

## Features

### Accounts

- One account for now, with log in, log out and password reset. No public sign-up.
- A profile with name, business name, email, phone and optional logo, shown on reports.
- Records are tied to the account, so more users can be added later.

### Clients

- Add, edit, view and archive clients. Archiving hides a client but keeps its history.
- Required: client or company name.
- Optional: website, contact person, email, phone, address, private notes and the day of the month the report is due.

### Work entries

- Required: client, date (today by default, can be earlier), category (such as blog, internal linking or website update) and a description.
- Optional: title, status (done or in progress) and a private note that never appears on reports. Blog entries can also hold the page URL, target keyword and optimisations applied.
- Edit and delete entries, with a confirmation before deleting.
- Quick add from the home screen. This matters most: if logging is slow, people will stop doing it.

### History and reports

- Open a client to see a month calendar, with a dot on each day that has work.
- Click a date to see that day’s work, or add an entry for it.
- Under the calendar, list the month’s work grouped by date, newest first.
- Move between months, filter by date range or search by keyword.
- Export a period, with shortcuts for this month and last month.
- Preview, leave out individual entries, and write the executive summary and next steps.
- Download a PDF laid out as described under Report format.

## Report format

The PDF follows the monthly SEO performance report already in use (October 2026 sample for Events & Party Rentals).

| Section | Contents | Filled by |
| --- | --- | --- |
| Cover | Logo, client name, website, reporting period, prepared by, date submitted, contact details | App, from settings and client |
| Executive summary | Short account of the month’s focus | User |
| Blogs | Totals, then page URL, target keyword, optimisation and status for each | App, from blog entries |
| Internal linking | Links added, pages receiving links, anchor text strategy, orphan pages found and fixed | User enters figures |
| Other work | Website updates and other tasks | App, from other entries |
| Recommendations and next steps | Action items for the coming month | User |

Empty sections are left out. Other kinds of report can have different categories and sections later.

## Screens

| Screen | What it does |
| --- | --- |
| Log in | Access to the account |
| Home | Quick add, recent entries and reports due soon |
| Clients | List, search and add clients |
| Client detail | Client information, work calendar and entry list |
| Report builder | Pick dates, preview and export |
| Settings | Business details and logo |

## Data model

| Record | Main fields | Belongs to |
| --- | --- | --- |
| User | name, email, password, business name, phone, logo | None |
| Client | name, website, contact person, email, phone, address, notes, report day, archived | User |
| Work entry | date, category, title, description, status, URL, keyword, optimisations, private note | Client |

Entry lists and totals are generated when needed. The summary, linking figures and next steps are saved for each client and month.

## Quality requirements

- Designed for computer use first, and responsive on phones. Needs an internet connection.
- Adding an entry takes under 30 seconds.
- Passwords are stored securely and all traffic is encrypted.
- Data is backed up regularly.

## Scope

**In the MVP:** accounts, clients, work entries, history and PDF export.

**Later:**

- AI that turns rough notes into a polished summary.
- Emailing reports from the app.
- Reminders to log work and to send reports.
- Attachments such as screenshots and links.
- Time tracking and invoicing.
- Offline use and native mobile apps.
- Team accounts.

## Suggested approach

Build one responsive web app with Next.js, host it on Vercel and use Neon for the Postgres database, all on free plans while testing. Add Auth.js for log in and a PDF library for exports.

Review hosting and database choices before production, based on feedback. Vercel’s free Hobby plan is for non-commercial use, so check its terms if the app is used for business.

Before adding more features, have the user log work for a full month and send reports from it.

## Open questions

The draft assumes the answer in brackets until you decide otherwise.

1. Are all his reports about SEO, or do some clients get a different kind? (All SEO for now.)
2. Should unfinished work appear on the report? (Yes, marked as in progress.)
3. Should he be able to edit the PDF’s wording and section order? (Wording only.)
