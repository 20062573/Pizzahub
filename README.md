PizzaHub — Full Stack Pizza Management System

PizzaHub is a full-stack web application designed to simulate an online pizza ordering system. It allows users to browse pizzas, customize their orders, and place them easily. It also provides an admin interface to manage pizzas and monitor orders.

This project was built to understand how a real-world application works across the full stack, including frontend development, backend APIs, database integration, authentication, and email notifications.

Tech Stack: React.js, Node.js, Express.js, MongoDB, Nodemailer

Project Structure

The project is divided into backend and frontend:

pizza-system/
├── backend/
│   ├── config/              MongoDB connection
│   ├── controllers/         Application logic
│   ├── middleware/          Authentication (JWT)
│   ├── models/              Database schemas
│   ├── routes/              API endpoints
│   ├── .env.example         Environment template
│   └── server.js            Entry point
│
└── frontend/
    └── src/
        ├── components/      UI components
        ├── context/         State management
        ├── pages/           Application pages
        ├── services/        API calls
        ├── App.jsx          Routing
        └── main.jsx         Entry point
Getting Started

Follow these steps to run the project locally.

1. Install Required Software

Make sure the following are installed:

Node.js (LTS version)
MongoDB (or use MongoDB Atlas as configured below)
Git
Visual Studio Code or any code editor

Verify installation:

node -v
npm -v
2. Backend Setup
cd pizza-system/backend
npm install
cp .env.example .env

Open the .env file and replace with the following:

PORT=5001
MONGO_URI=mongodb+srv://bhargavmodugula:bhargavm4469@cluster0.ahwluiy.mongodb.net/pizzahub
JWT_SECRET=any_random_secret_string_here
JWT_EXPIRE=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=orderspizzahub@gmail.com
EMAIL_PASS=siiirbjoivbdcmeg
EMAIL_FROM=PizzaHub <orderspizzahub@gmail.com>

CLIENT_URL=http://localhost:5173
3. Run Backend Server
npm run dev

You should see the server running on:

http://localhost:5001
4. Frontend Setup

Open a new terminal:

cd pizza-system/frontend
npm install
npm run dev

Open in browser:

http://localhost:5173

Demo Login Credentials

Use the following accounts to test the application:

Admin Account

Email: bhargavmodugula2003@gmail.com

Password: bhargav

This account can manage pizzas and orders.

User Account

Email: modugulabhargav@gmail.com

Password: orders

This account can be used to place orders and test the user flow.

Features
User Features
Browse available pizzas
Filter pizzas by category
Customize pizza (size, crust, toppings)
Add to cart and manage quantity
Place orders
Receive order confirmation emails
Track order status
View order history
Admin Features
Dashboard with order insights
Add, update, and delete pizzas
Manage availability of pizzas
View all orders
Update order status
Filter orders by status
API Overview
Authentication
Register user
Login user
Get profile
Update profile
Pizzas
Get all pizzas
Get pizza by ID
Add pizza (admin only)
Update pizza (admin only)
Delete pizza (admin only)
Orders
Place new order
Get user orders
Get order details
Cancel order
Admin can view and manage all orders
Email Configuration

The application uses Gmail SMTP through Nodemailer to send order confirmation emails.

Make sure:

The email account has App Password enabled
Credentials are correctly added in .env
Deployment

You can deploy the application using:

Backend: Render or Railway
Frontend: Vercel or Netlify
Database: MongoDB Atlas (already configured)

Update environment variables accordingly when deploying.

Common Issues
MongoDB connection error: Check if your Atlas connection string is correct
CORS issues: Ensure CLIENT_URL matches frontend URL
Authentication errors: Clear browser storage
Email issues: Verify Gmail App Password
Port already in use: Change PORT in .env
Dependencies
Backend
express
mongoose
bcryptjs
jsonwebtoken
cors
dotenv
nodemailer
nodemon
Frontend
react
react-router-dom
axios
vite
Final Note

This project demonstrates a complete full-stack application with authentication, order management, and email functionality. It is suitable for learning purposes and showcasing practical development skills.