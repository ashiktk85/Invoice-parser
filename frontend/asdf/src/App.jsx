import { useState } from 'react';

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [status, setStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      setPdfFile(null);
      setStatus('No file selected');
      return;
    }

    if (file.type !== 'application/pdf') {
      setPdfFile(null);
      setStatus('Please select a PDF file.');
      setParsedData(null);
      return;
    }

    setPdfFile(file);
    setStatus('');
    setParsedData(null);
  };

  const handleUpload = async () => {
    if (!pdfFile) {
      setStatus('No file selected.');
      return;
    }

    const formData = new FormData();
    formData.append('file', pdfFile);

    try {
      setIsUploading(true);
      setStatus('Uploading...');

      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Upload failed');
      }

      const data = await response.json();
      setParsedData(data);
      setStatus('Upload successful. Parsed data is shown below.');
    } catch (error) {
      setStatus(`Error: ${error.message}`);
      setParsedData(null);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h1>PDF Parser</h1>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        <button onClick={handleUpload} disabled={!pdfFile || isUploading}>
          {isUploading ? 'Uploading...' : 'Upload'}
        </button>
      </div>

      {status && <p style={{ marginTop: '10px' }}>{status}</p>}

      {parsedData && (
        <div
          style={{
            marginTop: '20px',
            padding: '15px',
            border: '1px solid #ccc',
            borderRadius: '6px',
            backgroundColor: '#f9f9f9'
          }}
        >
          <h2>Parsed JSON Data</h2>
          <pre
            style={{
              maxHeight: '400px',
              overflow: 'auto',
              backgroundColor: '#1e1e1e',
              color: '#f5f5f5',
              padding: '10px',
              borderRadius: '4px'
            }}
          >
            {JSON.stringify(parsedData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default App;
