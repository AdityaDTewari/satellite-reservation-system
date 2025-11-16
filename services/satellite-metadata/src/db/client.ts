import dotenv from "dotenv";
dotenv.config(); // loads the .env file

import { Pool } from "pg";

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
}); // pool manages db connections for performance

export default pool; // export to be able to use anywhere

