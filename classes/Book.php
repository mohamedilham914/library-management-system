<?php
/*
  Book Class - Handles all book-related operations
  
  This class manages all CRUD operations for books in the library system.
  It provides methods to create, read, update, and delete books, as well as
  search and filter functionality. The class uses prepared statements for
  security and includes proper error handling and validation.
  
  Key Features:
  - Complete book management (CRUD operations)
  - Search and filtering capabilities
  - Availability tracking and management
  - Book statistics and popular books tracking
  - Image upload and management
  - Data validation and sanitization
*/

require_once '../config/database.php';

class Book {
    // Database connection
    private $conn;
    private $table_name = "books";
    
    // Book properties matching database schema
    public $book_id;
    public $title;
    public $author;
    public $genre;
    public $publication_year;
    public $isbn;
    public $total_copies;
    public $available_copies;
    public $description;
    public $cover_image;
    public $created_at;
    public $updated_at;
    
    /*
      Constructor - Initialize database connection
      Creates a new Book object and establishes database connection
      using the Database class for consistent connection management
    */
    public function __construct($db) {
        $this->conn = $db;
    }
    
    /*
      Get all books with optional filtering and pagination
      This method retrieves books from database with support for:
      - Search by title, author, or genre
      - Genre filtering
      - Availability filtering
      - Pagination with limit and offset
      - Sorting by different fields
    */
    public function getAllBooks($search = '', $genre = '', $availability = '', $limit = 20, $offset = 0, $sort_by = 'title', $sort_order = 'ASC') {
        // Build dynamic SQL query based on filters
        $query = "SELECT * FROM " . $this->table_name . " WHERE 1=1";
        $params = array();
        
        // Add search filter if provided
        if (!empty($search)) {
            $query .= " AND (title LIKE :search OR author LIKE :search OR genre LIKE :search)";
            $params[':search'] = '%' . $search . '%';
        }
        
        // Add genre filter if provided
        if (!empty($genre)) {
            $query .= " AND genre = :genre";
            $params[':genre'] = $genre;
        }
        
        // Add availability filter if provided
        if ($availability === 'available') {
            $query .= " AND available_copies > 0";
        } elseif ($availability === 'unavailable') {
            $query .= " AND available_copies = 0";
        }
        
        // Add sorting and pagination
        $query .= " ORDER BY " . $sort_by . " " . $sort_order;
        $query .= " LIMIT :limit OFFSET :offset";
        
        // Prepare and execute query
        $stmt = $this->conn->prepare($query);
        
        // Bind parameters
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /*
      Get a single book by ID
      Retrieves detailed information about a specific book
      including all metadata and current availability status
    */
    public function getBookById($id) {
        $query = "SELECT * FROM " . $this->table_name . " WHERE book_id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($row) {
            // Set object properties from database row
            $this->book_id = $row['book_id'];
            $this->title = $row['title'];
            $this->author = $row['author'];
            $this->genre = $row['genre'];
            $this->publication_year = $row['publication_year'];
            $this->isbn = $row['isbn'];
            $this->total_copies = $row['total_copies'];
            $this->available_copies = $row['available_copies'];
            $this->description = $row['description'];
            $this->cover_image = $row['cover_image'];
            $this->created_at = $row['created_at'];
            $this->updated_at = $row['updated_at'];
            
            return true;
        }
        
        return false;
    }
    
    /*
      Create a new book record
      Adds a new book to the database with validation and error handling.
      Automatically generates timestamps and handles duplicate ISBN checking.
    */
    public function createBook() {
        // Validate required fields
        if (empty($this->title) || empty($this->author)) {
            throw new Exception("Title and author are required fields.");
        }
        
        // Check for duplicate ISBN if provided
        if (!empty($this->isbn) && $this->isISBNExists($this->isbn)) {
            throw new Exception("A book with this ISBN already exists.");
        }
        
        $query = "INSERT INTO " . $this->table_name . " 
                  (title, author, genre, publication_year, isbn, total_copies, available_copies, description, cover_image) 
                  VALUES (:title, :author, :genre, :publication_year, :isbn, :total_copies, :available_copies, :description, :cover_image)";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize and bind parameters
        $stmt->bindParam(':title', htmlspecialchars(strip_tags($this->title)));
        $stmt->bindParam(':author', htmlspecialchars(strip_tags($this->author)));
        $stmt->bindParam(':genre', htmlspecialchars(strip_tags($this->genre)));
        $stmt->bindParam(':publication_year', $this->publication_year, PDO::PARAM_INT);
        $stmt->bindParam(':isbn', htmlspecialchars(strip_tags($this->isbn)));
        $stmt->bindParam(':total_copies', $this->total_copies, PDO::PARAM_INT);
        $stmt->bindParam(':available_copies', $this->available_copies, PDO::PARAM_INT);
        $stmt->bindParam(':description', htmlspecialchars(strip_tags($this->description)));
        $stmt->bindParam(':cover_image', htmlspecialchars(strip_tags($this->cover_image)));
        
        if ($stmt->execute()) {
            $this->book_id = $this->conn->lastInsertId();
            return true;
        }
        
        return false;
    }
    
