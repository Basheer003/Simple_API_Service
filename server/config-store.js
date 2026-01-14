import { JSONFilePreset } from 'lowdb/node'

// Initialize lowdb with default data
const defaultData = {
  settings: {
    port: 3000
  },
  requests: [],
  endpoints: []
};

// Create the adapter and db instance
// We use a singleton pattern-ish by exporting the db promise or instance
// For simplicity in this script, we'll export a function to get the db.
let dbInstance;

export async function getDb() {
  if (!dbInstance) {
    dbInstance = await JSONFilePreset('db.json', defaultData);
  }
  return dbInstance;
}

export async function addRequestLog(reqInfo) {
  const db = await getDb();
  // Keep only last 100 requests to avoid huge file
  const requests = [reqInfo, ...db.data.requests].slice(0, 100);
  db.data.requests = requests;
  await db.write();
}
