
import React, { useState } from 'react';
import { Applicant, RecommendationStatus, Recommender } from '../types';

interface AdminDashboardProps {
  applicants: Applicant[];
  onAddApplicant: (app: Omit<Applicant, 'id' | 'recommenders'>) => void;
  onDeleteApplicant: (id: string) => void;
  onAddRecommender: (applicantId: string, rec: Omit<Recommender, 'id' | 'status' | 'applicantId'>) => void;
  onDeleteRecommender: (applicantId: string, recId: string) => void;
  onSimulateRecommender: (recId: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  applicants, 
  onAddApplicant,
  onDeleteApplicant,
  onAddRecommender, 
  onDeleteRecommender,
  onSimulateRecommender
}) => {
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);
  const [showAddRecModal, setShowAddRecModal] = useState<string | null>(null);
  const [showAddAppModal, setShowAddAppModal] = useState(false);
  const [selectedRecDetail, setSelectedRecDetail] = useState<Recommender | null>(null);
  
  const [newRecForm, setNewRecForm] = useState({
    name: '',
    email: '',
    department: '',
    rank: ''
  });

  const [newAppForm, setNewAppForm] = useState({
    name: '',
    department: '',
    currentRank: '',
    targetRank: '',
    deadline: new Date().toISOString().split('T')[0]
  });

  const toggleExpand = (id: string) => {
    setExpandedAppId(expandedAppId === id ? null : id);
  };

  const handleCopyLink = (recId: string) => {
    // 실제 환경에서는 도메인이 붙은 고유 URL이 생성됩니다.
    const link = `${window.location.origin}/recommend/${recId}`;
    navigator.clipboard.writeText(link);
    alert('추천서 작성 고유 링크가 클립보드에 복사되었습니다.\n이 링크는 추천인에게 발송되는 전용 URL입니다.');
  };

  const simulateEmailSend = (email: string, name: string) => {
    console.log(`Sending automated invitation email to: ${email}`);
    alert(`[자동 시스템 알림]\n\n${name}님(${email})에게 추천서 작성 요청 메일과 고유 링크가 발송되었습니다.`);
  };

  const submitAddRec = (e: React.FormEvent) => {
    e.preventDefault();
    if (showAddRecModal) {
      onAddRecommender(showAddRecModal, newRecForm);
      simulateEmailSend(newRecForm.email, newRecForm.name);
      setShowAddRecModal(null);
      setNewRecForm({ name: '', email: '', department: '', rank: '' });
    }
  };

  const submitAddApp = (e: React.FormEvent) => {
    e.preventDefault();
    onAddApplicant(newAppForm);
    setShowAddAppModal(false);
    setNewAppForm({
      name: '',
      department: '',
      currentRank: '',
      targetRank: '',
      deadline: new Date().toISOString().split('T')[0]
    });
  };

  const handleDownloadExcel = () => {
    if (applicants.length === 0) {
      alert('다운로드할 데이터가 없습니다.');
      return;
    }

    const headers = [
      '지원자 성명', '지원자 소속', '현재 직위', '대상 직위', '마감일',
      '추천인 성명', '추천인 소속', '추천인 직위', '이메일', '상태', 
      '추천 여부', '제출일', '추천 내용', '서명'
    ];

    const rows = applicants.flatMap(app => {
      if (app.recommenders.length === 0) {
        return [[
          app.name, app.department, app.currentRank, app.targetRank, app.deadline,
          '(없음)', '-', '-', '-', '-', '-', '-', '-', '-'
        ]];
      }
      return app.recommenders.map(rec => [
        app.name, app.department, app.currentRank, app.targetRank, app.deadline,
        rec.name, rec.department, rec.rank, rec.email, rec.status,
        rec.status === RecommendationStatus.COMPLETED ? (rec.isRecommended ? '적극 추천' : '추천 보류') : '-',
        rec.submittedAt || '-',
        (rec.content || '-').replace(/\n/g, ' '),
        rec.signature || '-'
      ]);
    });

    const csvContent = [
      '\uFEFF' + headers.join(','), 
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileName = `추천서_종합_현황_${new Date().toISOString().split('T')[0]}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">승진 심사 관리 (인사위원회)</h2>
          <p className="text-sm text-slate-500 mt-1">지원자 등록, 추천인 관리 및 전체 현황을 한눈에 파악합니다.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddAppModal(true)}
            className="bg-blue-900 text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-800 transition shadow-lg flex items-center gap-2"
          >
            <span>👤</span> 신규 지원자 등록
          </button>
          <button 
            onClick={handleDownloadExcel}
            className="bg-white border border-blue-900 text-blue-900 px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-50 transition shadow-sm flex items-center gap-2"
          >
            <span>📊</span> 엑셀 다운로드
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard label="전체 지원자" value={applicants.length} icon="👨‍🎓" />
        <MetricCard label="추천 완료 건" value={applicants.reduce((acc, app) => acc + app.recommenders.filter(r => r.status === RecommendationStatus.COMPLETED).length, 0)} icon="📩" />
        <MetricCard label="진행 중인 요청" value={applicants.reduce((acc, app) => acc + app.recommenders.filter(r => r.status === RecommendationStatus.PENDING).length, 0)} icon="🔄" />
        <MetricCard label="평균 기한" value="D-18" icon="⏳" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 text-lg">심사 대상 지원자 목록</h3>
          <div className="text-xs text-slate-400">행을 클릭하여 추천인을 관리하세요.</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">성명 / 소속</th>
                <th className="px-6 py-4">승진 경로</th>
                <th className="px-6 py-4">추천서 현황</th>
                <th className="px-6 py-4">진행률</th>
                <th className="px-6 py-4 text-right">상세/삭제</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applicants.map(app => {
                const completedCount = app.recommenders.filter(r => r.status === RecommendationStatus.COMPLETED).length;
                const totalCount = app.recommenders.length;
                const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
                const isExpanded = expandedAppId === app.id;

                return (
                  <React.Fragment key={app.id}>
                    <tr 
                      className={`hover:bg-blue-50/50 transition-colors cursor-pointer ${isExpanded ? 'bg-blue-50/20 border-l-4 border-blue-900 shadow-inner' : ''}`}
                      onClick={() => toggleExpand(app.id)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 border border-slate-200 group-hover:bg-blue-100">
                            {app.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{app.name}</div>
                            <div className="text-xs text-slate-500">{app.department}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-semibold text-slate-600">
                          {app.currentRank} <span className="mx-1 text-slate-300">→</span> {app.targetRank}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">접수 마감: {app.deadline}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-slate-700">{completedCount}</span>
                        <span className="text-slate-400 text-xs"> / {totalCount}</span>
                      </td>
                      <td className="px-6 py-4 w-40">
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-700 ${percentage === 100 ? 'bg-green-500' : 'bg-blue-600'}`} 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); toggleExpand(app.id); }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                              isExpanded ? 'bg-blue-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {isExpanded ? '닫기' : '추천인 관리'}
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); onDeleteApplicant(app.id); }}
                            className="p-1.5 bg-white border border-red-100 text-red-500 hover:bg-red-50 hover:border-red-200 rounded-lg transition-all shadow-sm"
                            title="지원자 정보 삭제"
                          >
                            <span className="text-sm">🗑️</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                    
                    {isExpanded && (
                      <tr>
                        <td colSpan={5} className="px-6 py-0 border-none bg-slate-50/40">
                          <div className="p-6 pb-8 animate-fadeIn">
                            <div className="flex justify-between items-center mb-6">
                              <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <span className="text-blue-900">📂</span> {app.name} 교수의 추천인 목록
                              </h4>
                              <button 
                                onClick={(e) => { e.stopPropagation(); setShowAddRecModal(app.id); }}
                                className="bg-blue-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-800 transition flex items-center gap-1 shadow-sm"
                              >
                                <span>➕</span> 추천인 신규 추가
                              </button>
                            </div>

                            {app.recommenders.length === 0 ? (
                              <div className="text-center py-12 bg-white border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-sm">
                                <p className="mb-2 font-medium">아직 등록된 추천인이 없습니다.</p>
                                <p className="text-xs">상단의 '추천인 추가' 버튼을 눌러 요청을 생성하세요.</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {app.recommenders.map(rec => (
                                  <div key={rec.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col group relative overflow-hidden transition-all hover:shadow-md">
                                    <div className="flex justify-between items-start mb-4">
                                      <div className="flex-1 pr-2">
                                        <div className="flex justify-between items-start">
                                          <p className="font-bold text-slate-800 text-base leading-tight">{rec.name}</p>
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); onDeleteRecommender(app.id, rec.id); }}
                                            className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                            title="추천인 삭제"
                                          >
                                            <span className="text-sm">🗑️</span>
                                          </button>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-1">{rec.department} | {rec.rank}</p>
                                      </div>
                                    </div>
                                    
                                    <div className="flex flex-col gap-2 mt-2">
                                      <div className="flex justify-between items-center mb-2">
                                        <StatusBadge status={rec.status} />
                                      </div>
                                      
                                      {rec.status === RecommendationStatus.COMPLETED ? (
                                        <div className="bg-blue-50/50 p-3 rounded-xl space-y-2 border border-blue-100">
                                          <div className="flex justify-between text-[11px]">
                                            <span className="text-slate-500">제출일</span>
                                            <span className="font-semibold text-slate-800">{rec.submittedAt}</span>
                                          </div>
                                          <div className="flex justify-between text-[11px]">
                                            <span className="text-slate-500">추천의견</span>
                                            <span className={`font-black ${rec.isRecommended ? 'text-blue-600' : 'text-red-500'}`}>
                                              {rec.isRecommended ? '적극 추천' : '추천 보류'}
                                            </span>
                                          </div>
                                          <div className="grid grid-cols-2 gap-2 mt-1">
                                            <button 
                                              onClick={() => setSelectedRecDetail(rec)}
                                              className="py-1.5 bg-white border border-blue-200 text-blue-900 text-[10px] font-bold rounded-lg hover:bg-blue-100 transition shadow-sm"
                                            >
                                              내용 확인
                                            </button>
                                            <button 
                                              onClick={() => onSimulateRecommender(rec.id)}
                                              className="py-1.5 bg-blue-900 text-white text-[10px] font-bold rounded-lg hover:bg-blue-800 transition shadow-sm"
                                            >
                                              작성 완료폼 확인
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="space-y-2">
                                          <button 
                                            onClick={() => onSimulateRecommender(rec.id)}
                                            className="w-full py-2.5 bg-blue-900 text-white text-xs font-bold rounded-lg hover:bg-blue-800 transition flex items-center justify-center gap-2 shadow-sm border border-blue-950"
                                          >
                                            <span>✍️</span> 작성 페이지 체험
                                          </button>
                                          <div className="grid grid-cols-2 gap-2">
                                             <button 
                                              onClick={() => handleCopyLink(rec.id)}
                                              className="py-2.5 bg-blue-50 text-blue-700 text-[11px] font-bold rounded-lg hover:bg-blue-100 transition border border-blue-100"
                                            >
                                              링크 복사
                                            </button>
                                            <button 
                                              onClick={() => simulateEmailSend(rec.email, rec.name)}
                                              className="py-2.5 border border-slate-200 text-slate-600 text-[11px] font-bold rounded-lg hover:bg-slate-50 transition"
                                            >
                                              메일 재발송
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {applicants.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-24 text-center text-slate-400">
                    <p className="text-xl mb-3">📂</p>
                    <p className="text-lg font-medium mb-2">등록된 지원자가 없습니다.</p>
                    <button 
                      onClick={() => setShowAddAppModal(true)}
                      className="text-blue-700 underline font-bold hover:text-blue-900 transition"
                    >
                      첫 번째 지원자를 등록해 보세요.
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendation Detail Modal */}
      {selectedRecDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-scaleIn">
            <div className="p-6 border-b border-slate-100 bg-blue-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg">교수 승진 추천서 상세 내역</h3>
                <p className="text-xs opacity-70">추천인: {selectedRecDetail.name} ({selectedRecDetail.department})</p>
              </div>
              <button 
                onClick={() => setSelectedRecDetail(null)}
                className="text-white/60 hover:text-white transition"
              >
                ✕ 닫기
              </button>
            </div>
            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">추천 의견</h4>
                <div className="p-5 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 leading-relaxed whitespace-pre-wrap font-serif italic text-lg">
                  {selectedRecDetail.content || '서술된 내용이 없습니다.'}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">승진 추천 여부</h4>
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold ${
                    selectedRecDetail.isRecommended ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {selectedRecDetail.isRecommended ? '✅ 적극 추천' : '❌ 추천 보류'}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">전자 서명</h4>
                  <p className="font-serif text-xl border-b-2 border-slate-200 inline-block px-2">
                    {selectedRecDetail.signature || '(서명 없음)'}
                  </p>
                </div>
              </div>

              {selectedRecDetail.fileName && (
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">첨부 문서</h4>
                  <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg w-full">
                    <span className="text-2xl">📄</span>
                    <span className="text-sm font-medium text-slate-600">{selectedRecDetail.fileName}</span>
                    <button className="ml-auto text-blue-700 text-xs font-bold hover:underline">다운로드</button>
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setSelectedRecDetail(null)}
                className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-100 transition"
              >
                확인 완료
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Applicant Modal */}
      {showAddAppModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleIn">
            <div className="p-6 border-b border-slate-100 bg-blue-900 text-white">
              <h3 className="font-bold text-lg">신규 승진 지원자 등록</h3>
              <p className="text-xs opacity-70">심사 대상 교수님의 기본 정보를 입력하십시오.</p>
            </div>
            <form onSubmit={submitAddApp} className="p-8 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">지원자 성명</label>
                  <input 
                    type="text" required
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none bg-slate-50 text-slate-900 font-medium"
                    placeholder="성명"
                    value={newAppForm.name}
                    onChange={e => setNewAppForm({...newAppForm, name: e.target.value})}
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">소속 학과</label>
                  <input 
                    type="text" required
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none bg-slate-50 text-slate-900 font-medium"
                    placeholder="예: 경영학과"
                    value={newAppForm.department}
                    onChange={e => setNewAppForm({...newAppForm, department: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">현재 직위</label>
                  <select 
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none bg-slate-50 text-slate-900 font-medium"
                    value={newAppForm.currentRank}
                    onChange={e => setNewAppForm({...newAppForm, currentRank: e.target.value})}
                    required
                  >
                    <option value="">직위 선택</option>
                    <option value="조교수(일반)">조교수(일반)</option>
                    <option value="조교수(전임)">조교수(전임)</option>
                    <option value="부교수">부교수</option>
                  </select>
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">승진 대상 직위</label>
                  <select 
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none bg-slate-50 text-slate-900 font-medium"
                    value={newAppForm.targetRank}
                    onChange={e => setNewAppForm({...newAppForm, targetRank: e.target.value})}
                    required
                  >
                    <option value="">직위 선택</option>
                    <option value="조교수(전임)">조교수(전임)</option>
                    <option value="부교수">부교수</option>
                    <option value="정교수">정교수</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">추천서 접수 마감 기한</label>
                <input 
                  type="date" required
                  className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none bg-slate-50 text-slate-900 font-medium"
                  value={newAppForm.deadline}
                  onChange={e => setNewAppForm({...newAppForm, deadline: e.target.value})}
                />
              </div>

              <div className="flex gap-3 pt-6">
                <button 
                  type="button" 
                  onClick={() => setShowAddAppModal(false)}
                  className="flex-1 py-3.5 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition"
                >
                  취소
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3.5 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 shadow-lg transition"
                >
                  지원자 등록 완료
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Recommender Modal */}
      {showAddRecModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scaleIn">
            <div className="p-6 border-b border-slate-100 bg-blue-900 text-white">
              <h3 className="font-bold text-lg">추천인 추가 및 요청</h3>
              <p className="text-xs opacity-70">정보 입력 후 발송 시, 추천서 작성 링크가 메일로 즉시 발송됩니다.</p>
            </div>
            <form onSubmit={submitAddRec} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">추천인 성명</label>
                <input 
                  type="text" required
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-slate-900 font-medium bg-slate-50"
                  placeholder="예: 홍길동"
                  value={newRecForm.name}
                  onChange={e => setNewRecForm({...newRecForm, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">소속 학과</label>
                  <input 
                    type="text" required
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-slate-900 font-medium bg-slate-50"
                    placeholder="예: 한국대학교 IT학부"
                    value={newRecForm.department}
                    onChange={e => setNewRecForm({...newRecForm, department: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">직위</label>
                  <input 
                    type="text" required
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-slate-900 font-medium bg-slate-50"
                    placeholder="예: 교수"
                    value={newRecForm.rank}
                    onChange={e => setNewRecForm({...newRecForm, rank: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">이메일 주소</label>
                <input 
                  type="email" required
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-slate-900 font-medium bg-slate-50"
                  placeholder="name@university.ac.kr"
                  value={newRecForm.email}
                  onChange={e => setNewRecForm({...newRecForm, email: e.target.value})}
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddRecModal(null)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition"
                >
                  닫기
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 shadow-lg transition flex items-center justify-center gap-2"
                >
                  <span>🚀</span> 요청 발송
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string | number; icon: string }> = ({ label, value, icon }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-transform hover:-translate-y-1">
    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl shadow-inner">
      {icon}
    </div>
    <div>
      <p className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">{label}</p>
      <p className="text-2xl font-black text-slate-800">{value}</p>
    </div>
  </div>
);

const StatusBadge: React.FC<{ status: RecommendationStatus }> = ({ status }) => {
  const styles = {
    [RecommendationStatus.COMPLETED]: 'bg-green-100 text-green-700 border-green-200',
    [RecommendationStatus.PENDING]: 'bg-amber-100 text-amber-700 border-amber-200',
    [RecommendationStatus.NO_RESPONSE]: 'bg-slate-100 text-slate-400 border-slate-200',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border shadow-sm ${styles[status]}`}>
      {status}
    </span>
  );
};

export default AdminDashboard;
