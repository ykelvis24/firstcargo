const pool = require("./config/database");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Enter your admin email: ", (email) => {
  rl.question("Enter your admin password: ", async (password) => {
    try {
      if (!email.trim() || password.length < 12) {
        console.log(
          "Email is required and password must be at least 12 characters.",
        );
        return;
      }

      const passwordHash = await bcrypt.hash(password, 12);

      await pool.query(
        `INSERT INTO admins (email, password_hash)
         VALUES ($1, $2)`,
        [email.trim().toLowerCase(), passwordHash],
      );

      console.log("First Cargo admin account created successfully!");
    } catch (error) {
      if (error.code === "23505") {
        console.log("An admin with this email already exists.");
      } else {
        console.error("Admin creation failed:", error.message);
      }
    } finally {
      rl.close();
      await pool.end();
    }
  });
});
