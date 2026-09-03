🥚 EggSell Shop

A simple and modern static e-commerce website for selling fresh farm eggs directly to customers.

EggSell Shop provides both a customer-facing ordering website and an admin panel for managing stock, orders, and sales information.

🌐 Live Website: https://eggsell.netlify.app/

📖 About the Project

EggSell Shop is a lightweight egg-selling web application designed for small businesses and local farm sellers.

Customers can browse the available egg stock, select the quantity they need, enter their delivery information, choose a payment method, and send their order directly to the seller through WhatsApp.

The project also includes an Admin Panel that allows the shop owner to manage stock and monitor sales.

The application is built primarily with HTML, CSS, JavaScript, and Three.js, without requiring a traditional backend.

🚀 Project Overview

The project consists of two main parts:

🛒 Customer Website

The customer-facing website allows users to:

View available egg stock.
See an interactive 3D egg/tray display.
Select the required quantity.
Calculate the order price automatically.
Enter delivery information.
Choose a payment method.
Submit payment information when required.
Place orders through WhatsApp.
View a successful-order confirmation page.
🔐 Admin Panel

The admin side is designed for the shop owner to:

Monitor total egg stock.
Monitor sold eggs.
View available stock.
Track revenue.
Manage/add stock.
View recent sales.
Reset stock information when necessary.
✨ Key Features
🛒 Customer Features

🥚 Fresh Egg Product Display

Interactive 3D eggs and trays.
Powered by Three.js.
Users can rotate and interact with the 3D display.

📦 Live Stock Display

Total stock.
Sold quantity.
Available quantity.

🔢 Quantity Selector

Increase/decrease quantity using +/− buttons.
Manual quantity input.
Available-stock limit.

⚡ Quick Quantity Selection

5 pcs
8 pcs
10 pcs
12 pcs

💰 Automatic Price Calculation

Price per egg.
Selected quantity.
Delivery charge.
Final total.

👤 Customer Information

Full name.
Phone number.
Delivery address.
Optional delivery note.

💳 Payment Options

Cash on Delivery.
bKash.
Nagad.

📱 QR Payment Section

Displays QR-code payment information for mobile payments.
Allows customers to provide payment details.

📲 WhatsApp Ordering

Automatically generates an order message.
Sends customer and order details to the shop owner's WhatsApp.

✅ Order Success Page

Displays a confirmation message after a successful order.
Provides an option to return and order more eggs.
🔐 Admin Panel Features

The project also includes an admin panel for shop management.

📊 Dashboard

The admin can view:

Total Stock
Sold Eggs
Available Eggs
Revenue

📦 Stock Management

The owner can:

Add new eggs to inventory.
Increase available stock.
Reset stock.
Monitor remaining eggs.
📋 Sales History

Sales information can include:

Quantity sold.
Sale amount.
Date/time.
Customer name.
Payment method.
💾 Local Data Storage

The current version stores stock and sales information using browser LocalStorage.

Example:

{
    "totalStock": 60,
    "soldCount": 0,
    "revenue": 0,
    "sales": []
}

🔄 Order Flow
                    EggSell Shop
                         │
             ┌───────────┴───────────┐
             │                       │
        Customer Side            Admin Side
             │                       │
       View Products          View Dashboard
             │                       │
       Check Stock             Manage Stock
             │                       │
       Select Quantity         View Sales
             │                       │
       Enter Details               │
             │                       │
       Select Payment               │
             │                       │
       Place Order                 │
             │                       │
       WhatsApp Order ──────────────┘

💰 Pricing

Current pricing configuration:

Item	Price
Price per egg	৳12
Delivery charge	৳5
Minimum order	4 eggs
Initial stock	60 eggs
Example

For 10 eggs:

10 × ৳12 = ৳120
Delivery = ৳5
----------------
Total = ৳125

