import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ProjectDashboard from './components/ProjectDashboard';
import DocumentManager from './components/DocumentManager';
import DataManager from './components/DataManager';
import AnalysisResults from './components/AnalysisResults';
import DocumentViewer from './components/DocumentViewer';
import Auth from './components/Auth';
import { TabOption } from './types';
import type { ProjectPlan, ProjectTask, ProjectDocument, ProjectDataSet, User } from './types';
import { usePersistentState } from './hooks/usePersistentState';
import { signOut, allowedUsers } from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = usePersistentState<User | null>('currentUser', null);
  const [projectPlan, setProjectPlan] = usePersistentState<ProjectPlan>('projectPlan', { tasks: [] });
  const [documents, setDocuments] = usePersistentState<ProjectDocument[]>('documents', []);
  const [dataSets, setDataSets] = usePersistentState<ProjectDataSet[]>('dataSets', []);
  const [analysisDocs, setAnalysisDocs] = usePersistentState<ProjectDocument[]>('analysisDocs', []);
  const [activeTab, setActiveTab] = useState<TabOption>(TabOption.DASHBOARD);
  const [viewingDocument, setViewingDocument] = useState<ProjectDocument | null>(null);
  
  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = async () => {
    await signOut();
    setUser(null);
    // You might want to clear project data on logout depending on requirements
    // setProjectPlan({ tasks: [] });
    // setDocuments([]);
  };

  if (!user) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  // Task Handlers
  const handleAddTask = (newTaskData: Partial<Omit<ProjectTask, 'id' | 'dependencies' | 'userId'>>) => {
     if (!newTaskData.name || !newTaskData.owner || !newTaskData.startDate || !newTaskData.endDate) {
        console.error("Incomplete task data received", newTaskData);
        return;
    }
    
    const createdTask: ProjectTask = {
        name: newTaskData.name,
        owner: newTaskData.owner,
        startDate: newTaskData.startDate,
        endDate: newTaskData.endDate,
        description: newTaskData.description || '',
        id: Date.now(),
        dependencies: [], 
        userId: user.id,
      };

    setProjectPlan(prevPlan => {
      const updatedTasks = [...prevPlan.tasks, createdTask].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
      return { tasks: updatedTasks };
    });
  };

  const handleUpdateTask = (updatedTask: ProjectTask) => {
    setProjectPlan(prevPlan => {
      const updatedTasks = prevPlan.tasks.map(task => 
        task.id === updatedTask.id ? updatedTask : task
      ).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
      return { tasks: updatedTasks };
    });
  };
  
  const handleDeleteTask = (id: number) => {
      if(window.confirm("Bạn có chắc chắn muốn xóa công việc này?")){
          setProjectPlan(prev => ({
              ...prev,
              tasks: prev.tasks.filter(task => task.id !== id)
          }));
      }
  };

  // Document Handlers
  const handleDocumentAdded = (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => {
     setDocuments(prev => [...prev, { ...newDoc, id: Date.now(), userId: user.id }].sort((a,b) => b.id - a.id));
  };
  
  const handleDeleteDocument = (id: number) => {
      if (window.confirm("Bạn có chắc chắn muốn xóa tài liệu này?")) {
        setDocuments(prev => prev.filter(doc => doc.id !== id));
      }
  };
  
  // Analysis Document Handlers
  const handleAnalysisDocumentAdded = (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => {
    setAnalysisDocs(prev => [...prev, { ...newDoc, id: Date.now(), userId: user.id }].sort((a,b) => b.id - a.id));
  };
  
  const handleDeleteAnalysisDocument = (id: number) => {
      if (window.confirm("Bạn có chắc chắn muốn xóa tài liệu kết quả này?")) {
        setAnalysisDocs(prev => prev.filter(doc => doc.id !== id));
      }
  };

  // Data Set Handlers
  const handleDataSetAdded = (newDataSet: Omit<ProjectDataSet, 'id' | 'userId'>) => {
    setDataSets(prev => [...prev, { ...newDataSet, id: Date.now(), userId: user.id }].sort((a,b) => b.id - a.id));
  };

  const handleDeleteDataSet = (id: number) => {
      if (window.confirm("Bạn có chắc chắn muốn xóa bộ dữ liệu này?")) {
          setDataSets(prev => prev.filter(ds => ds.id !== id));
      }
  };

  const renderContent = () => {
    switch (activeTab) {
      case TabOption.DASHBOARD:
        return <ProjectDashboard user={user} allUsers={allowedUsers} tasks={projectPlan.tasks} onAddTask={handleAddTask} onUpdateTask={handleUpdateTask} onDeleteTask={handleDeleteTask} />;
      case TabOption.DOCUMENTS:
        return <DocumentManager user={user} documents={documents} onDocumentAdded={handleDocumentAdded} onDeleteDocument={handleDeleteDocument} onViewDocument={setViewingDocument} />;
      case TabOption.DATA:
        return <DataManager user={user} dataSets={dataSets} onDataSetAdded={handleDataSetAdded} onDeleteDataSet={handleDeleteDataSet} />;
      case TabOption.ANALYSIS_RESULTS:
        return <AnalysisResults user={user} analysisDocs={analysisDocs} onDocumentAdded={handleAnalysisDocumentAdded} onDeleteDocument={handleDeleteAnalysisDocument} onViewDocument={setViewingDocument} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-black font-sans">
      {viewingDocument && (
        <DocumentViewer 
          document={viewingDocument} 
          onClose={() => setViewingDocument(null)} 
        />
      )}
      <Sidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-900/50 rounded-tl-lg">
          <div className="container mx-auto px-6 py-8">
            <h1 className="text-3xl font-bold text-white mb-6">{activeTab}</h1>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;