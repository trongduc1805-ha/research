
import React from 'react';
import { TabOption, User } from '../types';

interface SidebarProps {
  user: User;
  activeTab: TabOption;
  setActiveTab: (tab: TabOption) => void;
  onLogout: () => void;
}

const HomeIcon = () => (
    <svg className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
);
const DocsIcon = () => (
    <svg className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
);
const DataIcon = () => (
    <svg className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4M4 7l8 4.5 8-4.5" /></svg>
);
const ReportIcon = () => (
    <svg className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);
const LogoutIcon = () => (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

const getIcon = (tab: TabOption) => {
  switch (tab) {
    case TabOption.DASHBOARD: return <HomeIcon />;
    case TabOption.DOCUMENTS: return <DocsIcon />;
    case TabOption.DATA: return <DataIcon />;
    case TabOption.ANALYSIS_RESULTS: return <ReportIcon />;
    default: return null;
  }
};

const Sidebar: React.FC<SidebarProps> = ({ user, activeTab, setActiveTab, onLogout }) => {
  const tabOptions = Object.values(TabOption);

  return (
    <div className="w-64 bg-black text-gray-300 flex-shrink-0 flex flex-col">
      <div className="flex items-center h-20 px-6 border-b border-gray-800">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
        </svg>
        <h1 className="text-xl font-bold text-white ml-3">Research</h1>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-2">
          {tabOptions.map((tab) => (
            <a
                key={tab}
                href="#"
                onClick={(e) => { e.preventDefault(); setActiveTab(tab); }}
                className={`flex items-center px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-200 ease-in-out
                  ${activeTab === tab 
                    ? 'bg-gray-800 text-white' 
                    : 'text-gray-400 hover:bg-gray-900 hover:text-white'
                  } 
                `}
              >
                {getIcon(tab)}
                {tab}
            </a>
          ))}
      </nav>
      <div className="p-4 border-t border-gray-800">
          <div className="mb-4">
              <p className="text-sm font-semibold text-white truncate" title={user.fullName}>{user.fullName}</p>
              <p className="text-xs text-gray-400">@{user.username}</p>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-start px-4 py-2 text-sm font-semibold rounded-lg text-gray-400 hover:bg-gray-900 hover:text-white"
          >
            <LogoutIcon />
            <span className="ml-3">Đăng xuất</span>
          </button>
      </div>
    </div>
  );
};

export default Sidebar;