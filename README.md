# CRM workspace (front end)

Front-end files for the CRM workspace app.

| File | What it is |
|---|---|
| `index.html` | The workspace page (served at `/demo/workspace`) |
| `app.js` | All app logic |
| `app.css` | Styles |

## Changes in this version

**Bug fixes**
- Global search works again (the search box shared the id `search` with an SVG icon).
- Duplicate emails are blocked for contacts and leads.
- Negative values are rejected for Annual Revenue, No. of Employees, Amount and Duration.
- Sorting by name uses the full name, not the last name.
- "Filter Companys" label fixed.

**New features**
- New workspaces start with a Sales Pipeline and a default owner.
- Notes on every record, plus related deals, contacts and activities.
- Amounts shown as currency on record pages.
- Call fields (type, start time, duration, result) and event fields (start/end time, location, participants).
- Filters for every field in every module.
- Bulk Mass update and Change owner.
- A distinct List View.
- **Email, Call and WhatsApp** buttons on leads and contacts. They open your mail app,
  phone dialler or WhatsApp with the message ready, and log it on the record.
- **Workflow automation** (Settings > Automation): when a lead, contact or deal is
  created or edited, and optionally a field equals a value, create a follow-up task,
  set a field, or assign an owner.
- **Desktop reminder alerts** for due and overdue activities (turn on in Notifications).
- **More reports** on the Overview dashboard: open pipeline value, won revenue,
  win rate, leads by source and status, activities due this week.

## Not included (needs a server or paid services)
- Sending email from the CRM itself or syncing an inbox (needs a mail service).
- In-app calling and WhatsApp Business API (needs a telephony/WhatsApp provider).
- Real-time team sync, role-based security and integrations (needs a backend).
- Native mobile apps.

## Deploying

These are static files, but the live site also has **server routes** that are
not in this repo: demo sign-in, `/demo/logout`, `/signin-with-chatgpt`,
workspace saving and `/api/team-access`. Replace only these three files on
the existing host. Putting them on a plain static host by themselves
gives a page whose sign-in and online saving don't work.

`index.html` loads `app.js?v=4`. Raise that number on each release so
browsers fetch the new script.

## Update 3: scoring, personas, 360° timeline, parent-child, user status

- **Lead scoring and personas** (Settings → Lead Scoring): rules add or subtract points based on field values. Scores run 0–100, graded Hot (70+), Warm (40–69) or Cold. A persona label is set from the first matching rule. Leads and Contacts show Score and Persona columns, and records are re-scored on save, mass update and rule changes. Automations can use Grade and Persona as conditions.
- **360° timeline** on every record page: creation, notes, emails, WhatsApp messages, calls, tasks, events and deals, newest first.
- **Parent-child links**: Companies have a Parent Company field and show their child companies. Contacts have Related Contact and Relationship fields (Parent, Guardian, Student and so on) and show links in both directions.
- **User status**: users can be edited and set to Active or Inactive. Inactive users are hidden from owner pickers and automation assignment.
- **Not included:** the web lead form needs a public server endpoint, and the current host has none (`/api/leads` returns 404). Scraping and silent IP tracking were left out for legal and privacy reasons (DPDP Act/GDPR).
