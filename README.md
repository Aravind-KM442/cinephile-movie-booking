# CineReserve - Movie Booking System

A complete movie booking system built with Node.js, Express, MySQL, and Vanilla JS.

## Features
- **User Authentication**: Register and Login for users.
- **Admin Panel**: Manage movies (Add/Delete) and view all bookings.
- **Movie Browsing**: Users can see available movies with posters and details.
- **Seat Selection**: Interactive 5x10 seat layout with dynamic pricing.
- **Ticket Generation**: Digital ticket with PDF download feature (using jsPDF).
- **Responsive Design**: Premium dark-mode UI with glassmorphism effects.

## Setup Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed.
- [MySQL](https://www.mysql.com/) server running.

### 2. Database Setup
1. Open your MySQL client (e.g., MySQL Workbench, phpMyAdmin, or terminal).
2. Run the commands in `schema.sql` to create the database and tables.
   ```sql
   SOURCE schema.sql;
   ```
   *Alternatively, copy and paste the content of `schema.sql` into your SQL editor.*

### 3. Backend Configuration
1. Open the `.env` file.
2. Update the database credentials (`DB_HOST`, `DB_USER`, `DB_PASS`) to match your local setup.
3. Change `JWT_SECRET` to a secure random string.

### 4. Installation
Install the required Node.js packages:
```bash
npm install
```

### 5. Running the Application
Start the server:
```bash
node server.js
```
The application will be available at `http://localhost:5000`.

## Default Credentials
- **Admin**:
  - ID: `admin`
  - Password: `admin123`

## Technology Stack
- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (ES6+), [jsPDF](https://parall.ax/products/jspdf)
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Auth**: JSON Web Tokens (JWT), BcryptJS (Hashing)
