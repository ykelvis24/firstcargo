const express = require("express");
const pool = require("../config/database");
const verifyAdmin = require("../middleware/verifyAdmin");

const router = express.Router();

// Allowed shipment statuses
const allowedStatuses = [
  "Shipment Created",
  "Picked Up",
  "In Transit",
  "Arrived at Facility",
  "Out for Delivery",
  "Delivered",
  "On Hold",
  "Exception",
];

// =====================================
// PUBLIC: TRACK A SHIPMENT
// =====================================

router.get("/:trackingNumber", async (req, res) => {
  try {
    const trackingNumber = req.params.trackingNumber.trim();

    const shipmentResult = await pool.query(
      `SELECT tracking_number, sender_name, receiver_name,
              origin, destination, current_location, status,
              estimated_delivery, created_at, updated_at
       FROM shipments
       WHERE tracking_number = $1`,
      [trackingNumber],
    );

    if (shipmentResult.rows.length === 0) {
      return res.status(404).json({
        message: "Shipment not found. Please check your tracking number.",
      });
    }

    const shipment = shipmentResult.rows[0];

    const updatesResult = await pool.query(
      `SELECT status, location, description, created_at
       FROM shipment_updates
       WHERE shipment_id = (
         SELECT id FROM shipments WHERE tracking_number = $1
       )
       ORDER BY created_at DESC`,
      [trackingNumber],
    );

    res.json({
      shipment,
      history: updatesResult.rows,
    });
  } catch (error) {
    console.error("Tracking error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve shipment information.",
    });
  }
});

// =====================================
// ADMIN: CREATE A SHIPMENT
// =====================================

router.post("/", verifyAdmin, async (req, res) => {
  const {
    tracking_number,
    sender_name,
    receiver_name,
    origin,
    destination,
    current_location,
    status,
    estimated_delivery,
    description,
  } = req.body;

  if (!tracking_number || !origin || !destination) {
    return res.status(400).json({
      message: "Tracking number, origin and destination are required.",
    });
  }

  const shipmentStatus = status || "Shipment Created";

  if (!allowedStatuses.includes(shipmentStatus)) {
    return res.status(400).json({
      message: "Invalid shipment status.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO shipments (
        tracking_number, sender_name, receiver_name,
        origin, destination, current_location,
        status, estimated_delivery
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        tracking_number.trim(),
        sender_name || null,
        receiver_name || null,
        origin,
        destination,
        current_location || origin,
        shipmentStatus,
        estimated_delivery || null,
      ],
    );

    const shipment = result.rows[0];

    await client.query(
      `INSERT INTO shipment_updates (
        shipment_id, status, location, description
      )
      VALUES ($1, $2, $3, $4)`,
      [
        shipment.id,
        shipmentStatus,
        current_location || origin,
        description || "Shipment record created.",
      ],
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Shipment created successfully!",
      shipment,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create shipment error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "This tracking number already exists.",
      });
    }

    res.status(500).json({
      message: "Unable to create shipment.",
    });
  } finally {
    client.release();
  }
});

// =====================================
// ADMIN: UPDATE SHIPMENT STATUS
// =====================================

router.patch("/:id/status", verifyAdmin, async (req, res) => {
  const { status, location, description } = req.body;

  if (!allowedStatuses.includes(status) || !location) {
    return res.status(400).json({
      message: "A valid status and location are required.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE shipments
       SET status = $1,
           current_location = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, tracking_number, status, current_location`,
      [status, location, req.params.id],
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Shipment not found.",
      });
    }

    const shipment = result.rows[0];

    await client.query(
      `INSERT INTO shipment_updates (
        shipment_id, status, location, description
      )
      VALUES ($1, $2, $3, $4)`,
      [
        shipment.id,
        status,
        location,
        description || `Shipment status updated to ${status}.`,
      ],
    );

    await client.query("COMMIT");

    res.json({
      message: "Shipment updated successfully!",
      shipment,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Update shipment error:", error.message);

    res.status(500).json({
      message: "Unable to update shipment.",
    });
  } finally {
    client.release();
  }
});

module.exports = router;
