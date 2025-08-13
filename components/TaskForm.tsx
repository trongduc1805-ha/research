import React, { useState, useEffect } from 'react';
import type { ProjectTask, User } from '../types';

interface TaskFormProps {
  user: User;
  allUsers: User[];
  taskToEdit?: ProjectTask | null;
  onSubmit: (task: Omit<ProjectTask, 'dependencies'>) => void;
  onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ user, allUsers, taskToEdit, onSubmit, onCancel }) => {
  const [name, setName] = useState('');
  const [owner, setOwner] = useState(user.fullName);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');

  const isEditMode = taskToEdit != null;

  useEffect(() => {
    if (isEditMode) {
      setName(taskToEdit.name);
      setOwner(taskToEdit.owner);
      setStartDate(taskToEdit.startDate);
      setEndDate(taskToEdit.endDate);
      setDescription(taskToEdit.description);
    } else {
        // Reset form for "add" mode
        setName('');
        setOwner(user.fullName);
        setStartDate('');
        setEndDate('');
        setDescription('');
    }
  }, [taskToEdit, isEditMode, user.fullName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !owner || !startDate || !endDate) {
      alert('Vui lòng điền đầy đủ các trường bắt buộc (Tên, Người phụ trách, Ngày bắt đầu, Ngày kết thúc).');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
        alert('Ngày bắt đầu không được sau ngày kết thúc.');
        return;
    }
    
    const taskData = {
        id: isEditMode ? taskToEdit.id : Date.now(),
        name, 
        owner, 
        startDate, 
        endDate, 
        description,
        userId: user.id
    };
    
    onSubmit(taskData);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex justify-center items-center p-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-lg mx-auto border border-gray-700">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">{isEditMode ? 'Chỉnh Sửa Công Việc' : 'Thêm Công Việc Mới'}</h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300">Tên công việc</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
              required
            />
          </div>
          <div>
            <label htmlFor="owner" className="block text-sm font-medium text-gray-300">Người phụ trách</label>
            <select
                id="owner"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
                required
            >
                {allUsers.map(u => (
                    <option key={u.id} value={u.fullName}>
                        {u.fullName}
                    </option>
                ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-300">Ngày bắt đầu</label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
                required
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-300">Ngày kết thúc</label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-300">Mô tả</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
            ></textarea>
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onCancel} className="bg-gray-600 text-gray-200 font-bold py-2 px-5 rounded-full hover:bg-gray-500 transition">Hủy</button>
            <button type="submit" className="bg-green-500 text-black font-bold py-2 px-5 rounded-full hover:bg-green-400 transition transform hover:scale-105">
                {isEditMode ? 'Lưu Thay Đổi' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;