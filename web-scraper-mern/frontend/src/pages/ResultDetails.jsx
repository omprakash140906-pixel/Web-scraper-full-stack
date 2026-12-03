import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import {
  BackIcon,
  ExternalIcon,
  DownloadIcon,
  CopyIcon,
  SearchIcon
} from '../components/Icons';
import { hostOf, formatDate } from '../utils';

function ResultDetails() {
  const { id } = useParams();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('headings');
  const [filter, setFilter] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const response = await API.get(`/data/${id}`);
        setRecord(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load record');
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, [id]);

  const links = useMemo(() => {
    if (!record) return [];
    const q = filter.trim().toLowerCase();
    if (!q) return record.links;
    return record.links.filter(
      (l) =>
        l.text.toLowerCase().includes(q) || l.url.toLowerCase().includes(q)
    );
  }, [record, filter]);

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const exportJSON = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            url: record.url,
            pageTitle: record.pageTitle,
            scrapedDate: record.scrapedDate,
            headings: record.headings,
            links: record.links
          },
          null,
          2
        )
      ],
      { type: 'application/json' }
    );
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = `${hostOf(record.url)}.json`;
    a.click();
    URL.revokeObjectURL(href);
  };

  if (loading) return <div className="page"><p className="muted">Loading…</p></div>;

  if (error) {
    return (
      <div className="page">
        <p className="notice bad">{error}</p>
        <Link to="/history" className="back"><BackIcon /> Back to history</Link>
      </div>
    );
  }

  if (!record) return null;

  return (
    <div className="page">
      <Link to="/history" className="back">
        <BackIcon /> Back to history
      </Link>

      <header className="detail-head">
        <div>
          <h1>{record.pageTitle}</h1>
          <a
            className="detail-url"
            href={record.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {record.url} <ExternalIcon />
          </a>
          <p className="muted">Scraped {formatDate(record.scrapedDate, true)}</p>
        </div>

        <button className="ghost" onClick={exportJSON}>
          <DownloadIcon /> Export JSON
        </button>
      </header>

      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'headings'}
          className={tab === 'headings' ? 'on' : ''}
          onClick={() => setTab('headings')}
        >
          Headings <span>{record.headings.length}</span>
        </button>
        <button
          role="tab"
          aria-selected={tab === 'links'}
          className={tab === 'links' ? 'on' : ''}
          onClick={() => setTab('links')}
        >
          Links <span>{record.links.length}</span>
        </button>
      </div>

      {tab === 'headings' ? (
        record.headings.length ? (
          <ol className="outline">
            {record.headings.map((heading, index) => (
              <li key={index}>{heading}</li>
            ))}
          </ol>
        ) : (
          <div className="empty"><strong>No headings found</strong><p>This page has no h1, h2 or h3 text.</p></div>
        )
      ) : record.links.length ? (
        <>
          <label className="search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Filter links"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter links"
            />
          </label>

          {links.length ? (
            <ul className="link-list">
              {links.map((link, index) => (
                <li key={index}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    <span className="link-text">{link.text}</span>
                    <span className="link-url">{link.url}</span>
                  </a>
                  <button
                    className="icon-btn"
                    onClick={() => copy(link.url)}
                    aria-label="Copy link address"
                    title={copied === link.url ? 'Copied' : 'Copy address'}
                  >
                    {copied === link.url ? <small>Copied</small> : <CopyIcon />}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty"><strong>No matches</strong><p>No link matches “{filter}”.</p></div>
          )}
        </>
      ) : (
        <div className="empty"><strong>No links found</strong><p>This page has no usable links.</p></div>
      )}
    </div>
  );
}

export default ResultDetails;
