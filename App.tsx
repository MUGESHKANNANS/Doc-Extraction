import React, { useState } from 'react';
import { Bot, Loader2, Wand2, Table as TableIcon } from 'lucide-react';
import { ExtractionStatus, ExtractedPerson } from './types';
import { extractDataFromImage } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import ExtractionTable from './components/ExtractionTable';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>(process.env.API_KEY || '');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<ExtractionStatus>('idle');
  const [extractedData, setExtractedData] = useState<ExtractedPerson[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleExtract = async () => {
    if (!apiKey) {
      setErrorMsg("Please enter a Gemini API Key first.");
      return;
    }
    if (!selectedImage) {
      setErrorMsg("Please upload an image containing text.");
      return;
    }

    setStatus('processing');
    setErrorMsg(null);
    setExtractedData([]);

    try {
      const result = await extractDataFromImage(apiKey, selectedImage);
      setExtractedData(result);
      setStatus('success');
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong during extraction.");
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200 mb-4">
            <Bot size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            DocuExtract <span className="text-indigo-600">AI</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Turn messy document scans into clean spreadsheets instantly using Gemini 2.5.
          </p>
        </div>

        {/* API Key Input */}
        {!process.env.API_KEY && (
            <div className="max-w-md mx-auto">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <label className="block text-sm font-medium text-slate-700 mb-2">Google Gemini API Key</label>
                <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your AI Studio API Key"
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
                <p className="text-xs text-slate-500 mt-2">
                Your key is used locally and never stored. Get one at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">Google AI Studio</a>.
                </p>
            </div>
            </div>
        )}

        {/* Main Workspace */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
            <div className="p-6 md:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
                    
                    {/* Image Section */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 text-sm">1</span>
                                Upload Document
                            </h2>
                        </div>
                        
                        <ImageUploader 
                            onImageSelect={(img) => {
                                setSelectedImage(img);
                                setStatus('idle');
                                setExtractedData([]);
                                setErrorMsg(null);
                            }} 
                            selectedImage={selectedImage}
                            onClear={() => {
                                setSelectedImage(null);
                                setStatus('idle');
                                setExtractedData([]);
                            }}
                        />

                        <div className="flex justify-end">
                             <button
                                onClick={handleExtract}
                                disabled={!selectedImage || !apiKey || status === 'processing'}
                                className={`
                                    flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white shadow-lg shadow-indigo-200 transition-all transform active:scale-95
                                    ${(!selectedImage || !apiKey) ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-300'}
                                    ${status === 'processing' ? 'cursor-wait opacity-80' : ''}
                                `}
                            >
                                {status === 'processing' ? (
                                    <>
                                        <Loader2 className="animate-spin" size={20} />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <Wand2 size={20} />
                                        Extract Data
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Error Message */}
                    {errorMsg && (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm text-center font-medium animate-pulse">
                            {errorMsg}
                        </div>
                    )}

                    {/* Results Section */}
                    {(status === 'success' || extractedData.length > 0) && (
                        <div className="border-t border-slate-100 pt-8 animate-fade-in">
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 text-sm">2</span>
                                Extracted Results
                            </h2>
                            <ExtractionTable data={extractedData} />
                        </div>
                    )}

                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;
