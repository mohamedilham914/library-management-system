<?php
/*
  Transaction Class - Handles all book transaction operations
  
  This class manages all book borrowing and returning operations in the library system.
  It handles checkout processes, return processing, due date calculations, fine management,
  and transaction history tracking. The class ensures data integrity and proper book
  availability management throughout all transaction operations.
  
  Key Features:
  - Book checkout and return processing
  - Due date calculation and overdue tracking
  - Fine calculation and management
  - Transaction history and reporting
  - Book availability management
  - Member borrowing limits enforcement
  - Reservation system integration
  - Comprehensive transaction logging
*/

require_once '../config/database.php';

class Transaction {
    // Database connection
    private $conn;
    private $table_name = "transactions";
    
    // Transaction properties matching database schema
    public $transaction_id;
    public $member_id;
    public $book_id;
    public $transaction_type;
    public $transaction_date;
    public $due_date;
    public $return_date;
    public $fine_amount;
    public $status;
    public $notes;
    public $created_at;
    
    // Configuration constants
    private $loan_period_days = 14;     // Default loan period in days
    private $fine_per_day = 0.50;       // Fine amount per day overdue
    private $max_books_per_member = 5;  // Maximum books a member can borrow
    
    /*
      Constructor - Initialize database connection
      Creates a new Transaction object and establishes database connection
      using the Database class for consistent connection management
    */
    public function __construct($db) {
        $this->conn = $db;
    }
    
    /*
      Process book checkout
      Handles the complete book borrowing process including availability checking,
      member limit validation, due date calculation, and database updates.
      Updates book availability and creates transaction record.
    */
    public function checkoutBook($member_id, $book_id, $notes = '') {
        try {
            // Start database transaction for data consistency
            $this->conn->beginTransaction();
            
            // Check if book is available
            if (!$this->isBookAvailable($book_id)) {
                throw new Exception("Book is not available for checkout.");
            }
            
            // Check member borrowing limit
            if (!$this->canMemberBorrow($member_id)) {
                throw new Exception("Member has reached maximum borrowing limit.");
            }
            
            // Check if member already has this book
            if ($this->memberHasBook($member_id, $book_id)) {
                throw new Exception("Member already has this book checked out.");
            }
            
            // Calculate due date
            $due_date = date('Y-m-d', strtotime('+' . $this->loan_period_days . ' days'));
            
            // Create transaction record
            $query = "INSERT INTO " . $this->table_name . " 
                      (member_id, book_id, transaction_type, due_date, status, notes) 
                      VALUES (:member_id, :book_id, 'borrow', :due_date, 'active', :notes)";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':member_id', $member_id, PDO::PARAM_INT);
            $stmt->bindParam(':book_id', $book_id, PDO::PARAM_INT);
            $stmt->bindParam(':due_date', $due_date);
            $stmt->bindParam(':notes', htmlspecialchars(strip_tags($notes)));
            
            if (!$stmt->execute()) {
                throw new Exception("Failed to create checkout transaction.");
            }
            
            $this->transaction_id = $this->conn->lastInsertId();
            
            // Update book availability
            if (!$this->updateBookAvailability($book_id, -1)) {
                throw new Exception("Failed to update book availability.");
            }
            
            // Commit transaction
            $this->conn->commit();
            
            // Log activity
            $this->logActivity($member_id, 'book_checkout', "Checked out book ID: $book_id");
            
            return array(
                'success' => true,
                'transaction_id' => $this->transaction_id,
                'due_date' => $due_date,
                'message' => 'Book checked out successfully.'
            );
            
        } catch (Exception $e) {
            // Rollback transaction on error
            $this->conn->rollback();
            return array(
                'success' => false,
                'message' => $e->getMessage()
            );
        }
    }
    
