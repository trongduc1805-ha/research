import React, { useState } from 'react';
import type { ProjectDocument, User } from '../types';
import { uploadFile } from '../services/vercelBlobService';

const getFileExtension = (filename: string): ProjectDocument['type'] => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
        case 'pdf': return 'pdf'; case 'docx': case 'doc': return 'docx';
        case 'png': return 'png'; case 'jpg': case 'jpeg': return 'jpeg';
        case 'xls': case 'xlsx': return 'xls'; case 'txt': return 'txt';
        case 'csv': return 'csv';
        default: return 'other';
    }
};

interface AddDocumentFormProps {
  user: User;
  onDocumentAdded: (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => void;
  onCancel: () => void;
}

const AddDocumentForm: React.FC<AddDocumentFormProps> = ({ user, onDocumentAdded, onCancel }) => {
  const [file, setFile] = useState<File | null>(null);
  const [author, setAuthor] = useState(user.fullName);
  const [source, setSource] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [summaryType, setSummaryType] = useState<'text' | 'file'>('text');
  const [summaryText, setSummaryText] = useState('');
  const [summaryFile, setSummaryFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleSummaryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSummaryFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Vui lòng chọn một tệp tài liệu chính.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    
    try {
        const fileContent = await uploadFile(file);
        
        let summaryFileContent: string | undefined;
        let summaryFileName: string | undefined;

        if (summaryType === 'file' && summaryFile) {
            summaryFileContent = await uploadFile(summaryFile);
            summaryFileName = summaryFile.name;
        }

        const newDocument: Omit<ProjectDocument, 'id' | 'userId'> = {
            name: file.name,
            author,
            source,
            notes,
            summaryText: summaryType === 'text' ? summaryText : undefined,
            summaryFileName,
            fileContent,
            summaryFileContent,
            size: `${(file.size / 1024).toFixed(2)} KB`,
            type: getFileExtension(file.name),
            uploadDate: new Date().toLocaleDateString('vi-VN'),
        }

        onDocumentAdded(newDocument);
        onCancel();
    } catch (err) {
        console.error('Failed to process and add document:', err);
        setError(`Tải lên thất bại: ${(err as Error).message}`);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-2xl mx-auto border border-gray-700 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Thêm Tài Liệu Mới</h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="file-upload" className="block text-sm font-medium text-gray-300">Tệp Tài Liệu Chính (*)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        <div className="flex text-sm text-gray-400">
                            <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-700 rounded-md font-medium text-green-400 hover:text-green-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-green-500 px-2">
                                <span>Tải lên một tệp</span>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} />
                            </label>
                            <p className="pl-1">hoặc kéo và thả</p>
                        </div>
                        {file && <p className="text-sm text-gray-200 mt-2">{file.name}</p>}
                        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
                    </div>
                </div>
            </div>
          <div>
            <label htmlFor="author" className="block text-sm font-medium text-gray-300">Tác giả</label>
            <input type="text" id="author" value={author} onChange={(e) => setAuthor(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
          </div>
           <div>
            <label htmlFor="source" className="block text-sm font-medium text-gray-300">Nguồn trích dẫn</label>
            <input type="text" id="source" value={source} onChange={(e) => setSource(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">Tóm tắt</label>
            <div className="mt-2 flex items-center space-x-4">
                <label className="flex items-center">
                    <input type="radio" name="summaryType" value="text" checked={summaryType === 'text'} onChange={() => setSummaryType('text')} className="h-4 w-4 text-green-600 bg-gray-700 border-gray-600 focus:ring-green-500"/>
                    <span className="ml-2 text-gray-300">Nhập văn bản</span>
                </label>
                <label className="flex items-center">
                    <input type="radio" name="summaryType" value="file" checked={summaryType === 'file'} onChange={() => setSummaryType('file')} className="h-4 w-4 text-green-600 bg-gray-700 border-gray-600 focus:ring-green-500"/>
                    <span className="ml-2 text-gray-300">Tải lên tệp</span>
                </label>
            </div>
             <div className="mt-2">
                {summaryType === 'text' ? (
                    <textarea value={summaryText} onChange={(e) => setSummaryText(e.target.value)} rows={3} className="block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500"></textarea>
                ) : (
                    <div>
                         <input type="file" id="summary-file" onChange={handleSummaryFileChange} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-600/20 file:text-green-300 hover:file:bg-green-600/30"/>
                         {summaryFile && <p className="text-xs text-gray-200 mt-2">Đã chọn: {summaryFile.name}</p>}
                    </div>
                )}
            </div>
          </div>
           <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-300">Ghi chú</label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500"></textarea>
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onCancel} className="bg-gray-600 text-gray-200 font-bold py-2 px-5 rounded-full hover:bg-gray-500 transition">Hủy</button>
            <button type="submit" disabled={isSubmitting} className="bg-green-500 text-black font-bold py-2 px-5 rounded-full hover:bg-green-400 transition transform hover:scale-105 disabled:bg-gray-500 disabled:scale-100">
                {isSubmitting ? 'Đang tải lên...' : 'Thêm Tài Liệu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDocumentForm;