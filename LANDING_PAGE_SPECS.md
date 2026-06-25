# Winnerson Plexus — Landing Page Product Specifications

Winnerson Plexus is a premium, multi-role campus SuperApp designed exclusively for the **David Umahi Federal University of Health Sciences (DUFUHS)** community. The app acts as a unified hub for two core campus services: **School Meals (Food Ordering & Vendor Management)** and **Bus Tracker (Ride-Sharing & Transit Bookings)**.

This specification document details every frontend and backend function in the application, role-based workflows, and design tokens to help you create a highly optimized, high-converting landing page.

---

## ─── 1. Core Branding & Design System ───
To ensure visual consistency, the landing page should inherit the official **Winnerson Plexus Design System** tokens defined in the application (`theme.ts`):

*   **Design Vibe**: Premium, organic, clean, warm, and highly structured (utilizing subtle shadows and large border-radius curves).
*   **Harmonious Color Palette**:
    *   **Primary (Deep Brown)**: `#3E2F28` — Used for main CTA buttons, header text, and prominent branding.
    *   **Secondary (Mid Brown)**: `#826A56` — Used for badges, rating stars, and secondary buttons.
    *   **Dark Accent (Charcoal Brown)**: `#2A221C` — Used for deep text, headers, and footer details.
    *   **Background / Canvas**: `#F5F5F7` — Very light gray-beige to keep the design clean and modern.
    *   **Card Backgrounds**: `#FFFFFF` — Pure white with subtle borders (`#E4E4E4`) and shadows.
    *   **Accent Indicators**: 
        *   Green (Success / Status): `#4CAF50` (or light tint `#DCFCE7`)
        *   Amber (Warning / Pending): `#FF9800`
        *   Red (Danger / Cancelled): `#F44336`
*   **Typography**: Premium Sans-Serif (e.g., *Outfit*, *Inter*) paired with elegant Serifs (e.g., *Georgia*, *Playfair Display*) for titles and headliners.
*   **Borders & Radius**:
    *   Standard Card Radius: `20px` (`RADIUS.lg`)
    *   Pill / Outer Container Radius: `28px` (`RADIUS.xl`)
    *   Shadows: Light, diffused, and modern (`shadowColor: '#000', shadowOpacity: 0.06`).

---

## ─── 2. Target Audience & Positioning ───
*   **Target Institution**: David Umahi Federal University of Health Sciences (DUFUHS).
*   **Key Value Proposition**: *“Campus life, made easy.”*
*   **Problem Solved**: Eliminates long queues at school cafeterias and the uncertainty of campus transit schedules. Allows students and staff to order food and book bus tickets under a single login.

---

## ─── 3. Multi-Role User Workflows ───
The application utilizes an **on-the-fly Role Switcher** (`AppSwitcherModal`) letting users assume different roles. Your landing page should showcase these four distinct target audience flows:

```mermaid
graph TD
    User([Winnerson Plexus App]) --> |Customer Role| Food[Food Ordering]
    User --> |Owner Role| Restaurant[Vendor Portal]
    User --> |Passenger Role| Transit[Bus Booking]
    User --> |Driver Role| Shuttle[Transit Postings]
    User --> |Admin Role| Dashboard[Admin Controls]
```

---

### 🍔 ROLE A: The Food Orderer (Customer)
This role is for students, faculty, and staff looking to order meals from campus vendors.

#### Key Functions to Highlight on the Landing Page:
1.  **Browse Restaurants & Cuisines**: Explore multiple campus food outlets (e.g., *The Grill House*, *Bella Italia*, *Village Kitchen*, *Urban Sips*).
2.  **Category & Global Search Filter**: Swiftly sort menus by category (Burgers, Pizza, Rice, Soups, Snacks, Drinks) or search keywords globally.
3.  **Trending Now Algorithm**: Displays the top 15 trending food items dynamically sorted based on actual checkout quantities.
4.  **Dish Detail Overlays**: View descriptions, pricing, preparation times (e.g., *15-25 min*), calorie counts, ratings, reviews, and custom tags (e.g., *Bestseller*, *Popular*).
5.  **Interactive Shopping Cart**: Add multiple items, increment/decrement quantities, and prevent adding items from different restaurants simultaneously to maintain delivery integrity.
6.  **Custom Delivery/Cooking Notes**: Leave specific instructions (e.g., *"Make it spicy"*, *"Deliver to Room 302, Hostels"*) during checkout.
7.  **Saved Payment Methods**: Securely add, update, and manage multiple cards (Visa, Mastercard, Verve).
8.  **Order Pipeline Tracking**: Real-time status tracker on the user profile (`Pending` ➔ `Preparing` ➔ `Ready` ➔ `On-the-way` ➔ `Delivered` ➔ `Completed`).
9.  **Favorites System**: Toggle/save favorite dishes and restaurants for one-tap ordering.
10. **Push Notifications**: Receive instant, color-coded status alerts at each stage of the order preparation process.

---

### 🏪 ROLE B: The Restaurant Owner (Vendor)
This role is for campus restaurant operators and local culinary merchants who run food kiosks on campus.

#### Key Functions to Highlight on the Landing Page:
1.  **Vendor Branding Portal**: Set up store listings with a restaurant name, cuisine type, average delivery time, delivery fee, custom banner image, and store location.
2.  **Menu & Inventory Manager**: Create new dishes with names, categories, descriptions, calories, and images. Mark dishes as *Available* or *Unavailable* in real-time.
3.  **Live Kitchen Order Board**: Manage incoming orders using a status progression pipeline (`pending` ➔ `preparing` ➔ `ready` ➔ `completed`).
4.  **Owner Financial Dashboard**: Real-time tracking of total sales revenue and available balance.
5.  **Payout & Bank Settings**: Enter bank name, account number, and account name to receive direct payouts.
6.  **Earnings Withdrawal System**: Request instant withdrawals from the available balance, and view a status history of payout requests (`pending`, `completed`, `cancelled`).

