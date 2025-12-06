/*
    Library Management System JavaScript
    This file contains all the interactive functionality for the BookHaven library system.
    It manages user authentication, book browsing, checkout system, admin panel, and more.
*/

// Global variables to store application state
let currentUser = null; // Currently logged in user
let books = []; // Array to store all books
let users = []; // Array to store all users
let checkouts = []; // Array to store checkout records
let wishlist = []; // Array to store user wishlist
let reviews = []; // Array to store book reviews
let activityLogs = []; // Array to store system activity logs
let currentBookId = null; // Currently selected book for modal
let currentReviewRating = 0; // Current rating being set in review form

/*
    Database Initialization
    This section sets up the initial data for the library system including
    sample books, users, and other necessary data structures.
*/
function initializeDatabase() {
    // Sample books data with comprehensive information
    books = [
        {
            id: 1,
            title: "To Kill a Mockingbird",
            author: "Harper Lee",
            genre: "Fiction",
            year: 1960,
            cover: "https://images.pexels.com/photos/159866/books-book-pages-read-literature-159866.jpeg?auto=compress&cs=tinysrgb&w=400",
            description: "A gripping tale of racial injustice and childhood innocence in the American South.",
            status: "available",
            rating: 4.5,
            totalRatings: 1250
        },
        {
            id: 2,
            title: "1984",
            author: "George Orwell",
            genre: "Sci-Fi",
            year: 1949,
            cover: "https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=400",
            description: "A dystopian social science fiction novel about totalitarian control and surveillance.",
            status: "checked-out",
            rating: 4.7,
            totalRatings: 2100
        },
        {
            id: 3,
            title: "Pride and Prejudice",
            author: "Jane Austen",
            genre: "Romance",
            year: 1813,
            cover: "https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=400",
            description: "A romantic novel that critiques the British landed gentry at the end of the 18th century.",
            status: "available",
            rating: 4.3,
            totalRatings: 980
        },
        {
            id: 4,
            title: "The Great Gatsby",
            author: "F. Scott Fitzgerald",
            genre: "Fiction",
            year: 1925,
            cover: "https://images.pexels.com/photos/159866/books-book-pages-read-literature-159866.jpeg?auto=compress&cs=tinysrgb&w=400",
            description: "A classic American novel about the Jazz Age and the American Dream.",
            status: "available",
            rating: 4.2,
            totalRatings: 1500
        },
        {
            id: 5,
            title: "The Catcher in the Rye",
            author: "J.D. Salinger",
            genre: "Fiction",
            year: 1951,
            cover: "https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=400",
            description: "A controversial novel about teenage rebellion and alienation.",
            status: "checked-out",
            rating: 3.8,
            totalRatings: 890
        },
        {
            id: 6,
            title: "The Hobbit",
            author: "J.R.R. Tolkien",
            genre: "Fantasy",
            year: 1937,
            cover: "https://images.pexels.com/photos/159866/books-book-pages-read-literature-159866.jpeg?auto=compress&cs=tinysrgb&w=400",
            description: "A fantasy adventure novel about a hobbit's unexpected journey.",
            status: "available",
            rating: 4.6,
            totalRatings: 1800
        },
        {
            id: 7,
            title: "Sapiens",
            author: "Yuval Noah Harari",
            genre: "Non-Fiction",
            year: 2011,
            cover: "https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=400",
            description: "A brief history of humankind from the Stone Age to the present.",
            status: "available",
            rating: 4.4,
            totalRatings: 2200
        },
        {
            id: 8,
            title: "The Girl with the Dragon Tattoo",
            author: "Stieg Larsson",
            genre: "Mystery",
            year: 2005,
            cover: "https://images.pexels.com/photos/159866/books-book-pages-read-literature-159866.jpeg?auto=compress&cs=tinysrgb&w=400",
            description: "A psychological thriller about a journalist and a hacker investigating a disappearance.",
            status: "available",
            rating: 4.1,
            totalRatings: 1100
        }
    ];

    // Sample users data including admin user
    users = [
        {
            id: 1,
            name: "Admin User",
            email: "admin@bookhaven.com",
            password: "admin123",
            phone: "(555) 123-4567",
            isAdmin: true,
            joinDate: "2023-01-01",
            checkedOutBooks: []
        },
        {
            id: 2,
            name: "John Doe",
            email: "john@example.com",
            password: "password123",
            phone: "(555) 987-6543",
            isAdmin: false,
            joinDate: "2023-06-15",
            checkedOutBooks: [2, 5]
        },
        {
            id: 3,
            name: "Jane Smith",
            email: "jane@example.com",
            password: "password123",
            phone: "(555) 456-7890",
            isAdmin: false,
            joinDate: "2023-08-20",
            checkedOutBooks: []
        }
    ];

    // Sample checkout records
    checkouts = [
        {
            id: 1,
            bookId: 2,
            userId: 2,
            checkoutDate: "2024-01-15",
            dueDate: "2024-02-15",
            returnDate: null,
            status: "active"
        },
        {
            id: 2,
            bookId: 5,
            userId: 2,
            checkoutDate: "2024-01-20",
            dueDate: "2024-02-20",
            returnDate: null,
            status: "active"
        }
    ];

    // Sample reviews data
    reviews = [
        {
            id: 1,
            bookId: 1,
            userId: 2,
            userName: "John Doe",
            rating: 5,
            text: "An absolutely brilliant book that everyone should read. Harper Lee's writing is masterful.",
            date: "2024-01-10"
        },
        {
            id: 2,
            bookId: 1,
            userId: 3,
            userName: "Jane Smith",
            rating: 4,
            text: "A powerful story that stays with you long after reading. Highly recommended.",
            date: "2024-01-12"
        }
    ];

    // Initialize activity logs
    activityLogs = [
        {
            id: 1,
            action: "User Registration",
            details: "New user John Doe registered",
            timestamp: "2024-01-15 10:30:00",
            userId: 2
        },
        {
            id: 2,
            action: "Book Checkout",
            details: "John Doe checked out '1984'",
            timestamp: "2024-01-15 14:20:00",
            userId: 2
        }
    ];

    // Load data from localStorage if available
    loadFromStorage();
    
    // Update statistics and display
    updateStats();
    displayFeaturedBooks();
    displayBooks();
}

