import { app } from "./app.ts";

const port = Number(process.env.PORT ?? 4000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Service request API listening on port ${port}`);
});
