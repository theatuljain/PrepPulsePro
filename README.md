# PrepPulsePro

Mock test platform for SSC exams: sectional tests, full papers, year-wise practice and live exams.

## Run on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000. The admin panel is at http://localhost:3000/admin.

## Good to know

- Questions are samples written on the SSC pattern. They are not official SSC questions.
- Admin login, live exams and results are saved in `data/db.json` on the computer that runs the site. A database is needed before hosting it online.
- Forgot the admin password? Run `npm run admin:reset` and create a new login.
