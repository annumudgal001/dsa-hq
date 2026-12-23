
import { useState } from 'react';
import { RefreshCw, Flame } from 'lucide-react';
import { api, act, useData } from '../api';

const ORDER = ['Easy', 'Medium', 'Hard', null];

const Ring = ({ label, done, total }) => {
  const pct = total ? Math.round(done / total * 100) : 0;

  return (
    <div className="card center">
      <div className="ring" style={{ '--p': pct }}>
        <b>{pct}%</b>
      </div>
      <b>{label}</b>
      <span>{done}/{total}</span>
    </div>
  );
};

function Heatmap({ calendar }) {
  const days = {};

  for (const [t, n] of Object.entries(JSON.parse(calendar || '{}'))) {
    days[new Date(t * 1000).toISOString().slice(0, 10)] = n;
  }

  const cells = Array.from(
    { length: 182 },
    (_, i) => new Date(Date.now() - (181 - i) * 864e5).toISOString().slice(0, 10)
  );

  return (
    <div className="card">
      <h3><Flame size={18} /> Submissions, last 26 weeks</h3>
      <div className="heat">
        {cells.map(d => (
          <i
            key={d}
            title={`${d}: ${days[d] || 0}`}
            data-l={Math.min(3, Math.ceil((days[d] || 0) / 2))}
          />
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [s, reload] = useData('/stats');
  const [y, resync] = useData('/sync');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState({
    sheet: true,
    topic: false,
    pattern: false
  });

  const allOpen = Object.values(open).every(Boolean);

  const run = () => {
    setBusy(true);
    act(api('/sync', 'POST'))
      .then(() => {
        resync();
        reload();
      })
      .finally(() => setBusy(false));
  };

  return (
    <>
      <h2>Dashboard</h2>

      {/*
      <div className="card">
        <div className="row">
          <b>LeetCode</b>
          <button
            className="primary"
            disabled={busy || !!y.next}
            onClick={run}
          >
            <RefreshCw size={16} />
            {busy ? 'Syncing…' : 'Sync now'}
          </button>
          <span>{y.left} of {y.limit} syncs left</span>
          {y.next && (
            <span>next at {new Date(y.next).toLocaleTimeString()}</span>
          )}
        </div>
        <p>{y.lastResult || 'Not synced yet'}</p>
        <div className="row">
          {y.profile?.map(p => (
            <span className="chip" key={p.difficulty}>
              {p.difficulty}: {p.count}
            </span>
          ))}
        </div>
      </div>
      */}

      {/*
      {y && <Heatmap calendar={y.calendar} />}
      */}

      {s && (
        <>
          <div className="cards rings">
            {s.total.map(x => (
              <Ring key="all" label="Overall" {...x} />
            ))}

            {[...s.difficulty]
              .sort((a, b) => ORDER.indexOf(a._id) - ORDER.indexOf(b._id))
              .map(x => (
                <Ring
                  key={x._id || 'u'}
                  label={x._id || 'Unrated'}
                  {...x}
                />
              ))}
          </div>

          <button
            onClick={() => setOpen({
              sheet: !allOpen,
              topic: !allOpen,
              pattern: !allOpen
            })}
          >
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>

          {['sheet', 'topic', 'pattern'].map(k => (
            <details className="card" key={k} open={open[k]}>
              <summary
                onClick={e => {
                  e.preventDefault();
                  setOpen({ ...open, [k]: !open[k] });
                }}
              >
                Progress by {k} ({s[k].length})
              </summary>

              <div className="cards">
                {s[k].map(x => (
                  <div key={x._id}>
                    <div className="row between">
                      <span>{x._id}</span>
                      <b>{x.done}/{x.total}</b>
                    </div>
                    <progress value={x.done} max={x.total} />
                  </div>
                ))}
              </div>
            </details>
          ))}
        </>
      )}
    </>
  );
}
