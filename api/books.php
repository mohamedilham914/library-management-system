<?php
/*
  Books API Endpoint
  
  This file provides RESTful API endpoints for book operations in the library system.
  It handles HTTP requests for creating, reading, updating, and deleting books,
  as well as search and filtering operations. The API returns JSON responses
  and includes proper error handling and HTTP status codes.
  
  Supported Operations:
  - GET: Retrieve books with filtering and pagination
  - POST: Create new book (admin only)
  - PUT: Update existing book (admin only)  
  - DELETE: Remove book (admin only)
  
  Authentication required for write operations.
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
require_once '../classes/Book.php';

// Initialize database connection
$database = new Database();
$db = $database->getConnection();

// Initialize Book object
$book = new Book($db);

// Get HTTP method
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            handleGetRequest($book);
            break;
        case 'POST':
            handlePostRequest($book);
            break;
        case 'PUT':
            handlePutRequest($book);
            break;
        case 'DELETE':
            handleDeleteRequest($book);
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
  Handle GET requests for retrieving books
  Supports various query parameters for filtering, searching, and pagination.
  Returns JSON array of books matching the specified criteria.
*/
function handleGetRequest($book) {
    // Check if requesting single book by ID
    if (isset($_GET['id'])) {
        $book_id = intval($_GET['id']);
        if ($book->getBookById($book_id)) {
            echo json_encode([
                'success' => true,
                'data' => [
                    'book_id' => $book->book_id,
                    'title' => $book->title,
                    'author' => $book->author,
                    'genre' => $book->genre,
                    'publication_year' => $book->publication_year,
                    'isbn' => $book->isbn,
                    'total_copies' => $book->total_copies,
                    'available_copies' => $book->available_copies,
                    'description' => $book->description,
                    'cover_image' => $book->cover_image,
                    'created_at' => $book->created_at,
                    'updated_at' => $book->updated_at
                ]
            ]);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Book not found']);
        }
        return;
    }
    
    // Handle special endpoints
    if (isset($_GET['action'])) {
        switch ($_GET['action']) {
            case 'genres':
                // Get all available genres
                $genres = $book->getAllGenres();
                echo json_encode(['success' => true, 'data' => $genres]);
                return;
                
            case 'popular':
                // Get popular books
                $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 10;
                $popular_books = $book->getPopularBooks($limit);
                echo json_encode(['success' => true, 'data' => $popular_books]);
                return;
                
            case 'count':
                // Get total count for pagination
                $search = $_GET['search'] ?? '';
                $genre = $_GET['genre'] ?? '';
                $availability = $_GET['availability'] ?? '';
                $count = $book->getTotalCount($search, $genre, $availability);
                echo json_encode(['success' => true, 'data' => ['total' => $count]]);
                return;
        }
    }
    
    // Get query parameters for filtering and pagination
    $search = $_GET['search'] ?? '';
    $genre = $_GET['genre'] ?? '';
    $availability = $_GET['availability'] ?? '';
    $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 20;
    $offset = isset($_GET['offset']) ? intval($_GET['offset']) : 0;
    $sort_by = $_GET['sort_by'] ?? 'title';
    $sort_order = $_GET['sort_order'] ?? 'ASC';
    
    // Validate sort parameters
    $allowed_sort_fields = ['title', 'author', 'genre', 'publication_year', 'created_at'];
    if (!in_array($sort_by, $allowed_sort_fields)) {
        $sort_by = 'title';
    }
    
    $sort_order = strtoupper($sort_order);
    if (!in_array($sort_order, ['ASC', 'DESC'])) {
        $sort_order = 'ASC';
    }
    
    // Get books with filters
    $books = $book->getAllBooks($search, $genre, $availability, $limit, $offset, $sort_by, $sort_order);
    $total_count = $book->getTotalCount($search, $genre, $availability);
    
    echo json_encode([
        'success' => true,
        'data' => $books,
        'pagination' => [
            'total' => $total_count,
            'limit' => $limit,
            'offset' => $offset,
            'pages' => ceil($total_count / $limit)
        ]
    ]);
}

