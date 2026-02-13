import React, { useState } from 'react';
import './Search.css';

const Search = () => {
  const [keywords, setKeywords] = useState('');
  const [file, setFile] = useState(null);
  const [braveKeywords, setBraveKeywords] = useState('');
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
    } else if (activeTab === 'brave' && !braveKeywords) {
      alert('Please enter keywords for Brave Search.');
      return;
    }

    setSearching(true);
    setResults([]);

    try {
      if (activeTab === 'search') {
        const prompt = `
You are an expert research analyst specializing in the Singapore social sector.
Your task is to find information about underfunded social service programs based on the user's query.
Search your knowledge base for relevant news articles, reports, and websites to identify these programs.
For each program you find, extract the following information:
- Social Service Agency
- Domain (e.g., Eldercare, Youth Services, Disability Support)
- Caregiving Programme name
- A summary of the funding gaps, needs, or challenges mentioned in the sources.

Return the results as a JSON array of objects. Each object should have the keys: "agency", "domain", "programme", and "funding_gap".

If you cannot find any relevant information for the user's query, return an empty array.

User's query: "${keywords}"

Provide only the JSON output.
        `;

        const response = await fetch('/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: prompt }]
          }),
        });

        if (!response.ok) {
          const errorBody = await response.text();
          console.error('API Error Response:', JSON.stringify({
            status: response.status,
            statusText: response.statusText,
            body: errorBody,
          }, null, 2));
          throw new Error(`Network response was not ok: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const messageContent = data.choices[0].message.content;
        
        // Robustly parse the JSON from the response
        try {
            const jsonMatch = messageContent.match(/\[.*\]/s);
            if (jsonMatch) {
                const parsedResults = JSON.parse(jsonMatch[0]);
                setResults(parsedResults);
            } else {
                setResults([]);
                console.warn("No JSON array found in the model's response.");
            }
        } catch (e) {
            console.error("Failed to parse JSON from model response", e);
            alert("The analysis failed because the results were in an unexpected format. Please try a different search.");
        }
      } else if (activeTab === 'brave') {
        console.log('🔍 Starting Brave Search with query:', braveKeywords);
        console.log('🔑 Using Brave API Key:', import.meta.env.VITE_BRAVE_API_KEY); // Debugging line
        
        let braveResponse;
        let braveData;
        
        try {
          const searchUrl = `https://server.smithery.ai/brave/res/v1/web/search?q=${encodeURIComponent(braveKeywords)}&count=10`;

          braveResponse = await fetch(searchUrl, {
            method: 'GET',
            headers: {
              'X-Subscription-Token': import.meta.env.VITE_BRAVE_API_KEY
            }
          });

          if (!braveResponse.ok) {
              const errorBody = await braveResponse.text();
              console.error('❌ Brave Search API Error Response:', {
                  status: braveResponse.status,
                  statusText: braveResponse.statusText,
                  body: errorBody,
              });
              throw new Error(`Brave Search network response was not ok: ${braveResponse.status} ${braveResponse.statusText}`);
          }
          
          braveData = await braveResponse.json();
          
          const mappedResults = mapBraveResults(braveData);
          
          setResults(mappedResults);
          
        } catch (fetchError) {
          console.error('❌ FETCH ERROR:', fetchError);
          console.error('❌ Error Stack:', fetchError.stack);
          throw fetchError;
        }
        
      } else {
        // Placeholder for file upload functionality
        await new Promise(resolve => setTimeout(resolve, 2000));
        const newResults = [
          {
            agency: 'Caring SG (from PDF)',
            domain: 'Eldercare',
            programme: 'Senior Befriending Programme',
            funding_gap: '$50,000 deficit for FY2023',
          },
        ];
        setResults(newResults);
      }
    } catch (error) {
      console.error('❌ There was a problem with the fetch operation:', error);
      alert('Failed to fetch search results. Please check the developer console for more details and try again.');
    } finally {
      setSearching(false);
    }
  };

  // Function to map Brave Search results to your table format
  const mapBraveResults = (braveData) => {
    let searchResults = [];
    
    if (braveData.web && braveData.web.results) {
      searchResults = braveData.web.results;
    } else if (braveData.results) {
      searchResults = braveData.results;
    } else if (Array.isArray(braveData)) {
      searchResults = braveData;
    }

    return searchResults.map((item, index) => {
      return {
        agency: extractAgency(item.title, item.description || item.snippet || ''),
        domain: extractDomain(item.url),
        programme: item.title || 'N/A',
        funding_gap: item.description || item.snippet || item.content || 'N/A',
      };
    });
  };

  // Helper function to extract agency information
  const extractAgency = (title, description) => {
    const text = `${title} ${description}`.toLowerCase();
    
    const agencies = [
      { keywords: ['ncss', 'national council of social service'], name: 'NCSS' },
      { keywords: ['msf', 'ministry of social'], name: 'MSF' },
      { keywords: ['aic', 'agency for integrated care'], name: 'AIC' },
      { keywords: ['samh', 'singapore association'], name: 'SAMH' },
      { keywords: ['touch community', 'touch'], name: 'TOUCH Community Services' },
      { keywords: ['care corner'], name: 'Care Corner Singapore' },
      { keywords: ['salvation army'], name: 'The Salvation Army' },
      { keywords: ['thye hua kwan'], name: 'Thye Hua Kwan' },
      { keywords: ['sasco'], name: 'SASCO' },
      { keywords: ['fei yue'], name: 'Fei Yue Community Services' },
    ];
    
    for (const agency of agencies) {
      if (agency.keywords.some(keyword => text.includes(keyword))) {
        return agency.name;
      }
    }
    
    return 'Other Organization';
  };

  // Helper function to extract domain from URL
  const extractDomain = (url) => {
    if (!url) return 'General';
    
    const urlLower = url.toLowerCase();
    
    if (urlLower.includes('elder') || urlLower.includes('senior')) return 'Eldercare';
    if (urlLower.includes('youth') || urlLower.includes('child')) return 'Youth Services';
    if (urlLower.includes('disab')) return 'Disability Support';
    if (urlLower.includes('mental') || urlLower.includes('health')) return 'Mental Health';
    if (urlLower.includes('family')) return 'Family Services';
    
    try {
      return new URL(url).hostname.replace('www.', '').split('.')[0];
    } catch {
      return 'General';
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const isSearchDisabled = () => {
    if (searching) return true;
    if (activeTab === 'search' && !keywords) return true;
    if (activeTab === 'upload' && !file) return true;
    if (activeTab === 'brave' && !braveKeywords) return true;
    return false;
  }

  return (
    <div className="search-container">
      <div className="header">
        <h1>AImpath</h1>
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
          <button 
            className={`tab-button ${activeTab === 'brave' ? 'active' : ''}`}
            onClick={() => setActiveTab('brave')}
          >
            Brave Search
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

          {activeTab === 'brave' && (
            <div className="search-section">
              <p>Search the web using Brave Search API for relevant information.</p>
              <input
                type="text"
                className="search-input"
                placeholder="e.g., nonprofit funding opportunities Singapore"
                value={braveKeywords}
                onChange={(e) => setBraveKeywords(e.target.value)}
              />
            </div>
          )}

        </div>
      </div>

      <button className="search-button" onClick={handleSearch} disabled={isSearchDisabled()}>
        {searching ? 'Analyzing...' : 'Search & Analyze'}
      </button>

      {results.length > 0 && (
        <div className="results-container">
          <h2>Research Findings</h2>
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
