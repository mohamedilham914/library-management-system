/*
  # Library Management System Database Schema

  1. New Tables
    - `books`
      - `_id` (uuid, primary key)
      - `title` (text)
      - `author` (text)
      - `description` (text)
      - `category` (text)
      - `language` (text)
      - `isFeatured` (boolean)
      - `isAvailable` (boolean)
      - `createdAt` (timestamp)

    - `user_details`
      - `_id` (uuid, primary key)
      - `username` (text)
      - `email` (text, unique)
      - `password` (text)
      - `phone` (text)
      - `userType` (text)
      - `totalRequestedBooks` (integer)
      - `totalAcceptedBooks` (integer)
      - `isEmailVerified` (boolean)
      - `createdAt` (timestamp)

    - `book_transactions`
      - `_id` (uuid, primary key)
      - `userId` (uuid, foreign key)
      - `bookId` (uuid, foreign key)
      - `issueStatus` (text)
      - `isReturned` (boolean)
      - `issueDate` (timestamp)
      - `returnDate` (timestamp)
      - `dueDate` (timestamp)
      - `createdAt` (timestamp)

    - `popular_books`
      - `_id` (uuid, primary key)
      - `bookId` (uuid, foreign key)
      - `issueQuantity` (integer)
      - `createdAt` (timestamp)

    - `users_last_books`
      - `_id` (uuid, primary key)
      - `userId` (uuid, foreign key)
      - `lastBorrowedBookId` (uuid, foreign key)
      - `createdAt` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to read/write their own data
    - Add policies for public read access to books
*/

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  _id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  description text,
  category text,
  language text DEFAULT 'English',
  isFeatured boolean DEFAULT false,
  isAvailable boolean DEFAULT true,
  createdAt timestamptz DEFAULT now()
);

-- Create user_details table
CREATE TABLE IF NOT EXISTS user_details (
  _id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL,
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  phone text,
  userType text DEFAULT 'user',
  totalRequestedBooks integer DEFAULT 0,
  totalAcceptedBooks integer DEFAULT 0,
  isEmailVerified boolean DEFAULT false,
  createdAt timestamptz DEFAULT now()
);

-- Create book_transactions table
CREATE TABLE IF NOT EXISTS book_transactions (
  _id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  userId uuid REFERENCES user_details(_id) ON DELETE CASCADE,
  bookId uuid REFERENCES books(_id) ON DELETE CASCADE,
  issueStatus text DEFAULT 'issued',
  isReturned boolean DEFAULT false,
  issueDate timestamptz DEFAULT now(),
  returnDate timestamptz,
  dueDate timestamptz,
  createdAt timestamptz DEFAULT now()
);

-- Create popular_books table
CREATE TABLE IF NOT EXISTS popular_books (
  _id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bookId uuid REFERENCES books(_id) ON DELETE CASCADE,
  issueQuantity integer DEFAULT 0,
  createdAt timestamptz DEFAULT now()
);

-- Create users_last_books table
CREATE TABLE IF NOT EXISTS users_last_books (
  _id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  userId uuid REFERENCES user_details(_id) ON DELETE CASCADE,
  lastBorrowedBookId uuid REFERENCES books(_id) ON DELETE CASCADE,
  createdAt timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE popular_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE users_last_books ENABLE ROW LEVEL SECURITY;

-- Create policies for books (public read access)
CREATE POLICY "Enable read access for all users" ON books
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for authenticated users" ON books
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users" ON books
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for authenticated users" ON books
  FOR DELETE USING (auth.role() = 'authenticated');

-- Create policies for user_details
CREATE POLICY "Users can view own profile" ON user_details
  FOR SELECT USING (auth.uid() = _id);

CREATE POLICY "Users can update own profile" ON user_details
  FOR UPDATE USING (auth.uid() = _id);

CREATE POLICY "Enable insert for all users" ON user_details
  FOR INSERT WITH CHECK (true);

-- Create policies for book_transactions
CREATE POLICY "Users can view own transactions" ON book_transactions
  FOR SELECT USING (auth.uid() = userId);

CREATE POLICY "Users can insert own transactions" ON book_transactions
  FOR INSERT WITH CHECK (auth.uid() = userId);

CREATE POLICY "Users can update own transactions" ON book_transactions
  FOR UPDATE USING (auth.uid() = userId);

-- Create policies for popular_books (public read)
CREATE POLICY "Enable read access for all users" ON popular_books
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for authenticated users" ON popular_books
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users" ON popular_books
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Create policies for users_last_books
CREATE POLICY "Users can view own last books" ON users_last_books
  FOR SELECT USING (auth.uid() = userId);

CREATE POLICY "Users can insert own last books" ON users_last_books
  FOR INSERT WITH CHECK (auth.uid() = userId);

CREATE POLICY "Users can update own last books" ON users_last_books
  FOR UPDATE USING (auth.uid() = userId);

-- Insert sample books
INSERT INTO books (title, author, description, category, language, isFeatured, isAvailable) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', 'A classic American novel set in the Jazz Age, exploring themes of wealth, love, and the American Dream.', 'Fiction', 'English', true, true),
('To Kill a Mockingbird', 'Harper Lee', 'A gripping tale of racial injustice and childhood innocence in the American South.', 'Fiction', 'English', true, true),
('1984', 'George Orwell', 'A dystopian social science fiction novel about totalitarian control and surveillance.', 'Science Fiction', 'English', true, true),
('Pride and Prejudice', 'Jane Austen', 'A romantic novel that critiques the British landed gentry at the end of the 18th century.', 'Romance', 'English', true, true),
('The Catcher in the Rye', 'J.D. Salinger', 'A controversial novel about teenage rebellion and alienation in post-war America.', 'Fiction', 'English', false, true),
('Lord of the Flies', 'William Golding', 'A novel about a group of British boys stranded on an uninhabited island.', 'Fiction', 'English', false, true),
('The Hobbit', 'J.R.R. Tolkien', 'A fantasy adventure novel about Bilbo Baggins and his unexpected journey.', 'Fantasy', 'English', true, true),
('Harry Potter and the Sorcerer''s Stone', 'J.K. Rowling', 'The first book in the beloved Harry Potter series about a young wizard.', 'Fantasy', 'English', true, true),
('Dune', 'Frank Herbert', 'A science fiction epic set in a distant future amidst a feudal interstellar society.', 'Science Fiction', 'English', false, true),
('The Alchemist', 'Paulo Coelho', 'A philosophical novel about a young shepherd''s journey to find treasure.', 'Philosophy', 'English', false, true);

-- Insert sample admin user
INSERT INTO user_details (username, email, password, userType, isEmailVerified) VALUES
('Admin User', 'admin@bookhaven.com', 'admin123', 'admin', true);

-- Insert sample regular users
INSERT INTO user_details (username, email, password, userType, isEmailVerified) VALUES
('John Doe', 'john@example.com', 'password123', 'user', true),
('Jane Smith', 'jane@example.com', 'password123', 'user', true),
('Mike Johnson', 'mike@example.com', 'password123', 'user', false);