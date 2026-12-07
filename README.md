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

## Deploying

These are static files, but the live site also has **server routes** that are
not in this repo: demo sign-in, `/demo/logout`, `/signin-with-chatgpt`,
workspace saving and `/api/team-access`. Replace only these three files on
the existing host. Putting them on a plain static host by themselves
gives a page whose sign-in and online saving don't work.

`index.html` loads `app.js?v=3`. Raise that number on each release so
browsers fetch the new script.
