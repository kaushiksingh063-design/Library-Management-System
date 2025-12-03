import { useState, useEffect } from 'react';
import { supabase, type Book } from '../lib/supabase';
import AddBookModal from './AddBookModal';
import IssueBookModal from './IssueBookModal';

export default function BooksTab() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchBooks();

    const channel = supabase
      .channel('books-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'books' }, () => {
        fetchBooks();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchBooks = async () => {
    try {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBooks(data || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueBook = (book: Book) => {
    setSelectedBook(book);
    setShowIssueModal(true);
  };

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="text-center py-12 text-slate-600">Loading books...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search books by title, author, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="ml-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
        >
          Add Book
        </button>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="text-center py-12 text-slate-600">
          {searchTerm ? 'No books found matching your search.' : 'No books available. Add your first book!'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooks.map((book) => (
            <div key={book.id} className="border border-slate-200 rounded-lg p-6 hover:shadow-lg transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-900 mb-1">{book.title}</h3>
                  <p className="text-sm text-slate-600 mb-2">by {book.author}</p>
                  {book.category && (
                    <span className="inline-block px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded">
                      {book.category}
                    </span>
                  )}
                </div>
              </div>

              {book.description && (
                <p className="text-sm text-slate-600 mb-4 line-clamp-2">{book.description}</p>
              )}

              {book.isbn && (
                <p className="text-xs text-slate-500 mb-3">ISBN: {book.isbn}</p>
              )}

              <div className="flex items-center justify-between mb-4">
                <div className="text-sm">
                  <span className="text-slate-600">Available: </span>
                  <span className={`font-semibold ${book.available_quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {book.available_quantity} / {book.quantity}
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleIssueBook(book)}
                disabled={book.available_quantity === 0}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {book.available_quantity > 0 ? 'Issue Book' : 'Not Available'}
              </button>
            </div>
          ))}
        </div>
      )}

      {showAddModal && <AddBookModal onClose={() => setShowAddModal(false)} />}
      {showIssueModal && selectedBook && (
        <IssueBookModal book={selectedBook} onClose={() => setShowIssueModal(false)} />
      )}
    </div>
  );
}
