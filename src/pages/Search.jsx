import React, { useState } from 'react';
import './Search.css';

const Search = () => {
  const [keywords, setKeywords] = useState('');
  const [file, setFile] = useState(null);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState('search');

  const handleSearch = async () => {
    if (activeTab === 'search' && !keywords) {
      alert('Please enter keywords.');
      return;
    } else if (activeTab === 'upload' && !file) {
      alert('Please upload a file.');
      return;
    }

    setSearching(true);
    setResults([]);

    // Simulate an API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    let newResults = [];

    if (activeTab === 'search') {
        newResults = [
            {
                agency: "Caring SG",
                domain: "Eldercare",
                programme: "Senior Befriending Programme",
                funding_gap: "$50,000 deficit for FY2023",
            },
            {
                agency: "Social Service Agency B",
                domain: "Youth Services",
                programme: "Youth Mentorship",
                funding_gap: "$30,000 needed for expansion",
            },
        ];
    } else { // upload tab
        newResults = [
          {
            agency: 'Caring SG (from PDF)',
            domain: 'Eldercare',
            programme: 'Senior Befriending Programme',
            funding_gap: '$50,000 deficit for FY2023',
          },
        ];
    }

    setResults(newResults);
    setSearching(false);
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const isSearchDisabled = () => {
    if (searching) return true;
    if (activeTab === 'search' && !keywords) return true;
    if (activeTab === 'upload' && !file) return true;
    return false;
  }

  return (
    <div className="search-container">
      <div className="header">
        <h1>AI-Powered Social Sector Research</h1>
        <p>Identify underfunded social services programmes in Singapore.</p>
      </div>

      <div className="search-box">
        <div className="tabs">
          <button 
            className={`tab-button ${activeTab === 'search' ? 'active' : ''}`}
            onClick={() => setActiveTab('search')}
          >
            Keyword Search
          </button>
          <button 
            className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            Upload PDF
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'search' && (
            <div className="search-section">
              <p>Enter topics or keywords to find relevant programmes and funding gaps from news articles and other web sources.</p>
              <input
                type="text"
                className="search-input"
                placeholder="e.g., eldercare volunteer programmes"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
              />
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="upload-section">
              <p>Upload annual reports, financial statements, or other PDF documents for analysis.</p>
              <div className="file-upload-area">
                <input type="file" id="file" className="file-input" onChange={handleFileChange} accept=".pdf"/>
                <label htmlFor="file" className="file-label">
                  {file ? `Selected: ${file.name}` : 'Click to Upload a PDF'}
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      <button className="search-button" onClick={handleSearch} disabled={isSearchDisabled()}>
        {searching ? 'Analyzing...' : 'Search & Analyze'}
      </button>

      {results.length > 0 && (
        <div className="results-container">
          <h2>Analysis Results</h2>
          <table className="results-table">
            <thead>
              <tr>
                <th>Social Service Agency</th>
                <th>Domain</th>
                <th>Caregiving Programme</th>
                <th>Funding Gaps</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => (
                <tr key={index}>
                  <td>{result.agency}</td>
                  <td>{result.domain}</td>
                  <td>{result.programme}</td>
                  <td>{result.funding_gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Search;