/*
    Local Storage Management
    Functions to save and load data from browser's local storage
    to persist user data between sessions.
*/
function saveToStorage() {
    // Save all application data to localStorage
    localStorage.setItem('bookhaven_books', JSON.stringify(books));
    localStorage.setItem('bookhaven_users', JSON.stringify(users));
    localStorage.setItem('bookhaven_checkouts', JSON.stringify(checkouts));
    localStorage.setItem('bookhaven_wishlist', JSON.stringify(wishlist));
    localStorage.setItem('bookhaven_reviews', JSON.stringify(reviews));
    localStorage.setItem('bookhaven_logs', JSON.stringify(activityLogs));
    localStorage.setItem('bookhaven_currentUser', JSON.stringify(currentUser));
}

function loadFromStorage() {
    // Load data from localStorage if it exists
    const savedBooks = localStorage.getItem('bookhaven_books');
    const savedUsers = localStorage.getItem('bookhaven_users');
    const savedCheckouts = localStorage.getItem('bookhaven_checkouts');
    const savedWishlist = localStorage.getItem('bookhaven_wishlist');
    const savedReviews = localStorage.getItem('bookhaven_reviews');
    const savedLogs = localStorage.getItem('bookhaven_logs');
    const savedCurrentUser = localStorage.getItem('bookhaven_currentUser');

    // Parse and assign saved data if available
    if (savedBooks) books = JSON.parse(savedBooks);
    if (savedUsers) users = JSON.parse(savedUsers);
    if (savedCheckouts) checkouts = JSON.parse(savedCheckouts);
    if (savedWishlist) wishlist = JSON.parse(savedWishlist);
    if (savedReviews) reviews = JSON.parse(savedReviews);
    if (savedLogs) activityLogs = JSON.parse(savedLogs);
    if (savedCurrentUser) {
        currentUser = JSON.parse(savedCurrentUser);
        updateAuthUI();
    }
}

/*
    Theme Management
    Functions to handle dark/light theme switching and persistence.
*/
function toggleTheme() {
    // Toggle between light and dark themes
    document.body.classList.toggle('dark-theme');
    
    // Update theme toggle icon
    const themeIcon = document.querySelector('.theme-toggle i');
    if (document.body.classList.contains('dark-theme')) {
        themeIcon.className = 'fas fa-sun'; // Sun icon for dark theme
        localStorage.setItem('bookhaven_theme', 'dark');
    } else {
        themeIcon.className = 'fas fa-moon'; // Moon icon for light theme
        localStorage.setItem('bookhaven_theme', 'light');
    }
}

function loadTheme() {
    // Load saved theme preference
    const savedTheme = localStorage.getItem('bookhaven_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        document.querySelector('.theme-toggle i').className = 'fas fa-sun';
    }
}

