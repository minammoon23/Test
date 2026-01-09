
import React from 'react';
import { Applicant, RecommendationStatus } from '../types';

interface ApplicantDashboardProps {
  applicant: Applicant;
}

const ApplicantDashboard: React.FC<ApplicantDashboardProps> = ({ applicant }) => {
  const calculateDDay = (deadline: string) => {
    const today = new Date();
    const target = new Date(deadline);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const dDay = calculateDDay(applicant.deadline);

  return (
    <div className="space-y-6">
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">{applicant.name} 교수님</h2>
          <p className="text-slate-500">{applicant.department} | {applicant.currentRank} → {applicant.targetRank} 승진 지원</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-slate-500">제출 마감일</p>
            <p className="font-semibold">{applicant.deadline}</p>
          </div>
          <div className={`px-4 py-2 rounded-lg font-bold text-xl ${dDay < 7 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-700'}`}>
            D-{dDay}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="전체 요청" value={applicant.recommenders.length} color="blue" />
        <StatCard title="완료" value={applicant.recommenders.filter(r => r.status === RecommendationStatus.COMPLETED).length} color="green" />
        <StatCard title="미응답" value={applicant.recommenders.filter(r => r.status === RecommendationStatus.PENDING).length} color="amber" />
      </div>

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-700">추천인 현황</h3>
          <div className="text-xs text-slate-400 italic">※ 추천인 추가 및 관리는 인사위원회를 통해 진행됩니다.</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-medium">
              <tr>
                <th className="px-6 py-3">성명</th>
                <th className="px-6 py-3">소속</th>
                <th className="px-6 py-3">상태</th>
                <th className="px-6 py-3">최종 확인</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applicant.recommenders.map(rec => (
                <tr key={rec.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-medium text-slate-800">{rec.name}</td>
                  {/* Fixed: Changed rec.institution to rec.department as per Recommender interface in types.ts */}
                  <td className="px-6 py-4 text-slate-600">{rec.department}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      rec.status === RecommendationStatus.COMPLETED ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {rec.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{rec.submittedAt || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
        <div className="flex gap-3">
          <span className="text-blue-600">ℹ️</span>
          <p className="text-sm text-blue-800">
            <strong>보안 공지:</strong> 추천서의 세부 내용은 블라인드 처리되어 지원자가 직접 열람할 수 없습니다. 
            취합이 완료되면 인사위원회로 자동 전송됩니다.
          </p>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; color: 'blue' | 'green' | 'amber' }> = ({ title, value, color }) => {
  const colors = {
    blue: 'border-blue-200 text-blue-700 bg-blue-50',
    green: 'border-green-200 text-green-700 bg-green-50',
    amber: 'border-amber-200 text-amber-700 bg-amber-50'
  };
  return (
    <div className={`p-6 rounded-xl border ${colors[color]} shadow-sm`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
};

export default ApplicantDashboard;
