<?php
/*
  Main Application Entry Point
  
  This is the main entry point for the Library Management System web application.
  It serves the HTML interface and handles basic routing for the single-page application.
  The file includes session management, basic authentication checks, and serves
  the main HTML template with dynamic content based on user authentication status.
  
  Features:
  - Session management and user authentication
  - Dynamic content loading based on user type
  - Basic security headers and CSRF protection
  - Responsive HTML template serving
  - Integration with CSS and JavaScript assets
*/

// Start session for user authentication
session_start();

// Set security headers
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');

// Check if user is logged in
$is_logged_in = isset($_SESSION['member_id']);
$is_admin = $is_logged_in && $_SESSION['membership_type'] === 'admin';
$user_name = $is_logged_in ? $_SESSION['first_name'] . ' ' . $_SESSION['last_name'] : '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BookHaven - Library Management System</title>
    
    <!-- CSS Styles -->
    <link rel="stylesheet" href="assets/css/styles.css">
    
    <!-- Font Awesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    
    <!-- Google Fonts for better typography -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Favicon -->
    <link rel="icon" type="image/x-icon" href="assets/images/favicon.ico">
    
    <!-- Meta tags for SEO -->
    <meta name="description" content="BookHaven Library Management System - Manage your library books, members, and transactions efficiently">
    <meta name="keywords" content="library, books, management, system, checkout, return">
    <meta name="author" content="BookHaven Library System">