/*
    Navigation and Section Management
    Functions to handle navigation between different sections of the application.
*/
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    
    // Find and activate corresponding nav link
    const activeLink = document.querySelector(`[onclick="showSection('${sectionId}')"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Load section-specific data
    switch(sectionId) {
        case 'dashboard':
            if (!currentUser) {
                showLoginModal();
                return;
            }
            loadDashboard();
            break;
        case 'wishlist':
            if (!currentUser) {
                showLoginModal();
                return;
            }
            loadWishlist();
            break;
        case 'admin':
            if (!currentUser || !currentUser.isAdmin) {
                showToast('Access denied. Admin privileges required.', 'error');
                showSection('home');
                return;
            }
            loadAdminPanel();
            break;
        case 'books':
            displayBooks();
            break;
    }
    
    // Close mobile menu if open
    closeMobileMenu();
}

function toggleMobileMenu() {
    // Toggle mobile navigation menu
    const nav = document.getElementById('nav');
    nav.classList.toggle('show');
}

function closeMobileMenu() {
    // Close mobile navigation menu
    const nav = document.getElementById('nav');
    nav.classList.remove('show');
}

/*
    User Authentication System
    Functions to handle user login, registration, and session management.
*/
function showLoginModal() {
    // Display login modal
    const modal = document.getElementById('loginModal');
    modal.classList.add('show');
    
    // Clear form fields
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

function showRegisterModal() {
    // Display registration modal
    const modal = document.getElementById('registerModal');
    modal.classList.add('show');
    
    // Clear form fields
    document.getElementById('registerName').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('registerPhone').value = '';
}

function login(event) {
    // Handle user login
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Find user with matching credentials
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Successful login
        currentUser = user;
        updateAuthUI();
        closeModal('loginModal');
        showToast('Login successful!', 'success');
        
        // Log activity
        addActivityLog('User Login', `${user.name} logged in`);
        
        // Save to storage
        saveToStorage();
        
        // Redirect to appropriate section
        if (user.isAdmin) {
            showSection('admin');
        } else {
            showSection('dashboard');
        }
    } else {
        // Failed login
        showToast('Invalid email or password', 'error');
    }
}

function register(event) {
    // Handle user registration
    event.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const phone = document.getElementById('registerPhone').value;
    
    // Check if email already exists
    if (users.find(u => u.email === email)) {
        showToast('Email already registered', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: users.length + 1,
        name: name,
        email: email,
        password: password,
        phone: phone,
        isAdmin: false,
        joinDate: new Date().toISOString().split('T')[0],
        checkedOutBooks: []
    };
    
    // Add user to database
    users.push(newUser);
    currentUser = newUser;
    
    // Update UI and close modal
    updateAuthUI();
    closeModal('registerModal');
    showToast('Registration successful!', 'success');
    
    // Log activity
    addActivityLog('User Registration', `New user ${name} registered`);
    
    // Save to storage
    saveToStorage();
    
    // Show dashboard
    showSection('dashboard');
}

function logout() {
    // Handle user logout
    if (currentUser) {
        addActivityLog('User Logout', `${currentUser.name} logged out`);
    }
    
    currentUser = null;
    updateAuthUI();
    showSection('home');
    showToast('Logged out successfully', 'success');
    
    // Save to storage
    saveToStorage();
}

function updateAuthUI() {
    // Update authentication-related UI elements
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const userName = document.getElementById('userName');
    
    if (currentUser) {
        // User is logged in
        authButtons.style.display = 'none';
        userMenu.style.display = 'block';
        userName.textContent = currentUser.name;
        
        // Show admin section in navigation if user is admin
        if (currentUser.isAdmin) {
            // Add admin link to navigation if not already present
            const nav = document.getElementById('nav');
            if (!nav.querySelector('[onclick="showSection(\'admin\')"]')) {
                const adminLink = document.createElement('a');
                adminLink.href = '#';
                adminLink.className = 'nav-link';
                adminLink.onclick = () => showSection('admin');
                adminLink.textContent = 'Admin';
                nav.appendChild(adminLink);
            }
        }
    } else {
        // User is not logged in
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
        
        // Remove admin link from navigation
        const adminLink = document.querySelector('[onclick="showSection(\'admin\')"]');
        if (adminLink) {
            adminLink.remove();
        }
    }
}

function toggleUserDropdown() {
    // Toggle user dropdown menu
    const dropdown = document.getElementById('userDropdown');
    dropdown.classList.toggle('show');
}

/*
    Book Management and Display
    Functions to handle book browsing, filtering, and display.
*/
function displayBooks() {
    // Display all books in the books grid
    const booksGrid = document.getElementById('booksGrid');
    if (!booksGrid) return;
    
    booksGrid.innerHTML = '';
    
    books.forEach(book => {
        const bookCard = createBookCard(book);
        booksGrid.appendChild(bookCard);
    });
}

function displayFeaturedBooks() {
    // Display featured books on home page (top rated books)
    const featuredGrid = document.getElementById('featuredBooksGrid');
    if (!featuredGrid) return;
    
    // Get top 3 rated books
    const featuredBooks = books
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3);
    
    featuredGrid.innerHTML = '';
    
    featuredBooks.forEach(book => {
        const bookCard = createBookCard(book);
        featuredGrid.appendChild(bookCard);
    });
}

function createBookCard(book) {
    // Create a book card element
    const card = document.createElement('div');
    card.className = 'book-card';
    card.onclick = () => showBookDetails(book.id);
    
    // Generate star rating HTML
    const stars = generateStars(book.rating);
    
    // Determine status class and text
    const statusClass = book.status === 'available' ? 'available' : 'checked-out';
    const statusText = book.status === 'available' ? 'Available' : 'Checked Out';
    
    card.innerHTML = `
        <div class="book-cover">
            <img src="${book.cover}" alt="${book.title}" onerror="this.src='https://images.pexels.com/photos/159866/books-book-pages-read-literature-159866.jpeg?auto=compress&cs=tinysrgb&w=400'">
        </div>
        <div class="book-info">
            <h3 class="book-title">${book.title}</h3>
            <p class="book-author">by ${book.author}</p>
            <span class="book-genre">${book.genre}</span>
            <div class="book-rating">
                <div class="stars">${stars}</div>
                <span>(${book.totalRatings})</span>
            </div>
            <p class="book-status ${statusClass}">${statusText}</p>
            <div class="book-actions">
                <button class="btn btn-primary" onclick="event.stopPropagation(); showBookDetails(${book.id})">
                    View Details
                </button>
            </div>
        </div>
    `;
    
    return card;
}

function generateStars(rating) {
    // Generate star rating HTML
    let stars = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    // Add full stars
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    // Add half star if needed
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Add empty stars to make 5 total
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

function filterBooks() {
    // Filter and sort books based on search and filter criteria
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const genreFilter = document.getElementById('genreFilter').value;
    const availabilityFilter = document.getElementById('availabilityFilter').value;
    const sortBy = document.getElementById('sortBy').value;
    
    let filteredBooks = books.filter(book => {
        // Search filter
        const matchesSearch = book.title.toLowerCase().includes(searchTerm) ||
                            book.author.toLowerCase().includes(searchTerm) ||
                            book.genre.toLowerCase().includes(searchTerm);
        
        // Genre filter
        const matchesGenre = !genreFilter || book.genre === genreFilter;
        
        // Availability filter
        const matchesAvailability = !availabilityFilter || 
                                  (availabilityFilter === 'available' && book.status === 'available') ||
                                  (availabilityFilter === 'checked-out' && book.status === 'checked-out');
        
        return matchesSearch && matchesGenre && matchesAvailability;
    });
    
    // Sort books
    filteredBooks.sort((a, b) => {
        switch(sortBy) {
            case 'title':
                return a.title.localeCompare(b.title);
            case 'author':
                return a.author.localeCompare(b.author);
            case 'rating':
                return b.rating - a.rating;
            case 'year':
                return b.year - a.year;
            default:
                return 0;
        }
    });
    
    // Display filtered books
    const booksGrid = document.getElementById('booksGrid');
    booksGrid.innerHTML = '';
    
    if (filteredBooks.length === 0) {
        booksGrid.innerHTML = '<p style="text-align: center; grid-column: 1 / -1; color: var(--text-secondary);">No books found matching your criteria.</p>';
        return;
    }
    
    filteredBooks.forEach(book => {
        const bookCard = createBookCard(book);
        booksGrid.appendChild(bookCard);
    });
}

/*
    Book Details and Modal Management
    Functions to handle book detail modal, reviews, and related actions.
*/
function showBookDetails(bookId) {
    // Display book details in modal
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    currentBookId = bookId;
    
    // Populate modal with book information
    document.getElementById('bookModalTitle').textContent = book.title;
    document.getElementById('bookModalTitleText').textContent = book.title;
    document.getElementById('bookModalAuthor').textContent = book.author;
    document.getElementById('bookModalGenre').textContent = book.genre;
    document.getElementById('bookModalYear').textContent = book.year;
    document.getElementById('bookModalDescription').textContent = book.description;
    document.getElementById('bookModalCover').src = book.cover;
    
    // Set rating
    document.getElementById('bookModalRating').innerHTML = generateStars(book.rating);
    document.getElementById('bookModalRatingText').textContent = `${book.rating}/5 (${book.totalRatings} reviews)`;
    
    // Set status
    const statusElement = document.getElementById('bookModalStatus');
    statusElement.textContent = book.status === 'available' ? 'Available' : 'Checked Out';
    statusElement.className = book.status === 'available' ? 'available' : 'checked-out';
    
    // Update action buttons
    updateBookActionButtons(book);
    
    // Load reviews
    loadBookReviews(bookId);
    
    // Show modal
    document.getElementById('bookModal').classList.add('show');
}

function updateBookActionButtons(book) {
    // Update book action buttons based on book status and user state
    const checkoutBtn = document.getElementById('checkoutBtn');
    const wishlistBtn = document.getElementById('wishlistBtn');
    
    if (!currentUser) {
        // User not logged in
        checkoutBtn.textContent = 'Login to Checkout';
        checkoutBtn.onclick = () => {
            closeModal('bookModal');
            showLoginModal();
        };
        wishlistBtn.textContent = 'Login for Wishlist';
        wishlistBtn.onclick = () => {
            closeModal('bookModal');
            showLoginModal();
        };
    } else {
        // User logged in
        if (book.status === 'available') {
            checkoutBtn.textContent = 'Checkout Book';
            checkoutBtn.className = 'btn btn-primary';
            checkoutBtn.onclick = () => checkoutBook();
        } else {
            checkoutBtn.textContent = 'Currently Unavailable';
            checkoutBtn.className = 'btn btn-secondary';
            checkoutBtn.onclick = null;
        }
        
        // Update wishlist button
        const isInWishlist = wishlist.some(w => w.bookId === book.id && w.userId === currentUser.id);
        wishlistBtn.textContent = isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist';
        wishlistBtn.onclick = () => toggleWishlist();
    }
}

function checkoutBook() {
    // Handle book checkout
    if (!currentUser) {
        showToast('Please login to checkout books', 'error');
        return;
    }
    
    const book = books.find(b => b.id === currentBookId);
    if (!book || book.status !== 'available') {
        showToast('Book is not available for checkout', 'error');
        return;
    }
    
    // Check if user has reached checkout limit (e.g., 5 books)
    const userCheckouts = checkouts.filter(c => c.userId === currentUser.id && c.status === 'active');
    if (userCheckouts.length >= 5) {
        showToast('You have reached the maximum checkout limit (5 books)', 'error');
        return;
    }
    
    // Create checkout record
    const checkout = {
        id: checkouts.length + 1,
        bookId: book.id,
        userId: currentUser.id,
        checkoutDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
        returnDate: null,
        status: 'active'
    };
    
    // Update book status and add checkout record
    book.status = 'checked-out';
    checkouts.push(checkout);
    
    // Update user's checked out books
    currentUser.checkedOutBooks.push(book.id);
    
    // Update UI
    updateBookActionButtons(book);
    updateStats();
    
    // Log activity
    addActivityLog('Book Checkout', `${currentUser.name} checked out '${book.title}'`);
    
    // Save to storage
    saveToStorage();
    
    showToast('Book checked out successfully!', 'success');
}

function returnBook(bookId) {
    // Handle book return
    const book = books.find(b => b.id === bookId);
    const checkout = checkouts.find(c => c.bookId === bookId && c.userId === currentUser.id && c.status === 'active');
    
    if (!book || !checkout) {
        showToast('Error returning book', 'error');
        return;
    }
    
    // Update checkout record
    checkout.returnDate = new Date().toISOString().split('T')[0];
    checkout.status = 'returned';
    
    // Update book status
    book.status = 'available';
    
    // Remove from user's checked out books
    currentUser.checkedOutBooks = currentUser.checkedOutBooks.filter(id => id !== bookId);
    
    // Update UI
    updateStats();
    loadDashboard();
    
    // Log activity
    addActivityLog('Book Return', `${currentUser.name} returned '${book.title}'`);
    
    // Save to storage
    saveToStorage();
    
    showToast('Book returned successfully!', 'success');
}

/*
    Wishlist Management
    Functions to handle user wishlist functionality.
*/
function toggleWishlist() {
    // Add or remove book from wishlist
    if (!currentUser) {
        showToast('Please login to use wishlist', 'error');
        return;
    }
    
    const existingWishlistItem = wishlist.find(w => w.bookId === currentBookId && w.userId === currentUser.id);
    
    if (existingWishlistItem) {
        // Remove from wishlist
        wishlist = wishlist.filter(w => w.id !== existingWishlistItem.id);
        showToast('Removed from wishlist', 'success');
    } else {
        // Add to wishlist
        const wishlistItem = {
            id: wishlist.length + 1,
            bookId: currentBookId,
            userId: currentUser.id,
            dateAdded: new Date().toISOString().split('T')[0]
        };
        wishlist.push(wishlistItem);
        showToast('Added to wishlist', 'success');
    }
    
    // Update button text
    const book = books.find(b => b.id === currentBookId);
    updateBookActionButtons(book);
    
    // Save to storage
    saveToStorage();
}

function loadWishlist() {
    // Load and display user's wishlist
    if (!currentUser) return;
    
    const wishlistGrid = document.getElementById('wishlistGrid');
    const userWishlist = wishlist.filter(w => w.userId === currentUser.id);
    
    if (userWishlist.length === 0) {
        wishlistGrid.innerHTML = '<p style="text-align: center; grid-column: 1 / -1; color: var(--text-secondary);">Your wishlist is empty. Browse books to add some!</p>';
        return;
    }
    
    wishlistGrid.innerHTML = '';
    
    userWishlist.forEach(wishlistItem => {
        const book = books.find(b => b.id === wishlistItem.bookId);
        if (book) {
            const bookCard = createBookCard(book);
            wishlistGrid.appendChild(bookCard);
        }
    });
}

/*
    Review System
    Functions to handle book reviews and ratings.
*/
function loadBookReviews(bookId) {
    // Load and display reviews for a specific book
    const reviewsList = document.getElementById('reviewsList');
    const bookReviews = reviews.filter(r => r.bookId === bookId);
    
    if (bookReviews.length === 0) {
        reviewsList.innerHTML = '<p style="color: var(--text-secondary);">No reviews yet. Be the first to review this book!</p>';
        return;
    }
    
    reviewsList.innerHTML = '';
    
    bookReviews.forEach(review => {
        const reviewElement = document.createElement('div');
        reviewElement.className = 'review-item';
        
        reviewElement.innerHTML = `
            <div class="review-header">
                <span class="review-author">${review.userName}</span>
                <span class="review-date">${formatDate(review.date)}</span>
            </div>
            <div class="review-rating">
                <div class="stars">${generateStars(review.rating)}</div>
            </div>
            <p class="review-text">${review.text}</p>
        `;
        
        reviewsList.appendChild(reviewElement);
    });
}

function setupReviewStars() {
    // Setup interactive star rating for review form
    const stars = document.querySelectorAll('#reviewStars i');
    
    stars.forEach((star, index) => {
        star.addEventListener('click', () => {
            currentReviewRating = index + 1;
            updateReviewStars();
        });
        
        star.addEventListener('mouseenter', () => {
            highlightStars(index + 1);
        });
    });
    
    document.getElementById('reviewStars').addEventListener('mouseleave', () => {
        updateReviewStars();
    });
}

function highlightStars(rating) {
    // Highlight stars on hover
    const stars = document.querySelectorAll('#reviewStars i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.className = 'fas fa-star active';
        } else {
            star.className = 'far fa-star';
        }
    });
}

function updateReviewStars() {
    // Update star display based on current rating
    const stars = document.querySelectorAll('#reviewStars i');
    stars.forEach((star, index) => {
        if (index < currentReviewRating) {
            star.className = 'fas fa-star active';
        } else {
            star.className = 'far fa-star';
        }
    });
}

function addReview() {
    // Add a new review for the current book
    if (!currentUser) {
        showToast('Please login to add reviews', 'error');
        return;
    }
    
    if (currentReviewRating === 0) {
        showToast('Please select a rating', 'error');
        return;
    }
    
    const reviewText = document.getElementById('reviewText').value.trim();
    if (!reviewText) {
        showToast('Please write a review', 'error');
        return;
    }
    
    // Check if user already reviewed this book
    const existingReview = reviews.find(r => r.bookId === currentBookId && r.userId === currentUser.id);
    if (existingReview) {
        showToast('You have already reviewed this book', 'error');
        return;
    }
    
    // Create new review
    const review = {
        id: reviews.length + 1,
        bookId: currentBookId,
        userId: currentUser.id,
        userName: currentUser.name,
        rating: currentReviewRating,
        text: reviewText,
        date: new Date().toISOString().split('T')[0]
    };
    
    reviews.push(review);
    
    // Update book rating
    updateBookRating(currentBookId);
    
    // Clear form
    currentReviewRating = 0;
    document.getElementById('reviewText').value = '';
    updateReviewStars();
    
    // Reload reviews
    loadBookReviews(currentBookId);
    
    // Log activity
    addActivityLog('Review Added', `${currentUser.name} reviewed '${books.find(b => b.id === currentBookId).title}'`);
    
    // Save to storage
    saveToStorage();
    
    showToast('Review added successfully!', 'success');
}

function updateBookRating(bookId) {
    // Recalculate book rating based on all reviews
    const book = books.find(b => b.id === bookId);
    const bookReviews = reviews.filter(r => r.bookId === bookId);
    
    if (bookReviews.length > 0) {
        const totalRating = bookReviews.reduce((sum, review) => sum + review.rating, 0);
        book.rating = Math.round((totalRating / bookReviews.length) * 10) / 10; // Round to 1 decimal
        book.totalRatings = bookReviews.length;
    }
}

/*
    Dashboard Management
    Functions to handle user dashboard with different tabs and content.
*/
function loadDashboard() {
    // Load user dashboard content
    if (!currentUser) return;
    
    // Load checked out books
    loadCheckedOutBooks();
    
    // Load reading history
    loadReadingHistory();
    
    // Load profile settings
    loadProfileSettings();
}

function showDashboardTab(tabName) {
    // Switch between dashboard tabs
    const tabs = document.querySelectorAll('.dashboard-tabs .tab-btn');
    const contents = document.querySelectorAll('.tab-content');
    
    // Remove active class from all tabs and contents
    tabs.forEach(tab => tab.classList.remove('active'));
    contents.forEach(content => content.classList.remove('active'));
    
    // Add active class to selected tab and content
    document.querySelector(`[onclick="showDashboardTab('${tabName}')"]`).classList.add('active');
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

function loadCheckedOutBooks() {
    // Load user's currently checked out books
    const container = document.getElementById('checkedOutBooks');
    const userCheckouts = checkouts.filter(c => c.userId === currentUser.id && c.status === 'active');
    
    if (userCheckouts.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1 / -1; color: var(--text-secondary);">No books currently checked out.</p>';
        return;
    }
    
    container.innerHTML = '';
    
    userCheckouts.forEach(checkout => {
        const book = books.find(b => b.id === checkout.bookId);
        if (book) {
            const checkoutCard = createCheckoutCard(book, checkout);
            container.appendChild(checkoutCard);
        }
    });
}

function createCheckoutCard(book, checkout) {
    // Create a checkout card element
    const card = document.createElement('div');
    card.className = 'checkout-card';
    
    // Check if book is overdue
    const dueDate = new Date(checkout.dueDate);
    const today = new Date();
    const isOverdue = today > dueDate;
    const daysDiff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
    
    if (isOverdue) {
        card.classList.add('overdue');
    }
    
    let dueDateClass = '';
    let dueDateText = `Due: ${formatDate(checkout.dueDate)}`;
    
    if (isOverdue) {
        dueDateClass = 'overdue';
        dueDateText = `Overdue by ${Math.abs(daysDiff)} days`;
    } else if (daysDiff <= 3) {
        dueDateClass = 'due-soon';
        dueDateText = `Due in ${daysDiff} days`;
    }
    
    card.innerHTML = `
        <div class="checkout-info">
            <h4>${book.title}</h4>
            <p>by ${book.author}</p>
            <p>Checked out: ${formatDate(checkout.checkoutDate)}</p>
            <p class="due-date ${dueDateClass}">${dueDateText}</p>
            <button class="btn btn-primary" onclick="returnBook(${book.id})">Return Book</button>
        </div>
    `;
    
    return card;
}

function loadReadingHistory() {
    // Load user's reading history
    const container = document.getElementById('readingHistory');
    const userHistory = checkouts.filter(c => c.userId === currentUser.id && c.status === 'returned');
    
    if (userHistory.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary);">No reading history yet.</p>';
        return;
    }
    
    container.innerHTML = '';
    
    userHistory.forEach(checkout => {
        const book = books.find(b => b.id === checkout.bookId);
        if (book) {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            historyItem.innerHTML = `
                <h4>${book.title}</h4>
                <p>by ${book.author}</p>
                <p>Checked out: ${formatDate(checkout.checkoutDate)}</p>
                <p>Returned: ${formatDate(checkout.returnDate)}</p>
            `;
            
            container.appendChild(historyItem);
        }
    });
}

function loadProfileSettings() {
    // Load user profile settings
    if (!currentUser) return;
    
    document.getElementById('profileName').value = currentUser.name;
    document.getElementById('profileEmail').value = currentUser.email;
    document.getElementById('profilePhone').value = currentUser.phone || '';
}

function updateProfile(event) {
    // Update user profile
    event.preventDefault();
    
    if (!currentUser) return;
    
    const name = document.getElementById('profileName').value;
    const email = document.getElementById('profileEmail').value;
    const phone = document.getElementById('profilePhone').value;
    
    // Check if email is already taken by another user
    const existingUser = users.find(u => u.email === email && u.id !== currentUser.id);
    if (existingUser) {
        showToast('Email already taken by another user', 'error');
        return;
    }
    
    // Update user information
    currentUser.name = name;
    currentUser.email = email;
    currentUser.phone = phone;
    
    // Update user in users array
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
    }
    
    // Update UI
    updateAuthUI();
    
    // Log activity
    addActivityLog('Profile Update', `${currentUser.name} updated profile`);
    
    // Save to storage
    saveToStorage();
    
    showToast('Profile updated successfully!', 'success');
}

/*
    Admin Panel Management
    Functions to handle administrative features and management.
*/
function loadAdminPanel() {
    // Load admin panel content
    if (!currentUser || !currentUser.isAdmin) return;
    
    // Load admin books table
    loadAdminBooks();
    
    // Load admin users table
    loadAdminUsers();
    
    // Load admin checkouts table
    loadAdminCheckouts();
    
    // Load activity logs
    loadActivityLogs();
}

function showAdminTab(tabName) {
    // Switch between admin tabs
    const tabs = document.querySelectorAll('.admin-tabs .tab-btn');
    const contents = document.querySelectorAll('#admin .tab-content');
    
    // Remove active class from all tabs and contents
    tabs.forEach(tab => tab.classList.remove('active'));
    contents.forEach(content => content.classList.remove('active'));
    
    // Add active class to selected tab and content
    document.querySelector(`[onclick="showAdminTab('${tabName}')"]`).classList.add('active');
    document.getElementById(`admin-${tabName}-tab`).classList.add('active');
}

function loadAdminBooks() {
    // Load books table in admin panel
    const tbody = document.querySelector('#adminBooksTable tbody');
    tbody.innerHTML = '';
    
    books.forEach(book => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.genre}</td>
            <td>
                <span class="book-status ${book.status === 'available' ? 'available' : 'checked-out'}">
                    ${book.status === 'available' ? 'Available' : 'Checked Out'}
                </span>
            </td>
            <td>
                <button class="btn btn-outline" onclick="editBook(${book.id})" style="margin-right: 0.5rem;">Edit</button>
                <button class="btn btn-secondary" onclick="deleteBook(${book.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function loadAdminUsers() {
    // Load users table in admin panel
    const tbody = document.querySelector('#adminUsersTable tbody');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        if (user.id === currentUser.id) return; // Don't show current admin user
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.checkedOutBooks.length}</td>
            <td>${formatDate(user.joinDate)}</td>
            <td>
                <button class="btn btn-outline" onclick="viewUserDetails(${user.id})" style="margin-right: 0.5rem;">View</button>
                <button class="btn btn-secondary" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function loadAdminCheckouts() {
    // Load checkouts table in admin panel
    const tbody = document.querySelector('#adminCheckoutsTable tbody');
    tbody.innerHTML = '';
    
    const activeCheckouts = checkouts.filter(c => c.status === 'active');
    
    activeCheckouts.forEach(checkout => {
        const book = books.find(b => b.id === checkout.bookId);
        const user = users.find(u => u.id === checkout.userId);
        
        if (book && user) {
            const dueDate = new Date(checkout.dueDate);
            const today = new Date();
            const isOverdue = today > dueDate;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${book.title}</td>
                <td>${user.name}</td>
                <td>${formatDate(checkout.checkoutDate)}</td>
                <td class="${isOverdue ? 'overdue' : ''}">${formatDate(checkout.dueDate)}</td>
                <td>
                    <span class="${isOverdue ? 'overdue' : 'available'}">
                        ${isOverdue ? 'Overdue' : 'Active'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-primary" onclick="adminReturnBook(${checkout.id})">Force Return</button>
                </td>
            `;
            tbody.appendChild(row);
        }
    });
}

