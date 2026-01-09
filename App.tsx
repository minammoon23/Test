
import React, { useState } from 'react';
import { UserRole, Applicant, Recommender, RecommendationStatus } from './types';
import { MOCK_APPLICANTS } from './constants';
import RecommenderView from './views/RecommenderView';
import AdminDashboard from './views/AdminDashboard';
import Sidebar from './components/Sidebar';

const App: React.FC = () => {
  // Set ADMIN as default since Applicant Dashboard is removed
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.ADMIN);
  const [applicants, setApplicants] = useState<Applicant[]>(MOCK_APPLICANTS);
  
  // For demo: picking a specific recommender context
  const [selectedRecommenderId, setSelectedRecommenderId] = useState<string>(MOCK_APPLICANTS[0].recommenders[1].id);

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
  };

  const renderView = () => {
    switch (currentRole) {
      case UserRole.RECOMMENDER:
        const currentRec = applicants
          .flatMap(a => a.recommenders)
          .find(r => r.id === selectedRecommenderId)!;
        const appForRec = applicants.find(a => a.id === currentRec.applicantId)!;
        return (
          <RecommenderView 
            recommender={currentRec} 
            applicant={appForRec} 
            onSubmit={handleUpdateRecommendation} 
          />
        );
      case UserRole.ADMIN:
      case UserRole.APPLICANT: // Fallback to admin if applicant view is somehow triggered
        return (
          <AdminDashboard 
            applicants={applicants} 
            onAddApplicant={handleAddApplicant}
            onDeleteApplicant={handleDeleteApplicant}
            onAddRecommender={handleAddRecommender}
            onDeleteRecommender={handleDeleteRecommender}
          />
        );
      default:
        return <div>페이지를 찾을 수 없습니다.</div>;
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
            <h1 className="text-2xl font-bold text-blue-900">AcademiaRank Pro</h1>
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
