
import React, { useState } from 'react';
import { UserRole, Applicant, Recommender, RecommendationStatus } from './types';
import { MOCK_APPLICANTS } from './constants';
import RecommenderView from './views/RecommenderView';
import AdminDashboard from './views/AdminDashboard';
import Sidebar from './components/Sidebar';

const App: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.ADMIN);
  const [applicants, setApplicants] = useState<Applicant[]>(MOCK_APPLICANTS);
  
  // 추천인 시뮬레이션을 위한 현재 선택된 추천인 ID
  const [selectedRecommenderId, setSelectedRecommenderId] = useState<string>(
    MOCK_APPLICANTS[0]?.recommenders[1]?.id || ''
  );

  const handleUpdateRecommendation = (recId: string, content: string, isRecommended: boolean, signature: string, fileName?: string) => {
    setApplicants(prev => prev.map(app => ({
      ...app,
      recommenders: app.recommenders.map(rec => 
        rec.id === recId 
          ? { 
              ...rec, 
              status: RecommendationStatus.COMPLETED, 
              content, 
              isRecommended,
              signature,
              fileName, 
              submittedAt: new Date().toISOString().split('T')[0] 
            } 
          : rec
      )
    })));
  };

  const handleAddApplicant = (newApp: Omit<Applicant, 'id' | 'recommenders'>) => {
    const id = `app-${Math.random().toString(36).substr(2, 9)}`;
    setApplicants(prev => [
      ...prev,
      { ...newApp, id, recommenders: [] }
    ]);
  };

  const handleDeleteApplicant = (applicantId: string) => {
    const applicant = applicants.find(a => a.id === applicantId);
    if (!applicant) return;
    if (!confirm(`지원자 [${applicant.name}] 교수님의 모든 정보와 추천서 요청이 영구히 삭제됩니다. 계속하시겠습니까?`)) return;
    
    setApplicants(prev => prev.filter(a => a.id !== applicantId));
    
    if (applicant.recommenders.some(r => r.id === selectedRecommenderId)) {
      setSelectedRecommenderId('');
    }
  };

  const handleAddRecommender = (applicantId: string, newRec: Omit<Recommender, 'id' | 'status' | 'applicantId'>) => {
    setApplicants(prev => prev.map(app => {
      if (app.id !== applicantId) return app;
      const id = `rec-${Math.random().toString(36).substr(2, 9)}`;
      return {
        ...app,
        recommenders: [
          ...app.recommenders,
          { ...newRec, id, applicantId, status: RecommendationStatus.PENDING }
        ]
      };
    }));
  };

  const handleDeleteRecommender = (applicantId: string, recId: string) => {
    if (!confirm('정말 이 추천인 요청을 삭제하시겠습니까?')) return;
    setApplicants(prev => prev.map(app => {
      if (app.id !== applicantId) return app;
      return {
        ...app,
        recommenders: app.recommenders.filter(r => r.id !== recId)
      };
    }));
    
    if (selectedRecommenderId === recId) {
      setSelectedRecommenderId('');
    }
  };

  const handleSimulateRecommender = (recId: string) => {
    setSelectedRecommenderId(recId);
    setCurrentRole(UserRole.RECOMMENDER);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderView = () => {
    switch (currentRole) {
      case UserRole.RECOMMENDER:
        const allRecommenders = applicants.flatMap(a => a.recommenders);
        const currentRec = allRecommenders.find(r => r.id === selectedRecommenderId);
        
        if (!currentRec) {
          return (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-200 text-center">
              <p className="text-slate-500 mb-4">현재 선택된 시뮬레이션 추천인이 없거나 삭제되었습니다.</p>
              <button 
                onClick={() => setCurrentRole(UserRole.ADMIN)}
                className="text-blue-900 font-bold underline"
              >
                관리자 페이지로 이동하여 추천인을 선택하거나 생성하세요.
              </button>
            </div>
          );
        }

        const appForRec = applicants.find(a => a.id === currentRec.applicantId);
        if (!appForRec) return <div className="p-8 text-center text-slate-500">대상 지원자를 찾을 수 없습니다.</div>;

        return (
          <RecommenderView 
            recommender={currentRec} 
            applicant={appForRec} 
            onSubmit={handleUpdateRecommendation} 
          />
        );
      case UserRole.ADMIN:
      case UserRole.APPLICANT:
        return (
          <AdminDashboard 
            applicants={applicants} 
            onAddApplicant={handleAddApplicant}
            onDeleteApplicant={handleDeleteApplicant}
            onAddRecommender={handleAddRecommender}
            onDeleteRecommender={handleDeleteRecommender}
            onSimulateRecommender={handleSimulateRecommender}
          />
        );
      default:
        return <div className="p-8 text-center text-slate-500">페이지를 찾을 수 없습니다.</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar 
        currentRole={currentRole} 
        onRoleChange={setCurrentRole} 
      />
      <main className="flex-1 p-8 lg:ml-64 overflow-y-auto">
        <header className="mb-8 flex justify-between items-center border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
               <h1 className="text-2xl font-bold text-blue-900">AcademiaRank Pro</h1>
               <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-bold">MVP v1.0</span>
            </div>
            <p className="text-slate-500 text-sm">교수 직급 승진 추천서 종합 관리 시스템</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end mr-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full uppercase">
                {currentRole} Mode
              </span>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-900 flex items-center justify-center text-white font-bold shadow-lg">
              {currentRole === UserRole.RECOMMENDER ? 'R' : 'M'}
            </div>
          </div>
        </header>
        
        <div className="max-w-6xl mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
