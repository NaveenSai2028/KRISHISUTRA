# KrishiSutra — Direct Farm-to-Market & Smart Price Discovery Platform

A mobile-first, multilingual web application built to help smallholder farmers compare net profits, receive direct price quotations from real buyers, book quantity-matched rental vehicles, and manage registrations and platform records in one place.

## Key Features
- **Mobile-First Login & Registration:** Clean touch-friendly UI with role selection (`Farmer`, `Buyer`, `Vehicle`, `Reverse Mkt`, `Admin`), 8-produce visual grid, and 1-tap demo logins.
- **8 Core Produce Categories:** Flowers, Coconuts, Vegetables, Tomato, Carrot, Onion, Potato, and Chilli.
- **Smart Selling AI Engine:** Compares net cash in hand across nearby markets after transport, waiting detention, cess, and spoilage deductions, with *Sell Now vs. Hold* forecasts and a *What-If* simulator.
- **Reverse Buyer Marketplace:** Realistic price quotations from **Blinkit, JioMart, Vegetable Shops, Hotels & Restaurants, and Wedding Functions/Caterers**. Supports accepting quotes (digital contract slip), counter-bidding, and posting open farmer lots.
- **Vehicle Rentals & Smart Recommender:** Automatically recommends **Tata Ace** (1–13 Qtl), **Bolero** (14–25 Qtl), **Tractor** (26–45 Qtl), or **Eicher** (46–90 Qtl) based on harvest quantity, with driver directory, booking OTPs, and 50%-off shared load pooling.
- **Unified Registrations & Admin Console:** Persistent `localStorage`-backed live state for Farmers, Reverse Marketing lots, Rental Vehicles, Buyers/Quotations, Deals, Counter-Bids, and Vehicle Bookings.
- **Multilingual Voice Assistant:** English default with 1-tap switching to Telugu, Tamil, and Hindi.

## Tech Stack
- React 19, Vite 8, Tailwind CSS 4
- Lucide React, `canvas-confetti`, Web Speech API

## Run Locally
```bash
npm install
npm run dev
```
