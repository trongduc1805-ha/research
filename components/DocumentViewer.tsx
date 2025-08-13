import React, { useState, useEffect, useMemo } from 'react';
import type { ProjectDocument } from '../types';
import { Document, Page, pdfjs } from 'react-pdf';

// Configure the worker to render PDFs using a more reliable CDN (cdnjs)
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const dataUrlToBlob = (dataUrl: string): Blob => {
    const parts = dataUrl.split(',');
    const contentType = parts[0].split(':')[1].split(';')[0];
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;
    const uInt8Array = new Uint8Array(rawLength);
    for (let i = 0; i < rawLength; ++i) {
        uInt8Array[i] = raw.charCodeAt(i);
    }
    return new Blob([uInt8Array], { type: contentType });
};

const handleDownload = (dataUrlOrHttpUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = dataUrlOrHttpUrl;
    link.download = filename;
    if (dataUrlOrHttpUrl.startsWith('http')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

const CsvViewer: React.FC<{ content: string }> = ({ content }) => {
    const data = useMemo(() => {
        const rows = content.split('\n').filter(row => row.trim() !== '');
        return rows.map(row => row.split(','));
    }, [content]);

    if (data.length === 0) {
        return <p className="text-gray-400">Tệp CSV trống.</p>;
    }
    
    const header = data[0];
    const body = data.slice(1);

    return (
        <div className="overflow-auto">
            <table className="w-full text-sm text-left text-gray-300">
                <thead className="text-xs text-gray-200 uppercase bg-gray-700 sticky top-0">
                    <tr>
                        {header.map((col, index) => (
                            <th key={index} scope="col" className="px-4 py-2 border border-gray-600">{col}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {body.map((row, rowIndex) => (
                        <tr key={rowIndex} className="bg-gray-800 border-b border-gray-600 hover:bg-gray-700">
                            {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="px-4 py-2 border border-gray-600">{cell}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const PdfViewer: React.FC<{ file: string }> = ({ file }) => {
    const [numPages, setNumPages] = useState<number | null>(null);
    const [pageNumber, setPageNumber] = useState(1);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
        setPageNumber(1);
    }

    function goToPrevPage() {
        setPageNumber(prev => Math.max(prev - 1, 1));
    }

    function goToNextPage() {
        setPageNumber(prev => Math.min(prev + 1, numPages || 1));
    }

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-auto flex justify-center">
                <Document
                    file={file}
                    onLoadSuccess={onDocumentLoadSuccess}
                    loading={<p className="text-gray-400">Đang tải PDF...</p>}
                    error={<p className="text-red-400">Không thể tải tệp PDF.</p>}
                >
                    <Page pageNumber={pageNumber} renderTextLayer={true} />
                </Document>
            </div>
            {numPages && (
                <div className="flex-shrink-0 flex items-center justify-center p-2 bg-gray-900/50 mt-2 rounded-b-md">
                    <button onClick={goToPrevPage} disabled={pageNumber <= 1} className="px-3 py-1 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed">
                        Trước
                    </button>
                    <p className="mx-4 text-sm font-semibold">
                        Trang {pageNumber} / {numPages}
                    </p>
                    <button onClick={goToNextPage} disabled={pageNumber >= numPages} className="px-3 py-1 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed">
                        Sau
                    </button>
                </div>
            )}
        </div>
    );
}

const isHttpUrl = (str: string) => str.startsWith('http');
const isUrl = (str: string) => {
    try {
        new URL(str);
        return true;
    } catch (_) {
        return false;
    }
};

const DocumentViewer: React.FC<{ document: ProjectDocument; onClose: () => void; }> = ({ document, onClose }) => {
    
    const [textContent, setTextContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const isTextFile = document.type === 'txt' || document.type === 'csv';
        if (!isTextFile || !document.fileContent) return;

        setIsLoading(true);
        setError('');

        if (isHttpUrl(document.fileContent)) {
            fetch(document.fileContent)
                .then(res => {
                    if (!res.ok) throw new Error(`Failed to fetch file: ${res.statusText}`);
                    return res.text();
                })
                .then(text => setTextContent(text))
                .catch(err => {
                    console.error("Failed to fetch file content:", err);
                    setError('Không thể tải nội dung tệp từ URL.');
                })
                .finally(() => setIsLoading(false));
        } else { // Assume Base64
            try {
                const blob = dataUrlToBlob(document.fileContent);
                blob.text()
                    .then(text => setTextContent(text))
                    .catch(err => {
                        console.error("Failed to read blob text:", err);
                        setError('Không thể đọc nội dung tệp.');
                    })
                    .finally(() => setIsLoading(false));
            } catch (err) {
                 console.error("Failed to parse file content:", err);
                 setError('Không thể phân tích cú pháp nội dung tệp.');
                 setIsLoading(false);
            }
        }
    }, [document.fileContent, document.type]);

    const renderContent = () => {
        if (isLoading) return <div className="text-center text-gray-400">Đang tải nội dung...</div>;
        if (error) return <div className="text-center text-red-400">{error}</div>;
        if (!document.fileContent) {
             return <div className="text-center text-gray-400">Không có tệp để hiển thị.</div>;
        }

        switch (document.type) {
            case 'png':
            case 'jpeg':
                 return <iframe src={document.fileContent} title={document.name} className="w-full h-full" />;
            case 'pdf':
                return <PdfViewer file={document.fileContent} />;
            case 'txt':
                return <pre className="whitespace-pre-wrap text-sm text-gray-200">{textContent}</pre>;
            case 'csv':
                return <CsvViewer content={textContent} />;
            default:
                return (
                    <div className="text-center p-8">
                        <p className="text-lg font-semibold text-gray-300 mb-2">Không hỗ trợ xem trước cho loại tệp này.</p>
                        <p className="text-gray-400 mb-4">Loại tệp: .{document.type}</p>
                        <button onClick={() => handleDownload(document.fileContent, document.name)} className="bg-green-500 text-black font-bold py-2 px-5 rounded-full hover:bg-green-400 transition">
                            Tải Về
                        </button>
                    </div>
                );
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-gray-800 w-full h-full max-w-6xl max-h-[90vh] rounded-lg shadow-2xl flex flex-row border border-gray-700" onClick={(e) => e.stopPropagation()}>
                
                <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex justify-between items-center mb-4 flex-shrink-0 px-6 pt-4">
                        <h3 className="text-lg font-bold text-white truncate pr-4">{document.name}</h3>
                        <button onClick={onClose} className="text-gray-400 hover:text-white transition">
                             <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                    <div className="flex-1 overflow-hidden bg-gray-900 rounded mx-6 mb-6 p-4">
                        {renderContent()}
                    </div>
                </div>

                <div className="w-80 flex-shrink-0 bg-black/40 border-l border-gray-700 p-6 overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-xl font-bold text-white">Thông tin chi tiết</h4>
                         <button onClick={() => handleDownload(document.fileContent, document.name)} className="text-gray-400 hover:text-green-400 p-2 rounded-full hover:bg-gray-700 transition" title="Tải xuống tài liệu chính">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>

                    <div className="space-y-5">
                        <div>
                            <p className="text-sm font-semibold text-gray-400 mb-1">Tác giả</p>
                            <p className="text-base text-gray-200">{document.author || 'Chưa cung cấp'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-400 mb-1">Nguồn trích dẫn</p>
                            {document.source && isUrl(document.source) ? (
                                <a href={document.source} target="_blank" rel="noopener noreferrer" className="text-base text-green-400 hover:text-green-300 break-words underline">
                                    {document.source}
                                </a>
                            ) : (
                                <p className="text-base text-gray-200 break-words">{document.source || 'Chưa cung cấp'}</p>
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-400 mb-1">Tóm tắt</p>
                            {document.summaryFileContent && document.summaryFileName ? (
                                <div className="bg-gray-700/50 p-3 rounded-md">
                                    <p className="text-sm text-gray-300 truncate font-mono">{document.summaryFileName}</p>
                                    <button onClick={() => handleDownload(document.summaryFileContent!, document.summaryFileName!)} className="text-xs text-green-400 hover:underline mt-1">Tải tệp tóm tắt</button>
                                </div>
                            ) : (
                                <p className="text-base text-gray-300 text-justify leading-relaxed">{document.summaryText || 'Chưa cung cấp'}</p>
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-400 mb-1">Ghi chú</p>
                            <p className="text-base text-gray-300 text-justify leading-relaxed">{document.notes || 'Chưa cung cấp'}</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DocumentViewer;