
const express = require("express");
const pool = require("../config/database");
const verifyAdmin = require("../middleware/verifyAdmin");

const router = express.Router();


// ==========================================
// CREATE NEW SHIPMENT (ADMIN ONLY)
// ==========================================

router.post("/", verifyAdmin, async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            tracking_number,
            sender_name,
            receiver_name,
            origin,
            destination,
            current_location,
            status,
            estimated_delivery
        } = req.body;

        if (
            !tracking_number ||
            !sender_name ||
            !receiver_name ||
            !origin ||
            !destination ||
            !current_location ||
            !status
        ) {
            return res.status(400).json({
                message: "Please fill in all required shipment fields."
            });
        }

        await client.query("BEGIN");

        // Create shipment
        const result = await client.query(
            `INSERT INTO shipments (
                tracking_number,
                sender_name,
                receiver_name,
                origin,
                destination,
                current_location,
                status,
                estimated_delivery
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [
                tracking_number.trim(),
                sender_name.trim(),
                receiver_name.trim(),
                origin.trim(),
                destination.trim(),
                current_location.trim(),
                status,
                estimated_delivery || null
            ]
        );

        const shipment = result.rows[0];

        // Create first tracking history event
        await client.query(
            `INSERT INTO shipment_updates (
                shipment_id,
                status,
                location,
                description
            )
            VALUES ($1, $2, $3, $4)`,
            [
                shipment.id,
                status,
                current_location.trim(),
                "Shipment registered successfully."
            ]
        );

        await client.query("COMMIT");

        res.status(201).json({
            message: "Shipment created successfully!",
            shipment
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Create shipment error:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "This tracking number already exists."
            });
        }

        res.status(500).json({
            message: "Unable to create shipment."
        });

    } finally {
        client.release();
    }
});


// ==========================================
// GET ALL SHIPMENTS (ADMIN ONLY)
// ==========================================

router.get("/", verifyAdmin, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM shipments
             ORDER BY created_at DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Get shipments error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve shipments."
        });
    }
});


// ==========================================
// UPDATE SHIPMENT STATUS (ADMIN ONLY)
// ==========================================

router.patch("/:id/status", verifyAdmin, async (req, res) => {
    const client = await pool.connect();

    try {
        const { id } = req.params;

        const {
            status,
            current_location,
            description
        } = req.body;

        const allowedStatuses = [
            "Shipment Created",
            "Picked Up",
            "In Transit",
            "Arrived at Facility",
            "Out for Delivery",
            "Delivered",
            "On Hold",
            "Exception"
        ];

        if (!status || !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Please provide a valid shipment status."
            });
        }

        if (!current_location || !current_location.trim()) {
            return res.status(400).json({
                message: "Current location is required."
            });
        }

        await client.query("BEGIN");

        // Update shipment information
        const result = await client.query(
            `UPDATE shipments
             SET status = $1,
                 current_location = $2,
                 updated_at = NOW()
             WHERE id = $3
             RETURNING *`,
            [
                status,
                current_location.trim(),
                id
            ]
        );

        if (result.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Shipment not found."
            });
        }

        const shipment = result.rows[0];

        // Save the new tracking timeline event
        await client.query(
            `INSERT INTO shipment_updates (
                shipment_id,
                status,
                location,
                description
            )
            VALUES ($1, $2, $3, $4)`,
            [
                shipment.id,
                status,
                current_location.trim(),
                description?.trim() || `Shipment status updated to ${status}.`
            ]
        );

        await client.query("COMMIT");

        res.json({
            message: "Shipment status updated successfully!",
            shipment
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Update shipment error:", error.message);

        res.status(500).json({
            message: "Unable to update shipment status."
        });

    } finally {
        client.release();
    }
});

// ==========================================
// PUBLIC TRACKING LOOKUP
// ==========================================

router.get("/:trackingNumber", async (req, res) => {
    try {
        const { trackingNumber } = req.params;

        // Find shipment
        const result = await pool.query(
            `SELECT *
             FROM shipments
             WHERE tracking_number = $1`,
            [trackingNumber.trim()]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "No shipment found with that tracking number."
            });
        }

        const shipment = result.rows[0];

        // Retrieve shipment tracking history
        const updates = await pool.query(
            `SELECT
                status,
                location,
                description,
                created_at
             FROM shipment_updates
             WHERE shipment_id = $1
             ORDER BY created_at ASC`,
            [shipment.id]
        );

        res.json({
            message: "Shipment found successfully!",
            shipment,
            updates: updates.rows
        });

    } catch (error) {
        console.error("Tracking lookup error:", error.message);

        res.status(500).json({
            message: "Unable to track shipment at this time."
        });
    }
});


module.exports = router;