function loadActivityLogs() {
    // Load activity logs in admin panel
    const container = document.getElementById('activityLogs');
    
    // Sort logs by timestamp (newest first)
    const sortedLogs = activityLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    container.innerHTML = '';
    
    sortedLogs.forEach(log => {
        const logElement = document.createElement('div');
        logElement.className = 'log-entry';
        
        logElement.innerHTML = `
            <div class="log-content">
                <div class="log-action">${log.action}</div>
                <div class="log-details">${log.details}</div>
            </div>
            <div class="log-timestamp">${formatDateTime(log.timestamp)}</div>
        `;
        
        container.appendChild(logElement);
    });
}

function showAddBookModal() {
    // Show add book modal
    const modal = document.getElementById('addBookModal');
    modal.classList.add('show');
    
    // Clear form fields
    document.getElementById('newBookTitle').value = '';
    document.getElementById('newBookAuthor').value = '';
    document.getElementById('newBookGenre').value = '';
    document.getElementById('newBookYear').value = '';
    document.getElementById('newBookCover').value = '';
    document.getElementById('newBookDescription').value = '';
}

function addBook(event) {
    // Add new book to the system
    event.preventDefault();
    
    const title = document.getElementById('newBookTitle').value;
    const author = document.getElementById('newBookAuthor').value;
    const genre = document.getElementById('newBookGenre').value;
    const year = parseInt(document.getElementById('newBookYear').value);
    const cover = document.getElementById('newBookCover').value || 'https://images.pexels.com/photos/159866/books-book-pages-read-literature-159866.jpeg?auto=compress&cs=tinysrgb&w=400';
    const description = document.getElementById('newBookDescription').value;
    
    // Create new book
    const newBook = {
        id: books.length + 1,
        title: title,
        author: author,
        genre: genre,
        year: year,
        cover: cover,
        description: description,
        status: 'available',
        rating: 0,
        totalRatings: 0
    };
    
    // Add book to database
    books.push(newBook);
    
    // Update UI
    loadAdminBooks();
    displayBooks();
    displayFeaturedBooks();
    updateStats();
    
    // Close modal
    closeModal('addBookModal');
    
    // Log activity
    addActivityLog('Book Added', `New book '${title}' added by ${currentUser.name}`);
    
    // Save to storage
    saveToStorage();
    
    showToast('Book added successfully!', 'success');
}

