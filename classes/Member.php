<?php
/*
  Member Class - Handles all member-related operations
  
  This class manages all CRUD operations for library members including
  registration, authentication, profile management, and member statistics.
  It provides secure password handling, session management, and comprehensive
  member data operations with proper validation and error handling.
  
  Key Features:
  - Member registration and authentication
  - Secure password hashing and verification
  - Profile management and updates
  - Member statistics and borrowing history
  - Admin member management capabilities
  - Session handling and security
  - Email validation and uniqueness checking
*/

require_once '../config/database.php';

class Member {
    // Database connection
    private $conn;
    private $table_name = "members";
    
    // Member properties matching database schema
    public $member_id;
    public $first_name;
    public $last_name;
    public $email;
    public $phone;
    public $address;
    public $membership_date;
    public $membership_type;
    public $is_active;
    public $password_hash;
    public $created_at;
    public $updated_at;
    
    /*
      Constructor - Initialize database connection
      Creates a new Member object and establishes database connection
      using the Database class for consistent connection management
    */
    public function __construct($db) {
        $this->conn = $db;
    }
    
    /*
      Register a new member
      Creates a new member account with secure password hashing and validation.
      Checks for duplicate emails and validates required fields before creation.
      Automatically sets membership date and default membership type.
    */
    public function register($first_name, $last_name, $email, $password, $phone = '', $address = '') {
        // Validate required fields
        if (empty($first_name) || empty($last_name) || empty($email) || empty($password)) {
            throw new Exception("All required fields must be filled.");
        }
        
        // Validate email format
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new Exception("Invalid email format.");
        }
        
        // Check if email already exists
        if ($this->emailExists($email)) {
            throw new Exception("An account with this email already exists.");
        }
        
        // Validate password strength
        if (strlen($password) < 6) {
            throw new Exception("Password must be at least 6 characters long.");
        }
        
        // Hash password securely
        $password_hash = password_hash($password, PASSWORD_DEFAULT);
        
        $query = "INSERT INTO " . $this->table_name . " 
                  (first_name, last_name, email, phone, address, password_hash, membership_type) 
                  VALUES (:first_name, :last_name, :email, :phone, :address, :password_hash, :membership_type)";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize and bind parameters
        $stmt->bindParam(':first_name', htmlspecialchars(strip_tags($first_name)));
        $stmt->bindParam(':last_name', htmlspecialchars(strip_tags($last_name)));
        $stmt->bindParam(':email', htmlspecialchars(strip_tags($email)));
        $stmt->bindParam(':phone', htmlspecialchars(strip_tags($phone)));
        $stmt->bindParam(':address', htmlspecialchars(strip_tags($address)));
        $stmt->bindParam(':password_hash', $password_hash);
        
        // Set default membership type (admin if admin email)
        $membership_type = ($email === 'admin@library.com') ? 'admin' : 'regular';
        $stmt->bindParam(':membership_type', $membership_type);
        
        if ($stmt->execute()) {
            $this->member_id = $this->conn->lastInsertId();
            return true;
        }
        
