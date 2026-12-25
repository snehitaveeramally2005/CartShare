// CartShare - JavaScript

const $ = (id) => document.getElementById(id);

const STORAGE_KEY = "cartshare_rooms";

let currentRoomCode = "";
let currentUser = "";

// Get saved rooms
function getRooms() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
}

// Save rooms
function saveRooms(rooms) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms));
}

// Show message
function showMessage(message) {
    const messageBox = $("message");

    if (messageBox) {
        messageBox.textContent = message;
        messageBox.classList.remove("d-none");

        setTimeout(() => {
            messageBox.classList.add("d-none");
        }, 3000);
    }
}

// Show toast
function showToast(message) {
    const toast = $("toast");

    if (toast) {
        toast.textContent = message;
        toast.classList.remove("d-none");

        setTimeout(() => {
            toast.classList.add("d-none");
        }, 2500);
    }
}

// Generate room code
function generateCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Create a new room
function createRoom() {
    const name = $("name").value.trim();

    if (!name) {
        showMessage("Please enter your name.");
        return;
    }

    const rooms = getRooms();
    const code = generateCode();

    rooms[code] = {
        code: code,
        members: [name],
        items: [],
        activity: [{
            text: name + " created the room.",
            time: new Date().toLocaleTimeString()
        }]
    };

    try {
    saveRooms(rooms);
} catch (error) {
    showMessage("Unable to save room: " + error.message);
    return;
    }

    currentUser = name;
    currentRoomCode = code;

    openDashboard();
}

// Join an existing room
function joinRoom() {
    const name = $("name").value.trim();
    const code = $("code").value.trim().toUpperCase();

    if (!name || !code) {
        showMessage("Enter your name and room code.");
        return;
    }

    const rooms = getRooms();

    if (!rooms[code]) {
        showMessage("Room not found. Check the room code.");
        return;
    }

    currentUser = name;
    currentRoomCode = code;

    if (!rooms[code].members.includes(name)) {
        rooms[code].members.push(name);
        rooms[code].activity.push({
            text: name + " joined the room.",
            time: new Date().toLocaleTimeString()
        });
    }

    saveRooms(rooms);
    openDashboard();
}

// Open dashboard
function openDashboard() {
    $("welcome").classList.add("d-none");
    $("dashboard").classList.remove("d-none");

    $("headerUser").textContent = currentUser;
    $("roomCode").textContent = currentRoomCode;

    renderDashboard();
}

// Save current room
function saveCurrentRoom(room) {
    const rooms = getRooms();
    rooms[currentRoomCode] = room;
    saveRooms(rooms);
}

// Add activity
function addActivity(message) {
    const rooms = getRooms();
    const room = rooms[currentRoomCode];

    if (!room) return;

    room.activity.unshift({
        text: message,
        time: new Date().toLocaleTimeString()
    });

    saveCurrentRoom(room);
}

// Add item to cart
function addItem(event) {
    event.preventDefault();

    const itemName = $("item").value.trim();
    const price = Number($("price").value);
    const quantity = Number($("qty").value);

    if (!itemName || price <= 0 || quantity <= 0) {
        showMessage("Enter valid item details.");
        return;
    }

    const rooms = getRooms();
    const room = rooms[currentRoomCode];

    if (!room) return;

    room.items.push({
        id: Date.now().toString(),
        name: itemName,
        price: price,
        quantity: quantity,
        addedBy: currentUser
    });

    room.activity.unshift({
        text: currentUser + " added " + itemName + ".",
        time: new Date().toLocaleTimeString()
    });

    saveCurrentRoom(room);

    $("addForm").reset();
    $("qty").value = 1;

    renderDashboard();
    showToast("Item added successfully!");
}

// Remove item
function removeItem(id) {
    const rooms = getRooms();
    const room = rooms[currentRoomCode];

    if (!room) return;

    const item = room.items.find(item => item.id === id);

    if (!item) return;

    room.items = room.items.filter(item => item.id !== id);

    room.activity.unshift({
        text: currentUser + " removed " + item.name + ".",
        time: new Date().toLocaleTimeString()
    });

    saveCurrentRoom(room);

    renderDashboard();
    showToast("Item removed.");
}