function editBook(bookId) {
    // Edit existing book (simplified - just show alert for demo)
    const book = books.find(b => b.id === bookId);
    if (book) {
        showToast(`Edit functionality for "${book.title}" would be implemented here`, 'info');
    }
}

function deleteBook(bookId) {
    // Delete book from system
    if (!confirm('Are you sure you want to delete this book?')) return;
    
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    // Check if book is currently checked out
    const activeCheckout = checkouts.find(c => c.bookId === bookId && c.status === 'active');
    if (activeCheckout) {
        showToast('Cannot delete book that is currently checked out', 'error');
        return;
    }
    
    // Remove book from database
    books = books.filter(b => b.id !== bookId);
    
    // Remove related reviews
    reviews = reviews.filter(r => r.bookId !== bookId);
    
    // Remove from wishlists
    wishlist = wishlist.filter(w => w.bookId !== bookId);
    
    // Update UI
    loadAdminBooks();
    displayBooks();
    displayFeaturedBooks();
    updateStats();
    
    // Log activity
    addActivityLog('Book Deleted', `Book '${book.title}' deleted by ${currentUser.name}`);
    
    // Save to storage
    saveToStorage();
    
    showToast('Book deleted successfully!', 'success');
}

function viewUserDetails(userId) {
    // View user details (simplified - just show alert for demo)
    const user = users.find(u => u.id === userId);
    if (user) {
        showToast(`User details for "${user.name}" would be shown here`, 'info');
    }
}

