<?php
/*
  Members API Endpoint
  
  This file provides RESTful API endpoints for member operations in the library system.
  It handles HTTP requests for member registration, authentication, profile management,
  and administrative member operations. The API returns JSON responses with proper
  error handling and HTTP status codes.
  
  Supported Operations:
  - GET: Retrieve member information and statistics
  - POST: Register new member or authenticate login
  - PUT: Update member profile or change password
  - DELETE: Deactivate member account (admin only)
  
  Includes session management and authentication validation.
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
require_once '../classes/Member.php';

// Start session for authentication
session_start();

// Initialize database connection
$database = new Database();
$db = $database->getConnection();

// Initialize Member object
$member = new Member($db);

// Get HTTP method
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            handleGetRequest($member);
            break;
        case 'POST':
            handlePostRequest($member);
            break;
        case 'PUT':
            handlePutRequest($member);
            break;
        case 'DELETE':
            handleDeleteRequest($member);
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
  Handle GET requests for retrieving member information
  Supports member profile retrieval, statistics, and admin member listing.
  Requires appropriate authentication for different operations.
*/
function handleGetRequest($member) {
    // Check for specific actions
    if (isset($_GET['action'])) {
        switch ($_GET['action']) {
            case 'profile':
                // Get current user profile
                if (!isAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Authentication required']);
                    return;
                }
                
                $member_id = $_SESSION['member_id'];
                if ($member->getMemberById($member_id)) {
                    echo json_encode([
                        'success' => true,
                        'data' => [
                            'member_id' => $member->member_id,
                            'first_name' => $member->first_name,
                            'last_name' => $member->last_name,
                            'email' => $member->email,
                            'phone' => $member->phone,
                            'address' => $member->address,
                            'membership_date' => $member->membership_date,
                            'membership_type' => $member->membership_type,
                            'is_active' => $member->is_active
                        ]
                    ]);
                } else {
                    http_response_code(404);
                    echo json_encode(['error' => 'Member not found']);
                }
                return;
                
            case 'stats':
                // Get member statistics
                if (!isAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Authentication required']);
                    return;
                }
                
                $member_id = $_GET['member_id'] ?? $_SESSION['member_id'];
                $stats = $member->getMemberStats($member_id);
                echo json_encode(['success' => true, 'data' => $stats]);
                return;
                
            case 'all':
                // Get all members (admin only)
                if (!isAdminAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Admin authentication required']);
                    return;
                }
                
                $search = $_GET['search'] ?? '';
                $membership_type = $_GET['membership_type'] ?? '';
                $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 20;
                $offset = isset($_GET['offset']) ? intval($_GET['offset']) : 0;
                
                $members = $member->getAllMembers($search, $membership_type, $limit, $offset);
                echo json_encode(['success' => true, 'data' => $members]);
                return;
                
            case 'session':
                // Check current session status
                if (isAuthenticated()) {
                    echo json_encode([
                        'success' => true,
                        'authenticated' => true,
                        'member_id' => $_SESSION['member_id'],
                        'email' => $_SESSION['email'],
                        'membership_type' => $_SESSION['membership_type']
                    ]);
                } else {
                    echo json_encode([
                        'success' => true,
                        'authenticated' => false
                    ]);
                }
                return;
        }
    }
    
    // Get specific member by ID (admin only or own profile)
    if (isset($_GET['id'])) {
        $member_id = intval($_GET['id']);
        
        // Check if user can access this member's data
        if (!isAdminAuthenticated() && (!isAuthenticated() || $_SESSION['member_id'] != $member_id)) {
            http_response_code(403);
            echo json_encode(['error' => 'Access denied']);
            return;
        }
        
        if ($member->getMemberById($member_id)) {
            echo json_encode([
                'success' => true,
                'data' => [
                    'member_id' => $member->member_id,
                    'first_name' => $member->first_name,
                    'last_name' => $member->last_name,
                    'email' => $member->email,
                    'phone' => $member->phone,
                    'address' => $member->address,
                    'membership_date' => $member->membership_date,
                    'membership_type' => $member->membership_type,
                    'is_active' => $member->is_active
                ]
            ]);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Member not found']);
        }
        return;
    }
    
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request']);
}