    /*
      Update an existing book record
      Modifies book information while preserving creation date and ID.
      Includes validation and duplicate checking for ISBN changes.
    */
    public function updateBook() {
        // Validate required fields
        if (empty($this->title) || empty($this->author)) {
            throw new Exception("Title and author are required fields.");
        }
        
        // Check for duplicate ISBN if changed
        if (!empty($this->isbn) && $this->isISBNExists($this->isbn, $this->book_id)) {
            throw new Exception("A book with this ISBN already exists.");
        }
        
        $query = "UPDATE " . $this->table_name . " 
                  SET title = :title, author = :author, genre = :genre, publication_year = :publication_year, 
                      isbn = :isbn, total_copies = :total_copies, available_copies = :available_copies, 
                      description = :description, cover_image = :cover_image, updated_at = CURRENT_TIMESTAMP
                  WHERE book_id = :book_id";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize and bind parameters
        $stmt->bindParam(':title', htmlspecialchars(strip_tags($this->title)));
        $stmt->bindParam(':author', htmlspecialchars(strip_tags($this->author)));
        $stmt->bindParam(':genre', htmlspecialchars(strip_tags($this->genre)));
        $stmt->bindParam(':publication_year', $this->publication_year, PDO::PARAM_INT);
        $stmt->bindParam(':isbn', htmlspecialchars(strip_tags($this->isbn)));
        $stmt->bindParam(':total_copies', $this->total_copies, PDO::PARAM_INT);
        $stmt->bindParam(':available_copies', $this->available_copies, PDO::PARAM_INT);
        $stmt->bindParam(':description', htmlspecialchars(strip_tags($this->description)));
        $stmt->bindParam(':cover_image', htmlspecialchars(strip_tags($this->cover_image)));
        $stmt->bindParam(':book_id', $this->book_id, PDO::PARAM_INT);
        
        return $stmt->execute();
    }
    
    /*
      Delete a book record
      Removes a book from the database with proper cleanup.
      Checks for active transactions before deletion to maintain data integrity.
    */
    public function deleteBook($id) {
        // Check if book has active transactions
        if ($this->hasActiveTransactions($id)) {
            throw new Exception("Cannot delete book with active transactions. Please return all copies first.");
        }
        
        $query = "DELETE FROM " . $this->table_name . " WHERE book_id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id, PDO::PARAM_INT);
        
        return $stmt->execute();
    }
    
    /*
      Get all unique genres for filtering
      Returns a list of all genres available in the library
      for use in filter dropdowns and category browsing
    */
    public function getAllGenres() {
        $query = "SELECT DISTINCT genre FROM " . $this->table_name . " WHERE genre IS NOT NULL ORDER BY genre";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_COLUMN);
    }
    
    /*
      Get popular books based on transaction history
      Returns books sorted by borrowing frequency to show
      most popular titles in the library system
    */
    public function getPopularBooks($limit = 10) {
        $query = "SELECT b.*, COUNT(t.book_id) as borrow_count 
                  FROM " . $this->table_name . " b 
                  LEFT JOIN transactions t ON b.book_id = t.book_id AND t.transaction_type = 'borrow'
                  GROUP BY b.book_id 
                  ORDER BY borrow_count DESC, b.title ASC 
                  LIMIT :limit";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /*
      Update book availability when borrowed or returned
      Adjusts available_copies count when books are checked out or returned.
      Includes validation to prevent negative availability counts.
    */
    public function updateAvailability($book_id, $change) {
        // Get current availability
        $query = "SELECT available_copies FROM " . $this->table_name . " WHERE book_id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $book_id, PDO::PARAM_INT);
        $stmt->execute();
        
        $current = $stmt->fetchColumn();
        $new_count = $current + $change;
        
        // Validate new count
        if ($new_count < 0) {
            throw new Exception("Cannot have negative available copies.");
        }
        
        // Update availability
        $update_query = "UPDATE " . $this->table_name . " SET available_copies = :count WHERE book_id = :id";
        $update_stmt = $this->conn->prepare($update_query);
        $update_stmt->bindParam(':count', $new_count, PDO::PARAM_INT);
        $update_stmt->bindParam(':id', $book_id, PDO::PARAM_INT);
        
        return $update_stmt->execute();
    }
    
    /*
      Get total count of books for pagination
      Returns the total number of books matching current filters
      to calculate pagination information and page counts
    */
    public function getTotalCount($search = '', $genre = '', $availability = '') {
        $query = "SELECT COUNT(*) FROM " . $this->table_name . " WHERE 1=1";
        $params = array();
        
        // Add same filters as getAllBooks method
        if (!empty($search)) {
            $query .= " AND (title LIKE :search OR author LIKE :search OR genre LIKE :search)";
            $params[':search'] = '%' . $search . '%';
        }
        
        if (!empty($genre)) {
            $query .= " AND genre = :genre";
            $params[':genre'] = $genre;
        }
        
        if ($availability === 'available') {
            $query .= " AND available_copies > 0";
        } elseif ($availability === 'unavailable') {
            $query .= " AND available_copies = 0";
        }
        
        $stmt = $this->conn->prepare($query);
        
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        
        $stmt->execute();
        return $stmt->fetchColumn();
    }
    
    /*
      Check if ISBN already exists in database
      Validates ISBN uniqueness when creating or updating books.
      Excludes current book ID when updating to allow same ISBN.
    */
    private function isISBNExists($isbn, $exclude_id = null) {
        $query = "SELECT COUNT(*) FROM " . $this->table_name . " WHERE isbn = :isbn";
        
        if ($exclude_id) {
            $query .= " AND book_id != :exclude_id";
        }
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':isbn', $isbn);
        
        if ($exclude_id) {
            $stmt->bindParam(':exclude_id', $exclude_id, PDO::PARAM_INT);
        }
        
        $stmt->execute();
        return $stmt->fetchColumn() > 0;
    }
    
    /*
      Check if book has active transactions
      Verifies if a book has any unreturned copies before allowing deletion.
      Maintains data integrity by preventing deletion of books in circulation.
    */
    private function hasActiveTransactions($book_id) {
        $query = "SELECT COUNT(*) FROM transactions WHERE book_id = :book_id AND status = 'active'";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':book_id', $book_id, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchColumn() > 0;
    }
}
?>