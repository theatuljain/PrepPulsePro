// Removes only the admin login. Live exams and results are kept.
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
await client.db().collection("admin").deleteOne({ _id: "admin" });
await client.close();
console.log("Admin login removed. Open /admin now to create a new ID and password.");
