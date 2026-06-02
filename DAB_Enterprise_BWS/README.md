# DAB Enterprise Ltd — Business Web Solution (BWS)

## Project Structure
```
DAB_Enterprise_BWS/
├── backend-project/     # Node.js + Express + MySQL
└── frontend-project/    # React.js + Tailwind CSS
```

---

## 1. Database Setup
1. Open MySQL and run the SQL file:
   ```
   mysql -u root -p < backend-project/database.sql
   ```

---

## 2. Backend Setup
```bash
cd backend-project
```
- Edit `.env` and set your MySQL password if needed:
  ```
  DB_PASSWORD=your_mysql_password
  ```
- Seed the default admin user:
  ```bash
  node seed.js
  ```
  Default credentials: **admin / Admin@DAB2026!**

- Start the server:
  ```bash
  npm start
  ```
  Server runs on: http://localhost:5000

---

## 3. Frontend Setup
```bash
cd frontend-project
npm start
```
App runs on: http://localhost:3000

---

## Features
- Session-based login with encrypted password (bcrypt)
- Product management (Add, View, Edit, Delete)
- Sales management (Add, View, Edit, Delete) with stock validation
- Stock Status tracking (auto-updated on sales)
- Daily Sales Report with total revenue
- Daily Stock Status Report (Product Name, Stored Qty, Sold Qty, Remaining Qty)
- Responsive UI with Tailwind CSS

---

## ERD Summary
- **Product** (ProductID PK, ProductName, Category, Quantity, UnitPrice, TotalPrice)
- **Sales** (SaleID PK, ProductID FK → Product, SoldQuantity, SoldUnitPrice, SoldTotalPrice, SalesDate)
- **StockStatus** (StockID PK, ProductID FK → Product, AvailableQuantity, SoldQuantity, RemainingQuantity)
- **Users** (UserID PK, Username, Password)

Relationships:
- Product **1 → Many** Sales
- Product **1 → 1** StockStatus
