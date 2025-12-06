# BookHaven - Library Management System

A comprehensive PHP/MySQL library management system with a modern web interface. This system provides complete functionality for managing books, members, and transactions in a library setting.

## 🌟 Features

### 📚 Book Management
- Complete CRUD operations for books
- Advanced search and filtering capabilities
- Book availability tracking
- Popular books analytics
- Cover image support
- Genre categorization

### 👥 Member Management
- User registration and authentication
- Profile management
- Member statistics and history
- Admin member oversight
- Account activation/deactivation

### 📋 Transaction Management
- Book checkout and return processing
- Due date tracking and overdue management
- Fine calculation system
- Transaction history
- Real-time availability updates

### 🎨 Modern Web Interface
- Responsive design for all devices
- Dark/light theme support
- Single Page Application (SPA) experience
- Real-time data updates
- Intuitive user interface

### 🔐 Security Features
- Secure password hashing
- Session management
- SQL injection prevention
- Input validation and sanitization
- Admin access controls

## 🛠️ Technology Stack

- **Backend**: PHP 7.4+
- **Database**: MySQL 5.7+
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Server**: Apache (XAMPP recommended)
- **Architecture**: RESTful API with MVC pattern

## 📋 Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache web server
- XAMPP/WAMP/MAMP (recommended for local development)

## 🚀 Installation Guide

### 1. Set Up Local Environment

1. **Install XAMPP**
   - Download from [https://www.apachefriends.org/](https://www.apachefriends.org/)
   - Install and start Apache and MySQL services

### 2. Database Setup

1. **Create Database**
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Create a new database named `library_db`

2. **Import Schema**
   - Navigate to the `database` folder
   - Import `schema.sql` into your `library_db` database
   - This will create all tables and insert sample data

### 3. Project Setup

1. **Copy Files**
   ```bash
   # Copy all files to your XAMPP htdocs directory
   cp -r * /path/to/xampp/htdocs/library-system/
   ```

2. **Configure Database Connection**
   - Open `config/database.php`
   - Update database credentials if needed (default works with XAMPP)

3. **Set Permissions**
   ```bash
   # Ensure proper permissions (Linux/Mac)
   chmod -R 755 /path/to/xampp/htdocs/library-system/
   ```

### 4. Access the Application

1. **Open in Browser**
   - Navigate to `http://localhost/library-system/public/`
   - You should see the BookHaven homepage

2. **Test Login**
   - **Admin Account**: admin@library.com / password
   - **Regular User**: john.doe@email.com / password

## 📁 Project Structure

```
library-system/
├── config/
│   └── database.php          # Database configuration
├── classes/
│   ├── Book.php             # Book management class
│   ├── Member.php           # Member management class
│   └── Transaction.php      # Transaction management class
├── api/
│   ├── books.php            # Books API endpoints
│   ├── members.php          # Members API endpoints
│   └── transactions.php     # Transactions API endpoints
├── database/
│   └── schema.sql           # Database schema and sample data
├── public/
│   ├── index.php            # Main application entry point
│   └── assets/
│       ├── css/
│       │   └── styles.css   # Application styles
│       └── js/
│           └── app.js       # Frontend JavaScript
└── README.md
```

## 🎯 Usage Guide

### For Regular Users

1. **Registration**
   - Click "Register" in the header
   - Fill in your details
   - Login with your credentials

2. **Browse Books**
   - Use the "Books" section to browse the catalog
   - Search by title, author, or genre
   - Filter by availability and sort options

3. **Checkout Books**
   - Click on any available book
   - Click "Checkout Book" in the details modal
   - View your active loans in the Dashboard

4. **Return Books**
   - Go to your Dashboard
   - Click "Return Book" for any active loan
   - Late fees will be calculated automatically

### For Administrators

1. **Admin Access**
   - Login with admin@bookhaven.com / admin123
   - Access the "Admin" section in navigation

2. **Manage Books**
   - Add new books with complete details
   - Edit existing book information
   - Delete books (if no active transactions)

3. **Manage Members**
   - View all registered members
   - Activate/deactivate accounts
   - View member statistics

4. **Monitor Transactions**
   - View all active and completed transactions
   - Track overdue books
   - Generate reports and statistics

## 🔧 API Documentation

### Books API (`/api/books.php`)

- `GET /api/books.php` - Get all books with filtering
- `GET /api/books.php?id=1` - Get specific book
- `POST /api/books.php` - Create new book (admin only)
- `PUT /api/books.php?id=1` - Update book (admin only)
- `DELETE /api/books.php?id=1` - Delete book (admin only)

### Members API (`/api/members.php`)

- `POST /api/members.php` - Register/Login
- `GET /api/members.php?action=profile` - Get user profile
- `PUT /api/members.php` - Update profile
- `GET /api/members.php?action=all` - Get all members (admin only)

### Transactions API (`/api/transactions.php`)

- `POST /api/transactions.php` - Checkout/Return books
- `GET /api/transactions.php?action=active` - Get active loans
- `GET /api/transactions.php?action=history` - Get transaction history
- `GET /api/transactions.php?action=all` - Get all transactions (admin only)

## 🎨 Customization

### Themes
- Modify CSS custom properties in `public/assets/css/styles.css`
- Add new color schemes by updating the `:root` variables

### Features
- Extend the PHP classes to add new functionality
- Add new API endpoints for additional features
- Customize the frontend JavaScript for new interactions

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check XAMPP MySQL service is running
   - Verify database credentials in `config/database.php`
   - Ensure `library_db` database exists

2. **Permission Denied**
   - Check file permissions on your web directory
   - Ensure Apache has read/write access

3. **API Errors**
   - Check browser console for JavaScript errors
   - Verify API endpoints are accessible
   - Check PHP error logs in XAMPP

### Debug Mode
- Enable PHP error reporting in development:
  ```php
  error_reporting(E_ALL);
  ini_set('display_errors', 1);
  ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the code comments for implementation details

## 🚀 Future Enhancements

- Email notifications for due dates
- Book reservation system
- Reading recommendations
- Mobile app development
- Advanced reporting features
- Integration with external book APIs

---

**BookHaven** - Making library management simple and efficient! 📚✨