/*
  Handle POST requests for creating new books
  Requires admin authentication and validates all required fields.
  Creates new book record and returns success response with book ID.
*/
function handlePostRequest($book) {
    // Check authentication (simplified - in production use proper JWT/session)
    if (!isAdminAuthenticated()) {
        http_response_code(401);
        echo json_encode(['error' => 'Admin authentication required']);
        return;
    }
    
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input']);
        return;
    }
    
    // Validate required fields
    $required_fields = ['title', 'author'];
    foreach ($required_fields as $field) {
        if (empty($input[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Field '$field' is required"]);
            return;
        }
    }
    
    // Set book properties
    $book->title = $input['title'];
    $book->author = $input['author'];
    $book->genre = $input['genre'] ?? '';
    $book->publication_year = isset($input['publication_year']) ? intval($input['publication_year']) : null;
    $book->isbn = $input['isbn'] ?? '';
    $book->total_copies = isset($input['total_copies']) ? intval($input['total_copies']) : 1;
    $book->available_copies = isset($input['available_copies']) ? intval($input['available_copies']) : $book->total_copies;
    $book->description = $input['description'] ?? '';
    $book->cover_image = $input['cover_image'] ?? '';
    
    try {
        if ($book->createBook()) {
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Book created successfully',
                'data' => ['book_id' => $book->book_id]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to create book']);
        }
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

/*
  Handle PUT requests for updating existing books
  Requires admin authentication and validates book existence.
  Updates book record and returns success response.
*/
function handlePutRequest($book) {
    // Check authentication
    if (!isAdminAuthenticated()) {
        http_response_code(401);
        echo json_encode(['error' => 'Admin authentication required']);
        return;
    }
    
    // Get book ID from URL or input
    $book_id = $_GET['id'] ?? null;
    if (!$book_id) {
        http_response_code(400);
        echo json_encode(['error' => 'Book ID is required']);
        return;
    }
    
    // Check if book exists
    if (!$book->getBookById($book_id)) {
        http_response_code(404);
        echo json_encode(['error' => 'Book not found']);
        return;
    }
    
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input']);
        return;
    }
    
    // Update book properties (only if provided)
    if (isset($input['title'])) $book->title = $input['title'];
    if (isset($input['author'])) $book->author = $input['author'];
    if (isset($input['genre'])) $book->genre = $input['genre'];
    if (isset($input['publication_year'])) $book->publication_year = intval($input['publication_year']);
    if (isset($input['isbn'])) $book->isbn = $input['isbn'];
    if (isset($input['total_copies'])) $book->total_copies = intval($input['total_copies']);
    if (isset($input['available_copies'])) $book->available_copies = intval($input['available_copies']);
    if (isset($input['description'])) $book->description = $input['description'];
    if (isset($input['cover_image'])) $book->cover_image = $input['cover_image'];
    
    try {
        if ($book->updateBook()) {
            echo json_encode([
                'success' => true,
                'message' => 'Book updated successfully'
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update book']);
        }
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

/*
  Handle DELETE requests for removing books
  Requires admin authentication and checks for active transactions.
  Removes book record and returns success response.
*/
function handleDeleteRequest($book) {
    // Check authentication
    if (!isAdminAuthenticated()) {
        http_response_code(401);
        echo json_encode(['error' => 'Admin authentication required']);
        return;
    }
    
    // Get book ID
    $book_id = $_GET['id'] ?? null;
    if (!$book_id) {
        http_response_code(400);
        echo json_encode(['error' => 'Book ID is required']);
        return;
    }
    
    try {
        if ($book->deleteBook($book_id)) {
            echo json_encode([
                'success' => true,
                'message' => 'Book deleted successfully'
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete book']);
        }
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

/*
  Check if user is authenticated as admin
  Simplified authentication check - in production, implement proper
  JWT token validation or session-based authentication.
*/
function isAdminAuthenticated() {
    // Simplified authentication - check for admin session or token
    session_start();
    return isset($_SESSION['user_type']) && $_SESSION['user_type'] === 'admin';
}
?>