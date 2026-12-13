
const express = require("express");
const gmail = require("../config/email");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        message: "Please provide your name, email and message.",
      });
    }

    const emailContent = [
      `From: First Cargo Website <${process.env.GMAIL_USER}>`,
     `To: ${process.env.GMAIL_USER}`,
      `Reply-To: ${email}`,
      `Subject: Website Contact: ${subject || "New Message"}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "New message from the First Cargo website.",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || "Not provided"}`,
      `Subject: ${subject || "Not provided"}`,
      "",
      "Message:",
      message,
    ].join("\n");

    const encodedEmail = Buffer.from(emailContent)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: encodedEmail,
      },
    });

    res.status(200).json({
      message: "Your message has been sent successfully!",
    });
  } catch (error) {
    console.error("Contact form email error:", error.message);

    res.status(500).json({
      message: "Unable to send your message right now. Please try again later.",
    });
  }
});

module.exports = router;