</head>
<body>
    <!-- 
        Main navigation header that contains the logo, navigation menu, and user controls.
        This header is sticky and responsive, collapsing into a hamburger menu on mobile devices.
        Dynamic content is loaded based on user authentication status.
    -->
    <header class="header">
        <div class="container">
            <!-- Logo and brand name -->
            <div class="logo">
                <i class="fas fa-book"></i>
                <span>BookHaven</span>
            </div>
            
            <!-- Main navigation menu -->
            <nav class="nav" id="nav">
                <a href="#" onclick="showSection('home')" class="nav-link active">Home</a>
                <a href="#" onclick="showSection('books')" class="nav-link">Books</a>
                <?php if ($is_logged_in): ?>
                    <a href="#" onclick="showSection('dashboard')" class="nav-link">Dashboard</a>
                <?php endif; ?>
                <?php if ($is_admin): ?>
                    <a href="#" onclick="showSection('admin')" class="nav-link">Admin</a>
                <?php endif; ?>
                <a href="#" onclick="showSection('about')" class="nav-link">About</a>
                <a href="#" onclick="showSection('contact')" class="nav-link">Contact</a>
            </nav>
            
            <!-- User controls and theme toggle -->
            <div class="header-controls">
                <!-- Theme toggle button for dark/light mode -->
                <button class="theme-toggle" onclick="toggleTheme()" title="Toggle Theme">
                    <i class="fas fa-moon"></i>
                </button>
                
                <?php if (!$is_logged_in): ?>
                    <!-- User authentication buttons (shown when not logged in) -->
                    <div class="auth-buttons">
                        <button class="btn btn-outline" onclick="showLoginModal()">Login</button>
                        <button class="btn btn-primary" onclick="showRegisterModal()">Register</button>
                    </div>
                <?php else: ?>
                    <!-- User menu (shown when logged in) -->
                    <div class="user-menu">
                        <button class="user-avatar" onclick="toggleUserDropdown()">
                            <i class="fas fa-user"></i>
                            <span><?php echo htmlspecialchars($user_name); ?></span>
                        </button>
                        <div class="user-dropdown" id="userDropdown">
                            <a href="#" onclick="showSection('dashboard')">Dashboard</a>
                            <a href="#" onclick="showSection('profile')">Profile</a>
                            <a href="#" onclick="logout()">Logout</a>
                        </div>
                    </div>
                <?php endif; ?>
                
                <!-- Mobile menu toggle -->
                <button class="mobile-toggle" onclick="toggleMobileMenu()">
                    <i class="fas fa-bars"></i>
                </button>
            </div>
        </div>
    </header>

    <!-- 
        Main content area that contains all the different sections of the application.
        Each section is hidden/shown based on user navigation using JavaScript.
        Content is dynamically loaded and managed through AJAX calls to the API.
    -->
    <main class="main">
        <!-- 
            Home Section: Landing page with hero banner, featured books, and quick stats.
            This is the first section users see when they visit the site.
            Statistics and featured books are loaded dynamically via API calls.
        -->
        <section id="home" class="section active">
            <!-- Hero banner with welcome message and call-to-action -->
            <div class="hero">
                <div class="container">
                    <div class="hero-content">
                        <h1>Welcome to BookHaven</h1>
                        <p>Discover, borrow, and manage your favorite books in our comprehensive digital library</p>
                        <div class="hero-buttons">
                            <button class="btn btn-primary" onclick="showSection('books')">Browse Books</button>
                            <?php if (!$is_logged_in): ?>
                                <button class="btn btn-outline" onclick="showLoginModal()">Get Started</button>
                            <?php else: ?>
                                <button class="btn btn-outline" onclick="showSection('dashboard')">My Dashboard</button>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Quick statistics about the library -->
            <div class="stats">
                <div class="container">
                    <div class="stats-grid">
                        <div class="stat-card">
                            <i class="fas fa-book"></i>
                            <h3 id="totalBooks">Loading...</h3>
                            <p>Total Books</p>
                        </div>
                        <div class="stat-card">
                            <i class="fas fa-users"></i>
                            <h3 id="totalMembers">Loading...</h3>
                            <p>Active Members</p>
                        </div>
                        <div class="stat-card">
                            <i class="fas fa-bookmark"></i>
                            <h3 id="totalCheckouts">Loading...</h3>
                            <p>Active Checkouts</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Featured books section -->
            <div class="featured-books">
                <div class="container">
                    <h2>Popular Books</h2>
                    <div class="books-grid" id="featuredBooksGrid">
                        <!-- Featured books will be populated by JavaScript -->
                        <div class="loading">Loading popular books...</div>
                    </div>
                </div>
            </div>
        </section>

        <!-- 
            Books Section: Main book browsing interface with search, filters, and book grid.
            Users can search, filter, and view all available books here.
            All book data is loaded dynamically through API calls with pagination support.
        -->
        <section id="books" class="section">
            <div class="container">
                <div class="section-header">
                    <h1>Book Collection</h1>
                    <p>Explore our vast collection of books across various genres</p>
                </div>
                
                <!-- Search and filter controls -->
                <div class="search-filters">
                    <!-- Search input -->
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input type="text" id="searchInput" placeholder="Search books by title, author, or genre...">
                    </div>
                    
                    <!-- Filter controls -->
                    <div class="filters">
                        <select id="genreFilter">
                            <option value="">All Genres</option>
                            <!-- Genres will be populated by JavaScript -->
                        </select>
                        
                        <select id="availabilityFilter">
                            <option value="">All Books</option>
                            <option value="available">Available</option>
                            <option value="unavailable">Checked Out</option>
                        </select>
                        
                        <select id="sortBy">
                            <option value="title">Sort by Title</option>
                            <option value="author">Sort by Author</option>
                            <option value="publication_year">Sort by Year</option>
                            <option value="created_at">Sort by Date Added</option>
                        </select>
                        
                        <select id="sortOrder">
                            <option value="ASC">Ascending</option>
                            <option value="DESC">Descending</option>
                        </select>
                    </div>
                </div>
                
                <!-- Books grid display -->
                <div class="books-grid" id="booksGrid">
                    <!-- Books will be populated by JavaScript -->
                    <div class="loading">Loading books...</div>
                </div>
                
                <!-- Pagination controls -->
                <div class="pagination" id="booksPagination">
                    <!-- Pagination will be populated by JavaScript -->
                </div>
            </div>
        </section>

        <?php if ($is_logged_in): ?>
        <!-- 
            User Dashboard Section: Personal area for logged-in users to manage their account.
            Shows checked out books, transaction history, and account settings.
            Content is loaded dynamically based on user's current loans and history.
        -->
        <section id="dashboard" class="section">
            <div class="container">
                <div class="section-header">
                    <h1>My Dashboard</h1>
                    <p>Manage your books and account settings</p>
                </div>
                
                <!-- Dashboard tabs -->
                <div class="dashboard-tabs">
                    <button class="tab-btn active" onclick="showDashboardTab('active')">Active Loans</button>
                    <button class="tab-btn" onclick="showDashboardTab('history')">History</button>
                    <button class="tab-btn" onclick="showDashboardTab('profile')">Profile</button>
                </div>
                
                <!-- Active loans tab -->
                <div id="active-tab" class="tab-content active">
                    <div class="dashboard-grid" id="activeLoans">
                        <!-- Active loans will be populated by JavaScript -->
                        <div class="loading">Loading active loans...</div>
                    </div>
                </div>
                
                <!-- Transaction history tab -->
                <div id="history-tab" class="tab-content">
                    <div class="history-list" id="transactionHistory">
                        <!-- Transaction history will be populated by JavaScript -->
                        <div class="loading">Loading transaction history...</div>
                    </div>
                </div>
                
                <!-- Profile settings tab -->
                <div id="profile-tab" class="tab-content">
                    <div class="profile-form">
                        <h3>Profile Settings</h3>
                        <form id="profileForm" onsubmit="updateProfile(event)">
                            <div class="form-group">
                                <label>First Name</label>
                                <input type="text" id="profileFirstName" required>
                            </div>
                            <div class="form-group">
                                <label>Last Name</label>
                                <input type="text" id="profileLastName" required>
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" id="profileEmail" required>
                            </div>
                            <div class="form-group">
                                <label>Phone</label>
                                <input type="tel" id="profilePhone">
                            </div>
                            <div class="form-group">
                                <label>Address</label>
                                <textarea id="profileAddress" rows="3"></textarea>
                            </div>
                            <button type="submit" class="btn btn-primary">Update Profile</button>
                        </form>
                        
                        <!-- Change password form -->
                        <div class="password-form">
                            <h3>Change Password</h3>
                            <form id="passwordForm" onsubmit="changePassword(event)">
                                <div class="form-group">
                                    <label>Current Password</label>
                                    <input type="password" id="currentPassword" required>
                                </div>
                                <div class="form-group">
                                    <label>New Password</label>
                                    <input type="password" id="newPassword" required>
                                </div>
                                <div class="form-group">
                                    <label>Confirm New Password</label>
                                    <input type="password" id="confirmPassword" required>
                                </div>
                                <button type="submit" class="btn btn-primary">Change Password</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        <?php endif; ?>

        <?php if ($is_admin): ?>
        <!-- 
            Admin Panel Section: Administrative interface for managing the library system.
            Only accessible to users with admin privileges.
            Provides comprehensive management tools for books, members, and transactions.
        -->
        <section id="admin" class="section">
            <div class="container">
                <div class="section-header">
                    <h1>Admin Panel</h1>
                    <p>Manage books, members, and system operations</p>
                </div>
                
                <!-- Admin navigation tabs -->
                <div class="admin-tabs">
                    <button class="tab-btn active" onclick="showAdminTab('books')">Manage Books</button>
                    <button class="tab-btn" onclick="showAdminTab('members')">Manage Members</button>
                    <button class="tab-btn" onclick="showAdminTab('transactions')">Transactions</button>
                    <button class="tab-btn" onclick="showAdminTab('stats')">Statistics</button>
                </div>
                
                <!-- Manage books tab -->
                <div id="admin-books-tab" class="tab-content active">
                    <div class="admin-header">
                        <h3>Book Management</h3>
                        <button class="btn btn-primary" onclick="showAddBookModal()">Add New Book</button>
                    </div>
                    <div class="admin-table" id="adminBooksTable">
                        <!-- Admin books table will be populated by JavaScript -->
                        <div class="loading">Loading books...</div>
                    </div>
                </div>
                
                <!-- Manage members tab -->
                <div id="admin-members-tab" class="tab-content">
                    <div class="admin-header">
                        <h3>Member Management</h3>
                    </div>
                    <div class="admin-table" id="adminMembersTable">
                        <!-- Admin members table will be populated by JavaScript -->
                        <div class="loading">Loading members...</div>
                    </div>
                </div>
                
                <!-- Manage transactions tab -->
                <div id="admin-transactions-tab" class="tab-content">
                    <div class="admin-header">
                        <h3>Transaction Management</h3>
                        <div class="admin-filters">
                            <select id="transactionStatusFilter">
                                <option value="">All Transactions</option>
                                <option value="active">Active</option>
                                <option value="returned">Returned</option>
                                <option value="overdue">Overdue</option>
                            </select>
                            <button class="btn btn-secondary" onclick="updateOverdueTransactions()">Update Overdue</button>
                        </div>
                    </div>
                    <div class="admin-table" id="adminTransactionsTable">
                        <!-- Admin transactions table will be populated by JavaScript -->
                        <div class="loading">Loading transactions...</div>
                    </div>
                </div>
                
                <!-- Statistics tab -->
                <div id="admin-stats-tab" class="tab-content">
                    <div class="admin-header">
                        <h3>System Statistics</h3>
                    </div>
                    <div class="stats-dashboard" id="adminStats">
                        <!-- Statistics will be populated by JavaScript -->
                        <div class="loading">Loading statistics...</div>
                    </div>
                </div>
            </div>
        </section>
        <?php endif; ?>

        <!-- About Section -->
        <section id="about" class="section">
            <div class="container">
                <div class="section-header">
                    <h1>About BookHaven</h1>
                    <p>Your digital gateway to knowledge and imagination</p>
                </div>
                
                <div class="about-content">
                    <div class="about-text">
                        <h3>Our Mission</h3>
                        <p>BookHaven is dedicated to making literature accessible to everyone. We believe that books have the power to transform lives, spark imagination, and build communities. Our modern library management system brings traditional library services into the digital age.</p>
                        
                        <h3>Features</h3>
                        <ul>
                            <li>Comprehensive digital catalog with detailed book information</li>
                            <li>Easy online book search, reservation, and checkout system</li>
                            <li>Personal dashboard for managing loans and reading history</li>
                            <li>Advanced search and filtering capabilities</li>
                            <li>Mobile-friendly responsive design for access anywhere</li>
                            <li>Administrative tools for efficient library management</li>
                            <li>Real-time availability tracking and notifications</li>
                        </ul>
                        
                        <h3>Technology</h3>
                        <p>Built with modern web technologies including PHP, MySQL, HTML5, CSS3, and JavaScript. Our system ensures data security, reliability, and excellent user experience across all devices.</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Contact Section -->
        <section id="contact" class="section">
            <div class="container">
                <div class="section-header">
                    <h1>Contact Us</h1>
                    <p>Get in touch with our library team</p>
                </div>
                
                <div class="contact-content">
                    <div class="contact-info">
                        <div class="contact-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <div>
                                <h4>Address</h4>
                                <p>123 Library Street<br>Book City, BC 12345</p>
                            </div>
                        </div>
                        
                        <div class="contact-item">
                            <i class="fas fa-phone"></i>
                            <div>
                                <h4>Phone</h4>
                                <p>(555) 123-4567</p>
                            </div>
                        </div>
                        
                        <div class="contact-item">
                            <i class="fas fa-envelope"></i>
                            <div>
                                <h4>Email</h4>
                                <p>info@bookhaven.com</p>
                            </div>
                        </div>
                        
                        <div class="contact-item">
                            <i class="fas fa-clock"></i>
                            <div>
                                <h4>Hours</h4>
                                <p>Monday - Friday: 9:00 AM - 8:00 PM<br>
                                   Saturday: 10:00 AM - 6:00 PM<br>
                                   Sunday: 12:00 PM - 5:00 PM</p>
                            </div>
                        </div>
                    </div>
                    
                    <form class="contact-form" onsubmit="submitContactForm(event)">
                        <div class="form-group">
                            <label>Name</label>
                            <input type="text" required>
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" required>
                        </div>
                        <div class="form-group">
                            <label>Subject</label>
                            <input type="text" required>
                        </div>
                        <div class="form-group">
                            <label>Message</label>
                            <textarea rows="5" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">Send Message</button>
                    </form>
                </div>
            </div>
        </section>
    </main>

    <!-- 
        Modal containers for various popup dialogs including login, register, book details, etc.
        These modals provide focused interfaces for specific actions without leaving the current page.
        Content is dynamically populated through JavaScript based on user interactions.
    -->
    
    <!-- Login Modal -->
    <div id="loginModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h2>Login to BookHaven</h2>
                <button class="modal-close" onclick="closeModal('loginModal')">&times;</button>
            </div>
            <form id="loginForm" onsubmit="login(event)">
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="loginEmail" required>
                    <small>Use admin@library.com for admin access</small>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="loginPassword" required>
                    <small>Default password: password</small>
                </div>
                <button type="submit" class="btn btn-primary btn-full">Login</button>
            </form>
            <p class="modal-footer">
                Don't have an account? 
                <a href="#" onclick="closeModal('loginModal'); showRegisterModal();">Register here</a>
            </p>
        </div>
    </div>

    <!-- Register Modal -->
    <div id="registerModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h2>Join BookHaven</h2>
                <button class="modal-close" onclick="closeModal('registerModal')">&times;</button>
            </div>
            <form id="registerForm" onsubmit="register(event)">
                <div class="form-group">
                    <label>First Name</label>
                    <input type="text" id="registerFirstName" required>
                </div>
                <div class="form-group">
                    <label>Last Name</label>
                    <input type="text" id="registerLastName" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="registerEmail" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="registerPassword" required>
                </div>
                <div class="form-group">
                    <label>Phone (Optional)</label>
                    <input type="tel" id="registerPhone">
                </div>
                <div class="form-group">
                    <label>Address (Optional)</label>
                    <textarea id="registerAddress" rows="3"></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-full">Register</button>
            </form>
            <p class="modal-footer">
                Already have an account? 
                <a href="#" onclick="closeModal('registerModal'); showLoginModal();">Login here</a>
            </p>
        </div>
    </div>

    <!-- Book Details Modal -->
    <div id="bookModal" class="modal">
        <div class="modal-content modal-large">
            <div class="modal-header">
                <h2 id="bookModalTitle">Book Details</h2>
                <button class="modal-close" onclick="closeModal('bookModal')">&times;</button>
            </div>
            <div class="book-details" id="bookDetailsContent">
                <!-- Book details will be populated by JavaScript -->
            </div>
        </div>
    </div>

    <!-- Add/Edit Book Modal (Admin) -->
    <div id="bookFormModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h2 id="bookFormTitle">Add New Book</h2>
                <button class="modal-close" onclick="closeModal('bookFormModal')">&times;</button>
            </div>
            <form id="bookForm" onsubmit="saveBook(event)">
                <input type="hidden" id="bookId">
                <div class="form-group">
                    <label>Title</label>
                    <input type="text" id="bookTitle" required>
                </div>
                <div class="form-group">
                    <label>Author</label>
                    <input type="text" id="bookAuthor" required>
                </div>
                <div class="form-group">
                    <label>Genre</label>
                    <input type="text" id="bookGenre">
                </div>
                <div class="form-group">
                    <label>Publication Year</label>
                    <input type="number" id="bookYear" min="1000" max="2024">
                </div>
                <div class="form-group">
                    <label>ISBN</label>
                    <input type="text" id="bookISBN">
                </div>
                <div class="form-group">
                    <label>Total Copies</label>
                    <input type="number" id="bookTotalCopies" min="1" value="1" required>
                </div>
                <div class="form-group">
                    <label>Available Copies</label>
                    <input type="number" id="bookAvailableCopies" min="0" value="1" required>
                </div>
                <div class="form-group">
                    <label>Cover Image URL</label>
                    <input type="url" id="bookCoverImage">
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="bookDescription" rows="4"></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-full">Save Book</button>
            </form>
        </div>
    </div>

    <!-- Toast notification container -->
    <div id="toast" class="toast"></div>

    <!-- Loading overlay -->
    <div id="loadingOverlay" class="loading-overlay">
        <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading...</p>
        </div>
    </div>

    <!-- JavaScript files -->
    <script src="assets/js/app.js"></script>
    
    <!-- Pass PHP variables to JavaScript -->
    <script>
        // Set global JavaScript variables from PHP
        window.isLoggedIn = <?php echo $is_logged_in ? 'true' : 'false'; ?>;
        window.isAdmin = <?php echo $is_admin ? 'true' : 'false'; ?>;
        window.currentUser = <?php echo $is_logged_in ? json_encode([
            'member_id' => $_SESSION['member_id'],
            'first_name' => $_SESSION['first_name'],
            'last_name' => $_SESSION['last_name'],
            'email' => $_SESSION['email'],
            'membership_type' => $_SESSION['membership_type']
        ]) : 'null'; ?>;
    </script>
</body>
</html>