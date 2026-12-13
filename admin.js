
const API_URL = "https://first-cargo-backend.onrender.com";

// ==============================
// ELEMENTS
// ==============================

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

const logoutButton = document.getElementById("logoutButton");

const shipmentForm = document.getElementById("shipmentForm");
const shipmentMessage = document.getElementById("shipmentMessage");
const shipmentList = document.getElementById("shipmentList");
const addShipmentButton = document.getElementById("addShipmentButton");

const totalShipments = document.getElementById("totalShipments");
const transitShipments = document.getElementById("transitShipments");
const deliveredShipments = document.getElementById("deliveredShipments");

const shipmentStatuses = [
    "Shipment Created",
    "Picked Up",
    "In Transit",
    "Arrived at Facility",
    "Out for Delivery",
    "Delivered",
    "On Hold",
    "Exception"
];


// ==============================
// API RESPONSE HANDLER
// ==============================

async function getResponseData(response) {
    const text = await response.text();

    try {
        return JSON.parse(text);
    } catch {
        throw new Error(
            "The server returned an invalid response. Check that your backend is running."
        );
    }
}


// ==============================
// ADMIN LOGIN
// ==============================

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";
    loginMessage.textContent = "";

    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await getResponseData(response);

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        sessionStorage.setItem("firstCargoAdminToken", data.token);

        loginForm.reset();

        showDashboard();

    } catch (error) {
        loginMessage.textContent = error.message;
        loginMessage.style.color = "#b42318";

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Sign In";
    }
});


// ==============================
// SHOW DASHBOARD
// ==============================

function showDashboard() {
    loginSection.hidden = true;
    dashboardSection.hidden = false;

    loadShipments();
}


// ==============================
// LOAD ALL SHIPMENTS
// ==============================

async function loadShipments() {
    const token = sessionStorage.getItem("firstCargoAdminToken");

    if (!token) {
        logoutButton.click();
        return;
    }

    shipmentList.textContent = "Loading shipments...";

    try {
        const response = await fetch(`${API_URL}/api/shipments`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await getResponseData(response);

        if (response.status === 401) {
            logoutButton.click();
            throw new Error("Your login session has expired.");
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to load shipments.");
        }

        shipmentList.replaceChildren();

        totalShipments.textContent = data.length;

        transitShipments.textContent = data.filter(
            shipment => shipment.status === "In Transit"
        ).length;

        deliveredShipments.textContent = data.filter(
            shipment => shipment.status === "Delivered"
        ).length;

        if (data.length === 0) {
            shipmentList.textContent = "No shipments have been created yet.";
            return;
        }

        data.forEach(displayCreatedShipment);

    } catch (error) {
        shipmentList.textContent = error.message;
        console.error("Shipment loading error:", error);
    }
}


// ==============================
// ADMIN LOGOUT
// ==============================

logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("firstCargoAdminToken");

    dashboardSection.hidden = true;
    loginSection.hidden = false;

    loginMessage.textContent = "";
    shipmentMessage.textContent = "";
    shipmentList.replaceChildren();
});


// ==============================
// CREATE NEW SHIPMENT
// ==============================

shipmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const token = sessionStorage.getItem("firstCargoAdminToken");

    if (!token) {
        alert("Your login session has expired. Please sign in again.");
        logoutButton.click();
        return;
    }

    const shipmentData = {
        tracking_number: document.getElementById("trackingNumber").value.trim(),
        sender_name: document.getElementById("senderName").value.trim(),
        receiver_name: document.getElementById("receiverName").value.trim(),
        origin: document.getElementById("origin").value.trim(),
        destination: document.getElementById("destination").value.trim(),
        current_location: document.getElementById("currentLocation").value.trim(),
        status: document.getElementById("shipmentStatus").value,
        estimated_delivery: document.getElementById("estimatedDelivery").value || null
    };

    addShipmentButton.disabled = true;
    addShipmentButton.textContent = "Creating Shipment...";
    shipmentMessage.textContent = "";

    try {
        const response = await fetch(`${API_URL}/api/shipments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(shipmentData)
        });

        const data = await getResponseData(response);

        if (response.status === 401) {
            logoutButton.click();
            throw new Error("Your login session has expired. Please sign in again.");
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to create shipment.");
        }

        shipmentMessage.textContent = "Shipment created successfully!";
        shipmentMessage.style.color = "#16803c";

        shipmentForm.reset();

        await loadShipments();

    } catch (error) {
        shipmentMessage.textContent = error.message;
        shipmentMessage.style.color = "#b42318";

    } finally {
        addShipmentButton.disabled = false;
        addShipmentButton.textContent = "Create Shipment";
    }
});


// ==============================
// DISPLAY SHIPMENT CARD
// ==============================

function displayCreatedShipment(shipment) {
    const card = document.createElement("div");

    card.className = "shipment-card";

    const tracking = document.createElement("h3");
    tracking.textContent = shipment.tracking_number;

    const sender = document.createElement("p");
    sender.textContent = `Sender: ${shipment.sender_name}`;

    const receiver = document.createElement("p");
    receiver.textContent = `Receiver: ${shipment.receiver_name}`;

    const status = document.createElement("p");
    status.textContent = `Status: ${shipment.status}`;

    const route = document.createElement("p");
    route.textContent = `${shipment.origin} → ${shipment.destination}`;

    const location = document.createElement("p");
    location.textContent = `Current Location: ${shipment.current_location}`;

    // Status update heading
    const updateHeading = document.createElement("h4");
    updateHeading.textContent = "Update Shipment";

    // Status dropdown
    const statusLabel = document.createElement("label");
    statusLabel.textContent = "New Status";

    const statusSelect = document.createElement("select");

    shipmentStatuses.forEach((item) => {
        const option = document.createElement("option");
        option.value = item;
        option.textContent = item;

        if (item === shipment.status) {
            option.selected = true;
        }

        statusSelect.appendChild(option);
    });

    statusLabel.appendChild(statusSelect);

    // New location input
    const locationLabel = document.createElement("label");
    locationLabel.textContent = "New Current Location";

    const locationInput = document.createElement("input");
    locationInput.type = "text";
    locationInput.placeholder = "Enter shipment location";
    locationInput.value = shipment.current_location || "";
    locationInput.required = true;

    locationLabel.appendChild(locationInput);

    // Description textarea
    const descriptionLabel = document.createElement("label");
    descriptionLabel.textContent = "Update Description";

    const descriptionInput = document.createElement("textarea");
    descriptionInput.placeholder = "Describe what happened to the shipment...";
    descriptionInput.rows = 3;

    descriptionLabel.appendChild(descriptionInput);

    // Update button
    const updateButton = document.createElement("button");
    updateButton.type = "button";
    updateButton.textContent = "Update Status";

    const updateMessage = document.createElement("p");

    updateButton.addEventListener("click", async () => {
        await updateShipmentStatus(
            shipment.id,
            statusSelect.value,
            locationInput.value,
            descriptionInput.value,
            updateButton,
            updateMessage
        );
    });

    card.append(
        tracking,
        sender,
        receiver,
        status,
        route,
        location,
        updateHeading,
        statusLabel,
        locationLabel,
        descriptionLabel,
        updateButton,
        updateMessage
    );

    shipmentList.appendChild(card);
}


// ==============================
// UPDATE SHIPMENT STATUS
// ==============================

async function updateShipmentStatus(
    shipmentId,
    status,
    currentLocation,
    description,
    button,
    message
) {
    const token = sessionStorage.getItem("firstCargoAdminToken");

    if (!token) {
        logoutButton.click();
        return;
    }

    if (!currentLocation.trim()) {
        message.textContent = "Please enter the current location.";
        message.style.color = "#b42318";
        return;
    }

    const updateData = {
        status,
        current_location: currentLocation.trim(),
        description: description.trim()
    };

    button.disabled = true;
    button.textContent = "Updating...";
    message.textContent = "";

    try {
        const response = await fetch(
            `${API_URL}/api/shipments/${encodeURIComponent(shipmentId)}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(updateData)
            }
        );

        const data = await getResponseData(response);

        if (response.status === 401) {
            logoutButton.click();
            throw new Error("Your login session has expired. Please sign in again.");
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to update shipment.");
        }

        message.textContent = "Shipment updated successfully!";
        message.style.color = "#16803c";

        await loadShipments();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#b42318";

        console.error("Shipment update error:", error);

    } finally {
        button.disabled = false;
        button.textContent = "Update Status";
    }
}


// ==============================
// RESTORE EXISTING LOGIN SESSION
// ==============================

const savedToken = sessionStorage.getItem("firstCargoAdminToken");

if (savedToken) {
    showDashboard();
}


// ==============================
// SHOW / HIDE PASSWORD
// ==============================

const passwordInput = document.getElementById("adminPassword");
const togglePassword = document.getElementById("togglePassword");

if (passwordInput && togglePassword) {
    togglePassword.addEventListener("click", () => {
        const isHidden = passwordInput.type === "password";

        passwordInput.type = isHidden ? "text" : "password";
        togglePassword.textContent = isHidden ? "Hide" : "Show";
    });
}
