
import { Applicant, RecommendationStatus } from './types';

export const MOCK_APPLICANTS: Applicant[] = [
  {
    id: 'app-001',
    name: '김철수',
    department: '컴퓨터공학과',
    currentRank: '부교수',
    targetRank: '정교수',
    deadline: '2025-12-31',
    recommenders: [
      {
        id: 'rec-101',
        applicantId: 'app-001',
        name: '이영희 교수',
        email: 'yh.lee@university.edu',
        department: 'A대학교 수학과',
        rank: '교수',
        status: RecommendationStatus.COMPLETED,
        submittedAt: '2024-05-15',
        content: '김철수 교수는 연구 업적이 탁월하며...',
      },
      {
        id: 'rec-102',
        applicantId: 'app-001',
        name: '박지성 교수',
        email: 'js.park@global.ac',
        department: 'B대학교 체육학과',
        rank: '부교수',
        status: RecommendationStatus.PENDING,
      }
    ]
  },
  {
    id: 'app-002',
    name: '최영희',
    department: '생명공학과',
    currentRank: '조교수(일반)',
    targetRank: '부교수',
    deadline: '2025-11-15',
    recommenders: [
      {
        id: 'rec-201',
        applicantId: 'app-002',
        name: '정명훈 박사',
        email: 'mh.jung@research.inst',
        department: 'C연구소 생명팀',
        rank: '수석연구원',
        status: RecommendationStatus.PENDING,
      }
    ]
  }
];

export const THEME_COLORS = {
  primary: '#1e3a8a', // Deep Blue
  secondary: '#334155', // Slate
  accent: '#f59e0b', // Amber
  bg: '#f8fafc',
};
