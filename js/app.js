/*
  Main Application Module
  
  This module integrates the database with the existing Library Management System.
  It replaces the localStorage-based data management with real Supabase database
  operations while maintaining the same user interface and functionality.
  
  Key Features:
  - Database integration with existing UI
  - Real-time data updates
  - Error handling and user feedback
  - Seamless transition from localStorage to database
  - Maintains all existing features and functionality
*/

import { db } from './database.js';

/*
  Application class manages the integration between the UI and database
  This class handles all user interactions and coordinates between
  the frontend interface and backend database operations
*/
class LibraryApp {
  constructor() {
    this.currentUser = null;
    this.currentSection = 'home';
    this.selectedBook = null;
    this.init();
  }

  /*
    Initialize the application
    This method sets up event listeners, loads initial data,
    and prepares the application for user interaction
  */
  async init() {
    console.log('🚀 Initializing Library Management System...');
    
    // Wait for database to be ready
    await this.waitForDatabase();
    
    // Load initial data
    await this.loadInitialData();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Check for existing user session
    this.checkUserSession();
    
    console.log('✅ Application initialized successfully');
  }

  /*
    Wait for database connection
    This method ensures the database is connected before
    proceeding with application initialization
  */
  async waitForDatabase() {
    let attempts = 0;
    const maxAttempts = 10;
    
    while (!db.isConnected && attempts < maxAttempts) {
      console.log(`⏳ Waiting for database connection... (${attempts + 1}/${maxAttempts})`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }
    
    if (!db.isConnected) {
      console.warn('⚠️ Database not connected, using fallback mode');
      this.showToast('Database connection failed. Some features may not work.', 'warning');
    }
  }

  /*
    Load initial application data
    This method fetches and displays the initial data needed
    for the home page including stats and featured books
  */
  async loadInitialData() {
    try {
      // Load library statistics
      const statsResult = await db.getLibraryStats();
      if (statsResult.success) {
        this.updateStats(statsResult.data);
      }
      
      // Load featured books
      const featuredResult = await db.getFeaturedBooks();
      if (featuredResult.success) {
        this.displayFeaturedBooks(featuredResult.data);
      }
      
      // Load all books for the books section
      const booksResult = await db.getBooks();
      if (booksResult.success) {
        this.displayBooks(booksResult.data);
      }
      
    } catch (error) {
      console.error('Error loading initial data:', error);
      this.showToast('Error loading data. Please refresh the page.', 'error');
    }
  }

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
        const section = link.getAttribute('onclick').match(/'([^']+)'/)[1];
        this.showSection(section);
      });
    });
    
    // Search and filter event listeners
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', this.debounce(() => this.filterBooks(), 300));
    }
    
    const filters = ['genreFilter', 'availabilityFilter', 'sortBy'];
    filters.forEach(filterId => {
      const element = document.getElementById(filterId);
      if (element) {
        element.addEventListener('change', () => this.filterBooks());
      }
    });
    
    // Theme toggle
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => this.toggleTheme());
    }
    
    // Mobile menu toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    if (mobileToggle) {
      mobileToggle.addEventListener('click', () => this.toggleMobileMenu());
    }
  }

  /*
    Check for existing user session
    This method looks for stored user session data and
    automatically logs in the user if a valid session exists
  */
  checkUserSession() {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        this.currentUser = JSON.parse(storedUser);
        this.updateAuthUI();
        console.log('👤 User session restored:', this.currentUser.email);
      } catch (error) {
        console.error('Error restoring user session:', error);
        localStorage.removeItem('currentUser');
      }
    }
  }

  // ==================== UI UPDATE METHODS ====================

  /*
    Update library statistics display
    This method updates the stats cards on the home page
    with current library metrics
  */
  updateStats(stats) {
    const elements = {
      totalBooks: document.getElementById('totalBooks'),
      totalMembers: document.getElementById('totalMembers'),
      totalCheckouts: document.getElementById('totalCheckouts')
    };
    
    if (elements.totalBooks) elements.totalBooks.textContent = stats.totalBooks;
    if (elements.totalMembers) elements.totalMembers.textContent = stats.totalUsers;
    if (elements.totalCheckouts) elements.totalCheckouts.textContent = stats.activeCheckouts;
  }

  /*
    Display featured books on home page
    This method renders the featured books section with
    book cards and interaction handlers
  */
  displayFeaturedBooks(books) {
    const container = document.getElementById('featuredBooksGrid');
    if (!container) return;
    
    container.innerHTML = books.map(book => this.createBookCard(book)).join('');
    
    // Add click handlers to book cards
    container.querySelectorAll('.book-card').forEach((card, index) => {
      card.addEventListener('click', () => this.showBookDetails(books[index]));
    });
  }

  /*
    Display books in the main books section
    This method renders all books with filtering and sorting
    applied based on current user selections
  */
  displayBooks(books) {
    const container = document.getElementById('booksGrid');
    if (!container) return;
    
    container.innerHTML = books.map(book => this.createBookCard(book)).join('');
    
    // Add click handlers to book cards
    container.querySelectorAll('.book-card').forEach((card, index) => {
      card.addEventListener('click', () => this.showBookDetails(books[index]));
    });
  }

  /*
    Create HTML for a book card
    This method generates the HTML structure for displaying
    a book in the grid layout with all necessary information
  */
  createBookCard(book) {
    const coverUrl = `https://picsum.photos/280/400?random=${book._id}`;
    const rating = Math.floor(Math.random() * 2) + 4; // Random rating 4-5
    const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
    
    return `
      <div class="book-card" data-book-id="${book._id}">
        <div class="book-cover">
          <img src="${coverUrl}" alt="${book.title}" loading="lazy">
        </div>
        <div class="book-info">
          <h3 class="book-title">${book.title}</h3>
          <p class="book-author">by ${book.author}</p>
          <span class="book-genre">${book.category}</span>
          <div class="book-rating">
            <div class="stars">${stars}</div>
            <span>(${rating}.0)</span>
          </div>
          <p class="book-status ${book.isAvailable ? 'available' : 'checked-out'}">
            ${book.isAvailable ? 'Available' : 'Checked Out'}
          </p>
          <div class="book-actions">
            <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); app.quickCheckout('${book._id}')">
              ${book.isAvailable ? 'Quick Checkout' : 'View Details'}
            </button>
            <button class="btn btn-outline btn-sm" onclick="event.stopPropagation(); app.toggleWishlist('${book._id}')">
              <i class="fas fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /*
    Update authentication UI based on user state
    This method shows/hides authentication buttons and user menu
    based on whether a user is currently logged in
  */
  updateAuthUI() {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const userName = document.getElementById('userName');
    
    if (this.currentUser) {
      // User is logged in
      if (authButtons) authButtons.style.display = 'none';
      if (userMenu) userMenu.style.display = 'block';
      if (userName) userName.textContent = this.currentUser.username;
      
      // Show admin panel if user is admin
      if (this.currentUser.userType === 'admin') {
        this.addAdminNavigation();
      }
    } else {
      // User is not logged in
      if (authButtons) authButtons.style.display = 'flex';
      if (userMenu) userMenu.style.display = 'none';
    }
  }

  /*
    Add admin navigation option
    This method adds the admin panel link to the navigation
    menu for users with admin privileges
  */
  addAdminNavigation() {
    const nav = document.querySelector('.nav');
    if (nav && !nav.querySelector('[data-section="admin"]')) {
      const adminLink = document.createElement('a');
      adminLink.href = '#';
      adminLink.className = 'nav-link';
      adminLink.setAttribute('data-section', 'admin');
      adminLink.textContent = 'Admin';
      adminLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.showSection('admin');
      });
      nav.appendChild(adminLink);
    }
  }

  // ==================== USER AUTHENTICATION ====================

  /*
    Handle user login
    This method processes login form submission and authenticates
    the user against the database
  */
  async login(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
      this.showToast('Please fill in all fields', 'error');
      return;
    }
    
    try {
      const result = await db.loginUser(email, password);
      
      if (result.success) {
        this.currentUser = result.data;
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        this.updateAuthUI();
        this.closeModal('loginModal');
        this.showToast(`Welcome back, ${this.currentUser.username}!`, 'success');
        
        // Load user-specific data
        await this.loadUserData();
      } else {
        this.showToast('Invalid email or password', 'error');
      }
    } catch (error) {
      console.error('Login error:', error);
      this.showToast('Login failed. Please try again.', 'error');
    }
  }

  /*
    Handle user registration
    This method processes registration form submission and creates
    a new user account in the database
  */
  async register(event) {
    event.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const phone = document.getElementById('registerPhone').value;
    
    if (!name || !email || !password) {
      this.showToast('Please fill in all required fields', 'error');
      return;
    }
    
    try {
      const result = await db.registerUser({ name, email, password, phone });
      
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
    }
  }

  /*
    Handle user logout
    This method clears user session data and updates the UI
    to reflect the logged-out state
  */
  logout() {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    this.updateAuthUI();
    this.showSection('home');
    this.showToast('Logged out successfully', 'success');
    
    // Remove admin navigation if it exists
    const adminLink = document.querySelector('[data-section="admin"]');
    if (adminLink) {
      adminLink.remove();
    }
  }

  /*
    Load user-specific data after login
    This method fetches user's checkouts, history, and other
    personalized data for display in the dashboard
  */
  async loadUserData() {
    if (!this.currentUser) return;
    
    try {
      // Load user's current checkouts
      const checkoutsResult = await db.getUserCheckouts(this.currentUser._id);
      if (checkoutsResult.success) {
        this.displayUserCheckouts(checkoutsResult.data);
      }
      
      // Load user's reading history
      const historyResult = await db.getUserHistory(this.currentUser._id);
      if (historyResult.success) {
        this.displayUserHistory(historyResult.data);
      }
      
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }

  // ==================== BOOK OPERATIONS ====================

  /*
    Handle book checkout
    This method processes book checkout requests and updates
    the database with the new transaction
  */
  async checkoutBook(bookId) {
    if (!this.currentUser) {
      this.showLoginModal();
      return;
    }
    
    try {
      const result = await db.checkoutBook(this.currentUser._id, bookId);
      
      if (result.success) {
        this.showToast('Book checked out successfully!', 'success');
        this.closeModal('bookModal');
        
        // Refresh book display
        await this.refreshBooks();
        
        // Update user data
        await this.loadUserData();
      } else {
        this.showToast(result.error || 'Checkout failed', 'error');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      this.showToast('Checkout failed. Please try again.', 'error');
    }
  }

  /*
    Handle quick checkout from book card
    This method provides a quick way to checkout books directly
    from the book grid without opening the details modal
  */
  async quickCheckout(bookId) {
    if (!this.currentUser) {
      this.showLoginModal();
      return;
    }
    
    // Get book details first
    const bookResult = await db.getBookById(bookId);
    if (!bookResult.success) {
      this.showToast('Book not found', 'error');
      return;
    }
    
    const book = bookResult.data;
    if (!book.isAvailable) {
      this.showBookDetails(book);
      return;
    }
    
    await this.checkoutBook(bookId);
  }

  /*
    Handle book return
    This method processes book return requests and updates
    the database to reflect the returned status
  */
  async returnBook(transactionId) {
    try {
      const result = await db.returnBook(transactionId);
      
      if (result.success) {
        this.showToast('Book returned successfully!', 'success');
        
        // Refresh displays
        await this.refreshBooks();
        await this.loadUserData();
      } else {
        this.showToast(result.error || 'Return failed', 'error');
      }
    } catch (error) {
      console.error('Return error:', error);
      this.showToast('Return failed. Please try again.', 'error');
    }
  }

  /*
    Show book details modal
    This method displays detailed information about a book
    including description, ratings, and available actions
  */
  async showBookDetails(book) {
    this.selectedBook = book;
    
    // Populate modal with book information
    document.getElementById('bookModalTitle').textContent = book.title;
    document.getElementById('bookModalTitleText').textContent = book.title;
    document.getElementById('bookModalAuthor').textContent = book.author;
    document.getElementById('bookModalGenre').textContent = book.category;
    document.getElementById('bookModalDescription').textContent = book.description || 'No description available.';
    document.getElementById('bookModalStatus').textContent = book.isAvailable ? 'Available' : 'Checked Out';
    
    // Set book cover
    const coverUrl = `https://picsum.photos/200/300?random=${book._id}`;
    document.getElementById('bookModalCover').src = coverUrl;
    
    // Update action buttons
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (book.isAvailable) {
      checkoutBtn.textContent = 'Checkout Book';
      checkoutBtn.onclick = () => this.checkoutBook(book._id);
      checkoutBtn.disabled = false;
    } else {
      checkoutBtn.textContent = 'Not Available';
      checkoutBtn.disabled = true;
    }
    
    // Show modal
    this.showModal('bookModal');
  }

  /*
    Filter and search books
    This method applies user-selected filters and search terms
    to the book display and updates the grid accordingly
  */
  async filterBooks() {
    const searchTerm = document.getElementById('searchInput')?.value || '';
    const genre = document.getElementById('genreFilter')?.value || '';
    const availability = document.getElementById('availabilityFilter')?.value || '';
    const sortBy = document.getElementById('sortBy')?.value || 'title';
    
    const filters = {
      search: searchTerm,
      category: genre,
      availability: availability,
      sortBy: sortBy
    };
    
    try {
      const result = await db.getBooks(filters);
      if (result.success) {
        this.displayBooks(result.data);
      }
    } catch (error) {
      console.error('Error filtering books:', error);
      this.showToast('Error filtering books', 'error');
    }
  }

  /*
    Refresh books display
    This method reloads the current book view with updated data
    from the database
  */
  async refreshBooks() {
    await this.filterBooks();
    
    // Also refresh featured books if on home page
    if (this.currentSection === 'home') {
      const featuredResult = await db.getFeaturedBooks();
      if (featuredResult.success) {
        this.displayFeaturedBooks(featuredResult.data);
      }
    }
  }

  // ==================== ADMIN OPERATIONS ====================

  /*
    Add new book (admin only)
    This method handles the admin form for adding new books
    to the library database
  */
  async addBook(event) {
    event.preventDefault();
    
    if (!this.currentUser || this.currentUser.userType !== 'admin') {
      this.showToast('Admin access required', 'error');
      return;
    }
    
    const bookData = {
      title: document.getElementById('newBookTitle').value,
      author: document.getElementById('newBookAuthor').value,
      category: document.getElementById('newBookGenre').value,
      description: document.getElementById('newBookDescription').value,
      language: 'English'
    };
    
    try {
      const result = await db.addBook(bookData);
      
      if (result.success) {
        this.showToast('Book added successfully!', 'success');
        this.closeModal('addBookModal');
        
        // Reset form
        event.target.reset();
        
        // Refresh book displays
        await this.refreshBooks();
        await this.loadAdminData();
      } else {
        this.showToast(result.error || 'Failed to add book', 'error');
      }
    } catch (error) {
      console.error('Error adding book:', error);
      this.showToast('Failed to add book. Please try again.', 'error');
    }
  }

  /*
    Load admin panel data
    This method fetches and displays administrative data
    including all books, users, and transactions
  */
  async loadAdminData() {
    if (!this.currentUser || this.currentUser.userType !== 'admin') return;
    
    try {
      // Load all books for admin management
      const booksResult = await db.getBooks();
      if (booksResult.success) {
        this.displayAdminBooks(booksResult.data);
      }
      
      // Load all users
      const usersResult = await db.getAllUsers();
      if (usersResult.success) {
        this.displayAdminUsers(usersResult.data);
      }
      
      // Load all transactions
      const transactionsResult = await db.getAllTransactions();
      if (transactionsResult.success) {
        this.displayAdminTransactions(transactionsResult.data);
      }
      
    } catch (error) {
      console.error('Error loading admin data:', error);
      this.showToast('Error loading admin data', 'error');
    }
  }

  // ==================== UI HELPER METHODS ====================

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
    
    const activeLink = document.querySelector(`[data-section="${sectionName}"]`) || 
                      document.querySelector(`[onclick*="${sectionName}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
    }
    
    // Load section-specific data
    this.loadSectionData(sectionName);
  }

  /*
    Load data specific to the current section
    This method loads the appropriate data when navigating
    to different sections of the application
  */
  async loadSectionData(sectionName) {
    switch (sectionName) {
      case 'dashboard':
        if (this.currentUser) {
          await this.loadUserData();
        } else {
          this.showLoginModal();
        }
        break;
      case 'admin':
        if (this.currentUser && this.currentUser.userType === 'admin') {
          await this.loadAdminData();
        } else {
          this.showToast('Admin access required', 'error');
          this.showSection('home');
        }
        break;
      case 'books':
        await this.filterBooks();
        break;
    }
  }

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
        firstInput.focus();
      }
    }
  }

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
    }
  }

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
  }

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
  }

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
  }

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

  // ==================== MODAL HANDLERS ====================

  showLoginModal() {
    this.showModal('loginModal');
  }

  showRegisterModal() {
    this.showModal('registerModal');
  }

  showAddBookModal() {
    this.showModal('addBookModal');
  }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.app = new LibraryApp();
});

// Export for use in HTML onclick handlers
window.showSection = (section) => window.app?.showSection(section);
window.login = (event) => window.app?.login(event);
window.register = (event) => window.app?.register(event);
window.logout = () => window.app?.logout();
window.showLoginModal = () => window.app?.showLoginModal();
window.showRegisterModal = () => window.app?.showRegisterModal();
window.showAddBookModal = () => window.app?.showAddBookModal();
window.addBook = (event) => window.app?.addBook(event);
window.toggleTheme = () => window.app?.toggleTheme();
window.toggleMobileMenu = () => window.app?.toggleMobileMenu();
window.closeModal = (modalId) => window.app?.closeModal(modalId);