🛠️ Tech Stack
Frontend
HTML5
CSS3
Vanilla JavaScript
Three.js
Browser APIs
LocalStorage
DOM API
Window API
External Services
Three.js CDN
OrbitControls
QR Code API
WhatsApp wa.me
📦 Dependencies

The project does not currently require npm packages or a Node.js backend.

Three.js
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>

OrbitControls
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>

QR Code

The payment section uses an external QR-code generation service.

📁 Folder Structure
eggsell-shop/
│
├── index.html
├── style.css
├── script.js
├── success.html
├── admin/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── og-banner.jpg
└── README.md


The exact files inside the admin/ directory can be adjusted according to your actual admin-panel structure.

💻 Installation & Setup

Because EggSell Shop is a static website, no database or backend server is required for the current version.

1. Clone the repository
git clone https://github.com/seman2-Dev/eggsell-shop.git

2. Open the project
cd eggsell-shop

3. Run the website

You can open:

index.html


directly in your browser.

For development, using VS Code with Live Server is recommended.

Alternatively:

python -m http.server 8000


Then open:

http://localhost:8000

🔑 Admin Panel

The admin panel should be accessed separately from the customer website.

Example:

Customer Website
https://eggsell.netlify.app/

Admin Panel
https://eggsell.netlify.app/admin/


If authentication is implemented, the admin panel should require administrator credentials before allowing access to stock and sales management.

💾 Data Storage

The current project uses browser LocalStorage rather than a centralized database.

Advantages
Simple setup.
No backend required.
No database configuration.
Works well for prototypes and small demonstrations.
Limitations

LocalStorage is not shared between customers and the admin.

For example:

Customer Device
      │
      └── LocalStorage A

Admin Device
      │
      └── LocalStorage B


These are separate storage locations.

Therefore, if this project is going to be used by real customers, a backend/database should eventually be added.

🔒 Security Considerations

The current application is a frontend-only project.

For production use, consider adding:

Secure admin authentication.
Backend API.
Centralized database.
Server-side stock validation.
Secure order management.
Payment verification.
Admin authorization.
Order IDs.
Customer order history.
Database backups.

Never rely only on JavaScript or LocalStorage for critical stock, payment, or authentication security.

📱 WhatsApp Integration

When a customer places an order, the application generates a formatted WhatsApp message containing information such as:

Customer Name
Phone Number
Delivery Address
Order Quantity
Total Bill
Payment Method
Payment Details
Special Note


The customer is then redirected to WhatsApp to send the order to the shop owner.

🌐 Open Graph / Social Preview

The website includes Open Graph metadata for link previews on platforms such as Facebook and Messenger.

Example metadata:

<meta property="og:title" content="EggSell - Fresh Farm Eggs">
<meta property="og:description" content="Fresh farm eggs delivered to your door.">
<meta property="og:image" content="https://eggsell.netlify.app/og-banner.jpg">


This allows shared links to display a customized title, description, and image.

📄 Success Page

The project includes a dedicated:

success.html


page for successful orders.

It provides:

🥚 Order confirmation.
✅ Thank-you message.
📞 Confirmation notice.
🔙 Button to return to the main ordering page.
🤝 How to Contribute

Contributions are welcome!

Fork the project.

Create a feature branch:

git checkout -b feature/AmazingFeature


Make your changes.

Commit your changes:

git commit -m "Add AmazingFeature"

Push the branch:
git push origin feature/AmazingFeature

Open a Pull Request.
📜 License

Distributed under the MIT License.

See LICENSE.txt for more information.

📞 Contact

Project: EggSell Shop

Live Website: https://eggsell.netlify.app/

Email: seman2.1206@proton.me

Portfolio: https://yourportfolio.com

⭐ Acknowledgements
Three.js — 3D product visualization.
OrbitControls — 3D camera interaction.
QR Server — QR-code generation.
WhatsApp — Order communication.
🥚 EggSell Shop

Farm Fresh • Organic • Direct to Your Door

Made with ❤️ for a simple and convenient egg-ordering experience.