/*
  Handle POST requests for member registration and authentication
  Supports new member registration and login authentication.
  Creates sessions for successful authentication.
*/
function handlePostRequest($member) {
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
            case 'register':
                // Register new member
                $required_fields = ['first_name', 'last_name', 'email', 'password'];
                foreach ($required_fields as $field) {
                    if (empty($input[$field])) {
                        http_response_code(400);
                        echo json_encode(['error' => "Field '$field' is required"]);
                        return;
                    }
                }
                
                try {
                    if ($member->register(
                        $input['first_name'],
                        $input['last_name'],
                        $input['email'],
                        $input['password'],
                        $input['phone'] ?? '',
                        $input['address'] ?? ''
                    )) {
                        http_response_code(201);
                        echo json_encode([
                            'success' => true,
                            'message' => 'Member registered successfully',
                            'data' => ['member_id' => $member->member_id]
                        ]);
                    } else {
                        http_response_code(500);
                        echo json_encode(['error' => 'Registration failed']);
                    }
                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(['error' => $e->getMessage()]);
                }
                return;
                
            case 'login':
                // Authenticate member login
                if (empty($input['email']) || empty($input['password'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'Email and password are required']);
                    return;
                }
                
                try {
                    $member_data = $member->login($input['email'], $input['password']);
                    if ($member_data) {
                        // Create session
                        $_SESSION['member_id'] = $member_data['member_id'];
                        $_SESSION['email'] = $member_data['email'];
                        $_SESSION['membership_type'] = $member_data['membership_type'];
                        $_SESSION['first_name'] = $member_data['first_name'];
                        $_SESSION['last_name'] = $member_data['last_name'];
                        
                        echo json_encode([
                            'success' => true,
                            'message' => 'Login successful',
                            'data' => [
                                'member_id' => $member_data['member_id'],
                                'first_name' => $member_data['first_name'],
                                'last_name' => $member_data['last_name'],
                                'email' => $member_data['email'],
                                'membership_type' => $member_data['membership_type']
                            ]
                        ]);
                    } else {
                        http_response_code(401);
                        echo json_encode(['error' => 'Invalid email or password']);
                    }
                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(['error' => $e->getMessage()]);
                }
                return;
                
            case 'logout':
                // Logout member
                session_destroy();
                echo json_encode([
                    'success' => true,
                    'message' => 'Logged out successfully'
                ]);
                return;
        }
    }
    
    http_response_code(400);
    echo json_encode(['error' => 'Invalid action']);
}

/*
  Handle PUT requests for updating member information
  Supports profile updates and password changes.
  Requires authentication and validates ownership.
*/
function handlePutRequest($member) {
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
    
    $member_id = $_GET['id'] ?? $_SESSION['member_id'];
    
    // Check if user can update this member's data
    if (!isAdminAuthenticated() && $_SESSION['member_id'] != $member_id) {
        http_response_code(403);
        echo json_encode(['error' => 'Access denied']);
        return;
    }
    
    // Load member data
    if (!$member->getMemberById($member_id)) {
        http_response_code(404);
        echo json_encode(['error' => 'Member not found']);
        return;
    }
    
    // Check for specific actions
    if (isset($input['action'])) {
        switch ($input['action']) {
            case 'change_password':
                // Change password
                if (empty($input['current_password']) || empty($input['new_password'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'Current password and new password are required']);
                    return;
                }
                
                try {
                    if ($member->changePassword($input['current_password'], $input['new_password'])) {
                        echo json_encode([
                            'success' => true,
                            'message' => 'Password changed successfully'
                        ]);
                    } else {
                        http_response_code(500);
                        echo json_encode(['error' => 'Failed to change password']);
                    }
                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(['error' => $e->getMessage()]);
                }
                return;
                
            case 'deactivate':
                // Deactivate member (admin only)
                if (!isAdminAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Admin authentication required']);
                    return;
                }
                
                try {
                    if ($member->deactivateMember($member_id)) {
                        echo json_encode([
                            'success' => true,
                            'message' => 'Member deactivated successfully'
                        ]);
                    } else {
                        http_response_code(500);
                        echo json_encode(['error' => 'Failed to deactivate member']);
                    }
                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(['error' => $e->getMessage()]);
                }
                return;
                
            case 'reactivate':
                // Reactivate member (admin only)
                if (!isAdminAuthenticated()) {
                    http_response_code(401);
                    echo json_encode(['error' => 'Admin authentication required']);
                    return;
                }
                
                try {
                    if ($member->reactivateMember($member_id)) {
                        echo json_encode([
                            'success' => true,
                            'message' => 'Member reactivated successfully'
                        ]);
                    } else {
                        http_response_code(500);
                        echo json_encode(['error' => 'Failed to reactivate member']);
                    }
                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(['error' => $e->getMessage()]);
                }
                return;
        }
    }
    
    // Update profile
    if (isset($input['first_name'])) $member->first_name = $input['first_name'];
    if (isset($input['last_name'])) $member->last_name = $input['last_name'];
    if (isset($input['email'])) $member->email = $input['email'];
    if (isset($input['phone'])) $member->phone = $input['phone'];
    if (isset($input['address'])) $member->address = $input['address'];
    
    try {
        if ($member->updateProfile()) {
            // Update session data if updating own profile
            if ($_SESSION['member_id'] == $member_id) {
                $_SESSION['first_name'] = $member->first_name;
                $_SESSION['last_name'] = $member->last_name;
                $_SESSION['email'] = $member->email;
            }
            
            echo json_encode([
                'success' => true,
                'message' => 'Profile updated successfully'
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update profile']);
        }
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

/*
  Handle DELETE requests for removing members
  Currently not implemented - members are deactivated instead of deleted
  to preserve transaction history and data integrity.
*/
function handleDeleteRequest($member) {
    http_response_code(405);
    echo json_encode(['error' => 'Member deletion not allowed. Use deactivation instead.']);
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