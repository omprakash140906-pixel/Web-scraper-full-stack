import { useState } from 'react';
import API from '../services/api';
import { ArrowIcon } from './Icons';

function ScraperForm({ onScraped }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await API.post('/scrape', { url });

      setMessage(response.data.message);
      setUrl('');

      if (onScraped) {
        onScraped(response.data.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'Scraping failed'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="scrape-panel" aria-labelledby="scrape-title">
      <h2 id="scrape-title">Which page do you want to read?</h2>
      <p>
        Paste a public web address. We save its title, headings and up to 100
        links.
      </p>

      <form className="scrape-form" onSubmit={handleSubmit}>
        <input
          type="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          aria-label="Website address"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" /> Scraping
            </>
          ) : (
            <>
              Scrape page <ArrowIcon />
            </>
          )}
        </button>
      </form>

      <div aria-live="polite">
        {message && <p className="notice ok">{message}</p>}
        {error && <p className="notice bad">{error}</p>}
      </div>
    </section>
  );
}

export default ScraperForm;