function deleteUser(userId) {
    // Delete user from system
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    // Check if user has active checkouts
    const activeCheckouts = checkouts.filter(c => c.userId === userId && c.status === 'active');
    if (activeCheckouts.length > 0) {
        showToast('Cannot delete user with active checkouts', 'error');
        return;
    }
    
    // Remove user from database
    users = users.filter(u => u.id !== userId);
    
    // Remove user's reviews
    reviews = reviews.filter(r => r.userId !== userId);
    
    // Remove user's wishlist items
    wishlist = wishlist.filter(w => w.userId !== userId);
    
    // Update UI
    loadAdminUsers();
    updateStats();
    
    // Log activity
    addActivityLog('User Deleted', `User '${user.name}' deleted by ${currentUser.name}`);
    
    // Save to storage
    saveToStorage();
    
    showToast('User deleted successfully!', 'success');
}

function adminReturnBook(checkoutId) {
    // Force return book as admin
    const checkout = checkouts.find(c => c.id === checkoutId);
    if (!checkout) return;
    
    const book = books.find(b => b.id === checkout.bookId);
    const user = users.find(u => u.id === checkout.userId);
    
    if (!book || !user) return;
    
    // Update checkout record
    checkout.returnDate = new Date().toISOString().split('T')[0];
    checkout.status = 'returned';
    
    // Update book status
    book.status = 'available';
    
    // Remove from user's checked out books
    user.checkedOutBooks = user.checkedOutBooks.filter(id => id !== book.id);
    
    // Update UI
    loadAdminCheckouts();
    updateStats();
    
    // Log activity
    addActivityLog('Admin Return', `${currentUser.name} forced return of '${book.title}' from ${user.name}`);
    
    // Save to storage
    saveToStorage();
    
    showToast('Book returned successfully!', 'success');
}

