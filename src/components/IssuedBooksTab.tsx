import { useState, useEffect } from 'react';
import { supabase, type IssuedBook } from '../lib/supabase';

interface IssuedBookWithDetails extends IssuedBook {
  user_email?: string;
}

export default function IssuedBooksTab() {
  const [issuedBooks, setIssuedBooks] = useState<IssuedBookWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'issued' | 'returned' | 'overdue'>('all');

  useEffect(() => {
    fetchIssuedBooks();

    const channel = supabase
      .channel('issued-books-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'issued_books' }, () => {
        fetchIssuedBooks();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchIssuedBooks = async () => {
    try {
      const { data: issuedData, error: issuedError } = await supabase
        .from('issued_books')
        .select(`
          *,
          books (
            title,
            author,
            isbn
          )
        `)
        .order('created_at', { ascending: false });

      if (issuedError) throw issuedError;

      const { data: { users } } = await supabase.auth.admin.listUsers();

      const enrichedData = (issuedData || []).map((issued: any) => ({
        ...issued,
        user_email: users?.find(u => u.id === issued.user_id)?.email || 'Unknown',
      }));

      setIssuedBooks(enrichedData);
    } catch (error) {
      console.error('Error fetching issued books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (id: string) => {
    try {
      const { error } = await supabase
        .from('issued_books')
        .update({ status: 'returned', returned_date: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error returning book:', error);
    }
  };

  const filteredBooks = issuedBooks.filter((book) => {
    if (filter === 'all') return true;
    return book.status === filter;
  });

  if (loading) {
    return <div className="text-center py-12 text-slate-600">Loading issued books...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex space-x-2">
          {(['all', 'issued', 'returned', 'overdue'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="text-center py-12 text-slate-600">No issued books found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Book
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Author
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Issued Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredBooks.map((issued) => (
                <tr key={issued.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-900">
                      {issued.books?.title || 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-600">{issued.books?.author || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-600">{issued.user_email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-600">
                      {new Date(issued.issued_date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-600">
                      {new Date(issued.due_date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        issued.status === 'issued'
                          ? 'bg-yellow-100 text-yellow-800'
                          : issued.status === 'returned'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {issued.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {issued.status === 'issued' && (
                      <button
                        onClick={() => handleReturn(issued.id)}
                        className="text-blue-600 hover:text-blue-900 font-medium"
                      >
                        Mark Returned
                      </button>
                    )}
                    {issued.status === 'returned' && (
                      <span className="text-slate-400">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
