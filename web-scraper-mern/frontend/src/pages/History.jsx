import { useEffect, useMemo, useState } from 'react';
import API from '../services/api';
import DataTable from '../components/DataTable';
import { SearchIcon } from '../components/Icons';

function History() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await API.get('/data');
        setRecords(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const handleDelete = (id) => {
    setRecords((previous) => previous.filter((record) => record._id !== id));
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.url.toLowerCase().includes(q) ||
        (r.pageTitle || '').toLowerCase().includes(q)
    );
  }, [records, query]);

  return (
    <div className="page">
      <header className="page-head">
        <h1>History</h1>
        <p>
          {loading
            ? 'Loading…'
            : `${records.length} saved ${records.length === 1 ? 'page' : 'pages'}, newest first.`}
        </p>
      </header>

      <label className="search">
        <SearchIcon />
        <input
          type="search"
          placeholder="Filter by title or address"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter results"
        />
      </label>

      {loading ? (
        <p className="muted">Loading your results…</p>
      ) : filtered.length === 0 && records.length > 0 ? (
        <div className="empty">
          <strong>No matches</strong>
          <p>Nothing matches “{query}”. Try a different word.</p>
        </div>
      ) : (
        <DataTable records={filtered} onDelete={handleDelete} />
      )}
    </div>
  );
}

export default History;
