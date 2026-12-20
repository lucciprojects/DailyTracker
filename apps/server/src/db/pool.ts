// Single MySQL connection pool shared by all repositories.

import mysql from "mysql2/promise";
import { env } from "../config/env.js";

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  // Local Linuxbrew MySQL uses caching_sha2_password without TLS. Fine for localhost dev.
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
});
