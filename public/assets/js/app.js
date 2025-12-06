/*
  Main Application JavaScript
  
  This file contains all the client-side JavaScript for the Library Management System.
  It handles user interactions, API communications, dynamic content loading, and
  UI state management. The application uses vanilla JavaScript with modern ES6+
  features for clean, maintainable code.
  
  Key Features:
  - Single Page Application (SPA) navigation
  - RESTful API integration with proper error handling
  - Dynamic content loading and DOM manipulation
  - User authentication and session management
  - Responsive UI interactions and animations
  - Form validation and submission handling
  - Real-time data updates and notifications
*/

// Global application state and configuration
const App = {
    // API base URL for all server communications
    apiUrl: '/api',
    
    // Current application state
    currentSection: 'home',
    currentUser: window.currentUser || null,
    isLoggedIn: window.isLoggedIn || false,
    isAdmin: window.isAdmin || false,
    
    // Pagination and filtering state
    currentPage: 1,
    itemsPerPage: 20,
    currentFilters: {},
    
    // UI state management
    modals: {},
    activeTab: null,
    
    /*
      Initialize the application
      This method sets up event listeners, loads initial data,
      and prepares the application for user interaction
    */
    init() {
        console.log('🚀 Initializing BookHaven Library System...');
        
        // Set up event listeners for navigation and interactions
        this.setupEventListeners();
        
        // Load initial data for the home page
        this.loadInitialData();
        
        // Set up theme from localStorage
        this.initializeTheme();
        
        // Initialize user interface based on authentication status
        this.updateAuthUI();
        
        console.log('✅ Application initialized successfully');
    },
    
    /*
      Set up event listeners for UI interactions
      This method attaches event handlers to all interactive elements
      including navigation, forms, buttons, and search inputs
    */
    setupEventListeners() {
        // Navigation event listeners
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.textContent.toLowerCase();
                this.showSection(section);
            });
        });
        
        // Search and filter event listeners with debouncing
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce(() => {
                this.filterBooks();
            }, 300));
        }
        
        // Filter change listeners
        ['genreFilter', 'availabilityFilter', 'sortBy', 'sortOrder'].forEach(filterId => {
            const element = document.getElementById(filterId);
            if (element) {
                element.addEventListener('change', () => this.filterBooks());
            }
        });
        
        // Theme toggle listener
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Mobile menu toggle listener
        const mobileToggle = document.querySelector('.mobile-toggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', () => this.toggleMobileMenu());
        }
        
        // Modal close listeners (click outside to close)
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });
        
        // Keyboard navigation (ESC to close modals)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const openModal = document.querySelector('.modal.show');
                if (openModal) {
                    this.closeModal(openModal.id);
                }
            }
        });
    },
    
    /*
      Load initial application data
      This method fetches and displays the initial data needed
      for the home page including stats and featured books
    */
    async loadInitialData() {
        try {
            // Load library statistics for the home page
            await this.loadLibraryStats();
            
            // Load popular/featured books
            await this.loadFeaturedBooks();
            
            // Load genres for filter dropdown
            await this.loadGenres();
            
            // If user is logged in, load their dashboard data
            if (this.isLoggedIn) {
                await this.loadUserDashboard();
            }
            
        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showToast('Error loading data. Please refresh the page.', 'error');
        }
    },
    
    // ==================== NAVIGATION AND UI MANAGEMENT ====================
    
    /*
      Show a specific section of the application
      This method handles navigation between different sections
      and updates the active navigation state
    */
    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Show selected section
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
        }
        
        // Update navigation active state
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`.nav-link[onclick*="${sectionName}"]`) ||
                          Array.from(document.querySelectorAll('.nav-link'))
                              .find(link => link.textContent.toLowerCase() === sectionName);
        if (activeLink) {
            activeLink.classList.add('active');
        }
        
        // Load section-specific data
        this.loadSectionData(sectionName);
    },
    
    /*
      Load data specific to the current section
      This method loads the appropriate data when navigating
      to different sections of the application
    */
    async loadSectionData(sectionName) {
        switch (sectionName) {
            case 'books':
                await this.loadBooks();
                break;
            case 'dashboard':
                if (this.isLoggedIn) {
                    await this.loadUserDashboard();
                } else {
                    this.showLoginModal();
                }
                break;
            case 'admin':
                if (this.isAdmin) {
                    await this.loadAdminData();
                } else {
                    this.showToast('Admin access required', 'error');
                    this.showSection('home');
                }
                break;
        }
    },
    
    /*
      Update authentication UI based on user state
      This method shows/hides authentication buttons and user menu
      based on whether a user is currently logged in
    */
    updateAuthUI() {
        const authButtons = document.querySelector('.auth-buttons');
        const userMenu = document.querySelector('.user-menu');
        
        if (this.isLoggedIn && this.currentUser) {
            // User is logged in - hide auth buttons, show user menu
            if (authButtons) authButtons.style.display = 'none';
            if (userMenu) {
                userMenu.style.display = 'block';
                const userName = userMenu.querySelector('span');
                if (userName) {
                    userName.textContent = `${this.currentUser.first_name} ${this.currentUser.last_name}`;
                }
            }
        } else {
            // User is not logged in - show auth buttons, hide user menu
            if (authButtons) authButtons.style.display = 'flex';
            if (userMenu) userMenu.style.display = 'none';
        }
    },
    
    // ==================== MODAL MANAGEMENT ====================
    
    /*
      Show modal dialog
      This method displays a modal dialog with the specified ID
      and handles the backdrop and focus management
    */
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
            modal.style.display = 'flex';
            
            // Focus management for accessibility
            const firstInput = modal.querySelector('input, button, select, textarea');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
            
            // Prevent body scrolling when modal is open
            document.body.style.overflow = 'hidden';
        }
    },
    
    /*
      Close modal dialog
      This method hides the specified modal and returns focus
      to the main application
    */
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
            modal.style.display = 'none';
            
            // Restore body scrolling
            document.body.style.overflow = '';
            
            // Clear form data if it's a form modal
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    },
    
    // ==================== AUTHENTICATION ====================
    
    /*
      Handle user login
      This method processes login form submission and authenticates
      the user against the server API
    */
    async login(event) {
        event.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        if (!email || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }
        
        this.showLoading(true);
        
        try {
            const response = await fetch(`${this.apiUrl}/members.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'login',
                    email: email,
                    password: password
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Update application state
                this.currentUser = result.data;
                this.isLoggedIn = true;
                this.isAdmin = result.data.membership_type === 'admin';
                
                // Update global variables
                window.currentUser = this.currentUser;
                window.isLoggedIn = true;
                window.isAdmin = this.isAdmin;
                
                // Update UI
                this.updateAuthUI();
                this.closeModal('loginModal');
                this.showToast(`Welcome back, ${this.currentUser.first_name}!`, 'success');
                
                // Reload current section data
                await this.loadSectionData(this.currentSection);
                
            } else {
                this.showToast(result.error || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showToast('Login failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    },
    
    /*
      Handle user registration
      This method processes registration form submission and creates
      a new user account via the server API
    */
    async register(event) {
        event.preventDefault();
        
        const firstName = document.getElementById('registerFirstName').value;
        const lastName = document.getElementById('registerLastName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const phone = document.getElementById('registerPhone').value;
        const address = document.getElementById('registerAddress').value;
        
        if (!firstName || !lastName || !email || !password) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }
        
        this.showLoading(true);
        
        try {
            const response = await fetch(`${this.apiUrl}/members.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'register',
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    password: password,
                    phone: phone,
                    address: address
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('Registration successful! Please log in.', 'success');
                this.closeModal('registerModal');
                this.showLoginModal();
            } else {
                this.showToast(result.error || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showToast('Registration failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    },
    
    /*
      Handle user logout
      This method clears user session data and updates the UI
      to reflect the logged-out state
    */
    async logout() {
        try {
            await fetch(`${this.apiUrl}/members.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'logout'
                })
            });
        } catch (error) {
            console.error('Logout error:', error);
        }
        
        // Clear application state
        this.currentUser = null;
        this.isLoggedIn = false;
        this.isAdmin = false;
        
        // Update global variables
        window.currentUser = null;
        window.isLoggedIn = false;
        window.isAdmin = false;
        
        // Update UI
        this.updateAuthUI();
        this.showSection('home');
        this.showToast('Logged out successfully', 'success');
        
        // Reload page to reset all data
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    },
    
    // ==================== BOOK OPERATIONS ====================
    
    /*
      Load and display books with filtering and pagination
      This method retrieves books from the API and renders them
      in the books grid with current filters applied
    */
    async loadBooks() {
        const booksGrid = document.getElementById('booksGrid');
        if (!booksGrid) return;
        
        this.showLoading(true);
        
        try {
            // Get current filter values
            const search = document.getElementById('searchInput')?.value || '';
            const genre = document.getElementById('genreFilter')?.value || '';
            const availability = document.getElementById('availabilityFilter')?.value || '';
            const sortBy = document.getElementById('sortBy')?.value || 'title';
            const sortOrder = document.getElementById('sortOrder')?.value || 'ASC';
            
            // Build query parameters
            const params = new URLSearchParams({
                search,
                genre,
                availability,
                sort_by: sortBy,
                sort_order: sortOrder,
                limit: this.itemsPerPage,
                offset: (this.currentPage - 1) * this.itemsPerPage
            });
            
            const response = await fetch(`${this.apiUrl}/books.php?${params}`);
            const result = await response.json();
            
            if (result.success) {
                this.displayBooks(result.data);
                this.displayPagination(result.pagination);
            } else {
                throw new Error(result.error || 'Failed to load books');
            }
        } catch (error) {
            console.error('Error loading books:', error);
            booksGrid.innerHTML = '<div class="error">Error loading books. Please try again.</div>';
        } finally {
            this.showLoading(false);
        }
    },
    
    /*
      Display books in the grid layout
      This method renders book cards with all necessary information
      and interaction handlers for each book
    */
    displayBooks(books) {
        const booksGrid = document.getElementById('booksGrid');
        if (!booksGrid) return;
        
        if (books.length === 0) {
            booksGrid.innerHTML = '<div class="no-results">No books found matching your criteria.</div>';
            return;
        }
        
        booksGrid.innerHTML = books.map(book => this.createBookCard(book)).join('');
        
        // Add click handlers to book cards
        booksGrid.querySelectorAll('.book-card').forEach((card, index) => {
            card.addEventListener('click', () => this.showBookDetails(books[index]));
        });
    },
    
    /*
      Create HTML for a book card
      This method generates the HTML structure for displaying
      a book in the grid layout with all necessary information
    */
    createBookCard(book) {
        const coverUrl = book.cover_image || `https://picsum.photos/280/400?random=${book.book_id}`;
        const isAvailable = book.available_copies > 0;
        
        return `
            <div class="book-card" data-book-id="${book.book_id}">
                <div class="book-cover">
                    <img src="${coverUrl}" alt="${book.title}" loading="lazy" 
                         onerror="this.src='https://via.placeholder.com/280x400?text=No+Image'">
                </div>
                <div class="book-info">
                    <h3 class="book-title">${book.title}</h3>
                    <p class="book-author">by ${book.author}</p>
                    ${book.genre ? `<span class="book-genre">${book.genre}</span>` : ''}
                    <div class="book-availability">
                        <span class="availability-status ${isAvailable ? 'available' : 'unavailable'}">
                            ${isAvailable ? `${book.available_copies} available` : 'Not available'}
                        </span>
                    </div>
                    <div class="book-actions">
                        <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); App.quickCheckout(${book.book_id})">
                            ${isAvailable ? 'Quick Checkout' : 'View Details'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    },
    
    /*
      Show detailed book information in a modal
      This method displays comprehensive book details including
      description, availability, and action buttons
    */
    async showBookDetails(book) {
        const modal = document.getElementById('bookModal');
        const content = document.getElementById('bookDetailsContent');
        
        if (!modal || !content) return;
        
        const coverUrl = book.cover_image || `https://picsum.photos/300/450?random=${book.book_id}`;
        const isAvailable = book.available_copies > 0;
        
        content.innerHTML = `
            <div class="book-cover">
                <img src="${coverUrl}" alt="${book.title}" 
                     onerror="this.src='https://via.placeholder.com/300x450?text=No+Image'">
            </div>
            <div class="book-info">
                <h3>${book.title}</h3>
                <p class="book-author">by ${book.author}</p>
                ${book.genre ? `<p><strong>Genre:</strong> ${book.genre}</p>` : ''}
                ${book.publication_year ? `<p><strong>Published:</strong> ${book.publication_year}</p>` : ''}
                ${book.isbn ? `<p><strong>ISBN:</strong> ${book.isbn}</p>` : ''}
                <p><strong>Availability:</strong> ${book.available_copies} of ${book.total_copies} copies available</p>
                ${book.description ? `<div class="book-description"><p>${book.description}</p></div>` : ''}
                
                <div class="book-actions">
                    ${this.isLoggedIn && isAvailable ? 
                        `<button class="btn btn-primary" onclick="App.checkoutBook(${book.book_id})">Checkout Book</button>` :
                        !this.isLoggedIn ? 
                        `<button class="btn btn-primary" onclick="App.showLoginModal()">Login to Checkout</button>` :
                        `<button class="btn btn-secondary" disabled>Not Available</button>`
                    }
                </div>
            </div>
        `;
        
        this.showModal('bookModal');
    },
    
    /*
      Handle quick book checkout
      This method provides a quick way to checkout books directly
      from the book grid without opening the details modal
    */
    async quickCheckout(bookId) {
        if (!this.isLoggedIn) {
            this.showLoginModal();
            return;
        }
        
        await this.checkoutBook(bookId);
    },
    
    /*
      Process book checkout
      This method handles the book checkout process by calling
      the transactions API and updating the UI accordingly
    */
    async checkoutBook(bookId) {
        if (!this.isLoggedIn) {
            this.showLoginModal();
            return;
        }
        
        this.showLoading(true);
        
        try {
            const response = await fetch(`${this.apiUrl}/transactions.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'checkout',
                    book_id: bookId
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('Book checked out successfully!', 'success');
                this.closeModal('bookModal');
                
                // Refresh current view
                await this.loadSectionData(this.currentSection);
                
            } else {
                this.showToast(result.message || 'Checkout failed', 'error');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            this.showToast('Checkout failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    },
    
    /*
      Filter books based on search and filter criteria
      This method applies current filter settings and reloads
      the books display with filtered results
    */
    async filterBooks() {
        this.currentPage = 1; // Reset to first page when filtering
        await this.loadBooks();
    },
    
    // ==================== DASHBOARD OPERATIONS ====================
    
    /*
      Load user dashboard data
      This method fetches and displays user-specific information
      including active loans and transaction history
    */
    async loadUserDashboard() {
        if (!this.isLoggedIn) return;
        
        try {
            // Load active loans
            await this.loadActiveLoans();
            
            // Load transaction history
            await this.loadTransactionHistory();
            
            // Load user profile data
            await this.loadUserProfile();
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showToast('Error loading dashboard data', 'error');
        }
    },
    
    /*
      Load user's active book loans
      This method retrieves and displays currently checked out books
      with due dates and return options
    */
    async loadActiveLoans() {
        const container = document.getElementById('activeLoans');
        if (!container) return;
        
        try {
            const response = await fetch(`${this.apiUrl}/transactions.php?action=active`);
            const result = await response.json();
            
            if (result.success) {
                if (result.data.length === 0) {
                    container.innerHTML = '<div class="no-data">No active loans found.</div>';
                } else {
                    container.innerHTML = result.data.map(loan => this.createLoanCard(loan)).join('');
                }
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error loading active loans:', error);
            container.innerHTML = '<div class="error">Error loading active loans.</div>';
        }
    },
    
    /*
      Create HTML for a loan card
      This method generates the display for an active book loan
      including due date information and return button
    */
    createLoanCard(loan) {
        const dueDate = new Date(loan.due_date);
        const today = new Date();
        const isOverdue = dueDate < today;
        const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        return `
            <div class="loan-card ${isOverdue ? 'overdue' : ''}">
                <div class="loan-info">
                    <h4>${loan.title}</h4>
                    <p>by ${loan.author}</p>
                    <p class="due-date ${isOverdue ? 'overdue' : daysUntilDue <= 3 ? 'due-soon' : ''}">
                        Due: ${dueDate.toLocaleDateString()}
                        ${isOverdue ? ` (${Math.abs(daysUntilDue)} days overdue)` : 
                          daysUntilDue <= 3 ? ` (${daysUntilDue} days remaining)` : ''}
                    </p>
                </div>
                <div class="loan-actions">
                    <button class="btn btn-primary btn-sm" onclick="App.returnBook(${loan.transaction_id})">
                        Return Book
                    </button>
                </div>
            </div>
        `;
    },
    
    /*
      Process book return
      This method handles returning a book by calling the
      transactions API and updating the display
    */
    async returnBook(transactionId) {
        this.showLoading(true);
        
        try {
            const response = await fetch(`${this.apiUrl}/transactions.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'return',
                    transaction_id: transactionId
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast(result.message, 'success');
                
                // Refresh dashboard data
                await this.loadUserDashboard();
                
            } else {
                this.showToast(result.message || 'Return failed', 'error');
            }
        } catch (error) {
            console.error('Return error:', error);
            this.showToast('Return failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    },
    
    // ==================== UTILITY FUNCTIONS ====================
    
    /*
      Show toast notification
      This method displays temporary notification messages
      to provide feedback to users about their actions
    */
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        if (!toast) return;
        
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },
    
    /*
      Show/hide loading overlay
      This method displays a loading spinner during API calls
      to provide visual feedback to users
    */
    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = show ? 'flex' : 'none';
        }
    },
    
    /*
      Toggle theme between light and dark mode
      This method switches the application theme and persists
      the user's preference in localStorage
    */
    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        
        // Update theme toggle icon
        const themeIcon = document.querySelector('.theme-toggle i');
        if (themeIcon) {
            themeIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        }
        
        // Save theme preference
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    },
    
    /*
      Initialize theme from localStorage
      This method applies the saved theme preference on page load
    */
    initializeTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            const themeIcon = document.querySelector('.theme-toggle i');
            if (themeIcon) {
                themeIcon.className = 'fas fa-sun';
            }
        }
    },
    
    /*
      Toggle mobile navigation menu
      This method shows/hides the mobile navigation menu
      for responsive design on smaller screens
    */
    toggleMobileMenu() {
        const nav = document.querySelector('.nav');
        if (nav) {
            nav.classList.toggle('show');
        }
    },
    
    /*
      Debounce function for search input
      This utility method prevents excessive API calls during
      rapid user input by delaying execution
    */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// Global function wrappers for HTML onclick handlers
window.showSection = (section) => App.showSection(section);
window.showLoginModal = () => App.showModal('loginModal');
window.showRegisterModal = () => App.showModal('registerModal');
window.closeModal = (modalId) => App.closeModal(modalId);
window.login = (event) => App.login(event);
window.register = (event) => App.register(event);
window.logout = () => App.logout();
window.toggleTheme = () => App.toggleTheme();
window.toggleMobileMenu = () => App.toggleMobileMenu();

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Export App object for use in other scripts
window.App = App;