import React, { useState } from 'react';
import './index.css';

// Using inline SVG icons for simplicity
const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
);

const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
);

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [transcript, setTranscript] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setLoadingMessage(url.includes('instagram') ? 'Downloading and processing reel... (this may take a minute)' : 'Fetching transcript...');
    setError(null);
    setTranscript(null);

    try {
      const response = await fetch('http://localhost:8000/api/transcript', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to fetch transcript');
      }

      const data = await response.json();
      setTranscript(data.transcript);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleDownload = () => {
    if (!transcript) return;
    const element = document.createElement("a");
    const file = new Blob([transcript], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = "transcript.txt";
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    document.body.removeChild(element);
  };

  const handleCopy = () => {
    if (transcript) {
      navigator.clipboard.writeText(transcript);
    }
  };

  return (
    <div className="container">
      <div className="animate-fade-in">
        <h1 className="title">Universal Transcript</h1>

        <form onSubmit={handleSubmit} className="input-group">
          <input
            type="text"
            className="input-field"
            placeholder="Paste YouTube or Instagram link..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button type="submit" className="btn" disabled={loading || !url}>
            {loading ? <div className="spinner"></div> : <><SendIcon /> Get</>}
          </button>
        </form>

        {loading && <p style={{ textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>{loadingMessage}</p>}

        {error && (
          <div className="error-message animate-fade-in">
            Error: {error}
          </div>
        )}

        {transcript && (
          <div className="glass-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>Transcript</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={handleCopy} className="btn btn-secondary" title="Copy to Clipboard">
                  <CopyIcon />
                </button>
                <button onClick={handleDownload} className="btn btn-secondary" title="Download as .txt">
                  <DownloadIcon /> Download
                </button>
              </div>
            </div>
            <div className="transcript-content">
              {transcript}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
