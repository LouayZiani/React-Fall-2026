import { PAGE_SIZES } from '../constants';

function Pagination({ page, totalPages, onPageChange, pageSize, onPageSizeChange }) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn btn-plain" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button className="btn btn-plain" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next
      </button>
      {onPageSizeChange && (
        <label className="page-size">
          Per page
          <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
            {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
    </nav>
  );
}

export default Pagination;
