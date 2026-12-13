
const API_URL = "https://first-cargo-backend.onrender.com";

const trackingForm = document.getElementById("trackingForm");
const trackingInput = document.getElementById("trackingNumber");
const trackingMessage = document.getElementById("trackingMessage");
let lastSuccessfulTrackingNumber = "";

// Main delivery stages
const deliveryStages = [
    "Shipment Created",
    "Picked Up",
    "In Transit",
    "Arrived at Facility",
    "Out for Delivery",
    "Delivered"
];


// ==============================
// CREATE ELEMENT
// ==============================

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


// ==============================
// FORMAT DATE
// ==============================

function formatDate(date) {
    if (!date) {
        return "Date not available";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date not available";
    }

    return parsedDate.toLocaleString();
}


// ==============================
// DISPLAY SHIPMENT DETAILS
// ==============================

function displayShipmentDetails(shipment, resultBox) {
    const heading = createElement("h2", "", "Shipment Details");

    const fields = [
        ["Tracking Number", shipment.tracking_number],
        ["Sender", shipment.sender_name],
        ["Receiver", shipment.receiver_name],
        ["Origin", shipment.origin],
        ["Destination", shipment.destination],
        ["Current Location", shipment.current_location],
        ["Status", shipment.status],
        [
            "Estimated Delivery",
            shipment.estimated_delivery
                ? new Date(shipment.estimated_delivery).toLocaleDateString()
                : "Not available"
        ]
    ];

    const detailsBox = createElement("div", "tracking-details");

    fields.forEach(([label, value]) => {
        const item = createElement("p", "tracking-detail");

        const strong = createElement("strong", "", `${label}: `);
        const span = createElement("span", "", value ?? "Not available");

        item.append(strong, span);
        detailsBox.appendChild(item);
    });

    resultBox.append(heading, detailsBox);
}


// ==============================
// DISPLAY DELIVERY TIMELINE
// ==============================

function displayTimeline(shipment, updates, resultBox) {
    const section = createElement("section", "tracking-timeline-section");

    const heading = createElement(
        "h2",
        "timeline-heading",
        "Shipment Progress"
    );

    const description = createElement(
        "p",
        "timeline-description",
        "Follow the progress of your shipment from pickup to delivery."
    );

    const timeline = createElement("div", "shipment-timeline");

    // Find the current delivery stage
    const currentIndex = deliveryStages.indexOf(shipment.status);

    // Find the most recent recorded event for each stage
    const stageUpdates = deliveryStages.map((stage) => {
        const matchingUpdates = updates.filter(
            update => update.status === stage
        );

        return matchingUpdates.length
            ? matchingUpdates[matchingUpdates.length - 1]
            : null;
    });

    deliveryStages.forEach((stage, index) => {
        const item = createElement("div", "timeline-item");

        let state = "pending";

        if (currentIndex !== -1) {
            if (index < currentIndex) {
                state = "completed";
            } else if (index === currentIndex) {
                state = "current";
            }
        }

        const marker = createElement(
            "div",
            `timeline-marker ${state}`
        );

        if (state === "completed") {
            marker.textContent = "✓";
        } else if (state === "current") {
            marker.textContent = "●";
        } else {
            marker.textContent = String(index + 1);
        }

        const content = createElement("div", "timeline-content");

        const stageHeading = createElement(
            "h3",
            "timeline-stage",
            stage
        );

        const event = stageUpdates[index];

        content.appendChild(stageHeading);

        if (event) {
            content.appendChild(
                createElement(
                    "p",
                    "timeline-location",
                    `Location: ${event.location || "Not available"}`
                )
            );

            if (event.description) {
                content.appendChild(
                    createElement(
                        "p",
                        "timeline-event-description",
                        event.description
                    )
                );
            }

            content.appendChild(
                createElement(
                    "p",
                    "timeline-date",
                    formatDate(event.created_at)
                )
            );
        } else if (state === "current") {
            content.appendChild(
                createElement(
                    "p",
                    "timeline-location",
                    `Current location: ${shipment.current_location || "Not available"}`
                )
            );
        } else if (state === "pending") {
            content.appendChild(
                createElement(
                    "p",
                    "timeline-pending",
                    "Awaiting this stage"
                )
            );
        }

        item.append(marker, content);
        timeline.appendChild(item);
    });

    section.append(heading, description, timeline);

    // Special status alert
    if (shipment.status === "On Hold" || shipment.status === "Exception") {
        const alertBox = createElement(
            "div",
            `tracking-status-alert ${shipment.status === "Exception" ? "exception" : "on-hold"}`
        );

        const alertHeading = createElement(
            "h3",
            "",
            shipment.status === "Exception"
                ? "Shipment Exception"
                : "Shipment On Hold"
        );

        const alertText = createElement(
            "p",
            "",
            shipment.status === "Exception"
                ? "An issue has been recorded with this shipment. Please contact First Cargo for more information."
                : "This shipment is temporarily on hold. Please check back for further updates."
        );

        alertBox.append(alertHeading, alertText);
        section.appendChild(alertBox);
    }

    resultBox.appendChild(section);
}


