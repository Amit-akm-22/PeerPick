export default function LoadingSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="table-wrapper animate-fade-in">
      <table className="admin-table">
        <thead>
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i}>
                <div className="h-3 bg-surface-700 rounded skeleton-pulse w-20" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, ri) => (
            <tr key={ri}>
              {Array.from({ length: cols }).map((_, ci) => (
                <td key={ci}>
                  <div
                    className="h-3 bg-surface-800 rounded skeleton-pulse"
                    style={{ width: `${60 + Math.random() * 40}%`, animationDelay: `${ri * 50}ms` }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
