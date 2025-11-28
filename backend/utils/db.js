import fs from "fs";

const dbPath = "./db.json";

export function readDB() {
  return JSON.parse(fs.readFileSync(dbPath, "utf-8"));
}

export function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}
