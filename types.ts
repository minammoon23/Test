
export enum RecommendationStatus {
  PENDING = '요청 중',
  COMPLETED = '완료',
  NO_RESPONSE = '미응답'
}

export enum UserRole {
  APPLICANT = '지원자',
  RECOMMENDER = '추천인',
  ADMIN = '인사위원회'
}

export interface Recommender {
  id: string;
  applicantId: string;
  name: string;
  email: string;
  department: string; // 소속 학과
  rank: string;       // 직위
  status: RecommendationStatus;
  submittedAt?: string;
  content?: string;
  fileName?: string;
  isRecommended?: boolean; // 추천 여부 (Yes/No)
  signature?: string;      // 서명 데이터
}

export interface Applicant {
  id: string;
  name: string;
  department: string;
  currentRank: string;
  targetRank: string;
  deadline: string;
  recommenders: Recommender[];
}
