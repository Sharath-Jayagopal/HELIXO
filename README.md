# 🛒 Shopify Countdown Timer App

A high-performance Shopify App built with Node.js, React (Polaris), and Preact. This app allows merchants to create urgency-driven countdown timers for specific products.

# 🏗️ Architecture Overview

The app is divided into three main layers:

1. Admin Dashboard (React + Polaris): Where merchants manage timers.

2. Backend (Node.js + Express): Handles data persistence and Shopify authentication.

3. Storefront Widget (Preact): A lightweight (~15KB) script that displays the timer to customers.

# 🛣️ API Routes

1. Public API (Storefront Widget)Used by the Preact widget on the product page. No authentication required.

- GET - /api/public/timer - Fetches timer data for a specific productId and shop.
- POST - /api/public/analytics

2. 2. Admin API (Merchant Dashboard)

- POST /api/timers Creates a new timer (title, dates, product GIDs).

#🛠️ Tech Stack

- Frontend: React, Shopify Polaris, App Bridge
- Widget: Preact (Lightweight Storefront Widget)
- Backend: Node.js, Express.js
- Database: MongoDB (via Mongoose)
- Tooling: Vite, Shopify CLI

# 📊 Analytics Strategy

The app implements a non-blocking impression tracking system.

1. The widget loads on the storefront.

2. Once the timer is visible, it triggers navigator.sendBeacon() to the /api/public/analytics route.

3. The server performs an atomic $inc update in MongoDB to ensure high performance even during flash sales.

# 🛡️ Rate Limiting

To prevent API abuse, the following limits are applied via express-rate-limit:

- Public API: 100 requests per 15 minutes per IP.

- Admin API: 500 requests per hour per IP.
