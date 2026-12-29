# PrepPulsePro

Mock test platform for government exams: sectional tests, full papers, year-wise practice and live exams.

## Run on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000. The admin panel is at http://localhost:3000/admin.

## Good to know

- Questions are samples written on the exam pattern. They are not official questions.
- Admin login, live exams, results, scores and question reports are saved in MongoDB. Put its address in `.env.local` as `MONGODB_URI`, then run `npm run db:setup` once.
- `npm run db:setup` also adds the first exams, subjects and questions. It only fills empty tables, so it never changes what the admin has edited.
- Categories, exams, stages and subjects are changed in the admin panel under Exam setup. The build reads them from the database, so `MONGODB_URI` is needed there too.
- Question papers are uploaded as Excel or CSV under Question papers in the admin panel. The sheet format can be downloaded there. A paper stays a draft until it is published, and its pictures are saved in MongoDB. One file can be up to 4 MB.
- Students log in with Google. Put the key in `.env.local` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then restart the site. The redirect address of the key is `/login/google` on each address of the site. Without a key the login is hidden and every test is open.
- Run `npm run db:setup` once after adding the login. It adds the rules that keep one account for each email.
- Current affairs PDFs are saved in the `data` folder of the computer that runs the site. File storage is needed before uploading them online.
- Forgot the admin password? Run `npm run admin:reset` and create a new login.
