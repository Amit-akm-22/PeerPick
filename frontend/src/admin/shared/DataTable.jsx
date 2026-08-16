import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';

/**
 * DataTable — generic table wrapper handling loading/empty/error states.
 *
 * Props:
 *   columns: [{ key, label, render?, className? }]
 *   data: array of row objects
 *   loading: boolean
 *   error: string | null
 *   onRetry: function
 *   emptyMessage: string
 *   rowKey: string (default '_id')
 */
export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  error = null,
  onRetry,
  emptyMessage = 'No records found.',
  rowKey = '_id',
}) {
  if (loading) return <LoadingSkeleton rows={8} />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (!data.length) return <EmptyState message={emptyMessage} />;

  return (
    <div className="table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.className}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row[rowKey] ?? Math.random()}>
              {columns.map((col) => (
                <td key={col.key} className={col.className}>
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
