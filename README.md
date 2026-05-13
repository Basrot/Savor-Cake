# 🎂 Savor Cake Management System

> Modern bakery management website built for managing products, orders, customers, promotions and business operations for Vietnamese bakery stores.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/Frontend-ReactJS-61DAFB)
![Firebase](https://img.shields.io/badge/Database-Firebase-FFCA28)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6)
![Vite](https://img.shields.io/badge/Build-Vite-646CFF)

---

## 📌 Introduction

Savor Cake Management System is a web-based bakery store management platform developed for the Software Engineering course.

The system helps bakery stores manage:
- Products
- Categories
- Orders
- Customers
- Promotions
- Shopping carts
- Employees
- Suppliers
- Revenue statistics

The project was designed based on real-world business analysis from a bakery store in Vietnam.

---

## 🚀 Main Features

### 👤 Authentication & Authorization
- Login / Logout
- User role management
- Employee account management
- Secure authentication

### 🍰 Product Management
- Add / Edit / Delete products
- Product categorization
- Product searching & filtering
- Inventory quantity management

### 🛒 Shopping Cart
- Add products to cart
- Update cart quantity
- Remove products
- Checkout process

### 📦 Order Management
- Create orders
- Cancel orders
- Order tracking
- Order history

### 🎁 Promotion Management
- Create vouchers
- Update discount campaigns
- Apply promotions to orders

### 👥 Customer Management
- Customer information storage
- Purchase history tracking

### 🏪 Supplier Management
- Add suppliers
- Edit supplier information
- Supplier searching

### 📊 Analytics & Reporting
- Revenue statistics
- Best-selling products
- Monthly / daily reports

---

## 🏗️ System Architecture

```bash
Frontend  : ReactJS + TypeScript + Vite
Backend   : Firebase Services
Database  : Firebase Firestore
Hosting   : Firebase Hosting
Auth      : Firebase Authentication

🛠️ Technologies Used
Technology	Purpose
ReactJS	Frontend UI
TypeScript	Static typing
Vite	Build tool
Firebase	Backend & Database
Firestore	NoSQL database
Firebase Auth	Authentication
CSS / SCSS	UI Styling

📂 Project Structure
BUILD_DANHMUC/
│
├── public/                 # Static assets
├── src/                    # Main source code
│   ├── components/         # Reusable components
│   ├── pages/              # Application pages
│   ├── services/           # Firebase services
│   ├── layouts/            # Layout components
│   ├── hooks/              # Custom hooks
│   ├── utils/              # Utility functions
│   └── routes/             # Routing configuration
│
├── firebase-blueprint.json
├── firestore.rules
├── server.ts
├── vite.config.ts
├── tsconfig.json
└── package.json


🔥 Firebase Integration

The project uses Firebase as the backend infrastructure:

Firebase Authentication
Firebase Firestore
Firebase Hosting
Firebase Security Rules
Example Collections
users/
products/
categories/
orders/
customers/
suppliers/
promotions/
carts/
⚙️ Installation
1️⃣ Clone repository
git clone https://github.com/your-username/savor-cake-management.git
2️⃣ Install dependencies
npm install
3️⃣ Configure environment variables

Create .env file:


  "projectId": "savor-cake-e48d7",
  "appId": "1:113111345134:web:37dc1f97e12cafacadd0ff",
  "apiKey": "AIzaSyBoPUD5170-kBxiqWaBkQmIgeo1nTDZ9GI",
  "authDomain": "savor-cake-e48d7.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "savor-cake-e48d7.firebasestorage.app",
  "messagingSenderId": "113111345134",
  "measurementId": "G-M2B7MJYZDG"

4️⃣ Run project
npm run dev
🖥️ System Roles
Role	Permissions
Admin	Full system access
Employee	Order & customer management
Customer	Shopping & order tracking
📈 Non-functional Requirements
Fast response time
Secure authentication
Role-based authorization
Easy-to-use interface
Scalable architecture
Stable data storage with Firebase
📊 Software Engineering Artifacts

This project includes:

SRS Documentation
UML Diagrams
Use-case Diagrams
Sequence Diagrams
Activity Diagrams
Class Diagrams
Deployment Diagrams
🔮 Future Development
Online payment integration
Mobile application
AI product recommendations
Real-time order notifications
Multi-branch management
Delivery tracking
📷 Screenshots

Add your screenshots here

/docs/images/homepage.png
/docs/images/admin-dashboard.png
/docs/images/cart.png
🧪 Testing

System testing includes:

Authentication testing
Product CRUD testing
Cart functionality testing
Order workflow testing
Permission testing
👨‍💻 Development Team
Member	Responsibility
Nguyễn Gia Nam	Requirement Analysis & Authentication
Phạm Thanh Thủy	Promotions & Orders
Mai Phương Thùy	Suppliers & Statistics
Nguyễn Bá Việt	Customer Order Management
Lương Gia Bảo	Cart & Category Management
📚 Academic Information
Subject: Software Engineering
University: University of Transport Technology
Instructor: Lê Trung Kiên
📄 License

This project is developed for educational purposes.

MIT License © 2026

⭐ Project Highlights
Real-world business analysis
Firebase cloud architecture
Role-based management system
Full software engineering workflow
Scalable e-commerce structure

File README này đã theo style:
- chuẩn GitHub chuyên nghiệp
- giống portfolio junior/senior dev
- có hơi hướng startup product
- recruiter nhìn vào sẽ dễ đánh giá project hơn rất nhiều so với README sinh viên thông thường.
