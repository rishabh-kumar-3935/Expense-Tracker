import dotenv from "dotenv";
import app from "./app.js";
import { testConnection, ensureSchema } from "./db/mysql.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  try {
    await testConnection();
    await ensureSchema();
  } catch (err) {
    
    console.error(err);
  }
});