import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, TrendingUp, TrendingDown, Minus, Users, Zap, Heart, Plus, X } from 'lucide-react';
import { relationshipGroups } from '@/lib/data';

const colorOptions = [
  'hsl(255, 85%, 65%)', 'hsl(200, 85%, 50%)', 'hsl(160, 70%, 45%)', 
  'hsl(340, 85%, 60%)', 'hsl(45, 90%, 55%)', 'hsl(280, 70%, 60%)',
  'hsl(30, 80%, 55%)', 'hsl(180, 60%, 45%)', 'hsl(0, 75%, 55%)',
  'hsl(120, 60%, 45%)', 'hsl(220, 80%, 55%)', 'hsl(60, 70%, 50%)',
];

export default function People() {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);

  const allPeople = relationshipGroups.flatMap(group => 
    group.members.map(member => ({
      ...member,
      groupId: group.id,
      groupName: group.name,
      groupColor: group.color,
    }))
  );

  const sortedPeople = [...allPeople].sort((a, b) => (b.lastContact || 0) - (a.lastContact || 0));

  const getContactStatus = (days: number | undefined) => {
    if (days === undefined || days === 0) return { label: '오늘', color: '#22C55E', trend: 'up' };
    if (days <= 3) return { label: `${days}일 전`, color: '#22C55E', trend: 'up' };
    if (days <= 7) return { label: `${days}일 전`, color: '#F59E0B', trend: 'stable' };
    return { label: `${days}일+`, color: '#EF4444', trend: 'down' };
  };

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === 'up') return <TrendingUp className="w-2.5 h-2.5 text-green-500" />;
    if (trend === 'down') return <TrendingDown className="w-2.5 h-2.5 text-red-400" />;
    return <Minus className="w-2.5 h-2.5 text-amber-500" />;
  };

  const filteredPeople = sortedPeople.filter(person => !selectedGroup || person.groupId === selectedGroup);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 pt-3 pb-3 shrink-0">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
                boxShadow: '0 4px 12px rgba(236,72,153,0.3)',
              }}
            >
              <Users className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground">내 사람들</h1>
              <p className="text-[11px] text-foreground/50">총 {allPeople.length}명</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="px-5 pb-3 shrink-0">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <motion.button
            onClick={() => setSelectedGroup(null)}
            className="px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap"
            style={{
              background: selectedGroup === null 
                ? 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)'
                : 'rgba(0,0,0,0.05)',
              color: selectedGroup === null ? '#fff' : 'rgba(0,0,0,0.5)',
            }}
            whileTap={{ scale: 0.95 }}
            data-testid="filter-all"
          >
            전체
          </motion.button>
          {relationshipGroups.map(group => (
            <motion.button
              key={group.id}
              onClick={() => setSelectedGroup(group.id)}
              className="px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap"
              style={{
                background: selectedGroup === group.id 
                  ? group.color
                  : 'rgba(0,0,0,0.05)',
                color: selectedGroup === group.id ? '#fff' : 'rgba(0,0,0,0.5)',
              }}
              whileTap={{ scale: 0.95 }}
              data-testid={`filter-${group.id}`}
            >
              {group.name}
            </motion.button>
          ))}
          <motion.button
            onClick={() => setShowAddModal(true)}
            className="px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap flex items-center gap-1"
            style={{
              background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(139,92,246,0.05) 100%)',
              color: '#8B5CF6',
              border: '1px dashed rgba(139,92,246,0.3)',
            }}
            whileTap={{ scale: 0.95 }}
            data-testid="add-category"
          >
            <Plus className="w-3 h-3" />
            추가
          </motion.button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <AnimatePresence mode="popLayout">
          {filteredPeople.map((person, index) => {
            const status = getContactStatus(person.lastContact);
            const score = person.satisfaction || 75;
            
            return (
              <motion.div
                key={person.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className="mb-2"
              >
                <motion.div 
                  className="relative p-3 rounded-xl overflow-hidden cursor-pointer"
                  style={{
                    background: 'rgba(255,255,255,0.9)',
                    border: '1px solid rgba(0,0,0,0.06)',
                  }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  data-testid={`person-card-${person.id}`}
                >
                  <div 
                    className="absolute left-0 top-0 bottom-0 w-0.5"
                    style={{ background: person.groupColor }}
                  />

                  <div className="flex items-center gap-3">
                    {person.image ? (
                      <img 
                        src={person.image} 
                        alt={person.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0"
                        style={{ 
                          border: `2px solid ${person.groupColor}40`,
                        }}
                      />
                    ) : (
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                        style={{ 
                          background: `linear-gradient(135deg, ${person.groupColor} 0%, ${person.groupColor}bb 100%)`,
                        }}
                      >
                        {person.name.charAt(0)}
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground text-sm">{person.name}</span>
                        <span 
                          className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                          style={{ background: `${person.groupColor}15`, color: person.groupColor }}
                        >
                          {person.groupName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-foreground/45">{person.role}</span>
                        <span className="text-foreground/20 text-[10px]">·</span>
                        <span className="text-[10px]" style={{ color: status.color }}>{status.label}</span>
                        <TrendIcon trend={status.trend} />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div 
                          className="text-sm font-bold"
                          style={{ color: person.groupColor }}
                        >
                          {score}%
                        </div>
                        <div className="text-[9px] text-foreground/40">만족도</div>
                      </div>
                      
                      <motion.button 
                        className="px-2 py-1 rounded-lg flex items-center gap-1"
                        style={{
                          background: `${person.groupColor}12`,
                        }}
                        whileTap={{ scale: 0.95 }}
                        data-testid={`coaching-${person.id}`}
                      >
                        <Zap className="w-3 h-3" style={{ color: person.groupColor }} />
                        <span className="text-[9px] font-semibold" style={{ color: person.groupColor }}>코칭</span>
                      </motion.button>
                      
                      <ChevronRight className="w-4 h-4 text-foreground/20" />
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredPeople.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
              style={{ background: 'rgba(139,92,246,0.1)' }}
            >
              <Heart className="w-8 h-8 text-violet-400" />
            </div>
            <p className="text-sm font-medium text-foreground/70">등록된 사람이 없어요</p>
            <p className="text-xs text-foreground/40 mt-1">소중한 사람을 추가해보세요</p>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end justify-center"
            style={{ background: 'rgba(0,0,0,0.4)' }}
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full rounded-t-3xl overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)',
                backdropFilter: 'blur(40px)',
              }}
              onClick={(e) => e.stopPropagation()}
              data-testid="add-category-modal"
            >
              <div className="h-1.5 w-12 rounded-full mx-auto mt-3 mb-2" style={{ background: 'rgba(0,0,0,0.15)' }} />
              
              <div className="p-5">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-foreground">새 카테고리 만들기</h2>
                  <motion.button
                    onClick={() => setShowAddModal(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.05)' }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="w-4 h-4 text-foreground/50" />
                  </motion.button>
                </div>

                <div className="mb-5">
                  <label className="text-xs font-medium text-foreground/50 mb-2 block">카테고리 이름</label>
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="예: 동호회, 학원, 헬스장..."
                    className="w-full px-4 py-3 rounded-xl text-sm bg-white/80 border border-gray-200 focus:outline-none focus:border-violet-400"
                    data-testid="category-name-input"
                  />
                </div>

                <div className="mb-6">
                  <label className="text-xs font-medium text-foreground/50 mb-3 block">카테고리 색상</label>
                  <div className="flex flex-wrap gap-2">
                    {colorOptions.map((color, idx) => (
                      <motion.button
                        key={idx}
                        onClick={() => setSelectedColor(color)}
                        className="w-8 h-8 rounded-full relative"
                        style={{ background: color }}
                        whileTap={{ scale: 0.9 }}
                        data-testid={`color-${idx}`}
                      >
                        {selectedColor === color && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute inset-0 rounded-full border-2 border-white flex items-center justify-center"
                            style={{ boxShadow: `0 0 0 2px ${color}` }}
                          >
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </motion.div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <motion.button
                  onClick={() => {
                    if (newCategoryName.trim()) {
                      setShowAddModal(false);
                      setNewCategoryName('');
                    }
                  }}
                  className="w-full py-3.5 rounded-xl text-sm font-semibold text-white"
                  style={{
                    background: newCategoryName.trim() 
                      ? `linear-gradient(135deg, ${selectedColor} 0%, ${selectedColor}cc 100%)`
                      : 'rgba(0,0,0,0.1)',
                    boxShadow: newCategoryName.trim() ? `0 4px 16px ${selectedColor}40` : 'none',
                    color: newCategoryName.trim() ? '#fff' : 'rgba(0,0,0,0.3)',
                  }}
                  whileTap={{ scale: 0.98 }}
                  data-testid="create-category-button"
                >
                  카테고리 만들기
                </motion.button>

                <p className="text-[11px] text-foreground/40 text-center mt-3">
                  만든 카테고리에 사람을 추가할 수 있어요
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
