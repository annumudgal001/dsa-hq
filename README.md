# DSA HQ
1. Install Node 20.6+ and create a free MongoDB Atlas cluster. Add a database user, allow your IP under Network Access, copy the connection string (add /dsahq before the ?).
2. Copy .env.example to .env and fill it. JWT_SECRET: run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Use a new password.
3. Put your sheets in data/: striver.txt (copied page text), faang.tsv and pratyush.tsv (Google Sheets: File > Download > TSV).
4. `npm install`
5. `npm run seed` (once; safe to rerun, never overwrites progress). Check data/report.json.
6. `npm start`, then open http://localhost:5000 and log in. After seeding you may delete the sheet files.
