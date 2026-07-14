# FarmCart - Direct Farmer Market

A full-stack e-commerce platform that connects farmers directly with customers, eliminating middlemen and providing fresh produce at better prices.

## 🌾 Features

### For Farmers
- Add and manage crop/products
- Upload product images
- Set prices and quantities
- View nearby branch inventory
- Track orders
- Withdraw earnings
- View sales analytics

### For Customers
- Browse and search fresh products
- Add to cart and wishlist
- Place orders with multiple products
- Track order status
- Online payment integration
- Address management
- Product reviews and ratings

### For Admin
- Product approval system
- User management
- Sales analytics
- Generate reports

## 🛠️ Technology Stack

### Frontend
- HTML5
- CSS3
- JavaScript (ES6+)

### Backend
- Node.js
- Express.js

### Database
- MySQL

### Additional Libraries
- bcryptjs (password hashing)
- jsonwebtoken (authentication)
- cors (cross-origin resource sharing)
- multer (file uploads)
- nodemailer (email notifications)

## 📁 Project Structure

```
FarmCart/
│
├── frontend/
│   ├── html/
│   │   ├── index.html          # Home page
│   │   ├── login.html          # Login page
│   │   ├── register.html       # Registration page
│   │   ├── products.html       # Products listing
│   │   └── dashboard.html      # User dashboard
│   ├── css/
│   │   └── style.css           # Main stylesheet
│   └── js/
│       ├── main.js             # Main JavaScript
│       ├── auth.js             # Authentication logic
│       ├── products.js         # Products functionality
│       └── dashboard.js        # Dashboard logic
│
├── backend/
│   ├── config/
│   │   └── database.js         # Database configuration
│   ├── controllers/
│   │   ├── authController.js   # Authentication controller
│   │   ├── productController.js # Product controller
│   │   └── orderController.js  # Order controller
│   ├── middleware/
│   │   └── auth.js             # Authentication middleware
│   ├── models/
│   │   ├── User.js             # User model
│   │   ├── Farmer.js           # Farmer model
│   │   ├── Product.js          # Product model
│   │   └── Order.js            # Order model
│   ├── routes/
│   │   ├── auth.js             # Authentication routes
│   │   ├── products.js         # Product routes
│   │   ├── orders.js           # Order routes
│   │   ├── users.js            # User routes
│   │   ├── payments.js         # Payment routes
│   │   └── admin.js            # Admin routes
│   ├── .env                    # Environment variables
│   ├── package.json            # Dependencies
│   └── server.js               # Main server file
│
└── database/
    └── schema.sql              # Database schema
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server (v8.0 or higher)
- Code editor (VS Code recommended)

### Version Information
- **Backend Version**: 1.0.0
- **Frontend Version**: 1.0.0
- **Node.js**: v16.0.0 or higher
- **Express**: ^4.18.2
- **MySQL2**: ^3.6.0
- **JWT**: ^9.0.2
- **bcryptjs**: ^2.4.3

### Step 1: Clone/Download the Project
Navigate to the project directory:
```bash
cd FarmCart
```

### Step 2: Set Up Database
1. Open MySQL Command Line or MySQL Workbench
2. Run the schema file to create database and tables:
```bash
mysql -u root -p < database/schema.sql
```
Or execute the SQL commands in `database/schema.sql` manually.

### Step 3: Configure Environment Variables
Edit `backend/.env` file and update with your MySQL credentials and UPI ID:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=farmcart
JWT_SECRET=your_jwt_secret_key_here
UPI_ID=your_upi_id@upi  # Add your UPI ID for payments (e.g., farmcart@upi)
```

### Step 4: Install Backend Dependencies
Navigate to the backend folder and install dependencies:
```bash
cd backend
npm install
```

### Step 5: Start the Server
```bash
npm start
```
Or for development with auto-reload:
```bash
npm run dev
```

### Step 6: Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

## 👤 Default Admin Credentials
- Email: admin@farmcart.com
- Password: admin123

**Important:** Change the admin password after first login!

## 📱 Usage Guide

### For Customers
1. Register as a customer
2. Browse products by category
3. Add products to cart
4. Place order with delivery details
5. Track order status

### For Farmers
1. Register as a farmer
2. Fill in farm and bank details
3. Add products with images, prices, and quantities
4. Wait for admin approval
5. Manage orders and withdraw earnings

### For Admin
1. Login with admin credentials
2. Approve pending products
3. Manage users
4. View sales analytics
5. Generate reports

## 🔧 API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/profile` - Get user profile
- PUT `/api/auth/profile` - Update user profile

### Products
- GET `/api/products` - Get all products
- GET `/api/products/:id` - Get single product
- GET `/api/products/categories` - Get categories
- POST `/api/products` - Add product (Farmer only)
- PUT `/api/products/:id` - Update product (Farmer only)
- DELETE `/api/products/:id` - Delete product (Farmer only)

### Orders
- POST `/api/orders` - Create order
- GET `/api/orders/my-orders` - Get user orders
- GET `/api/orders/farmer/orders` - Get farmer orders
- GET `/api/orders/:id` - Get order details
- PUT `/api/orders/:id/cancel` - Cancel order

### Admin
- GET `/api/admin/users` - Get all users
- GET `/api/admin/orders` - Get all orders
- GET `/api/admin/products/pending` - Get pending products
- PUT `/api/admin/products/:id/approve` - Approve product
- GET `/api/admin/farmers` - Get all farmers

## 🔮 Future Enhancements

- [ ] Razorpay/Stripe payment integration
- [ ] SMS notifications (Twilio)
- [ ] Email notifications
- [ ] Live order tracking
- [ ] Mobile app (React Native)
- [ ] Advanced search and filters
- [ ] Discount coupons system
- [ ] Farmer ratings and reviews
- [ ] Multi-language support
- [ ] Real-time chat support

## 📄 License

This project is created for educational purposes.

## 👨‍💻 Author

Created as a final year project for BCA/MCA students.

## 🙏 Acknowledgments

- Inspired by Flipkart, Amazon, and Blinkit
- Built for the benefit of farmers and customers

---

**Note:** This is a student project. For production use, additional security measures and optimizations should be implemented.
