const express = require("express");
const transporter = require("../config/email");

const router = express.Router();

// RECEIVE AND SEND CONTACT FORM MESSAGES
router.post("/", async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            subject,
            message
        } = req.body;

        // Validate required fields
        if (!name || !email || !message) {
            return res.status(400).json({
                message: "Please provide your name, email and message."
            });
        }

        // Send email
        await transporter.sendMail({
            from: {
                name: "First Cargo Website",
                address: process.env.GMAIL_USER
            },

            to: "ykelvis01@gmail.com",

            replyTo: email,

            subject: `Website Contact: ${subject || "New Message"}`,

            text: `
New message from the First Cargo website.

Name: ${name}
Email: ${email}
Phone: ${phone || "Not provided"}
Subject: ${subject || "Not provided"}

Message:
${message}
            `
        });

        res.status(200).json({
            message: "Your message has been sent successfully!"
        });

    } catch (error) {
        console.error("Contact form email error:", error.message);

        res.status(500).json({
            message: "Unable to send your message right now. Please try again later."
        });
    }
});

module.exports = router;