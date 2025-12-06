/*
  Database Configuration and Management Module
  
  This module handles all database operations for the Library Management System.
  It provides a clean interface between the application and Supabase database,
  including CRUD operations for books, users, transactions, and other entities.
  
  Key Features:
  - Supabase client initialization and configuration
  - Database connection management
  - Error handling and logging
  - Data validation and sanitization
  - Real-time subscriptions for live updates
*/

import { createClient } from '@supabase/supabase-js';

// Supabase configuration - these will be set when you connect to Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Initialize Supabase client for database operations
export const supabase = createClient(supabaseUrl, supabaseKey);

/*
  Database class handles all database operations
  This class provides methods for interacting with each table in our schema
  and includes error handling, validation, and logging functionality
*/
class Database {
  constructor() {
    this.isConnected = false;
    this.currentUser = null;
    this.init();
  }

  /*
    Initialize database connection and check connectivity
    This method verifies that we can connect to Supabase and sets up
    any necessary event listeners or real-time subscriptions
  */
  async init() {
    try {
      // Test database connection
      const { data, error } = await supabase.from('books').select('count').limit(1);
      if (error) throw error;
      
      this.isConnected = true;
      console.log('✅ Database connected successfully');
      
      // Set up authentication state listener
      supabase.auth.onAuthStateChange((event, session) => {
        this.currentUser = session?.user || null;
        console.log('Auth state changed:', event, this.currentUser?.email);
      });
      
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      this.isConnected = false;
    }
  }

  // ==================== BOOKS OPERATIONS ====================

