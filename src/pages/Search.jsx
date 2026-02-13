import React, { useState, useMemo } from 'react';
import Papa from 'papaparse';
import './Search.css';

const Search = () => {
  const [keywords, setKeywords] = useState('');
  const [file, setFile] = useState(null);
  const [braveKeywords, setBraveKeywords] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState('placeholder');

  const [filterDomain, setFilterDomain] = useState('all');
  const [groupBy, setGroupBy] = useState('none');

  const placeholderData = useMemo(() => [
    {
      "agency": "SilverCare Network",
      "domain": "Eldercare",
      "programme": "Home Visit Support Programme",
      "funding_gap": "Shortfall in funding to expand weekly home visits for low-income seniors living alone."
    },
    {
      "agency": "Caregivers Alliance SG",
      "domain": "Caregiver Support",
      "programme": "Respite Care Vouchers",
      "funding_gap": "Limited budget to provide respite vouchers for full-time family caregivers experiencing burnout."
    },
    {
      "agency": "Community First",
      "domain": "Community Care",
      "programme": "Neighbourhood Wellness Hubs",
      "funding_gap": "Insufficient funding to scale pilot wellness hubs to additional underserved neighbourhoods."
    },
    {
      "agency": "Golden Years Foundation",
      "domain": "Eldercare",
      "programme": "Mobile Health Screening",
      "funding_gap": "Funding gap for outreach teams to provide regular screenings for mobility-limited seniors."
    },
    {
      "agency": "Together We Care",
      "domain": "Caregiver Support",
      "programme": "Caregiver Training Workshops",
      "funding_gap": "Lack of resources to run monthly training sessions for new and informal caregivers."
    }
  ], []);

  const handleSearch = async () => {
    if (activeTab === 'search' && !keywords) {
      alert('Please enter keywords.');
      return;
    } else if (activeTab === 'upload' && !file) {
      alert('Please upload a file.');
      return;
    } else if (activeTab === 'brave' && !braveKeywords) {
      alert('Please enter keywords for Brave Search.');
      return;
    }

    setSearching(true);
    setResults([]);

    try {
        if (activeTab === 'placeholder') {
            await new Promise(resolve => setTimeout(resolve, 500));
            setResults(placeholderData);
        } else if (activeTab === 'search') {
            // Logic for keyword search
            console.log("Searching with keywords:", keywords);
            // Mock API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            setResults(placeholderData.slice(0, 2));
        } else if (activeTab === 'upload') {
            // Logic for file upload
            console.log("Analyzing file:", file.name);
            await new Promise(resolve => setTimeout(resolve, 1000));
            setResults(placeholderData.slice(2, 4));
        } else if (activeTab === 'brave') {
            // Logic for Brave search
            console.log("Searching Brave with:", braveKeywords);
            await new Promise(resolve => setTimeout(resolve, 1000));
            setResults(placeholderData.slice(1, 3));
        }
    } catch (error) {
      console.error('❌ There was a problem with the operation:', error);
      alert('Failed to perform the action. Please check the developer console for more details.');
    } finally {
      setSearching(false);
    }
  };

  const handleDownloadCsv = () => {
    const dataToDownload = (activeTab === 'placeholder' ? filteredAndGroupedResults : results);
    if (!dataToDownload || dataToDownload.length === 0) {
      alert("No data to download.");
      return;
    }

    const csv = Papa.unparse(dataToDownload);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "research_findings.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredAndGroupedResults = useMemo(() => {
    let processedResults = activeTab === 'placeholder' ? results : placeholderData;

    if (filterDomain !== 'all') {
      processedResults = processedResults.filter(r => r.domain === filterDomain);
    }

    if (groupBy !== 'none') {
        const grouped = processedResults.reduce((acc, item) => {
            const key = item[groupBy];
            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(item);
            return acc;
        }, {});
        return grouped;
    }

    return processedResults;
  }, [results, filterDomain, groupBy, activeTab, placeholderData]);

  const uniqueDomains = useMemo(() => [
      ...new Set(placeholderData.map(item => item.domain))
  ], [placeholderData]);

  const renderResults = () => {
      const data = activeTab === 'placeholder' ? filteredAndGroupedResults : results;

      if (groupBy !== 'none' && typeof data === 'object' && activeTab === 'placeholder') {
          return Object.keys(data).map(groupName => (
              <div key={groupName} className="group-container">
                  <h3>{groupName}</h3>
                  <table className="results-table">
                      <thead>
                      <tr>
                          <th>Agency</th>
                          <th>Programme</th>
                          <th>Funding Needs / Summary</th>
                      </tr>
                      </thead>
                      <tbody>
                      {data[groupName].map((result, index) => (
                          <tr key={index}>
                              <td>{result.agency}</td>
                              <td>{result.programme}</td>
                              <td>{result.funding_gap}</td>
                          </tr>
                      ))}
                      </tbody>
                  </table>
              </div>
          ));
      }

      return (
          <table className="results-table">
              <thead>
              <tr>
                  <th>Agency</th>
                  <th>Domain</th>
                  <th>Programme</th>
                  <th>Funding Needs / Summary</th>
              </tr>
              </thead>
              <tbody>
              {Array.isArray(data) && data.map((result, index) => (
                  <tr key={index}>
                      <td>{result.agency}</td>
                      <td>{result.domain}</td>
                      <td>{result.programme}</td>
                      <td>{result.funding_gap}</td>
                  </tr>
              ))}
              </tbody>
          </table>
      );
  }

  return (
    <div className="search-container">
      <div className="header">
        <h1>AImpath</h1>
        <p>Identify underfunded social services programmes in Singapore.</p>
      </div>

      <div className="search-box">
        <div className="tabs">
            <button className={`tab-button ${activeTab === 'search' ? 'active' : ''}`} onClick={() => setActiveTab('search')}>Keyword Search</button>
            <button className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`} onClick={() => setActiveTab('upload')}>Upload PDF</button>
            <button className={`tab-button ${activeTab === 'brave' ? 'active' : ''}`} onClick={() => setActiveTab('brave')}>Brave Search</button>
            <button className={`tab-button ${activeTab === 'placeholder' ? 'active' : ''}`} onClick={() => setActiveTab('placeholder')}>Demo</button>
        </div>

        <div className="tab-content">
            {activeTab === 'search' && (
                <div className="search-section">
                <p>Enter topics or keywords to find relevant programmes and funding gaps.</p>
                <input type="text" className="search-input" placeholder="e.g., eldercare volunteer programmes" value={keywords} onChange={(e) => setKeywords(e.target.value)} />
                </div>
            )}
            {activeTab === 'upload' && (
                <div className="upload-section">
                <p>Upload annual reports or other PDF documents for analysis.</p>
                <div className="file-upload-area">
                    <input type="file" id="file" className="file-input" onChange={(e) => setFile(e.target.files[0])} accept=".pdf"/>
                    <label htmlFor="file" className="file-label">{file ? `Selected: ${file.name}` : 'Click to Upload a PDF'}</label>
                </div>
                </div>
            )}
            {activeTab === 'brave' && (
                <div className="search-section">
                <p>Search the web using Brave Search for relevant information.</p>
                <input type="text" className="search-input" placeholder="e.g., nonprofit funding Singapore" value={braveKeywords} onChange={(e) => setBraveKeywords(e.target.value)} />
                </div>
            )}
            {activeTab === 'placeholder' && (
                <div className="search-section">
                <p>This demo showcases filtering and grouping of mock data. Click "Search & Analyze" to load the data.</p>
                </div>
            )}
        </div>
      </div>

      <button className="search-button" onClick={handleSearch} disabled={searching}>
        {searching ? 'Analyzing...' : 'Search & Analyze'}
      </button>

      {results.length > 0 && (
        <div className="results-container">
          <div className="results-header">
            <h2>Research Findings</h2>
            <div className="controls">
                {activeTab === 'placeholder' && (
                    <>
                        <select onChange={(e) => setFilterDomain(e.target.value)} value={filterDomain} className="filter-select">
                            <option value="all">Filter by Domain</option>
                            {uniqueDomains.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <select onChange={(e) => setGroupBy(e.target.value)} value={groupBy} className="group-by-select">
                            <option value="none">Group By</option>
                            <option value="domain">Domain</option>
                            <option value="agency">Agency</option>
                        </select>
                    </>
                )}
                <button className="download-button" onClick={handleDownloadCsv}>Download CSV</button>
            </div>
          </div>
          {renderResults()}
        </div>
      )}
    </div>
  );
};

export default Search;
