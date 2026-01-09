
import React, { useState } from 'react';
import { Recommender, Applicant, RecommendationStatus } from '../types';

interface RecommenderViewProps {
  recommender: Recommender;
  applicant: Applicant;
  onSubmit: (id: string, content: string, isRecommended: boolean, signature: string, fileName?: string) => void;
}

const RecommenderView: React.FC<RecommenderViewProps> = ({ recommender, applicant, onSubmit }) => {
  const [method, setMethod] = useState<'text' | 'file'>('text');
  const [content, setContent] = useState('');
  const [verdict, setVerdict] = useState<'yes' | 'no' | null>(null);
  const [signature, setSignature] = useState('');
  const [fileName, setFileName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(recommender.status === RecommendationStatus.COMPLETED);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verdict === null) {
      alert('승진 추천 여부를 선택해 주십시오.');
      return;
    }
    if (!signature.trim()) {
      alert('서명을 입력해 주십시오.');
      return;
    }
    if (confirm('최종 제출하시겠습니까? 제출 후에는 수정할 수 없습니다.')) {
      onSubmit(recommender.id, method === 'text' ? content : 'Attached File', verdict === 'yes', signature, fileName);
      setIsSubmitted(true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-12 rounded-2xl shadow-lg text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">✓</div>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">추천서 제출 완료</h2>
        <p className="text-slate-600 mb-8 leading-relaxed">
          {applicant.name} 교수님의 승진 추천서가 성공적으로 접수되었습니다.<br />
          귀중한 의견을 주셔서 감사합니다.
        </p>
        <div className="text-sm text-slate-400 border-t pt-6">
          보안 정책에 따라 이 링크는 더 이상 유효하지 않습니다.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-8 rounded-2xl shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <span className="inline-block px-3 py-1 bg-blue-800 text-xs font-semibold rounded mb-3 border border-blue-700">추천인 전용 페이지</span>
          <h2 className="text-3xl font-bold mb-2">교수 승진 추천서 작성</h2>
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm opacity-90">
            <p>피추천인: <span className="font-bold underline">{applicant.name} 교수</span></p>
            <p>소속: {applicant.department}</p>
            <p>지원직급: {applicant.targetRank}</p>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10 text-[120px] font-black -mr-4 -mb-8 pointer-events-none select-none">
          CONFIDENTIAL
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex border-b mb-8">
          <button 
            type="button"
            className={`px-6 py-4 font-bold transition flex items-center gap-2 ${method === 'text' ? 'border-b-4 border-blue-900 text-blue-900' : 'text-slate-400 hover:text-slate-600'}`}
            onClick={() => setMethod('text')}
          >
            <span className="text-lg">✍️</span> 직접 서술형 작성
          </button>
          <button 
            type="button"
            className={`px-6 py-4 font-bold transition flex items-center gap-2 ${method === 'file' ? 'border-b-4 border-blue-900 text-blue-900' : 'text-slate-400 hover:text-slate-600'}`}
            onClick={() => setMethod('file')}
          >
            <span className="text-lg">📁</span> PDF 파일 업로드
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {method === 'text' ? (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">종합 추천 의견 (필수)</label>
              <textarea 
                className="w-full h-80 p-5 border-2 border-slate-100 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-900 focus:outline-none bg-slate-50 transition-all leading-relaxed"
                placeholder="피추천인의 학문적 업적, 교육 철학, 교내외 기여도 등을 바탕으로 추천 의견을 자유롭게 기술해 주십시오."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              ></textarea>
            </div>
          ) : (
            <div className="group border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center bg-slate-50 hover:bg-white hover:border-blue-400 transition-all cursor-pointer">
              <input 
                type="file" 
                className="hidden" 
                id="pdf-upload" 
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
              />
              <label htmlFor="pdf-upload" className="cursor-pointer block">
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">📄</div>
                <p className="text-xl font-bold text-slate-700 mb-2">
                  {fileName || '파일을 선택하거나 이 곳으로 끌어다 놓으세요'}
                </p>
                <p className="text-sm text-slate-400">PDF, DOCX 형식 (최대 20MB)</p>
              </label>
            </div>
          )}

          <div className="border-t border-slate-100 pt-8 mt-12">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <span className="w-1 h-6 bg-blue-900 rounded-full"></span>
              최종 확인 및 서명
            </h3>
            
            <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100 space-y-8">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-4">피추천인의 승진 임용 추천 여부</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setVerdict('yes')}
                    className={`p-4 rounded-xl border-2 font-bold transition-all flex items-center justify-center gap-2 ${
                      verdict === 'yes' 
                        ? 'bg-blue-900 border-blue-900 text-white shadow-lg scale-105' 
                        : 'bg-white border-slate-200 text-slate-500 hover:border-blue-200'
                    }`}
                  >
                    <span>👍</span> 적극 추천
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerdict('no')}
                    className={`p-4 rounded-xl border-2 font-bold transition-all flex items-center justify-center gap-2 ${
                      verdict === 'no' 
                        ? 'bg-red-700 border-red-700 text-white shadow-lg scale-105' 
                        : 'bg-white border-slate-200 text-slate-500 hover:border-red-100'
                    }`}
                  >
                    <span>✋</span> 추천 보류
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">추천인 성명 (디지털 서명)</label>
                  <input 
                    type="text"
                    className="w-full p-4 border-2 border-slate-200 rounded-lg focus:border-blue-900 focus:outline-none font-serif text-xl bg-white"
                    placeholder="성명을 입력하십시오"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                  />
                  <p className="text-[10px] text-slate-400 mt-2 italic">※ 입력하신 성명은 전자서명법에 의거하여 본인의 서명과 동일한 효력을 가집니다.</p>
                </div>
                <div className="text-right text-sm text-slate-500 pb-2">
                  작성일자: {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-8">
            <button 
              type="submit"
              className={`w-full md:w-auto px-12 py-4 rounded-xl font-black text-lg shadow-xl transition-all active:scale-95 ${
                (method === 'text' ? content : fileName) && verdict !== null && signature
                ? 'bg-blue-900 text-white hover:bg-blue-800 hover:-translate-y-1'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
              disabled={!(method === 'text' ? content : fileName) || verdict === null || !signature}
            >
              추천서 최종 제출하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecommenderView;