---

### 🎫 ROLE C: The Passenger (Commuter)
This role is for students or campus staff looking to secure transportation.

#### Key Functions to Highlight on the Landing Page:
1.  **Route & Bus Browser**: Search scheduled departures based on *Origin (From)*, *Destination (To)*, and *Travel Date*.
2.  **Bus Specifications & Comfort Amenities**: Filter and view routes by bus type (e.g., *AC Luxury*, *Executive*, *Standard*) and highlights (e.g., *WiFi*, *USB Charging*, *Toilet*, *Air Conditioning*).
3.  **Real-Time Seat Booking**: Check total seats vs. remaining seats. Book seats with direct pricing and convenience fee transparency.
4.  **Booking References**: Generate a unique ticket reference number (e.g., `WP-4839`) for boarding.
5.  **Ticket Wallet**: Check past and active tickets, trip schedules, driver details, and vehicle license plate details.

---

### 🚐 ROLE D: The Bus Driver (Transit Provider)
This role is for university transport operators, shuttle drivers, or inter-state bus drivers.

#### Key Functions to Highlight on the Landing Page:
1.  **Route Poster**: Schedule rides by specifying origin, destination, date, departure/arrival times, fare, total seats, bus type, and comfort amenities.
2.  **Vehicle Profiles**: Maintain vehicle model information and registration/license plate numbers.
3.  **Passenger Boarding Roster**: Track all booked passengers per scheduled route, displaying passenger names, contact numbers, emails, and assigned seat numbers.
4.  **Boarding Check-In Status**: Update passenger boarding statuses (e.g., marking passengers as checked-in or managing cancellations).
5.  **Trip Status Controls**: Mark trips as `scheduled` ➔ `active` (on the road) ➔ `completed` or `cancelled`, automatically updating passengers.

---

### 🛡️ ROLE E: The System Administrator (Backend Control)
This role is for platform managers who audit transactions and manage the campus network.

#### Key Functions to Highlight on the Landing Page (as Trust & Security assurances):
1.  **Platform Stat Analytics**: Centralized metrics dashboard tracking total registered users, active restaurants, orders, routes, bookings, and categories.
2.  **Financial Audit Controls**: Complete overview of platform-wide order revenue and transit ticket revenue.
3.  **Vendor Operations Management**: Ability to suspend or remove restaurants and audit menu compliance.
4.  **Payout Approval System**: Review pending withdrawal requests, approve transactions, or cancel them (which automatically refunds the balance back to the vendor).

---

## ─── 4. Recommended Landing Page Structure & Copy ───

Your landing page should have a clear, high-converting flow that speaks to both students (consumers) and vendors/drivers (partners):

### I. Header
*   **Left**: Dynamic logo text `WINNERSON PLEXUS` (Bold Charcoal + Light Brown).
*   **Center**: Features | Partner with Us | Drive | About.
*   **Right**: "Get Started" (Primary tint button) or "Sign In" link.

### II. Hero Section (First Impression)
*   **Heading**: *Campus life, made easy.*
*   **Subheading**: *Order meals from top campus kitchens or book your shuttle ride in real-time. Exclusively tailored for the David Umahi Federal University of Health Sciences (DUFUHS).*
*   **Dual Visual Showcase**: A split container representing the two main services:
    *   **Culinary Wing**: Premium showcase of top campus dishes (burgers, jollof rice) with badges like "Bestseller".
    *   **Transit Wing**: Premium shuttle layout showing route lists (e.g., *Ibadan to Lagos*, *Abuja to Kano*) with amenities like "WiFi" and "AC" tags.
*   **Call to Actions**:
    *   Primary CTA: "Download the App" (links to Expo/App stores).
    *   Secondary CTA: "Become a Partner (Restaurant Owner / Driver)".

### III. The Interactive "Role Switcher" Mockup (Feature Highlight)
An interactive tabs container that simulates the mobile app's role switching mechanism:
*   **Tab 1: Order Food**: Shows a simulated screen of browsing menus, adding Egusi Soup or Truffle Burgers to the cart, and tracking the preparation.
*   **Tab 2: Book Shuttle**: Shows a simulated screen of selecting seats, filtering by Luxury AC, and viewing the booking reference.
*   **Tab 3: Restaurant Dashboard**: Shows a simulated performance chart with sales tracking and withdrawal buttons.
*   **Tab 4: Driver Manifest**: Shows a list of passenger names, seats, and route start controls.

### IV. Dynamic Campus Live Stats (Trust & Scale)
Show mock/live counters that highlight movement:
*   `₦30,000+` Food Transactions Safely Processed.
*   `1,500+` Seats Booked & Traveled.
*   `4.9/5.0` Average Transit Rating.
*   `4` Verified Culinary Partners on Campus.

### V. Partner Portals (Acquisition)
*   **For Restaurants**: *“Expand your campus reach.”* Highlight menu manager, analytics dashboard, and fast bank withdrawals.
*   **For Drivers**: *“Fill your seats, fast.”* Highlight route planner, passenger manifests, and license plate registry.

### VI. Secure Checkout & Reliability (Technical highlights)
*   Highlight secure token-based authentication.
*   Secure payment methods using card tokens.
*   Instant push notification updates using standard socket/polling services.
*   Dark Mode integration (seamless light/dark themes according to device settings).

### VII. Footer
*   Official branding details, copyright by **Winnerson Group**, direct link to the Privacy Policy (`/privacy`), and contact information for the Help Center.

---

*This document was auto-generated by auditing the **Winnerson Plexus** codebase, backend models, API routes, and global React context configuration.*
