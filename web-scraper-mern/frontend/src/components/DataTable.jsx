import { Link } from 'react-router-dom';
import API from '../services/api';
import { TrashIcon } from './Icons';
import { hostOf, formatDate } from '../utils';

function DataTable({ records, onDelete }) {
  const deleteRecord = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this record?'
    );

    if (!confirmed) return;

    try {
      await API.delete(`/data/${id}`);

      if (onDelete) {
        onDelete(id);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to delete record');
    }
  };

  if (!records.length) {
    return (
      <div className="empty">
        <strong>Nothing scraped yet</strong>
        <p>Paste a web address above and your first result will appear here.</p>
      </div>
    );
  }

  return (
    <ul className="records">
      {records.map((record) => {
        const host = hostOf(record.url);

        return (
          <li key={record._id} className="record">
            <div className="tile" aria-hidden="true">
              {host.charAt(0).toUpperCase()}
            </div>

            <Link to={`/result/${record._id}`} className="record-main">
              <span className="record-title">{record.pageTitle}</span>
              <span className="record-host">{host}</span>
            </Link>

            <div className="record-counts">
              <span>
                <b>{record.headings?.length ?? 0}</b> headings
              </span>
              <span>
                <b>{record.links?.length ?? 0}</b> links
              </span>
            </div>

            <time className="record-date" dateTime={record.scrapedDate}>
              {formatDate(record.scrapedDate)}
            </time>

            <button
              className="icon-btn danger"
              onClick={() => deleteRecord(record._id)}
              aria-label={`Delete ${record.pageTitle}`}
              title="Delete"
            >
              <TrashIcon />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default DataTable;
