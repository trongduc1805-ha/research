
import React, { useState } from 'react';
import type { ProjectDataSet, User } from '../types';
import AddDataForm from './AddDataForm';

interface DataManagerProps {
    user: User;
    dataSets: ProjectDataSet[];
    onDataSetAdded: (newData: Omit<ProjectDataSet, 'id' | 'userId'>) => void;
    onDeleteDataSet: (id: number) => void;
}

const DataManager: React.FC<DataManagerProps> = ({ user, dataSets, onDataSetAdded, onDeleteDataSet }) => {
    const [isAddingData, setIsAddingData] = useState(false);

    return (
        <div>
            {isAddingData && (
                <AddDataForm 
                    user={user}
                    onDataSetAdded={onDataSetAdded}
                    onCancel={() => setIsAddingData(false)}
                />
            )}
             <div className="flex justify-end items-center mb-6">
                <button onClick={() => setIsAddingData(true)} className="bg-green-500 text-black font-bold py-3 px-6 rounded-full shadow-lg hover:bg-green-400 transition transform hover:scale-105">
                    Tải Lên Bộ Dữ Liệu
                </button>
            </div>
            {dataSets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dataSets.map(data => (
                        <div key={data.id} className="bg-gray-800 p-5 rounded-lg group hover:bg-gray-700/80 transition-all relative border border-gray-700">
                            <button onClick={() => onDeleteDataSet(data.id)} className="absolute top-3 right-3 text-gray-500 hover:text-red-500 p-1 rounded-full hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                                </svg>
                            </button>
                            <h3 className="font-semibold text-lg text-white pr-8 truncate" title={data.name}>{data.name}</h3>
                            <p className="text-sm text-gray-400 mt-1 truncate" title={data.author}>{data.author || 'Không có tác giả'}</p>
                            <p className="text-sm text-gray-500 mt-2 mb-3 h-10 overflow-hidden">{data.notes || 'Không có ghi chú'}</p>
                            <div className="border-t border-gray-700 pt-3 flex justify-between items-center text-sm text-gray-400">
                                <span>Tạo ngày: {data.creationDate}</span>
                                <span className="font-medium text-gray-200">{data.recordCount.toLocaleString('vi-VN')} bản ghi</span>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                 <div className="text-center bg-gray-800/50 border-2 border-dashed border-gray-700 p-12 rounded-xl">
                    <svg className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h4a2 2 0 002-2V7a2 2 0 00-2-2h-4a2 2 0 00-2 2z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                    </svg>
                    <p className="mt-4 font-semibold text-gray-400">Không có bộ dữ liệu nào</p>
                    <p className="text-sm mt-1 text-gray-500">Tải lên tệp CSV, JSON hoặc TXT để bắt đầu.</p>
                </div>
            )}
        </div>
    );
};

export default DataManager;