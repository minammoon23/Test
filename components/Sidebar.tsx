
import React from 'react';
import { UserRole } from '../types';

interface SidebarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentRole, onRoleChange }) => {
  const menuItems = [
    { role: UserRole.ADMIN, icon: 'shield', label: '인사위원회(관리자)' },
    { role: UserRole.RECOMMENDER, icon: 'edit', label: '추천인 전용 페이지 (시뮬레이션)' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-blue-950 text-white hidden lg:flex flex-col shadow-xl z-10">
      <div className="p-6 border-b border-blue-900">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center font-black">A</div>
          <span className="text-xl font-bold tracking-tight">AR Pro</span>
        </div>
      </div>
      
      <nav className="flex-1 py-6 px-4 space-y-2">
        <div className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-4 px-2">시스템 메뉴</div>
        {menuItems.map((item) => (
          <button
            key={item.role}
            onClick={() => onRoleChange(item.role)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
              currentRole === item.role 
                ? 'bg-blue-800 text-white shadow-md' 
                : 'text-blue-200 hover:bg-blue-900 hover:text-white'
            }`}
          >
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 bg-blue-900/50">
        <div className="text-xs text-blue-300 mb-2">시스템 상태</div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
          <span className="text-xs">데이터베이스 연결됨 (Local)</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