// ==============================
// DISPLAY ADDITIONAL HISTORY
// ==============================

function displayUpdateHistory(updates, resultBox) {
    const section = createElement("section", "tracking-history");

    const heading = createElement(
        "h2",
        "",
        "Tracking Update History"
    );

    section.appendChild(heading);

    if (!updates.length) {
        section.appendChild(
            createElement(
                "p",
                "",
                "No additional tracking updates have been recorded."
            )
        );
    } else {
        const historyList = createElement("div", "tracking-history-list");

        [...updates].reverse().forEach((update) => {
            if (
                update.status === "On Hold" ||
                update.status === "Exception"
            ) {
                const item = createElement("div", "history-item");

                item.append(
                    createElement("h3", "", update.status),
                    createElement(
                        "p",
                        "",
                        `Location: ${update.location || "Not available"}`
                    ),
                    createElement(
                        "p",
                        "",
                        update.description || "No description provided."
                    ),
                    createElement(
                        "p",
                        "timeline-date",
                        formatDate(update.created_at)
                    )
                );

                historyList.appendChild(item);
            }
        });

        if (!historyList.children.length) {
            historyList.appendChild(
                createElement(
                    "p",
                    "",
                    "No special status updates have been recorded."
                )
            );
        }

        section.appendChild(historyList);
    }

    resultBox.appendChild(section);
}


// ==============================
// TRACK SHIPMENT
// ==============================

trackingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const trackingNumber = trackingInput.value.trim();

    if (!trackingNumber) {
        trackingMessage.textContent = "Please enter your tracking number.";
        return;
    }

    trackingMessage.textContent = "Searching for your shipment...";

    let resultBox = document.getElementById("trackingResult");

    if (!resultBox) {
        resultBox = document.createElement("div");
        resultBox.id = "trackingResult";
        trackingForm.after(resultBox);
    }

    resultBox.replaceChildren();

    try {
        const response = await fetch(
            `${API_URL}/api/shipments/${encodeURIComponent(trackingNumber)}`
        );

        const text = await response.text();

        let data;

        try {
            data = JSON.parse(text);
        } catch {
            throw new Error("The tracking server returned an invalid response.");
        }

        if (!response.ok) {
            throw new Error(data.message || "Shipment not found.");
        }

        const shipment = data.shipment;
        const updates = Array.isArray(data.updates) ? data.updates : [];

        displayShipmentDetails(shipment, resultBox);

        displayTimeline(shipment, updates, resultBox);

        displayUpdateHistory(updates, resultBox);

        trackingMessage.textContent = "Shipment found successfully!";
        lastSuccessfulTrackingNumber = trackingNumber;
        trackingMessage.style.color = "#16803c";

    } catch (error) {
        console.error("Tracking error:", error);

        resultBox.replaceChildren();

        trackingMessage.textContent =
            error.message || "Unable to connect to the tracking server. Please try again.";

        trackingMessage.style.color = "#b42318";
    }
});
// =================================
// AUTOMATIC TRACKING REFRESH
// =================================

setInterval(() => {
    if (
        lastSuccessfulTrackingNumber &&
        document.visibilityState === "visible"
    ) {
        trackingInput.value = lastSuccessfulTrackingNumber;
        trackingForm.requestSubmit();
    }
}, 30000);