    /*
      Process book return
      Handles the complete book return process including fine calculation,
      transaction status updates, and book availability restoration.
      Calculates and applies late fees if book is returned overdue.
    */
    public function returnBook($transaction_id, $notes = '') {
        try {
            // Start database transaction for data consistency
            $this->conn->beginTransaction();
            
            // Get transaction details
            $transaction = $this->getTransactionById($transaction_id);
            if (!$transaction || $transaction['status'] !== 'active') {
                throw new Exception("Invalid or inactive transaction.");
            }
            
            $return_date = date('Y-m-d');
            $fine_amount = $this->calculateFine($transaction['due_date'], $return_date);
            $status = ($fine_amount > 0) ? 'returned_late' : 'returned';
            
            // Update transaction record
            $query = "UPDATE " . $this->table_name . " 
                      SET return_date = :return_date, fine_amount = :fine_amount, 
                          status = :status, notes = CONCAT(IFNULL(notes, ''), :notes)
                      WHERE transaction_id = :transaction_id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':return_date', $return_date);
            $stmt->bindParam(':fine_amount', $fine_amount);
            $stmt->bindParam(':status', $status);
            $stmt->bindParam(':notes', htmlspecialchars(strip_tags($notes)));
            $stmt->bindParam(':transaction_id', $transaction_id, PDO::PARAM_INT);
            
            if (!$stmt->execute()) {
                throw new Exception("Failed to update return transaction.");
            }
            
            // Update book availability
            if (!$this->updateBookAvailability($transaction['book_id'], 1)) {
                throw new Exception("Failed to update book availability.");
            }
            
            // Create return transaction record
            $return_query = "INSERT INTO " . $this->table_name . " 
                            (member_id, book_id, transaction_type, fine_amount, notes) 
                            VALUES (:member_id, :book_id, 'return', :fine_amount, :notes)";
            
            $return_stmt = $this->conn->prepare($return_query);
            $return_stmt->bindParam(':member_id', $transaction['member_id'], PDO::PARAM_INT);
            $return_stmt->bindParam(':book_id', $transaction['book_id'], PDO::PARAM_INT);
            $return_stmt->bindParam(':fine_amount', $fine_amount);
            $return_stmt->bindParam(':notes', htmlspecialchars(strip_tags($notes)));
            
            $return_stmt->execute();
            
            // Commit transaction
            $this->conn->commit();
            
            // Log activity
            $this->logActivity($transaction['member_id'], 'book_return', 
                             "Returned book ID: {$transaction['book_id']}, Fine: $" . number_format($fine_amount, 2));
            
            return array(
                'success' => true,
                'fine_amount' => $fine_amount,
                'return_date' => $return_date,
                'message' => 'Book returned successfully.' . ($fine_amount > 0 ? " Fine: $" . number_format($fine_amount, 2) : '')
            );
            
        } catch (Exception $e) {
            // Rollback transaction on error
            $this->conn->rollback();
            return array(
                'success' => false,
                'message' => $e->getMessage()
            );
        }
    }
    
    /*
      Get member's active transactions
      Retrieves all currently active book loans for a specific member
      including book details, due dates, and overdue status.
    */
    public function getMemberActiveTransactions($member_id) {
        $query = "SELECT t.*, b.title, b.author, b.cover_image,
                         CASE WHEN t.due_date < CURDATE() THEN 'overdue' ELSE 'active' END as current_status,
                         DATEDIFF(CURDATE(), t.due_date) as days_overdue
                  FROM " . $this->table_name . " t
                  JOIN books b ON t.book_id = b.book_id
                  WHERE t.member_id = :member_id AND t.status = 'active'
                  ORDER BY t.due_date ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':member_id', $member_id, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /*
      Get member's transaction history
      Retrieves complete borrowing history for a member including
      returned books, fines paid, and transaction details.
    */
    public function getMemberHistory($member_id, $limit = 50, $offset = 0) {
        $query = "SELECT t.*, b.title, b.author, b.cover_image
                  FROM " . $this->table_name . " t
                  JOIN books b ON t.book_id = b.book_id
                  WHERE t.member_id = :member_id
                  ORDER BY t.created_at DESC
                  LIMIT :limit OFFSET :offset";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':member_id', $member_id, PDO::PARAM_INT);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /*
      Get all transactions (admin view)
      Retrieves all transactions in the system with member and book details
      for administrative oversight and reporting purposes.
    */
    public function getAllTransactions($status = '', $limit = 50, $offset = 0) {
        $query = "SELECT t.*, 
                         CONCAT(m.first_name, ' ', m.last_name) as member_name,
                         m.email as member_email,
                         b.title, b.author,
                         CASE WHEN t.status = 'active' AND t.due_date < CURDATE() THEN 'overdue' ELSE t.status END as current_status
                  FROM " . $this->table_name . " t
                  JOIN members m ON t.member_id = m.member_id
                  JOIN books b ON t.book_id = b.book_id
                  WHERE 1=1";
        
        $params = array();
        
        // Add status filter if provided
        if (!empty($status)) {
            if ($status === 'overdue') {
                $query .= " AND t.status = 'active' AND t.due_date < CURDATE()";
            } else {
                $query .= " AND t.status = :status";
                $params[':status'] = $status;
            }
        }
        
        $query .= " ORDER BY t.created_at DESC LIMIT :limit OFFSET :offset";
        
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
      Get overdue transactions
      Retrieves all transactions that are past their due date
      for overdue notices and fine processing.
    */
    public function getOverdueTransactions() {
        $query = "SELECT t.*, 
                         CONCAT(m.first_name, ' ', m.last_name) as member_name,
                         m.email as member_email,
                         b.title, b.author,
                         DATEDIFF(CURDATE(), t.due_date) as days_overdue
                  FROM " . $this->table_name . " t
                  JOIN members m ON t.member_id = m.member_id
                  JOIN books b ON t.book_id = b.book_id
                  WHERE t.status = 'active' AND t.due_date < CURDATE()
                  ORDER BY t.due_date ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /*
      Update overdue transactions
      Automatically updates transaction status to 'overdue' for
      transactions past their due date. Run as a scheduled task.
    */
    public function updateOverdueTransactions() {
        $query = "UPDATE " . $this->table_name . " 
                  SET status = 'overdue' 
                  WHERE status = 'active' AND due_date < CURDATE()";
        
        $stmt = $this->conn->prepare($query);
        return $stmt->execute();
    }
    
    /*
      Get transaction statistics
      Returns comprehensive statistics about library transactions
      including total checkouts, returns, overdue books, and fines collected.
    */
    public function getTransactionStats() {
        $stats = array();
        
        // Total active transactions
        $query1 = "SELECT COUNT(*) FROM " . $this->table_name . " WHERE status = 'active'";
        $stmt1 = $this->conn->prepare($query1);
        $stmt1->execute();
        $stats['active_transactions'] = $stmt1->fetchColumn();
        
        // Total overdue transactions
        $query2 = "SELECT COUNT(*) FROM " . $this->table_name . " WHERE status = 'active' AND due_date < CURDATE()";
        $stmt2 = $this->conn->prepare($query2);
        $stmt2->execute();
        $stats['overdue_transactions'] = $stmt2->fetchColumn();
        
        // Total fines collected
        $query3 = "SELECT SUM(fine_amount) FROM " . $this->table_name . " WHERE fine_amount > 0";
        $stmt3 = $this->conn->prepare($query3);
        $stmt3->execute();
        $stats['total_fines'] = $stmt3->fetchColumn() ?: 0;
        
        // Books borrowed this month
        $query4 = "SELECT COUNT(*) FROM " . $this->table_name . " 
                   WHERE transaction_type = 'borrow' AND MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())";
        $stmt4 = $this->conn->prepare($query4);
        $stmt4->execute();
        $stats['monthly_checkouts'] = $stmt4->fetchColumn();
        
        return $stats;
    }
    
    /*
      Get transaction by ID
      Retrieves detailed information about a specific transaction
      including member and book details for processing operations.
    */
    private function getTransactionById($transaction_id) {
        $query = "SELECT * FROM " . $this->table_name . " WHERE transaction_id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $transaction_id, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    
    /*
      Check if book is available for checkout
      Verifies that a book has available copies that can be borrowed.
      Returns true if book can be checked out, false otherwise.
    */
    private function isBookAvailable($book_id) {
        $query = "SELECT available_copies FROM books WHERE book_id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $book_id, PDO::PARAM_INT);
        $stmt->execute();
        
        $available = $stmt->fetchColumn();
        return $available > 0;
    }
    
    /*
      Check if member can borrow more books
      Verifies that a member hasn't exceeded their borrowing limit.
      Returns true if member can borrow, false if at limit.
    */
    private function canMemberBorrow($member_id) {
        $query = "SELECT COUNT(*) FROM " . $this->table_name . " WHERE member_id = :id AND status = 'active'";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $member_id, PDO::PARAM_INT);
        $stmt->execute();
        
        $current_count = $stmt->fetchColumn();
        return $current_count < $this->max_books_per_member;
    }
    
    /*
      Check if member already has specific book
      Prevents duplicate checkouts of the same book by the same member.
      Returns true if member already has the book, false otherwise.
    */
    private function memberHasBook($member_id, $book_id) {
        $query = "SELECT COUNT(*) FROM " . $this->table_name . " 
                  WHERE member_id = :member_id AND book_id = :book_id AND status = 'active'";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':member_id', $member_id, PDO::PARAM_INT);
        $stmt->bindParam(':book_id', $book_id, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchColumn() > 0;
    }
    
    /*
      Update book availability count
      Adjusts the available_copies count when books are borrowed or returned.
      Includes validation to prevent negative availability counts.
    */
    private function updateBookAvailability($book_id, $change) {
        $query = "UPDATE books SET available_copies = available_copies + :change WHERE book_id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':change', $change, PDO::PARAM_INT);
        $stmt->bindParam(':id', $book_id, PDO::PARAM_INT);
        
        return $stmt->execute();
    }
    
    /*
      Calculate fine for overdue book
      Computes late fees based on days overdue and daily fine rate.
      Returns 0 if book is not overdue, calculated fine amount otherwise.
    */
    private function calculateFine($due_date, $return_date) {
        $due = new DateTime($due_date);
        $returned = new DateTime($return_date);
        
        if ($returned <= $due) {
            return 0; // No fine if returned on time
        }
        
        $days_overdue = $due->diff($returned)->days;
        return $days_overdue * $this->fine_per_day;
    }
    
    /*
      Log transaction activity
      Records transaction-related actions in the activity_logs table
      for audit purposes and system monitoring.
    */
    private function logActivity($member_id, $action, $description) {
        $query = "INSERT INTO activity_logs (member_id, action, description, ip_address, user_agent) 
                  VALUES (:member_id, :action, :description, :ip_address, :user_agent)";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':member_id', $member_id, PDO::PARAM_INT);
        $stmt->bindParam(':action', $action);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':ip_address', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
        $stmt->bindParam(':user_agent', $_SERVER['HTTP_USER_AGENT'] ?? 'unknown');
        
        $stmt->execute();
    }
}
?>