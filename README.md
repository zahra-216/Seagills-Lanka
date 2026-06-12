# Seagills Lanka — Delivery Management System

A full-stack delivery management system built with the MERN stack for **Seagills Lanka**, a delivery company handling perishable and non-perishable goods (fresh fish, meat, vegetables, fruits, and spices). The platform combines the convenience of pre-ordering with a unique "en-route" model, where customers can request a stop from a delivery truck already on its route and buy products on the spot.

## Overview

The system centralizes order processing, inventory monitoring, truck coordination, and real-time tracking into one platform, serving both bulk/wholesale buyers and individual customers. It connects five user roles — registered customers, unregistered customers, administrators, stock managers, and delivery coordinators.

## Main Subsystems

- **Pre-Order Management** — customers browse items, place pre-orders, and receive automated e-bills and confirmations
- **En-route Order Management** — customers request a stop from a nearby active truck; coordinators accept/reject based on location and stock
- **Stock Management** — real-time inventory tracking with automatic low-stock alerts and reporting
- **Real-Time Truck Tracking & Route Management** — live truck locations on an interactive map with role-based views
- **Truck Logistics Management** — daily truck loading, on-truck order handling, payment recording, delivery status updates, and trip closure with incident tracking

## Tech Stack

- **Frontend:** React.js, React-Leaflet (OpenStreetMap tiles)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (MongoDB Atlas)
- **Real-time:** Socket.IO for live truck updates, Turf.js for proximity/geofencing
- **Auth & Security:** Role-based access control, JWT, password hashing
- **Testing:** Postman, Thunder Client

## My Role

Group project (team of 5). I owned the **Truck Logistics Management** subsystem and built it full-stack — both the React frontend and the Node.js/Express backend. This subsystem covers:

- Daily truck loading: recording goods loaded onto each truck per run, with quantities and categories
- Managing assigned pre-orders and en-route orders at the truck level during a delivery run
- Recording payments (cash/card) for both pre-orders and en-route orders, synced to the central system
- Updating delivery status (delivered, failed, delayed) per order
- Trip closure: finalizing completed and pending deliveries, payments, and logging incidents (breakdowns, delays) with location, time, and cause