// Render cart
function renderCart() {
    const rooms = getRooms();
    const room = rooms[currentRoomCode];

    if (!room) return;

    const cartList = $("cartList");
    cartList.innerHTML = "";

    let total = 0;
    let count = 0;

    room.items.forEach(item => {
        const itemTotal = item.price * item.quantity;

        total += itemTotal;
        count += item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = item.name;

        const info = document.createElement("p");
        info.textContent =
            "Qty: " + item.quantity +
            " × ₹" + item.price +
            " | Added by " + item.addedBy;

        details.append(name, info);

        const price = document.createElement("span");
        price.className = "cart-price";
        price.textContent = "₹" + itemTotal.toFixed(2);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => removeItem(item.id));

        div.append(details, price, remove);
        cartList.appendChild(div);
    });

    $("itemCount").textContent = count;
    $("total").textContent = "₹" + total.toFixed(2);

    $("empty").classList.toggle("d-none", room.items.length > 0);
}

// Render members
function renderMembers() {
    const rooms = getRooms();
    const room = rooms[currentRoomCode];

    if (!room) return;

    $("members").innerHTML = "";

    room.members.forEach(member => {
        const div = document.createElement("div");
        div.className = "member";

        const avatar = document.createElement("span");
        avatar.className = "avatar";
        avatar.textContent = member.charAt(0).toUpperCase();

        const name = document.createElement("span");
        name.textContent = member;

        div.append(avatar, name);
        $("members").appendChild(div);
    });

    $("memberCount").textContent = room.members.length;
}

// Render activity
function renderActivity() {
    const rooms = getRooms();
    const room = rooms[currentRoomCode];

    if (!room) return;

    $("activity").innerHTML = "";

    room.activity.forEach(entry => {
        const div = document.createElement("div");
        div.className = "activity-item";

        const text = document.createElement("span");
        text.textContent = entry.text;

        const time = document.createElement("small");
        time.textContent = entry.time;

        div.append(text, time);
        $("activity").appendChild(div);
    });
}

// Render complete dashboard
function renderDashboard() {
    renderCart();
    renderMembers();
    renderActivity();
}

// Print group receipt
function printReceipt() {
    const rooms = getRooms();
    const room = rooms[currentRoomCode];

    if (!room) return;

    let total = 0;

    const rows = room.items.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        return `
            <tr>
                <td>${escapeHTML(item.name)}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>₹${itemTotal.toFixed(2)}</td>
            </tr>
        `;
    }).join("");

    const receiptWindow = window.open("", "_blank");

    if (!receiptWindow) {
        showMessage("Please allow pop-ups to print the receipt.");
        return;
    }

    receiptWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>CartShare Receipt</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                }
                h1, p {
                    text-align: center;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                }
                th, td {
                    border: 1px solid #ccc;
                    padding: 10px;
                    text-align: left;
                }
                .total {
                    text-align: right;
                    font-weight: bold;
                    margin-top: 20px;
                }
            </style>
        </head>
        <body>
            <h1>CartShare</h1>
            <p>Group Shopping Receipt</p>
            <p>Room Code: ${escapeHTML(currentRoomCode)}</p>
            <p>Prepared by: ${escapeHTML(currentUser)}</p>

            <table>
                <tr>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total</th>
                </tr>
                ${rows}
            </table>

            <h3 class="total">Grand Total: ₹${total.toFixed(2)}</h3>
            <script>
                window.onload = function() {
                    window.print();
                };
            <\/script>
        </body>
        </html>
    `);

    receiptWindow.document.close();
}

// Escape HTML text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Leave room
function leaveRoom() {
    currentRoomCode = "";
    currentUser = "";

    $("dashboard").classList.add("d-none");
    $("welcome").classList.remove("d-none");

    showToast("You left the room.");
}

// Copy room code
function copyRoomCode() {
    navigator.clipboard.writeText(currentRoomCode)
        .then(() => showToast("Room code copied!"))
        .catch(() => showMessage("Could not copy room code."));
}

// Sync changes across browser tabs
window.addEventListener("storage", event => {
    if (event.key === STORAGE_KEY && currentRoomCode) {
        renderDashboard();
    }
});

// Event listeners
$("create").addEventListener("click", createRoom);
$("join").addEventListener("click", joinRoom);
$("addForm").addEventListener("submit", addItem);
$("print").addEventListener("click", printReceipt);
$("copy").addEventListener("click", copyRoomCode);
$("leave").addEventListener("click", leaveRoom);
