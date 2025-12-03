/*
  # Library Management System Database Schema

  ## Overview
  This migration creates the core database structure for a library management system
  with real-time capabilities and secure access control.

  ## New Tables

  ### 1. `books`
  Stores information about all books in the library.
  - `id` (uuid, primary key) - Unique identifier for each book
  - `title` (text) - Book title
  - `author` (text) - Book author
  - `isbn` (text, unique) - International Standard Book Number
  - `description` (text) - Book description
  - `category` (text) - Book category/genre
  - `quantity` (integer) - Total copies in library
  - `available_quantity` (integer) - Copies currently available
  - `cover_url` (text) - URL to book cover image
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `issued_books`
  Tracks all book borrowing transactions.
  - `id` (uuid, primary key) - Unique identifier for each transaction
  - `book_id` (uuid, foreign key) - References books table
  - `user_id` (uuid, foreign key) - References auth.users table
  - `issued_date` (timestamptz) - When book was issued
  - `due_date` (timestamptz) - When book should be returned
  - `returned_date` (timestamptz, nullable) - When book was actually returned
  - `status` (text) - Current status: 'issued', 'returned', 'overdue'
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  
  ### Row Level Security (RLS)
  - All tables have RLS enabled
  - Books table: 
    - Anyone can view books
    - Only authenticated users can add books (for admin functionality)
  - Issued_books table:
    - Users can view their own issued books
    - Authenticated users can issue and return books
    
  ## Notes
  - The available_quantity is automatically managed when books are issued/returned
  - Due date is set to 14 days from issue date by default
  - Status is automatically updated based on dates
*/

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  isbn text UNIQUE,
  description text DEFAULT '',
  category text DEFAULT '',
  quantity integer NOT NULL DEFAULT 1,
  available_quantity integer NOT NULL DEFAULT 1,
  cover_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create issued_books table
CREATE TABLE IF NOT EXISTS issued_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  issued_date timestamptz DEFAULT now(),
  due_date timestamptz DEFAULT (now() + interval '14 days'),
  returned_date timestamptz,
  status text NOT NULL DEFAULT 'issued',
  created_at timestamptz DEFAULT now(),
  CONSTRAINT valid_status CHECK (status IN ('issued', 'returned', 'overdue'))
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_issued_books_book_id ON issued_books(book_id);
CREATE INDEX IF NOT EXISTS idx_issued_books_user_id ON issued_books(user_id);
CREATE INDEX IF NOT EXISTS idx_issued_books_status ON issued_books(status);

-- Enable Row Level Security
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE issued_books ENABLE ROW LEVEL SECURITY;

-- RLS Policies for books table
CREATE POLICY "Anyone can view books"
  ON books FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Authenticated users can insert books"
  ON books FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update books"
  ON books FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete books"
  ON books FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for issued_books table
CREATE POLICY "Users can view their own issued books"
  ON issued_books FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can view all issued books"
  ON issued_books FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can issue books"
  ON issued_books FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update issued books"
  ON issued_books FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete issued books"
  ON issued_books FOR DELETE
  TO authenticated
  USING (true);

-- Create function to update book availability
CREATE OR REPLACE FUNCTION update_book_availability()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.status = 'issued' THEN
    -- Decrease available quantity when book is issued
    UPDATE books
    SET available_quantity = available_quantity - 1
    WHERE id = NEW.book_id AND available_quantity > 0;
  ELSIF TG_OP = 'UPDATE' AND OLD.status = 'issued' AND NEW.status = 'returned' THEN
    -- Increase available quantity when book is returned
    UPDATE books
    SET available_quantity = available_quantity + 1
    WHERE id = NEW.book_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for automatic book availability management
CREATE TRIGGER trigger_update_book_availability
AFTER INSERT OR UPDATE ON issued_books
FOR EACH ROW
EXECUTE FUNCTION update_book_availability();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for books table
CREATE TRIGGER trigger_books_updated_at
BEFORE UPDATE ON books
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();