        return false;
    }
    
    /*
      Authenticate member login
      Verifies member credentials using secure password verification.
      Returns member data if authentication successful, false otherwise.
      Includes account status checking and login attempt logging.
    */
    public function login($email, $password) {
        // Validate input
        if (empty($email) || empty($password)) {
            throw new Exception("Email and password are required.");
        }
        
        $query = "SELECT * FROM " . $this->table_name . " WHERE email = :email AND is_active = 1 LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($row && password_verify($password, $row['password_hash'])) {
            // Set object properties from database row
            $this->member_id = $row['member_id'];
            $this->first_name = $row['first_name'];
            $this->last_name = $row['last_name'];
            $this->email = $row['email'];
            $this->phone = $row['phone'];
            $this->address = $row['address'];
            $this->membership_date = $row['membership_date'];
            $this->membership_type = $row['membership_type'];
            $this->is_active = $row['is_active'];
            $this->created_at = $row['created_at'];
            $this->updated_at = $row['updated_at'];
            
            // Log successful login
            $this->logActivity($this->member_id, 'login', 'Member logged in successfully');
            
            return $row;
        }
        
        // Log failed login attempt
        $this->logActivity(null, 'failed_login', 'Failed login attempt for email: ' . $email);
        
        return false;
    }
    
    /*
      Get member by ID
      Retrieves complete member information by member ID.
      Used for profile display and member management operations.
    */
    public function getMemberById($id) {
        $query = "SELECT * FROM " . $this->table_name . " WHERE member_id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($row) {
            // Set object properties from database row
            $this->member_id = $row['member_id'];
            $this->first_name = $row['first_name'];
            $this->last_name = $row['last_name'];
            $this->email = $row['email'];
            $this->phone = $row['phone'];
            $this->address = $row['address'];
            $this->membership_date = $row['membership_date'];
            $this->membership_type = $row['membership_type'];
            $this->is_active = $row['is_active'];
            $this->created_at = $row['created_at'];
            $this->updated_at = $row['updated_at'];
            
            return true;
        }
        
        return false;
    }
    
    /*
      Update member profile
      Allows members to update their profile information.
      Validates data and checks for email uniqueness if email is changed.
      Preserves membership date and ID while updating other fields.
    */
    public function updateProfile() {
        // Validate required fields
        if (empty($this->first_name) || empty($this->last_name) || empty($this->email)) {
            throw new Exception("First name, last name, and email are required.");
        }
        
        // Validate email format
        if (!filter_var($this->email, FILTER_VALIDATE_EMAIL)) {
            throw new Exception("Invalid email format.");
        }
        
        // Check if email already exists (excluding current member)
        if ($this->emailExists($this->email, $this->member_id)) {
            throw new Exception("An account with this email already exists.");
        }
        
        $query = "UPDATE " . $this->table_name . " 
                  SET first_name = :first_name, last_name = :last_name, email = :email, 
                      phone = :phone, address = :address, updated_at = CURRENT_TIMESTAMP
                  WHERE member_id = :member_id";
        
        $stmt = $this->conn->prepare($query);
        
        // Sanitize and bind parameters
        $stmt->bindParam(':first_name', htmlspecialchars(strip_tags($this->first_name)));
        $stmt->bindParam(':last_name', htmlspecialchars(strip_tags($this->last_name)));
        $stmt->bindParam(':email', htmlspecialchars(strip_tags($this->email)));
        $stmt->bindParam(':phone', htmlspecialchars(strip_tags($this->phone)));
        $stmt->bindParam(':address', htmlspecialchars(strip_tags($this->address)));
        $stmt->bindParam(':member_id', $this->member_id, PDO::PARAM_INT);
        
        if ($stmt->execute()) {
            $this->logActivity($this->member_id, 'profile_update', 'Member updated profile information');
            return true;
        }
        
        return false;
    }
    
    /*
      Change member password
      Allows members to change their password with current password verification.
      Uses secure password hashing and validates password strength requirements.
    */
    public function changePassword($current_password, $new_password) {
        // Validate input
        if (empty($current_password) || empty($new_password)) {
            throw new Exception("Current password and new password are required.");
        }
        
        // Validate new password strength
        if (strlen($new_password) < 6) {
            throw new Exception("New password must be at least 6 characters long.");
        }
        
        // Get current password hash
        $query = "SELECT password_hash FROM " . $this->table_name . " WHERE member_id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $this->member_id, PDO::PARAM_INT);
        $stmt->execute();
        
        $current_hash = $stmt->fetchColumn();
        
        // Verify current password
        if (!password_verify($current_password, $current_hash)) {
            throw new Exception("Current password is incorrect.");
        }
        
        // Hash new password
        $new_hash = password_hash($new_password, PASSWORD_DEFAULT);
        
        // Update password
        $update_query = "UPDATE " . $this->table_name . " SET password_hash = :password_hash WHERE member_id = :id";
        $update_stmt = $this->conn->prepare($update_query);
        $update_stmt->bindParam(':password_hash', $new_hash);
        $update_stmt->bindParam(':id', $this->member_id, PDO::PARAM_INT);
        
        if ($update_stmt->execute()) {
            $this->logActivity($this->member_id, 'password_change', 'Member changed password');
            return true;
        }
        
        return false;
    }
    
    /*
      Get all members (admin only)
      Retrieves all members with pagination and filtering options.
      Used by administrators for member management and oversight.
      Includes member statistics and activity information.
    */
    public function getAllMembers($search = '', $membership_type = '', $limit = 20, $offset = 0) {
        $query = "SELECT m.*, 
                         COUNT(DISTINCT t.transaction_id) as total_transactions,
                         COUNT(DISTINCT CASE WHEN t.status = 'active' THEN t.transaction_id END) as active_transactions
                  FROM " . $this->table_name . " m 
                  LEFT JOIN transactions t ON m.member_id = t.member_id 
                  WHERE 1=1";
        
        $params = array();
        
        // Add search filter if provided
        if (!empty($search)) {
            $query .= " AND (m.first_name LIKE :search OR m.last_name LIKE :search OR m.email LIKE :search)";
            $params[':search'] = '%' . $search . '%';
        }
        
        // Add membership type filter if provided
        if (!empty($membership_type)) {
            $query .= " AND m.membership_type = :membership_type";
            $params[':membership_type'] = $membership_type;
        }
        
        $query .= " GROUP BY m.member_id ORDER BY m.created_at DESC LIMIT :limit OFFSET :offset";
        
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
      Get member statistics
      Returns comprehensive statistics about a member's library usage
      including total books borrowed, currently active loans, overdue books,
      favorite genres, and reading history summary.
    */
    public function getMemberStats($member_id) {
        $stats = array();
        
        // Total books borrowed
        $query1 = "SELECT COUNT(*) FROM transactions WHERE member_id = :id AND transaction_type = 'borrow'";
        $stmt1 = $this->conn->prepare($query1);
        $stmt1->bindParam(':id', $member_id, PDO::PARAM_INT);
        $stmt1->execute();
        $stats['total_borrowed'] = $stmt1->fetchColumn();
        
        // Currently active loans
        $query2 = "SELECT COUNT(*) FROM transactions WHERE member_id = :id AND status = 'active'";
        $stmt2 = $this->conn->prepare($query2);
        $stmt2->bindParam(':id', $member_id, PDO::PARAM_INT);
        $stmt2->execute();
        $stats['active_loans'] = $stmt2->fetchColumn();
        
        // Overdue books
        $query3 = "SELECT COUNT(*) FROM transactions WHERE member_id = :id AND status = 'overdue'";
        $stmt3 = $this->conn->prepare($query3);
        $stmt3->bindParam(':id', $member_id, PDO::PARAM_INT);
        $stmt3->execute();
        $stats['overdue_books'] = $stmt3->fetchColumn();
        
        // Favorite genre
        $query4 = "SELECT b.genre, COUNT(*) as count 
                   FROM transactions t 
                   JOIN books b ON t.book_id = b.book_id 
                   WHERE t.member_id = :id AND t.transaction_type = 'borrow'
                   GROUP BY b.genre 
                   ORDER BY count DESC 
                   LIMIT 1";
        $stmt4 = $this->conn->prepare($query4);
        $stmt4->bindParam(':id', $member_id, PDO::PARAM_INT);
        $stmt4->execute();
        $favorite = $stmt4->fetch(PDO::FETCH_ASSOC);
        $stats['favorite_genre'] = $favorite ? $favorite['genre'] : 'None';
        
        return $stats;
    }
    
    /*
      Deactivate member account
      Allows administrators to deactivate member accounts.
      Checks for active transactions before deactivation to prevent issues.
      Logs the deactivation action for audit purposes.
    */
    public function deactivateMember($member_id) {
        // Check for active transactions
        $query = "SELECT COUNT(*) FROM transactions WHERE member_id = :id AND status = 'active'";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $member_id, PDO::PARAM_INT);
        $stmt->execute();
        
        if ($stmt->fetchColumn() > 0) {
            throw new Exception("Cannot deactivate member with active book loans.");
        }
        
        // Deactivate member
        $update_query = "UPDATE " . $this->table_name . " SET is_active = 0 WHERE member_id = :id";
        $update_stmt = $this->conn->prepare($update_query);
        $update_stmt->bindParam(':id', $member_id, PDO::PARAM_INT);
        
        if ($update_stmt->execute()) {
            $this->logActivity($member_id, 'account_deactivated', 'Member account deactivated by admin');
            return true;
        }
        
        return false;
    }
    
    /*
      Reactivate member account
      Allows administrators to reactivate previously deactivated accounts.
      Logs the reactivation action for audit purposes.
    */
    public function reactivateMember($member_id) {
        $query = "UPDATE " . $this->table_name . " SET is_active = 1 WHERE member_id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $member_id, PDO::PARAM_INT);
        
        if ($stmt->execute()) {
            $this->logActivity($member_id, 'account_reactivated', 'Member account reactivated by admin');
            return true;
        }
        
        return false;
    }
    
    /*
      Check if email exists in database
      Validates email uniqueness during registration and profile updates.
      Excludes current member ID when updating to allow same email.
    */
    private function emailExists($email, $exclude_id = null) {
        $query = "SELECT COUNT(*) FROM " . $this->table_name . " WHERE email = :email";
        
        if ($exclude_id) {
            $query .= " AND member_id != :exclude_id";
        }
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':email', $email);
        
        if ($exclude_id) {
            $stmt->bindParam(':exclude_id', $exclude_id, PDO::PARAM_INT);
        }
        
        $stmt->execute();
        return $stmt->fetchColumn() > 0;
    }
    
    /*
      Log member activity
      Records member actions in the activity_logs table for audit purposes.
      Captures member ID, action type, description, and timestamp.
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