/*
    Utility Functions
    Helper functions for common tasks like formatting, statistics, and UI management.
*/
function updateStats() {
    // Update statistics displayed on home page
    const totalBooks = books.length;
    const totalMembers = users.filter(u => !u.isAdmin).length;
    const totalCheckouts = checkouts.filter(c => c.status === 'active').length;
    
    // Update DOM elements if they exist
    const totalBooksElement = document.getElementById('totalBooks');
    const totalMembersElement = document.getElementById('totalMembers');
    const totalCheckoutsElement = document.getElementById('totalCheckouts');
    
    if (totalBooksElement) totalBooksElement.textContent = totalBooks;
    if (totalMembersElement) totalMembersElement.textContent = totalMembers;
    if (totalCheckoutsElement) totalCheckoutsElement.textContent = totalCheckouts;
}

function addActivityLog(action, details) {
    // Add new activity log entry
    const log = {
        id: activityLogs.length + 1,
        action: action,
        details: details,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        userId: currentUser ? currentUser.id : null
    };
    
    activityLogs.push(log);
    
    // Keep only last 100 logs to prevent excessive storage
    if (activityLogs.length > 100) {
        activityLogs = activityLogs.slice(-100);
    }
}

function formatDate(dateString) {
    // Format date string for display
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDateTime(dateTimeString) {
    // Format datetime string for display
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function shareBook() {
    // Share book functionality
    const book = books.find(b => b.id === currentBookId);
    if (!book) return;
    
    if (navigator.share) {
        // Use native sharing if available
        navigator.share({
            title: book.title,
            text: `Check out "${book.title}" by ${book.author} on BookHaven!`,
            url: window.location.href
        });
    } else {
        // Fallback to copying to clipboard
        const shareText = `Check out "${book.title}" by ${book.author} on BookHaven! ${window.location.href}`;
        navigator.clipboard.writeText(shareText).then(() => {
            showToast('Share link copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Unable to copy share link', 'error');
        });
    }
}

function submitContactForm(event) {
    // Handle contact form submission
    event.preventDefault();
    
    // In a real application, this would send the form data to a server
    showToast('Thank you for your message! We will get back to you soon.', 'success');
    
    // Clear form
    event.target.reset();
}

/*
    Modal Management
    Functions to handle modal dialogs throughout the application.
*/
function closeModal(modalId) {
    // Close specific modal
    const modal = document.getElementById(modalId);
    modal.classList.remove('show');
    
    // Reset review form if closing book modal
    if (modalId === 'bookModal') {
        currentReviewRating = 0;
        document.getElementById('reviewText').value = '';
        updateReviewStars();
    }
}

// Close modal when clicking outside of it
document.addEventListener('click', (event) => {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
});

/*
    Toast Notification System
    Functions to display temporary notification messages.
*/
function showToast(message, type = 'info') {
    // Show toast notification
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/*
    Application Initialization
    Main initialization function that sets up the application when the page loads.
*/
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application when DOM is loaded
    
    // Load theme preference
    loadTheme();
    
    // Initialize database and display content
    initializeDatabase();
    
    // Setup review stars interaction
    setupReviewStars();
    
    // Setup click outside to close dropdowns
    document.addEventListener('click', (event) => {
        const userDropdown = document.getElementById('userDropdown');
        const userMenu = document.querySelector('.user-menu');
        
        if (userDropdown && !userMenu.contains(event.target)) {
            userDropdown.classList.remove('show');
        }
    });
    
    // Setup keyboard navigation
    document.addEventListener('keydown', (event) => {
        // Close modals with Escape key
        if (event.key === 'Escape') {
            const openModal = document.querySelector('.modal.show');
            if (openModal) {
                openModal.classList.remove('show');
            }
        }
    });
    
    // Setup search input debouncing
    let searchTimeout;
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(filterBooks, 300); // Debounce search
        });
    }
    
    console.log('BookHaven Library Management System initialized successfully!');
});