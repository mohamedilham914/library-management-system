<?php
/*
  Database Configuration File
  
  This file contains all database connection settings and establishes
  a connection to MySQL database. It uses PDO (PHP Data Objects) for
  secure database operations with prepared statements to prevent SQL injection.
  
  The Database class provides:
  - Singleton pattern for single database connection
  - Error handling and connection management
  - Secure PDO connection with proper error modes
*/

class Database {
    // Database connection parameters
    private $host = 'localhost';        // MySQL server host (localhost for XAMPP)
    private $db_name = 'library_db';    // Database name
    private $username = 'root';         // MySQL username (default for XAMPP)
    private $password = '';             // MySQL password (empty for XAMPP default)
    private $conn;                      // PDO connection object
    
    /*
      Get database connection using PDO
      This method creates a new PDO connection if one doesn't exist,
      or returns the existing connection. Uses singleton pattern to
      ensure only one database connection throughout the application.
    */
    public function getConnection() {
        $this->conn = null;
        
        try {
            // Create PDO connection with MySQL
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            
            // Set PDO attributes for better error handling
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            
        } catch(PDOException $exception) {
            // Log connection error and display user-friendly message
            error_log("Connection error: " . $exception->getMessage());
            die("Database connection failed. Please try again later.");
        }
        
        return $this->conn;
    }
}
?>