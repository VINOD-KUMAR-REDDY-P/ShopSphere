# ShopSphere – Multi-Vendor E-Commerce Marketplace

## 1. Project Overview

ShopSphere is a web-based multi-vendor e-commerce marketplace that connects customers, sellers, and administrators through a unified platform.

Customers can browse products, manage shopping carts, make payments, and track orders. Sellers can manage their products, inventory, and order fulfilment. Administrators can manage users, approve sellers, and monitor marketplace activities.

## 2. Objectives

- Develop a multi-vendor e-commerce platform.
- Provide role-based authentication and authorization.
- Enable sellers to manage products and inventory.
- Implement secure online payments.
- Provide order management and fulfilment tracking.
- Support real-time notifications.
- Provide administrative control over marketplace operations.

## 3. Technology Stack

**Frontend:** React, Vite, Tailwind CSS, React Router, Redux Toolkit

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**Authentication:** JWT, bcrypt

**Payments:** Razorpay

**Real-time communication:** Socket.IO

**Testing:** Jest, Supertest, Vitest, React Testing Library

**Deployment:** Vercel, Render, MongoDB Atlas

## 4. User Roles

### Customer
- Register and log in.
- Browse and search products.
- Add products to cart.
- Checkout and make payments.
- View orders and track fulfilment.
- Receive notifications.

### Seller
- Register as a seller.
- Manage products.
- Monitor inventory and stock history.
- View customer orders.
- Update order fulfilment status.
- Receive notifications.

### Administrator
- View marketplace statistics.
- Manage users.
- Approve or reject seller applications.
- Manage products and orders.
- Monitor marketplace operations.

## 5. Major Modules

1. Authentication and Authorization
2. Product and Category Management
3. Seller Dashboard
4. Inventory Management
5. Shopping Cart
6. Checkout and Payment
7. Order Management
8. Admin Dashboard
9. Real-Time Notifications
10. Testing and Security

## 6. System Architecture

The application follows a client-server architecture.

The React frontend communicates with the Express backend through REST APIs. The backend validates requests, applies authorization rules, and interacts with MongoDB through Mongoose.

Razorpay handles payment processing, while Socket.IO provides real-time notifications.

## 7. Security Features

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization.
- Seller and customer ownership validation.
- Server-side price and stock validation.
- Razorpay payment signature verification.
- API rate limiting.
- Security headers.
- Input validation and centralized error handling.

## 8. Installation and Execution

### Backend

```bash
cd server
npm install
```

Create a `.env` file using the required environment variables.

```bash
npm run dev
```

### Frontend

```bash
cd client
npm install
```

Create a `.env` file containing the frontend API and Socket.IO URLs.

```bash
npm run dev
```

## 9. Testing

Backend tests:

```bash
cd server
npm test
```

Frontend tests:

```bash
cd client
npm test
npm run build
```

## 10. Deployment

The frontend can be deployed using Vercel, the backend using a Node.js hosting provider such as Render, and the database using MongoDB Atlas.

## 11. Future Enhancements

- Product recommendations using machine learning.
- Advanced sales analytics.
- Coupon and discount management.
- Shipment tracking integration.
- Automated refunds.
- Multi-language support.
- Redis-based real-time scaling.

## 12. Conclusion

ShopSphere demonstrates the development of a full-stack multi-vendor e-commerce application with role-based access, inventory management, payment integration, order fulfilment, and real-time communication.