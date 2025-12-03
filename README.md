# Library Management System

A comprehensive real-time library management system built with React, TypeScript, Vite, and Supabase.

## Features

✨ **Complete Library Management**
- User registration and authentication
- Book catalog management with search
- Issue and return books
- Real-time updates across all sections
- Admin dashboard

📚 **Book Management**
- Add new books with details (title, author, ISBN, category, description)
- Track book quantity and availability
- Search books by title, author, or category
- Real-time availability updates

📖 **Book Issuing System**
- Issue books to registered users
- Automatic due date calculation (14 days)
- Track issued, returned, and overdue books
- Mark books as returned

👥 **User Management**
- View all registered users
- Track books issued per user
- Real-time user statistics

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Real-time subscriptions)
- **Authentication**: Supabase Auth (email/password)
- **Database**: PostgreSQL with Row Level Security (RLS)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. The project is already set up with all dependencies installed

2. The database is already configured and migrations have been applied

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit the URL shown in the terminal (usually http://localhost:5173)

### First-time Setup

1. **Register a new account**
   - Click "Register here" on the login page
   - Enter your email and password (minimum 6 characters)
   - After registration, you'll be redirected to login

2. **Sign in**
   - Use your registered email and password
   - You'll be taken to the dashboard

3. **Add books**
   - Go to the "Books" tab
   - Click "Add Book" button
   - Fill in book details (title, author, ISBN, category, quantity, description)
   - Click "Add Book" to save

4. **Issue books**
   - Find a book in the catalog
   - Click "Issue Book"
   - Confirm the issuance
   - The book will be issued for 14 days

5. **View issued books**
   - Go to the "Issued Books" tab
   - Filter by status: All, Issued, Returned, or Overdue
   - Mark books as returned when they're brought back

6. **View users**
   - Go to the "Users" tab
   - See all registered users and their activity

## Project Structure

```
src/
├── components/          # React components
│   ├── AddBookModal.tsx
│   ├── IssueBookModal.tsx
│   ├── BooksTab.tsx
│   ├── IssuedBooksTab.tsx
│   ├── UsersTab.tsx
│   └── ProtectedRoute.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── lib/               # Utility libraries
│   ├── supabase.ts    # Supabase client
│   └── auth.ts        # Authentication helpers
├── pages/             # Page components
│   ├── Login.tsx
│   ├── Register.tsx
│   └── Dashboard.tsx
├── App.tsx            # Main app component
└── main.tsx           # Entry point
```

## Database Schema

### Books Table
- id, title, author, isbn, description, category
- quantity, available_quantity
- created_at, updated_at

### Issued Books Table
- id, book_id, user_id
- issued_date, due_date, returned_date
- status (issued, returned, overdue)

## Features in Detail

### Real-time Updates
The system uses Supabase real-time subscriptions to automatically update:
- Book availability when books are issued or returned
- Issued books list when status changes
- User statistics when new users register or books are issued

### Security
- Row Level Security (RLS) enabled on all tables
- Authentication required for all operations
- Users can only see their own issued books
- Secure password handling via Supabase Auth

### Automatic Features
- Book availability automatically decreases when issued
- Book availability automatically increases when returned
- Due dates automatically calculated (14 days from issue)
- Real-time UI updates without page refresh

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Troubleshooting

**Can't log in?**
- Make sure you've registered first
- Check your email and password
- Password must be at least 6 characters

**Books not showing?**
- Add books using the "Add Book" button
- Check your internet connection for real-time updates

**Can't issue a book?**
- Make sure the book has available copies
- You must be logged in to issue books

## Future Enhancements

- Email notifications for due dates
- Book reservations
- Fine calculation for overdue books
- Book categories and advanced filters
- User profiles and reading history
- Admin roles and permissions
- Export reports

## Support

For issues or questions, please check the database connection in the `.env` file and ensure all migrations have been applied successfully.
