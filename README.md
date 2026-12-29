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
- Admin login, live exams, results, scores and question reports are saved in MongoDB. Put its address in `.env.local` as `MONGODB_URI`, then run `npm run db:setup` once.
- Current affairs PDFs are saved in the `data` folder of the computer that runs the site. File storage is needed before uploading them online.
- Forgot the admin password? Run `npm run admin:reset` and create a new login.
