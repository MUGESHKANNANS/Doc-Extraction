import React from 'react';
import { ExtractedPerson } from '../types';
import { Copy, Download, CheckCircle2 } from 'lucide-react';

interface ExtractionTableProps {
  data: ExtractedPerson[];
}

const ExtractionTable: React.FC<ExtractionTableProps> = ({ data }) => {
  const [copied, setCopied] = React.useState(false);

  // Function to copy data to clipboard in a format Google Sheets loves (TSV)
  const handleCopyToClipboard = () => {
    if (data.length === 0) return;

    // Create headers
    const headers = Object.keys(data[0]);
    
    // Create rows (Tab Separated Values)
    const tsvContent = data.map(row => {
      return headers.map(header => {
        // @ts-ignore - dynamic access
        let cell = row[header] || '';
        // Escape newlines or tabs in data to prevent formatting break
        return String(cell).replace(/\t/g, ' ').replace(/\n/g, ' ');
      }).join('\t');
    }).join('\n');

    // Add headers to the top
    const finalContent = `${headers.join('\t')}\n${tsvContent}`;

    navigator.clipboard.writeText(finalContent).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownloadCSV = () => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','), // Header row
      ...data.map(row => 
        headers.map(fieldName => {
            // @ts-ignore
            const val = row[fieldName] ? String(row[fieldName]).replace(/"/g, '""') : '';
            return `"${val}"`;
        }).join(',')
      )
    ];
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'extracted_data.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (data.length === 0) return null;

  return (
    <div className="w-full mt-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        <div>
            <h3 className="text-xl font-semibold text-slate-800">Extracted Data</h3>
            <p className="text-sm text-slate-500">Ready for your spreadsheet</p>
        </div>
        <div className="flex gap-2">
            <button
                onClick={handleDownloadCSV}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium shadow-sm"
            >
                <Download size={16} />
                Download CSV
            </button>
            <button
                onClick={handleCopyToClipboard}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-all text-sm font-medium shadow-md ${
                    copied ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'
                }`}
            >
                {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                {copied ? 'Copied to Clipboard!' : 'Copy for Sheets'}
            </button>
        </div>
      </div>
      
      <div className="relative rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                {Object.keys(data[0]).map((key) => (
                  <th key={key} className="px-6 py-3 font-semibold whitespace-nowrap">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((person, index) => (
                <tr key={index} className="bg-white border-b hover:bg-slate-50 transition-colors">
                  {Object.values(person).map((value, i) => (
                    <td key={i} className="px-6 py-4 whitespace-nowrap font-medium max-w-xs truncate">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-800 flex flex-col gap-1">
        <span className="font-semibold">How to use with Google Sheets:</span>
        <ol className="list-decimal list-inside space-y-1 ml-1 text-blue-700">
            <li>Click the <span className="font-bold">Copy for Sheets</span> button above.</li>
            <li>Open your Google Sheet.</li>
            <li>Click on the cell where you want the data to start (e.g., A2).</li>
            <li>Press <span className="font-mono bg-blue-100 px-1 rounded">Ctrl+V</span> (or Cmd+V on Mac).</li>
        </ol>
      </div>
    </div>
  );
};

export default ExtractionTable;
