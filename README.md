# Staff Salary Dashboard (read-only, mobile friendly)

One static page (`public/index.html`) + one tiny function (`api/data.js`).
No database. All data comes from `data/payroll.json`, which your PC updates and pushes to GitHub.

## One-time setup
1. Create a **private** GitHub repo (e.g. `salary-dashboard`) and push this folder to it.
2. Clone the repo on your office PC (e.g. `C:\Salary_Dashboard_Vercel`) and put that path in the
   local software's `.env` as `DASHBOARD_REPO_PATH`.
   Make sure `git push` works there without asking for a password (Git Credential Manager / token).
3. On vercel.com: **Add New -> Project -> import the repo**. No build settings needed.
4. Vercel -> Project -> **Settings -> Environment Variables**: add `DASHBOARD_PASSCODE` = the access code
   you will give to your client. Redeploy once.
5. Open the Vercel URL on the phone, enter the code. You will see sample data until the first real publish.

## Monthly routine (on your PC)
Calculate salary -> click **Publish to Dashboard** (or set `AUTO_PUBLISH=true`).
GitHub gets a new commit, Vercel redeploys in about a minute.

## Tabs
- **Salary**: pay and attendance for the last 5 months, with filters and sorting.
- **Sales**: soup/salad sales, sales and sweets per employee, commission summary.
- **Attendance**: pick From and To dates (or a quick range) to see every employee's attendance %, with Download Excel (CSV) and Save as PDF. Filled by the software on every publish.

## Privacy
- Keep the GitHub repo private.
- `payroll.json` is stored in `/data`, not `/public`, so it is only served through `/api/data` with the access code.
- Bank details are never exported. Only names, attendance and salary amounts are.
- The access code is a simple shared password. Change it in Vercel any time (then redeploy).

## Slip links
`/s/<token>` opens ONE employee's salary slip PDF (files in `slips/`, written by the salary software when `SLIP_LINKS=true`).
Tokens are unguessable and not listed anywhere; each PDF is also password-protected (last digits of the employee's mobile).
Keep the GitHub repo private and never share the dashboard access code with employees.
