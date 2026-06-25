import React, { useState, useRef } from 'react';
import mammoth from 'mammoth';
import { UploadCloud, FileText, ArrowLeft, AlertCircle, Maximize2, Minimize2 } from 'lucide-react';

function App() {
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    if (!file) return;

    if (!file.name.endsWith('.docx')) {
      setError('Please upload a valid .docx file.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setFileName(file.name);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      setHtmlContent(result.value);
    } catch (err) {
      console.error(err);
      setError('Failed to read the document. Ensure it is a valid .docx file.');
    } finally {
      setIsLoading(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const resetViewer = () => {
    setHtmlContent(null);
    setFileName('');
    setError(null);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className={`min-h-screen ${isFullscreen ? 'bg-muted' : 'bg-background'}`}>
      {!isFullscreen && (
        <header className="navbar justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center bg-primary text-primary-foreground rounded-md w-8 h-8">
              <FileText size={18} />
            </div>
            <span className="font-semibold text-lg">DocuView</span>
          </div>
          <div>
            <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Help
            </a>
          </div>
        </header>
      )}

      <main className={`container flex flex-col items-center justify-center ${isFullscreen ? 'p-0 max-w-none h-screen' : ''}`}>
        {!htmlContent ? (
          <div className="flex flex-col items-center justify-center gap-6 mt-12 w-full">
            <div className="text-center max-w-md">
              <h1 className="text-2xl font-semibold tracking-tight mb-2">Upload your Word document</h1>
              <p className="text-muted-foreground text-sm">
                View your .docx files instantly in your browser. Files are processed locally and never uploaded to any server.
              </p>
            </div>

            {error && (
              <div className="alert alert-destructive max-w-lg w-full">
                <AlertCircle className="h-4 w-4 mt-0.5" />
                <div>
                  <h5 className="alert-title">Error</h5>
                  <div className="alert-description">{error}</div>
                </div>
              </div>
            )}

            <div className="card w-full max-w-lg">
              <div className="card-content pt-6">
                <div 
                  className={`upload-area ${isDragging ? 'drag-active' : ''}`}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    className="upload-input" 
                    accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    ref={fileInputRef}
                    onChange={onFileChange}
                  />
                  <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <div className="rounded-full bg-secondary p-4 mb-2">
                      <UploadCloud className="upload-icon" />
                    </div>
                    <h3 className="font-medium text-lg">Click or drag file here</h3>
                    <p className="text-sm text-muted-foreground">
                      Only .docx files are supported
                    </p>
                  </div>
                  <button className="btn btn-secondary mt-2">
                    Browse Files
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className={`flex flex-col w-full ${isFullscreen ? 'h-full' : ''}`}>
            <div className={`flex items-center justify-between mb-4 ${isFullscreen ? 'bg-background p-4 border-b border-border shadow-sm sticky top-0 z-10 mb-0' : ''}`}>
              <div className="flex items-center gap-4">
                <button 
                  onClick={resetViewer}
                  className="btn btn-outline btn-icon"
                  title="Back to upload"
                >
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <h2 className="font-semibold text-lg flex items-center gap-2 mb-0">
                    <FileText size={18} className="text-primary" />
                    {fileName}
                  </h2>
                  <p className="text-sm text-muted-foreground">Read-only view</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={toggleFullscreen} className="btn btn-outline" title="Toggle full width">
                  {isFullscreen ? (
                    <><Minimize2 size={16} /> Exit Fullscreen</>
                  ) : (
                    <><Maximize2 size={16} /> Fullscreen</>
                  )}
                </button>
              </div>
            </div>

            <div className={`card overflow-hidden w-full ${isFullscreen ? 'border-0 shadow-none rounded-none flex-1 overflow-auto bg-muted p-4' : 'mb-8'}`}>
              <div className={`card-content ${isFullscreen ? 'p-0' : 'p-0'}`}>
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center p-24 text-muted-foreground">
                    <div className="animate-pulse flex flex-col items-center gap-4">
                      <FileText size={48} className="opacity-20" />
                      <p>Processing document...</p>
                    </div>
                  </div>
                ) : (
                  <div 
                    className="document-viewer"
                    dangerouslySetInnerHTML={{ __html: htmlContent }} 
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
