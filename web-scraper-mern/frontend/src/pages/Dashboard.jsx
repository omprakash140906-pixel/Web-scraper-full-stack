import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ScraperForm from '../components/ScraperForm';
import DataTable from '../components/DataTable';
import API from '../services/api';
import { getUser, hostOf } from '../utils';

function Dashboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = getUser();

  const fetchRecords = async () => {
    try {
      const response = await API.get('/data');
      setRecords(response.data);
    } catch (error) {
      console.error('Unable to fetch records', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    API.get('/data')
      .then((response) => {
        if (active) setRecords(response.data);
      })
      .catch((error) => {
        console.error('Unable to fetch records', error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleScraped = () => {
    fetchRecords();
  };

  const handleDelete = (id) => {
    setRecords((previous) => previous.filter((record) => record._id !== id));
  };

  const totalLinks = records.reduce((sum, r) => sum + (r.links?.length || 0), 0);
  const totalHeadings = records.reduce(
    (sum, r) => sum + (r.headings?.length || 0),
    0
  );
  const sites = new Set(records.map((r) => hostOf(r.url))).size;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Hello, {user?.name?.split(' ')[0] || 'there'}</h1>
        <p>Scrape a page and keep what you find.</p>
      </header>

      <ScraperForm onScraped={handleScraped} />

      <dl className="stats">
        <div>
          <dt>Pages saved</dt>
          <dd>{records.length}</dd>
        </div>
        <div>
          <dt>Websites</dt>
          <dd>{sites}</dd>
        </div>
        <div>
          <dt>Headings found</dt>
          <dd>{totalHeadings}</dd>
        </div>
        <div>
          <dt>Links found</dt>
          <dd>{totalLinks}</dd>
        </div>
      </dl>

      <section className="block">
        <div className="block-head">
          <h2>Latest results</h2>
          {records.length > 5 && <Link to="/history">See all {records.length}</Link>}
        </div>

        {loading ? (
          <p className="muted">Loading your results…</p>
        ) : (
          <DataTable records={records.slice(0, 5)} onDelete={handleDelete} />
        )}
      </section>
    </div>
  );
}

export default Dashboard;
