-- Library Management System Database Schema
-- Based on the GitHub repository: https://github.com/ColbyLeeCode/SQL-Library-Database
-- This schema creates all necessary tables for a complete library management system

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS library_db;
USE library_db;

-- =====================================================
-- BOOKS TABLE
-- Stores all book information including title, author, genre, availability
-- =====================================================
CREATE TABLE IF NOT EXISTS books (
    book_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    genre VARCHAR(100),
    publication_year YEAR,
    isbn VARCHAR(20) UNIQUE,
    total_copies INT DEFAULT 1,
    available_copies INT DEFAULT 1,
    description TEXT,
    cover_image VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================
-- MEMBERS TABLE  
-- Stores library member information and account details
-- =====================================================
CREATE TABLE IF NOT EXISTS members (
    member_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    membership_date DATE DEFAULT (CURRENT_DATE),
    membership_type ENUM('regular', 'premium', 'admin') DEFAULT 'regular',
    is_active BOOLEAN DEFAULT TRUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================
-- TRANSACTIONS TABLE
-- Records all book borrowing and returning transactions
-- =====================================================
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    transaction_type ENUM('borrow', 'return') NOT NULL,
    transaction_date DATE DEFAULT (CURRENT_DATE),
    due_date DATE,
    return_date DATE NULL,
    fine_amount DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('active', 'returned', 'overdue') DEFAULT 'active',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE
);

-- =====================================================
-- RESERVATIONS TABLE
-- Handles book reservations when books are not available
-- =====================================================
CREATE TABLE IF NOT EXISTS reservations (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    reservation_date DATE DEFAULT (CURRENT_DATE),
    status ENUM('active', 'fulfilled', 'cancelled') DEFAULT 'active',
    expiry_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE
);

-- =====================================================
-- REVIEWS TABLE
-- Stores member reviews and ratings for books
-- =====================================================
CREATE TABLE IF NOT EXISTS reviews (
    review_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    review_date DATE DEFAULT (CURRENT_DATE),
    is_approved BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
    UNIQUE KEY unique_member_book_review (member_id, book_id)
);

-- =====================================================
-- ACTIVITY_LOGS TABLE
-- Tracks all system activities for admin monitoring
-- =====================================================
CREATE TABLE IF NOT EXISTS activity_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT,
    action VARCHAR(100) NOT NULL,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE SET NULL
);

-- =====================================================
-- INSERT SAMPLE DATA
-- Populate tables with initial data for testing
-- =====================================================

-- Insert sample books
INSERT INTO books (title, author, genre, publication_year, isbn, total_copies, available_copies, description, cover_image) VALUES
('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 1960, '9780061120084', 3, 2, 'A gripping tale of racial injustice and childhood innocence in the American South.', 'https://picsum.photos/300/400?random=1'),
('1984', 'George Orwell', 'Dystopian Fiction', 1949, '9780451524935', 2, 1, 'A dystopian social science fiction novel about totalitarian control.', 'https://picsum.photos/300/400?random=2'),
('Pride and Prejudice', 'Jane Austen', 'Romance', 1813, '9780141439518', 2, 2, 'A romantic novel of manners written by Jane Austen.', 'https://picsum.photos/300/400?random=3'),
('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 1925, '9780743273565', 3, 1, 'A classic American novel set in the Jazz Age.', 'https://picsum.photos/300/400?random=4'),
('Harry Potter and the Sorcerer\'s Stone', 'J.K. Rowling', 'Fantasy', 1997, '9780439708180', 5, 3, 'The first book in the beloved Harry Potter series.', 'https://picsum.photos/300/400?random=5'),
('The Catcher in the Rye', 'J.D. Salinger', 'Fiction', 1951, '9780316769174', 2, 2, 'A controversial novel about teenage rebellion and alienation.', 'https://picsum.photos/300/400?random=6'),
('Lord of the Rings', 'J.R.R. Tolkien', 'Fantasy', 1954, '9780544003415', 3, 2, 'An epic high fantasy novel about the quest to destroy the One Ring.', 'https://picsum.photos/300/400?random=7'),
('The Hobbit', 'J.R.R. Tolkien', 'Fantasy', 1937, '9780547928227', 4, 4, 'A fantasy novel about Bilbo Baggins\' unexpected journey.', 'https://picsum.photos/300/400?random=8');

-- Insert sample members (including admin)
INSERT INTO members (first_name, last_name, email, phone, address, membership_type, password_hash) VALUES
('Admin', 'User', 'admin@library.com', '555-0001', '123 Library St', 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('John', 'Doe', 'john.doe@email.com', '555-0002', '456 Main St', 'regular', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Jane', 'Smith', 'jane.smith@email.com', '555-0003', '789 Oak Ave', 'premium', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Bob', 'Johnson', 'bob.johnson@email.com', '555-0004', '321 Pine St', 'regular', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Alice', 'Brown', 'alice.brown@email.com', '555-0005', '654 Elm St', 'regular', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Insert sample transactions
INSERT INTO transactions (member_id, book_id, transaction_type, due_date, status) VALUES
(2, 1, 'borrow', DATE_ADD(CURRENT_DATE, INTERVAL 14 DAY), 'active'),
(3, 2, 'borrow', DATE_ADD(CURRENT_DATE, INTERVAL 14 DAY), 'active'),
(4, 4, 'borrow', DATE_ADD(CURRENT_DATE, INTERVAL 14 DAY), 'active'),
(5, 5, 'borrow', DATE_ADD(CURRENT_DATE, INTERVAL 14 DAY), 'active');

-- Insert sample reviews
INSERT INTO reviews (member_id, book_id, rating, review_text) VALUES
(2, 1, 5, 'An absolutely amazing book! A must-read classic.'),
(3, 2, 4, 'Thought-provoking and eerily relevant to today\'s world.'),
(4, 3, 5, 'Beautiful romance with witty dialogue and memorable characters.'),
(5, 5, 5, 'Magical and enchanting! Perfect for all ages.');

-- Create indexes for better performance
CREATE INDEX idx_books_title ON books(title);
CREATE INDEX idx_books_author ON books(author);
CREATE INDEX idx_books_genre ON books(genre);
CREATE INDEX idx_members_email ON members(email);
CREATE INDEX idx_transactions_member ON transactions(member_id);
CREATE INDEX idx_transactions_book ON transactions(book_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_reviews_book ON reviews(book_id);
CREATE INDEX idx_activity_logs_member ON activity_logs(member_id);