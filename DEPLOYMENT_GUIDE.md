# Deployment guide: GitHub + Vercel + your laptop

## What you are setting up
| Piece | Where it runs | Who can open it |
|---|---|---|
| **Salary software** (calculations, PDFs) | Your laptop | Only you (admin login), also from your phone on the same Wi-Fi |
| **Dashboard** (this folder) | Vercel (online) | Anyone who has the web address **and** the access code |
| **Salary slip link** | Vercel (online) | Only the employee who received that private link (and the PDF password) |

The website address itself opens for everyone, but the salary data stays locked behind the access code, and every slip
can only be opened with its own private link. Do not make the data public.

---
## Step 1: Prepare folders (one time)
1. Extract both zips. Put them in short, simple folders:
   - `C:\Salary_Software_Local`  (the software; contains `app.py`)
   - `C:\Salary_Dashboard_Vercel`  (the dashboard; contains `api`, `public`, `data`, `vercel.json`)
2. Open each folder and check you can see those files directly (not another folder with the same name inside).

## Step 2: Put the dashboard on GitHub (private)
1. Sign in at github.com. Click **New repository**. Name: `Salary-dashboard`. Choose **Private**.
   Do **not** tick "Add a README" or any other box. Click **Create repository**.
2. Open PowerShell and run (change the address to your own repository):
```powershell
cd C:\Salary_Dashboard_Vercel
git init
git add .
git commit -m "Initial dashboard"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/Salary-dashboard.git
git push -u origin main
```
3. A browser window asks you to sign in to GitHub the first time. Approve it.
4. Refresh the repository page. You should see `api`, `public`, `data`, `vercel.json`.

If Git says *"Please tell me who you are"*: run `git config --global user.name "Your Name"` and
`git config --global user.email "you@example.com"`, then repeat the `git commit` and `git push` lines.

If the push is **rejected** because the repository already has a README: this is a brand-new repository, so it is safe to run
`git push -u origin main --force`.

If it says *remote origin already exists*: run `git remote set-url origin https://github.com/YOUR-NAME/Salary-dashboard.git` and push again.

## Step 3: Deploy on Vercel
1. Go to vercel.com and sign up with **Continue with GitHub**.
2. Click **Add New... > Project**. If asked, allow Vercel to see your `Salary-dashboard` repository.
3. Click **Import** next to `Salary-dashboard`.
4. On the settings screen leave everything as it is: Framework Preset **Other**, Root Directory `./`, no build command.
5. Open **Environment Variables** and add:
   - Name: `DASHBOARD_PASSCODE`
   - Value: a long access code only you and your client know (12 or more characters, letters and numbers).
6. Click **Deploy**. Wait about a minute. You get an address like `https://salary-dashboard-xxxx.vercel.app`.
7. Open it on your phone. You should see the access code box. Enter the code. You see sample data with a yellow banner.

If you add or change `DASHBOARD_PASSCODE` after deploying: **Deployments > the latest one > ... > Redeploy**.

## Step 4: Make sure employees can open their links (important)
Vercel can put its own login screen in front of a project. If opening your address shows a **Vercel login page** (or an
"authentication required" message), employees will not be able to open their slips:
**Project > Settings > Deployment Protection**, and set protection to **Disabled** for production (or only for Preview). Save.
Test the address in a private/incognito window.

## Step 5: Connect the software on your laptop
1. Open `C:\Salary_Software_Local\.env` in Notepad and set:
```
DB_PASSWORD=your MySQL password
BUSINESS_NAME=Your restaurant name
DASHBOARD_REPO_PATH=C:\Salary_Dashboard_Vercel
DASHBOARD_GIT_PUSH=true
DASHBOARD_URL=https://salary-dashboard-xxxx.vercel.app
SLIP_LINKS=true
```
   (use your real Vercel address, with no slash at the end)
2. Double-click `start.bat` (first time: it installs things and asks you to choose the admin password).
3. Open `http://localhost:8989`, log in, and click **System Check**. Fix every red item it shows. Green means ready.

## Step 6: Every month
1. **Salary Result**: choose the month, **Calculate**, check, mark employees **Paid** when you pay them.
2. Click **Publish to Dashboard**. The software saves the data and the slips and pushes them to GitHub. Vercel updates in about a minute.
3. Open **Salary Slips**, choose the month. For each employee tap **WhatsApp** (it opens that employee's chat with their private
   link already typed), tap Send, then tap **Mark as sent**.
4. The employee taps the link, taps **Download salary slip (PDF)**, and opens it with the password:
   the last 4 digits of their registered mobile number.

Publish again whenever you recalculate or change a payment status, so the dashboard and links are up to date.

## First test (do this before sending to staff)
1. Put your own mobile number on one test employee in Employee Master.
2. Calculate a month, Publish, wait one minute.
3. Send that employee's slip to yourself from **Salary Slips**.
4. On your phone open the link from WhatsApp, download the PDF, open it with the 4-digit password.
5. Change one character in the link: you must get "Link not available".

## Updating the code later
Copy the new files over the old ones (keep your `.env` and the `data` and `slips` folders), then:
```powershell
cd C:\Salary_Dashboard_Vercel
git add .
git commit -m "Update"
git push
```

## Security checklist
- GitHub repository is **Private**. `.env` is never uploaded (it is in `.gitignore`).
- Give the access code only to the people who should see everyone's salary. Never give it to employees.
- Employees only get their own private link and the password hint.
- Change `DASHBOARD_PASSCODE` in Vercel (and redeploy) if it is ever shared by mistake.
- Slip links stop working after 3 months (`SLIP_KEEP_MONTHS`).

## Vercel's free plan and business use
Vercel's free **Hobby** plan is limited to personal, non-commercial use; business use needs a paid plan (Pro). A payroll
dashboard for a business is business use, so check Vercel's current terms before relying on the free plan. If that is a
problem, the dashboard can be moved to another host; ask for a port.

## Problems
| You see | Do this |
|---|---|
| Software: "Dashboard folder not found" | Fix `DASHBOARD_REPO_PATH` in `.env`, restart the software, check **System Check** |
| Publish says "Git push skipped" | The folder is not a Git repository yet (Step 2), or `DASHBOARD_GIT_PUSH` is not `true` |
| Publish says "git push failed" | Run `git push` yourself in the dashboard folder and read the message (usually a sign-in) |
| Dashboard says "Wrong access code" | The code in Vercel differs from what you typed; fix it and **Redeploy** |
| Dashboard says "No data published yet" | Publish a month from the software, wait a minute |
| Employee link says "Link not available" | Publish that month again, or the link is older than 3 months |
| Employee sees a Vercel login page | Step 4 (Deployment Protection) |
| PDF asks for a password | Last 4 digits of the employee's registered mobile number |
