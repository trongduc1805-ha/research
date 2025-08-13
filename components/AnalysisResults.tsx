
import React, { useState } from 'react';
import type { ProjectDocument, User } from '../types';
import AddDocumentForm from './AddDocumentForm';

const getIcon = (type: ProjectDocument['type']) => {
    switch (type) {
        case 'pdf': return '📄'; case 'docx': return '📝';
        case 'png': case 'jpeg': return '🖼️'; case 'xls': return '📊';
        case 'txt': return '🗒️'; default: return '📁';
    }
};

const handleDownload = (dataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

interface AnalysisResultsProps {
    user: User;
    analysisDocs: ProjectDocument[];
    onDocumentAdded: (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => void;
    onDeleteDocument: (id: number) => void;
    onViewDocument: (doc: ProjectDocument) => void;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ user, analysisDocs, onDocumentAdded, onDeleteDocument, onViewDocument }) => {
    const [isAddingDocument, setIsAddingDocument] = useState(false);
    
    return (
        <div>
            {isAddingDocument && (
                <AddDocumentForm 
                    user={user}
                    onDocumentAdded={onDocumentAdded}
                    onCancel={() => setIsAddingDocument(false)}
                />
            )}
            <div className="flex justify-end items-center mb-6">
                <button onClick={() => setIsAddingDocument(true)} className="bg-green-500 text-black font-bold py-3 px-6 rounded-full shadow-lg hover:bg-green-400 transition transform hover:scale-105">
                    Tải Lên Kết Quả
                </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {analysisDocs.map(doc => (
                     <div key={doc.id} className="bg-gray-800 rounded-lg flex flex-col group transition-all hover:bg-gray-700/80 border border-gray-700">
                        <div className="p-4 flex-1" >
                            <div className="flex items-start justify-between mb-3">
                                <span className="text-4xl mt-1">{getIcon(doc.type)}</span>
                                <button onClick={(e) => { e.stopPropagation(); onDeleteDocument(doc.id); }} className="text-gray-500 hover:text-red-500 p-2 rounded-full hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                             <div className="cursor-pointer" onClick={() => onViewDocument(doc)}>
                                <p className="font-semibold text-white truncate mb-1" title={doc.name}>{doc.name}</p>
                                <p className="text-sm text-gray-400 truncate" title={doc.author}>{doc.author || 'Không có tác giả'}</p>
                                <p className="text-xs text-gray-500 mt-2">Tải lên ngày {doc.uploadDate} &middot; {doc.size}</p>
                            </div>
                        </div>
                        <div className="border-t border-gray-700 mt-2">
                             <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownload(doc.fileContent, doc.name);
                                }}
                                className="block w-full text-center text-sm font-semibold text-green-400 hover:text-green-300 py-3 transition-colors duration-200 rounded-b-lg hover:bg-gray-700"
                            >
                                Tải xuống
                            </button>
                        </div>
                    </div>
                ))}

                {analysisDocs.length === 0 && (
                     <div className="col-span-full text-center p-12 text-gray-500 bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-700">
                        <svg className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="mt-4 font-semibold">Chưa có kết quả phân tích nào</p>
                        <p className="text-sm mt-1">Tải lên các tài liệu báo cáo hoặc kết quả của bạn tại đây.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnalysisResults;