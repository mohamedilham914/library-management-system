<?php
/*
  Transactions API Endpoint
  
  This file provides RESTful API endpoints for transaction operations in the library system.
  It handles HTTP requests for book checkouts, returns, transaction history, and
  administrative transaction management. The API returns JSON responses with proper
  error handling and HTTP status codes.
  
  Supported Operations:
  - GET: Retrieve transaction history and statistics
  - POST: Process book checkouts and returns
  - PUT: Update transaction details (admin only)
  - DELETE: Cancel transactions (admin only)
  
  Includes proper authentication and authorization checks.
*/

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';
require_once '../classes/Transaction.php';

// Start session for authentication
session_start();

// Initialize database connection
$database = new Database();
$db = $database->getConnection();

// Initialize Transaction object
$transaction = new Transaction($db);

// Get HTTP method
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            handleGetRequest($transaction);
            break;
        case 'POST':
            handlePostRequest($transaction);
            break;
        case 'PUT':
            handlePutRequest($transaction);
            break;
        case 'DELETE':
            handleDeleteRequest($transaction);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

/*
  Handle GET requests for retrieving transaction information
  Supports member transaction history, admin transaction listing,
  overdue transactions, and transaction statistics.
*/
function handleGetRequest($transaction) {
    // Check for specific actions
    if (isset($_GET['action'])) {
        switch ($_GET['action']) {
            case 'active':
                // Get member's active transactions
                if (!isAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Authentication required']);
                    return;
                }
                
                $member_id = $_GET['member_id'] ?? $_SESSION['member_id'];
                
                // Check if user can access this member's data
                if (!isAdminAuthenticated() && $_SESSION['member_id'] != $member_id) {
                    http_response_code(403);
                    echo json_encode(['error' => 'Access denied']);
                    return;
                }
                
                $active_transactions = $transaction->getMemberActiveTransactions($member_id);
                echo json_encode(['success' => true, 'data' => $active_transactions]);
                return;
                
            case 'history':
                // Get member's transaction history
                if (!isAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Authentication required']);
                    return;
                }
                
                $member_id = $_GET['member_id'] ?? $_SESSION['member_id'];
                $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 50;
                $offset = isset($_GET['offset']) ? intval($_GET['offset']) : 0;
                
                // Check if user can access this member's data
                if (!isAdminAuthenticated() && $_SESSION['member_id'] != $member_id) {
                    http_response_code(403);
                    echo json_encode(['error' => 'Access denied']);
                    return;
                }
                
                $history = $transaction->getMemberHistory($member_id, $limit, $offset);
                echo json_encode(['success' => true, 'data' => $history]);
                return;
                
            case 'all':
                // Get all transactions (admin only)
                if (!isAdminAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Admin authentication required']);
                    return;
                }
                
                $status = $_GET['status'] ?? '';
                $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 50;
                $offset = isset($_GET['offset']) ? intval($_GET['offset']) : 0;
                
                $all_transactions = $transaction->getAllTransactions($status, $limit, $offset);
                echo json_encode(['success' => true, 'data' => $all_transactions]);
                return;
                
            case 'overdue':
                // Get overdue transactions (admin only)
                if (!isAdminAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Admin authentication required']);
                    return;
                }
                
                $overdue_transactions = $transaction->getOverdueTransactions();
                echo json_encode(['success' => true, 'data' => $overdue_transactions]);
                return;
                
            case 'stats':
                // Get transaction statistics (admin only)
                if (!isAdminAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Admin authentication required']);
                    return;
                }
                
                $stats = $transaction->getTransactionStats();
                echo json_encode(['success' => true, 'data' => $stats]);
                return;
                
            case 'update_overdue':
                // Update overdue transaction status (admin only)
                if (!isAdminAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Admin authentication required']);
                    return;
                }
                
                if ($transaction->updateOverdueTransactions()) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'Overdue transactions updated successfully'
                    ]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to update overdue transactions']);
                }
                return;
        }
    }
    
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request']);
}

/*
  Handle POST requests for creating new transactions
  Supports book checkout and return operations with proper validation
  and authentication checks.
*/
function handlePostRequest($transaction) {
    if (!isAuthenticated()) {
        http_response_code(401);
        echo json_encode(['error' => 'Authentication required']);
        return;
    }
    
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input']);
        return;
    }
    
    // Check for specific actions
    if (isset($input['action'])) {
        switch ($input['action']) {
            case 'checkout':
                // Process book checkout
                if (empty($input['book_id'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'Book ID is required']);
                    return;
                }
                
                $member_id = $input['member_id'] ?? $_SESSION['member_id'];
                $book_id = intval($input['book_id']);
                $notes = $input['notes'] ?? '';
                
                // Check if user can checkout for this member
                if (!isAdminAuthenticated() && $_SESSION['member_id'] != $member_id) {
                    http_response_code(403);
                    echo json_encode(['error' => 'Access denied']);
                    return;
                }
                
                $result = $transaction->checkoutBook($member_id, $book_id, $notes);
                
                if ($result['success']) {
                    http_response_code(201);
                    echo json_encode($result);
                } else {
                    http_response_code(400);
                    echo json_encode($result);
                }
                return;
                
            case 'return':
                // Process book return
                if (empty($input['transaction_id'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'Transaction ID is required']);
                    return;
                }
                
                $transaction_id = intval($input['transaction_id']);
                $notes = $input['notes'] ?? '';
                
                $result = $transaction->returnBook($transaction_id, $notes);
                
                if ($result['success']) {
                    echo json_encode($result);
                } else {
                    http_response_code(400);
                    echo json_encode($result);
                }
                return;
        }
    }
    
    http_response_code(400);
    echo json_encode(['error' => 'Invalid action']);
}

/*
  Handle PUT requests for updating transaction information
  Currently supports updating transaction notes and status (admin only).
*/
function handlePutRequest($transaction) {
    if (!isAdminAuthenticated()) {
        http_response_code(401);
        echo json_encode(['error' => 'Admin authentication required']);
        return;
    }
    
    // Get transaction ID
    $transaction_id = $_GET['id'] ?? null;
    if (!$transaction_id) {
        http_response_code(400);
        echo json_encode(['error' => 'Transaction ID is required']);
        return;
    }
    
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input']);
        return;
    }
    
    // This would require additional methods in Transaction class
    // For now, return method not implemented
    http_response_code(501);
    echo json_encode(['error' => 'Transaction update not implemented']);
}

/*
  Handle DELETE requests for canceling transactions
  Allows admin to cancel active transactions in special circumstances.
*/
function handleDeleteRequest($transaction) {
    if (!isAdminAuthenticated()) {
        http_response_code(401);
        echo json_encode(['error' => 'Admin authentication required']);
        return;
    }
    
    // Get transaction ID
    $transaction_id = $_GET['id'] ?? null;
    if (!$transaction_id) {
        http_response_code(400);
        echo json_encode(['error' => 'Transaction ID is required']);
        return;
    }
    
    // This would require additional methods in Transaction class
    // For now, return method not implemented
    http_response_code(501);
    echo json_encode(['error' => 'Transaction cancellation not implemented']);
}

/*
  Check if user is authenticated
  Verifies that a valid session exists with member information.
*/
function isAuthenticated() {
    return isset($_SESSION['member_id']) && !empty($_SESSION['member_id']);
}

/*
  Check if user is authenticated as admin
  Verifies admin-level authentication for administrative operations.
*/
function isAdminAuthenticated() {
    return isAuthenticated() && $_SESSION['membership_type'] === 'admin';
}
?>