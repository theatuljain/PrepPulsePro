// Removes only the admin login. Live exams and results are kept.
import { readFileSync, writeFileSync } from "node:fs";

const file = new URL("../data/db.json", import.meta.url);
const db = JSON.parse(readFileSync(file, "utf8"));
db.admin = null;
writeFileSync(file, JSON.stringify(db, null, 2));
console.log("Admin login removed. Open /admin to create a new ID and password.");
