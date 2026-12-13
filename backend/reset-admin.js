const bcrypt = require("bcryptjs");
const readline = require("readline");
const pool = require("./config/database");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function resetAdminPassword() {
  try {
    const email = "ykelvis24@gmail.com";

    const password = await new Promise((resolve) => {
      rl.question("Enter your new admin password: ", resolve);
    });

    if (password.length < 12) {
      console.log("Password must be at least 12 characters.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `UPDATE admins
       SET password_hash = $1
       WHERE email = $2
       RETURNING email`,
      [hashedPassword, email]
    );

    if (result.rows.length === 0) {
      console.log("Admin account not found.");
      return;
    }

    console.log("Admin password successfully reset!");

  } catch (error) {
    console.error("Password reset failed:", error.message);
  } finally {
    rl.close();
    await pool.end();
  }
}

resetAdminPassword();