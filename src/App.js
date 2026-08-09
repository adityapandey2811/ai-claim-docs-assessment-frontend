import { useState, useRef } from 'react';

const apiBase = process.env.REACT_APP_API_BASE_URL || '/api';

function App() {
  const [files, setFiles] = useState([]);
  const [claim, setClaim] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState('');
  const [statusKind, setStatusKind] = useState('idle'); // idle | working | ok | error
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const formatValue = (value) =>
    value !== null && value !== undefined && String(value).trim() !== '' ? String(value) : '—';

  const getDocName = (documentId) =>
    claim?.documents?.find((d) => d.id === documentId)?.fileName || documentId;

  const setBanner = (message, kind) => {
    setStatus(message);
    setStatusKind(kind);
  };

  const handleFilesChosen = (chosenFiles) => {
    if (chosenFiles?.length) {
      setFiles(Array.from(chosenFiles));
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = Array.from(e.dataTransfer.files || []);
    if (dropped.length) {
      handleFilesChosen(dropped);
    }
  };

  const submitClaim = async () => {
    if (!files.length) {
      setBanner('Choose one or more files before submitting.', 'error');
      return;
    }

    setLoading(true);
    setBanner('Submitting claim…', 'working');

    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    try {
      const response = await fetch(`${apiBase}/claims/submit`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || 'Claim submission failed');
      }

      const data = await response.json();
      setClaim(data);
      setBanner('Claim submitted successfully.', 'ok');
      setAnswer('');
    } catch (error) {
      setBanner(error.message || 'Something went wrong submitting the claim.', 'error');
      setClaim(null);
    } finally {
      setLoading(false);
    }
  };

  const sendQuestion = async () => {
    if (!claim?.id || !question.trim()) {
      setBanner('Type a question first.', 'error');
      return;
    }

    setLoading(true);
    setBanner('Asking the claim assistant…', 'working');

    try {
      const response = await fetch(`${apiBase}/claims/${claim.id}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || 'Question request failed');
      }

      const result = await response.json();
      setAnswer(result.answer);
      setBanner('Answer ready.', 'ok');
    } catch (error) {
      setBanner(error.message || 'Could not get an answer.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setFiles([]);
    setClaim(null);
    setQuestion('');
    setAnswer('');
    setStatus('');
    setStatusKind('idle');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const selectedFilesLabel =
    files.length === 1 ? files[0].name : files.length ? `${files.length} files selected` : 'No files selected';

  return (
    <div className="desk">
      <div className="desk-texture" aria-hidden="true" />

      {loading && (
        <div className="loading-overlay" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <div className="loading-label">{status || 'Working…'}</div>
        </div>
      )}

      <header className="letterhead">
        <div className="letterhead-mark" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="40" height="40">
            <rect x="6" y="4" width="36" height="40" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
            <line x1="13" y1="15" x2="35" y2="15" stroke="currentColor" strokeWidth="2" />
            <line x1="13" y1="23" x2="35" y2="23" stroke="currentColor" strokeWidth="2" />
            <line x1="13" y1="31" x2="27" y2="31" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
        <div className="letterhead-text">
          <span className="eyebrow">Claims Intake &amp; Review</span>
          <h1>The Claim Desk</h1>
        </div>
        <div className="letterhead-ref">
          <span className="ref-label">Claim ID</span>
          <span className="ref-value">{claim?.id || '—'}</span>
        </div>
      </header>

      <main className="ledger-grid">
        <section className="tray-panel">
          <div className="panel-title">
            <span className="panel-index">01</span>
            <div>
              <h2>Intake tray</h2>
              <p>Submit one or more claim documents in PDF, DOCX, or image format.</p>
            </div>
          </div>

          <div
            className={`drop-tray ${dragOver ? 'is-dragover' : ''} ${files.length ? 'has-file' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
          >
            <input
              id="claim-upload"
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,image/*"
              multiple
              className="file-input"
              onChange={(e) => handleFilesChosen(e.target.files)}
            />
            {files.length ? (
              <>
                <div className="tray-doc" aria-hidden="true">
                  <span className="tray-doc-corner" />
                </div>
                <p className="tray-filename">{selectedFilesLabel}</p>
                <p className="tray-hint">Ready to submit — press Send claim below</p>
              </>
            ) : (
              <>
                <div className="tray-slot" aria-hidden="true">
                  <svg viewBox="0 0 64 48" width="56" height="42">
                    <path
                      d="M4 40 L4 12 L20 12 L26 20 L60 20 L60 40 Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <p className="tray-filename">Drop claim documents here</p>
                <p className="tray-hint">or click to browse your files</p>
              </>
            )}
          </div>

          <div className="button-row">
            <button className="stamp-button" onClick={submitClaim} disabled={loading}>
              {loading && statusKind === 'working' && !claim ? 'Submitting…' : 'Send claim'}
            </button>
            <button className="ghost-button" onClick={resetAll} disabled={loading}>
              Clear tray
            </button>
          </div>

          {status && (
            <div className={`status-strip status-${statusKind}`}>
              <span className="status-dot" aria-hidden="true" />
              {status}
            </div>
          )}
        </section>

        <section className={`receipt-panel ${claim ? 'is-filled' : 'is-empty'}`}>
          <div className="panel-title">
            <span className="panel-index">02</span>
            <div>
              <h2>Claim details</h2>
              <p>Review the submitted documents and claim assessment.</p>
            </div>
          </div>

          {claim ? (
            <div className="receipt">
              <div className="receipt-stamp" aria-hidden="true">
                <span>{claim.status === 'AWAITING_REVIEW' ? 'Review' : claim.status}</span>
              </div>

              <dl className="receipt-fields">
                <div className="receipt-row">
                  <dt>Submitted</dt>
                  <dd>{new Date(claim.createdAt).toLocaleString()}</dd>
                </div>
                <div className="receipt-row">
                  <dt>Documents</dt>
                  <dd>{claim.documents?.length || 0}</dd>
                </div>
                <div className="receipt-row">
                  <dt>Status</dt>
                  <dd>{claim.status || '—'}</dd>
                </div>
              </dl>

              <div className="receipt-divider" aria-hidden="true" />

              <div className="receipt-block">
                <h3>Documents</h3>
                {claim.documents?.length ? (
                  <ul className="flag-list">
                    {claim.documents.map((doc) => {
                      const classification = claim.classifications?.find((c) => c.documentId === doc.id);
                      const validation = claim.validations?.find((v) => v.documentId === doc.id);
                      return (
                        <li key={doc.id}>
                          <div>{doc.fileName}</div>
                          <div className="doc-meta">
                            {classification ? (
                              <span>{classification.documentType} — {Math.round(classification.confidence * 100)}% confident</span>
                            ) : (
                              <span className="meta-muted">Unclassified</span>
                            )}
                            <span> · </span>
                            {validation ? (
                              <span>{validation.valid ? 'Valid' : 'Invalid'}{validation.reasons?.length ? ` — ${validation.reasons.join('; ')}` : ''}</span>
                            ) : (
                              <span className="meta-muted">Unvalidated</span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="all-clear">No documents available.</p>
                )}
              </div>

              <div className="receipt-block">
                <h3>Discrepancies</h3>
                {claim.discrepancies?.length ? (
                  <ul className="flag-list">
                    {claim.discrepancies.map((discrepancy, index) => (
                      <li key={index}>
                        <strong>{discrepancy.field}:</strong> {discrepancy.description}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="all-clear">No discrepancies detected.</p>
                )}
              </div>

              <div className="receipt-block">
                <h3>Recommendation</h3>
                {claim.recommendation ? (
                  <>
                    <p><strong>{claim.recommendation.recommendation}</strong></p>
                    <p>{claim.recommendation.reasoning}</p>
                    <p>{claim.recommendation.disclaimer}</p>
                  </>
                ) : (
                  <p className="all-clear">No recommendation available yet.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-receipt">
              <div className="empty-receipt-lines" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
              <p>Nothing submitted yet. Upload claim documents to see the assessment here.</p>
            </div>
          )}
        </section>

        {claim && (
          <section className="query-panel">
            <div className="panel-title">
              <span className="panel-index">03</span>
              <div>
                <h2>Ask the claim assistant</h2>
                <p>Ask a question about this claim submission.</p>
              </div>
            </div>

            <div className="query-row">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Which document has the highest risk mismatch?"
              />
              <button
                className="stamp-button query-submit"
                onClick={sendQuestion}
                disabled={loading || !question.trim()}
              >
                {loading && statusKind === 'working' ? 'Asking…' : 'Ask'}
              </button>
            </div>

            {answer && (
              <div className="answer-slip">
                <span className="answer-slip-label">Answer</span>
                <p>{answer}</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
