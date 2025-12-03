import { useState } from 'react';
import { supabase, type Book } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface IssueBookModalProps {
  book: Book;
  onClose: () => void;
}

export default function IssueBookModal({ book, onClose }: IssueBookModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleIssue = async () => {
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      const { error: insertError } = await supabase.from('issued_books').insert([
        {
          book_id: book.id,
          user_id: user.id,
          status: 'issued',
        },
      ]);

      if (insertError) throw insertError;
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to issue book');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900">Issue Book</h2>
        </div>

        <div className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-600 mb-1">Book Title</p>
              <p className="font-semibold text-slate-900">{book.title}</p>
            </div>

            <div>
              <p className="text-sm text-slate-600 mb-1">Author</p>
              <p className="font-semibold text-slate-900">{book.author}</p>
            </div>

            <div>
              <p className="text-sm text-slate-600 mb-1">Available Copies</p>
              <p className="font-semibold text-slate-900">{book.available_quantity}</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <p className="text-sm text-blue-800">
                This book will be issued for 14 days. Please return it before the due date.
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 mt-6 border-t border-slate-200">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleIssue}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              {loading ? 'Issuing...' : 'Issue Book'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