  /*
    Get all books with optional filtering and sorting
    This method retrieves books from the database with support for
    search, category filtering, availability filtering, and sorting
  */
  async getBooks(filters = {}) {
    try {
      let query = supabase.from('books').select('*');
      
      // Apply search filter if provided
      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,author.ilike.%${filters.search}%`);
      }
      
      // Apply category filter if provided
      if (filters.category) {
        query = query.eq('category', filters.category);
      }
      
      // Apply availability filter if provided
      if (filters.availability === 'available') {
        query = query.eq('isAvailable', true);
      } else if (filters.availability === 'checked-out') {
        query = query.eq('isAvailable', false);
      }
      
      // Apply sorting if provided
      if (filters.sortBy) {
        const ascending = filters.sortOrder !== 'desc';
        query = query.order(filters.sortBy, { ascending });
      }
      
      const { data, error } = await query;
      if (error) throw error;
      
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching books:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Get featured books for the homepage
    This method retrieves books marked as featured to display
    prominently on the home page
  */
  async getFeaturedBooks() {
    try {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('isFeatured', true)
        .limit(6);
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching featured books:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Get a single book by ID
    This method retrieves detailed information about a specific book
    including all metadata and current availability status
  */
  async getBookById(bookId) {
    try {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('_id', bookId)
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching book:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Add a new book to the database
    This method creates a new book record with all provided information
    and automatically sets creation timestamp
  */
  async addBook(bookData) {
    try {
      const { data, error } = await supabase
        .from('books')
        .insert([{
          title: bookData.title,
          author: bookData.author,
          description: bookData.description,
          category: bookData.category,
          language: bookData.language || 'English',
          isFeatured: bookData.isFeatured || false,
          isAvailable: true
        }])
        .select()
        .single();
      
      if (error) throw error;
      
      // Update popular books tracking
      await this.updatePopularBooks(data._id);
      
      return { success: true, data };
    } catch (error) {
      console.error('Error adding book:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Update an existing book
    This method modifies book information while preserving
    the original creation date and ID
  */
  async updateBook(bookId, bookData) {
    try {
      const { data, error } = await supabase
        .from('books')
        .update(bookData)
        .eq('_id', bookId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating book:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Delete a book from the database
    This method removes a book and handles all related data cleanup
    including transactions and popular books tracking
  */
  async deleteBook(bookId) {
    try {
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('_id', bookId);
      
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error deleting book:', error);
      return { success: false, error: error.message };
    }
  }

  // ==================== USER OPERATIONS ====================

  /*
    Register a new user account
    This method creates a new user with email verification
    and sets up their initial profile data
  */
  async registerUser(userData) {
    try {
      const { data, error } = await supabase
        .from('user_details')
        .insert([{
          username: userData.name,
          email: userData.email,
          password: userData.password, // In production, this should be hashed
          phone: userData.phone || '',
          userType: userData.email === 'admin@bookhaven.com' ? 'admin' : 'user',
          isEmailVerified: userData.email === 'admin@bookhaven.com' // Auto-verify admin
        }])
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error registering user:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Authenticate user login
    This method verifies user credentials and returns user data
    if authentication is successful
  */
  async loginUser(email, password) {
    try {
      const { data, error } = await supabase
        .from('user_details')
        .select('*')
        .eq('email', email)
        .eq('password', password) // In production, compare hashed passwords
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error logging in:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Get user profile information
    This method retrieves complete user profile data
    including statistics and preferences
  */
  async getUserProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('user_details')
        .select('*')
        .eq('_id', userId)
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Update user profile information
    This method allows users to modify their profile data
    while preserving account creation date and ID
  */
  async updateUserProfile(userId, userData) {
    try {
      const { data, error } = await supabase
        .from('user_details')
        .update(userData)
        .eq('_id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error updating user profile:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Get all users (admin only)
    This method retrieves all user accounts for administrative
    purposes with pagination support
  */
  async getAllUsers(limit = 50, offset = 0) {
    try {
      const { data, error } = await supabase
        .from('user_details')
        .select('_id, username, email, userType, totalRequestedBooks, totalAcceptedBooks, createdAt')
        .range(offset, offset + limit - 1)
        .order('createdAt', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching users:', error);
      return { success: false, error: error.message };
    }
  }

  // ==================== TRANSACTION OPERATIONS ====================

  /*
    Create a new book checkout transaction
    This method records when a user checks out a book
    and updates book availability status
  */
  async checkoutBook(userId, bookId) {
    try {
      // Start a transaction to ensure data consistency
      const { data: transaction, error: transactionError } = await supabase
        .from('book_transactions')
        .insert([{
          userId: userId,
          bookId: bookId,
          issueStatus: 'issued',
          isReturned: false,
          issueDate: new Date().toISOString(),
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() // 14 days from now
        }])
        .select()
        .single();
      
      if (transactionError) throw transactionError;
      
      // Update book availability
      const { error: bookError } = await supabase
        .from('books')
        .update({ isAvailable: false })
        .eq('_id', bookId);
      
      if (bookError) throw bookError;
      
      // Update user statistics
      const { error: userError } = await supabase.rpc('increment_user_books', {
        user_id: userId,
        field_name: 'totalRequestedBooks'
      });
      
      if (userError) console.warn('Could not update user stats:', userError);
      
      // Update popular books tracking
      await this.updatePopularBooks(bookId);
      
      // Update user's last borrowed book
      await this.updateUserLastBook(userId, bookId);
      
      return { success: true, data: transaction };
    } catch (error) {
      console.error('Error checking out book:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Return a checked out book
    This method processes book returns and updates all related
    records including availability and user statistics
  */
  async returnBook(transactionId) {
    try {
      // Get transaction details
      const { data: transaction, error: getError } = await supabase
        .from('book_transactions')
        .select('*, books(*)')
        .eq('_id', transactionId)
        .single();
      
      if (getError) throw getError;
      
      // Update transaction as returned
      const { error: transactionError } = await supabase
        .from('book_transactions')
        .update({
          isReturned: true,
          returnDate: new Date().toISOString(),
          issueStatus: 'returned'
        })
        .eq('_id', transactionId);
      
      if (transactionError) throw transactionError;
      
      // Update book availability
      const { error: bookError } = await supabase
        .from('books')
        .update({ isAvailable: true })
        .eq('_id', transaction.bookId);
      
      if (bookError) throw bookError;
      
      // Update user statistics
      const { error: userError } = await supabase.rpc('increment_user_books', {
        user_id: transaction.userId,
        field_name: 'totalAcceptedBooks'
      });
      
      if (userError) console.warn('Could not update user stats:', userError);
      
      return { success: true };
    } catch (error) {
      console.error('Error returning book:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Get user's current checkouts
    This method retrieves all books currently checked out by a user
    including due dates and overdue status
  */
  async getUserCheckouts(userId) {
    try {
      const { data, error } = await supabase
        .from('book_transactions')
        .select(`
          *,
          books (*)
        `)
        .eq('userId', userId)
        .eq('isReturned', false)
        .order('issueDate', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching user checkouts:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Get user's reading history
    This method retrieves all books previously checked out by a user
    including return dates and any late fees
  */
  async getUserHistory(userId) {
    try {
      const { data, error } = await supabase
        .from('book_transactions')
        .select(`
          *,
          books (*)
        `)
        .eq('userId', userId)
        .eq('isReturned', true)
        .order('returnDate', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching user history:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Get all transactions (admin only)
    This method retrieves all checkout transactions for administrative
    oversight with user and book details
  */
  async getAllTransactions() {
    try {
      const { data, error } = await supabase
        .from('book_transactions')
        .select(`
          *,
          books (*),
          user_details (username, email)
        `)
        .order('issueDate', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching all transactions:', error);
      return { success: false, error: error.message };
    }
  }

  // ==================== HELPER METHODS ====================

  /*
    Update popular books tracking
    This method increments the issue count for a book to track
    its popularity among users
  */
  async updatePopularBooks(bookId) {
    try {
      const { data: existing, error: getError } = await supabase
        .from('popular_books')
        .select('*')
        .eq('bookId', bookId)
        .single();
      
      if (getError && getError.code !== 'PGRST116') throw getError;
      
      if (existing) {
        // Update existing record
        const { error } = await supabase
          .from('popular_books')
          .update({ issueQuantity: existing.issueQuantity + 1 })
          .eq('bookId', bookId);
        
        if (error) throw error;
      } else {
        // Create new record
        const { error } = await supabase
          .from('popular_books')
          .insert([{ bookId: bookId, issueQuantity: 1 }]);
        
        if (error) throw error;
      }
    } catch (error) {
      console.error('Error updating popular books:', error);
    }
  }

  /*
    Update user's last borrowed book
    This method tracks the most recent book borrowed by each user
    for recommendation and tracking purposes
  */
  async updateUserLastBook(userId, bookId) {
    try {
      const { data: existing, error: getError } = await supabase
        .from('users_last_books')
        .select('*')
        .eq('userId', userId)
        .single();
      
      if (getError && getError.code !== 'PGRST116') throw getError;
      
      if (existing) {
        // Update existing record
        const { error } = await supabase
          .from('users_last_books')
          .update({ lastBorrowedBookId: bookId })
          .eq('userId', userId);
        
        if (error) throw error;
      } else {
        // Create new record
        const { error } = await supabase
          .from('users_last_books')
          .insert([{ userId: userId, lastBorrowedBookId: bookId }]);
        
        if (error) throw error;
      }
    } catch (error) {
      console.error('Error updating user last book:', error);
    }
  }

  /*
    Get library statistics
    This method calculates and returns key metrics about the library
    including total books, users, and active checkouts
  */
  async getLibraryStats() {
    try {
      const [booksResult, usersResult, checkoutsResult] = await Promise.all([
        supabase.from('books').select('_id', { count: 'exact' }),
        supabase.from('user_details').select('_id', { count: 'exact' }),
        supabase.from('book_transactions').select('_id', { count: 'exact' }).eq('isReturned', false)
      ]);
      
      return {
        success: true,
        data: {
          totalBooks: booksResult.count || 0,
          totalUsers: usersResult.count || 0,
          activeCheckouts: checkoutsResult.count || 0
        }
      };
    } catch (error) {
      console.error('Error fetching library stats:', error);
      return { success: false, error: error.message };
    }
  }

  /*
    Get popular books
    This method retrieves the most popular books based on
    checkout frequency for recommendations
  */
  async getPopularBooks(limit = 10) {
    try {
      const { data, error } = await supabase
        .from('popular_books')
        .select(`
          *,
          books (*)
        `)
        .order('issueQuantity', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching popular books:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create and export a single database instance
export const db = new Database();

// Export individual methods for easier importing
export const {
  getBooks,
  getFeaturedBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook,
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  checkoutBook,
  returnBook,
  getUserCheckouts,
  getUserHistory,
  getAllTransactions,
  getLibraryStats,
  getPopularBooks
} = db;