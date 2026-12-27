import { createApp } from "./app.js";
import { config } from "./config.js";
import { openDatabase } from "./db.js";

const db = openDatabase(config.databasePath);
const app = await createApp(db);
const server = app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`Fit India is running on http://localhost:${config.port}`);
});

const stop = () => {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  server.closeIdleConnections();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
