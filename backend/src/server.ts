import "reflect-metadata";
import { app } from "./app.ts";
import { connectDatabase } from "./config/database.ts";
import { env } from "./config/env.ts";

async function startServer(): Promise<void> {
  await connectDatabase();

  app.listen(env.PORT, (error) => {
    if (error) throw error;
    console.log(`Service request API listening on port ${env.PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the server", error);
  process.exit(1);
});
