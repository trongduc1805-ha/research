import React, { useState } from 'react';
import type { ProjectDataSet, User } from '../types';
import { uploadFile } from '../services/vercelBlobService';

// Helper to read file as text for record counting
const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsText(file);
    });
};

// Helper to count records from text content
const countRecordsFromText = (content: string, extension?: string): number => {
    if (extension === 'csv' || extension === 'txt') {
        const lines = content.split('\n').filter(line => line.trim() !== '');
        // Attempt to smartly subtract header row
        if (lines.length > 0) {
             const firstRowCols = lines[0].split(',');
             const seemsLikeHeader = firstRowCols.some(col => isNaN(parseFloat(col)));
             if(seemsLikeHeader) {
                return lines.length - 1 > 0 ? lines.length -1 : 0;
             }
        }
        return lines.length;
    }
    if (extension === 'json') {
      try {
        const data = JSON.parse(content);
        return Array.isArray(data) ? data.length : 1;
      } catch (e) { return 0; }
    }
    return 1;
};

interface AddDataFormProps {
    user: User;
    onDataSetAdded: (newData: Omit<ProjectDataSet, 'id' | 'userId'>) => void;
    onCancel: () => void;
}

const AddDataForm: React.FC<AddDataFormProps> = ({ user, onDataSetAdded, onCancel }) => {
  const [file, setFile] = useState<File | null>(null);
  const [author, setAuthor] = useState(user.fullName);
  const [source, setSource] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Vui lòng chọn một tệp dữ liệu.');
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
        // Read text for counting and upload file in parallel for efficiency
        const textContentPromise = readFileAsText(file);
        const fileUploadPromise = uploadFile(file);

        const [textContent, fileContentUrl] = await Promise.all([textContentPromise, fileUploadPromise]);
        
        const recordCount = countRecordsFromText(textContent, file.name.split('.').pop());

        const newDataSet: Omit<ProjectDataSet, 'id' | 'userId'> = {
            name: file.name,
            author,
            source,
            notes,
            recordCount,
            fileContent: fileContentUrl, // This is now the Vercel Blob URL
            creationDate: new Date().toLocaleDateString('vi-VN'),
        };

        onDataSetAdded(newDataSet);
        onCancel();
    } catch (err) {
        console.error('Failed to process and add data set:', err);
        setError(`Tải lên thất bại: ${(err as Error).message}`);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-2xl mx-auto border border-gray-700 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Thêm Bộ Dữ Liệu Mới</h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="file-upload-data" className="block text-sm font-medium text-gray-300">Tệp Dữ Liệu (*)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        <div className="flex text-sm text-gray-400">
                            <label htmlFor="file-upload-data" className="relative cursor-pointer bg-gray-700 rounded-md font-medium text-green-400 hover:text-green-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-green-500 px-2">
                                <span>Tải lên một tệp</span>
                                <input id="file-upload-data" name="file-upload-data" type="file" className="sr-only" onChange={handleFileChange} accept=".csv,.json,.txt" />
                            </label>
                            <p className="pl-1">hoặc kéo và thả</p>
                        </div>
                        {file && <p className="text-sm text-gray-200 mt-2">{file.name}</p>}
                        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
                    </div>
                </div>
            </div>
          <div>
            <label htmlFor="author-data" className="block text-sm font-medium text-gray-300">Tác giả</label>
            <input type="text" id="author-data" value={author} onChange={(e) => setAuthor(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
          </div>
           <div>
            <label htmlFor="source-data" className="block text-sm font-medium text-gray-300">Nguồn trích dẫn</label>
            <input type="text" id="source-data" value={source} onChange={(e) => setSource(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500" />
          </div>
           <div>
            <label htmlFor="notes-data" className="block text-sm font-medium text-gray-300">Ghi chú</label>
            <textarea id="notes-data" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500"></textarea>
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onCancel} className="bg-gray-600 text-gray-200 font-bold py-2 px-5 rounded-full hover:bg-gray-500 transition">Hủy</button>
            <button type="submit" disabled={isSubmitting} className="bg-green-500 text-black font-bold py-2 px-5 rounded-full hover:bg-green-400 transition transform hover:scale-105 disabled:bg-gray-500 disabled:scale-100">
              {isSubmitting ? 'Đang tải lên...' : 'Thêm Bộ Dữ Liệu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDataForm;