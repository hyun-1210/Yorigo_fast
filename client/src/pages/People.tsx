import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown, TrendingUp, TrendingDown, Minus, Users, Zap, Heart, Plus, X, Lightbulb, Target, BookOpen, Sparkles, Home, Briefcase, GraduationCap, Globe, Clock, HeartHandshake, Calendar, Cake, PartyPopper, Bell, Repeat, type LucideIcon } from 'lucide-react';
import { relationshipGroups as staticRelationshipGroups, relationshipGoalLabels } from '@/lib/data';
import type { RelationshipGroup, SubCategory, Person, RelationshipGoal } from '@/lib/data';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

const eventTypeConfig = {
  birthday: { label: '생일', icon: Cake, color: '#EC4899' },
  anniversary: { label: '기념일', icon: Heart, color: '#EF4444' },
  meeting: { label: '약속', icon: Users, color: '#3B82F6' },
  reminder: { label: '알림', icon: Bell, color: '#F59E0B' },
  custom: { label: '기타', icon: PartyPopper, color: '#8B5CF6' },
};

// Map group names/ids to distinct icons
const groupIconMap: Record<string, LucideIcon> = {
  '가족': Home,
  'family': Home,
  '직장': Briefcase,
  'work': Briefcase,
  '친구': Users,
  'friend': Users,
  '연인': Heart,
  'lover': Heart,
  '멘토': GraduationCap,
  'mentor': GraduationCap,
  '사회': Globe,
  'social': Globe,
  '과거': Clock,
  'past': Clock,
};

const getGroupIcon = (group: RelationshipGroup): LucideIcon => {
  return groupIconMap[group.name] || groupIconMap[group.id] || Users;
};

const colorOptions = [
  'hsl(255, 85%, 65%)', 'hsl(200, 85%, 50%)', 'hsl(160, 70%, 45%)', 
  'hsl(340, 85%, 60%)', 'hsl(45, 90%, 55%)', 'hsl(280, 70%, 60%)',
  'hsl(30, 80%, 55%)', 'hsl(180, 60%, 45%)', 'hsl(0, 75%, 55%)',
  'hsl(120, 60%, 45%)', 'hsl(220, 80%, 55%)', 'hsl(60, 70%, 50%)',
];

interface PeopleProps {
  onSelectPerson?: (personId: string) => void;
  groups?: RelationshipGroup[];
}

export default function People({ onSelectPerson, groups: apiGroups }: PeopleProps) {
  const relationshipGroups = (apiGroups && apiGroups.length > 0) ? apiGroups : staticRelationshipGroups;
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Expand the first group when data loads
  useEffect(() => {
    if (relationshipGroups.length > 0) {
      setExpandedGroups(prev => {
        if (prev.size === 0) {
          return new Set([relationshipGroups[0].id]);
        }
        return prev;
      });
    }
  }, [relationshipGroups]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);
  const [selectedPerson, setSelectedPerson] = useState<{ person: Person; color: string } | null>(null);
  
  // Event creation state
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventForm, setEventForm] = useState({
    type: 'meeting' as string,
    title: '',
    date: '',
    note: '',
    isRecurring: false,
  });
  
  const queryClient = useQueryClient();
  
  const createEventMutation = useMutation({
    mutationFn: async (data: { personId: string; type: string; title: string; date: string; note: string; isRecurring: boolean }) => {
      return apiRequest('/api/events', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setShowEventModal(false);
      setEventForm({ type: 'meeting', title: '', date: '', note: '', isRecurring: false });
    },
  });
  
  const openEventModal = () => {
    if (selectedPerson) {
      setEventForm({
        type: 'meeting',
        title: `${selectedPerson.person.name} 약속`,
        date: '',
        note: '',
        isRecurring: false,
      });
      setShowEventModal(true);
    }
  };
  
  const handleCreateEvent = () => {
    if (!selectedPerson || !eventForm.title || !eventForm.date) return;
    createEventMutation.mutate({
      personId: selectedPerson.person.id,
      type: eventForm.type,
      title: eventForm.title,
      date: eventForm.date,
      note: eventForm.note,
      isRecurring: eventForm.isRecurring,
    });
  };

  const toggleExpand = (groupId: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  const getAllPeopleCount = () => {
    return relationshipGroups.reduce((total, group) => {
      const subCount = group.subCategories.reduce((sum, sub) => sum + sub.members.length, 0);
      return total + subCount + group.members.length;
    }, 0);
  };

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

  const filteredGroups = selectedGroup 
    ? relationshipGroups.filter(g => g.id === selectedGroup)
    : relationshipGroups;

  const PersonCard = ({ person, groupColor }: { person: Person; groupColor: string }) => {
    const status = getContactStatus(person.lastContact);
    const score = person.satisfaction || 75;
    
    return (
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="ml-4 mb-1.5"
      >
        <motion.div 
          className="relative p-2.5 rounded-xl overflow-hidden cursor-pointer"
          style={{
            background: 'rgba(255,255,255,0.85)',
            border: '1px solid rgba(0,0,0,0.04)',
          }}
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onSelectPerson?.(person.id)}
          data-testid={`person-card-${person.id}`}
        >
          <div className="flex items-center gap-2.5">
            {person.image ? (
              <img 
                src={person.image} 
                alt={person.name}
                className="w-9 h-9 rounded-lg object-cover shrink-0"
                style={{ border: `2px solid ${groupColor}30` }}
              />
            ) : (
              <div 
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ background: groupColor }}
              >
                {person.name.charAt(0)}
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-foreground text-[13px]">{person.name}</span>
                <span className="text-[9px] text-foreground/40">{person.role}</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px]" style={{ color: status.color }}>{status.label}</span>
                <TrendIcon trend={status.trend} />
                <span className="text-foreground/20 text-[10px]">·</span>
                <span className="text-[10px] font-medium" style={{ color: groupColor }}>{score}%</span>
              </div>
            </div>

            <motion.button 
              className="px-3 py-1.5 rounded-xl flex items-center gap-1.5 backdrop-blur-md"
              style={{ 
                background: 'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.3) 100%)',
                border: '1px solid rgba(255,255,255,0.5)',
                boxShadow: '0 4px 16px rgba(139,92,246,0.15), inset 0 1px 1px rgba(255,255,255,0.8)',
              }}
              whileHover={{ 
                boxShadow: '0 6px 20px rgba(139,92,246,0.25), inset 0 1px 1px rgba(255,255,255,0.9)',
              }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPerson({ person, color: groupColor });
              }}
              data-testid={`coaching-${person.id}`}
            >
              <Zap className="w-3.5 h-3.5 text-violet-500" />
              <span className="text-[10px] font-bold text-violet-600">코칭</span>
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className="h-full flex flex-col overflow-hidden relative">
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
              <HeartHandshake className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground">내 사람들</h1>
              <p className="text-[11px] text-foreground/50">총 {getAllPeopleCount()}명</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="px-5 pb-2 shrink-0">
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
              onClick={() => setSelectedGroup(selectedGroup === group.id ? null : group.id)}
              className="px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap"
              style={{
                background: selectedGroup === group.id ? group.color : 'rgba(0,0,0,0.05)',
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
          </motion.button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <AnimatePresence mode="popLayout">
          {filteredGroups.map((group, groupIndex) => {
            const isExpanded = expandedGroups.has(group.id);
            const totalMembers = group.subCategories.reduce((sum, sub) => sum + sub.members.length, 0) + group.members.length;
            
            return (
              <motion.div
                key={group.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: groupIndex * 0.05 }}
                className="mb-3"
              >
                <motion.button
                  onClick={() => toggleExpand(group.id)}
                  className="w-full p-3 rounded-xl flex items-center justify-between"
                  style={{
                    background: `linear-gradient(135deg, ${group.color}15 0%, ${group.color}08 100%)`,
                    border: `1px solid ${group.color}20`,
                  }}
                  whileTap={{ scale: 0.99 }}
                  data-testid={`group-${group.id}`}
                >
                  <div className="flex items-center gap-2.5">
                    {(() => {
                      const GroupIcon = getGroupIcon(group);
                      return (
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ background: group.color }}
                        >
                          <GroupIcon className="w-4 h-4 text-white" />
                        </div>
                      );
                    })()}
                    <div className="text-left">
                      <span className="font-bold text-sm text-foreground">{group.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-foreground/50">{totalMembers}명</span>
                        <span className="text-[10px] font-medium" style={{ color: group.color }}>{group.satisfaction}%</span>
                      </div>
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-5 h-5 text-foreground/30" />
                  </motion.div>
                </motion.button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2">
                        {group.subCategories.map((subCat, subIndex) => (
                          <div key={subCat.id} className="mb-2">
                            <div className="flex items-center gap-2 mb-1.5 ml-2">
                              <div 
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ background: group.color }}
                              />
                              <span className="text-[11px] font-semibold text-foreground/60">{subCat.name}</span>
                              <span className="text-[10px] text-foreground/30">{subCat.members.length}</span>
                            </div>
                            {subCat.members.map(person => (
                              <PersonCard key={person.id} person={person} groupColor={group.color} />
                            ))}
                            {subCat.members.length === 0 && (
                              <div className="ml-4 py-2 text-[10px] text-foreground/30 italic">
                                아직 등록된 사람이 없어요
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredGroups.length === 0 && (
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

      <AnimatePresence>
        {selectedPerson && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end justify-center"
            style={{ background: 'rgba(0,0,0,0.5)' }}
            onClick={() => setSelectedPerson(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-h-[85%] rounded-t-3xl overflow-hidden flex flex-col"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)',
                backdropFilter: 'blur(40px)',
              }}
              onClick={(e) => e.stopPropagation()}
              data-testid="coaching-modal"
            >
              <div className="h-1.5 w-12 rounded-full mx-auto mt-3 mb-2 shrink-0" style={{ background: 'rgba(0,0,0,0.15)' }} />
              
              <div className="flex-1 overflow-y-auto p-5">
                <div className="flex items-center gap-3 mb-5">
                  {selectedPerson.person.image ? (
                    <img 
                      src={selectedPerson.person.image} 
                      alt={selectedPerson.person.name}
                      className="w-14 h-14 rounded-xl object-cover"
                      style={{ border: `3px solid ${selectedPerson.color}` }}
                    />
                  ) : (
                    <div 
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                      style={{ background: `linear-gradient(135deg, ${selectedPerson.color} 0%, ${selectedPerson.color}bb 100%)` }}
                    >
                      {selectedPerson.person.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-foreground">{selectedPerson.person.name}</h2>
                      <span className="text-xs text-foreground/40">{selectedPerson.person.role}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-medium" style={{ color: selectedPerson.color }}>
                        관계 점수 {selectedPerson.person.satisfaction || 75}%
                      </span>
                      {selectedPerson.person.age && (
                        <span className="text-xs text-foreground/40">· {selectedPerson.person.age}세</span>
                      )}
                      {selectedPerson.person.goal && (
                        <span 
                          className="text-[9px] px-1.5 py-0.5 rounded-full"
                          style={{ background: `${selectedPerson.color}15`, color: selectedPerson.color }}
                        >
                          {relationshipGoalLabels[selectedPerson.person.goal].label}
                        </span>
                      )}
                    </div>
                  </div>
                  <motion.button
                    onClick={() => setSelectedPerson(null)}
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.05)' }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="w-4 h-4 text-foreground/50" />
                  </motion.button>
                </div>

                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-semibold text-foreground/60">원하는 관계 수준</h4>
                    <span className="text-[10px] text-foreground/40">이 수준이면 만족!</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(Object.keys(relationshipGoalLabels) as RelationshipGoal[]).map((goalKey) => {
                      const goal = relationshipGoalLabels[goalKey];
                      const isSelected = selectedPerson.person.goal === goalKey;
                      return (
                        <motion.button
                          key={goalKey}
                          className="p-2 rounded-xl text-center transition-all"
                          style={{
                            background: isSelected ? selectedPerson.color : 'rgba(0,0,0,0.03)',
                            border: isSelected ? 'none' : '1px solid rgba(0,0,0,0.05)',
                          }}
                          whileTap={{ scale: 0.95 }}
                          data-testid={`goal-${goalKey}`}
                        >
                          <span 
                            className="text-[10px] font-semibold block"
                            style={{ color: isSelected ? '#fff' : 'rgba(0,0,0,0.5)' }}
                          >
                            {goal.label.split(' ')[0]}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                  {selectedPerson.person.goal && (
                    <p className="text-[10px] text-foreground/50 mt-2 text-center">
                      {relationshipGoalLabels[selectedPerson.person.goal].description}
                    </p>
                  )}
                </motion.div>

                {selectedPerson.person.insight ? (
                  <>
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="p-4 rounded-2xl mb-4"
                      style={{
                        background: `linear-gradient(135deg, ${selectedPerson.color}15 0%, ${selectedPerson.color}08 100%)`,
                        border: `1px solid ${selectedPerson.color}20`,
                      }}
                    >
                      <div className="flex items-start gap-2.5 mb-2">
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: selectedPerson.color }}
                        >
                          <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-foreground">{selectedPerson.person.insight.title}</h3>
                          {selectedPerson.person.insight.source && (
                            <span className="text-[10px] text-foreground/40">{selectedPerson.person.insight.source}</span>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-foreground/70 leading-relaxed">
                        {selectedPerson.person.insight.description}
                      </p>
                    </motion.div>

                    {selectedPerson.person.insight.activities && selectedPerson.person.insight.activities.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="mb-4"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Target className="w-4 h-4" style={{ color: selectedPerson.color }} />
                          <h4 className="font-semibold text-sm text-foreground">추천 활동</h4>
                        </div>
                        <div className="space-y-2">
                          {selectedPerson.person.insight.activities.map((activity, idx) => (
                            <motion.div 
                              key={idx}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.1 + idx * 0.05 }}
                              className="flex items-center gap-2 p-2.5 rounded-xl bg-white/80"
                              style={{ border: '1px solid rgba(0,0,0,0.04)' }}
                            >
                              <div 
                                className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white"
                                style={{ background: selectedPerson.color }}
                              >
                                {idx + 1}
                              </div>
                              <span className="text-xs text-foreground/80">{activity}</span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {selectedPerson.person.insight.tips && selectedPerson.person.insight.tips.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mb-4"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Lightbulb className="w-4 h-4" style={{ color: selectedPerson.color }} />
                          <h4 className="font-semibold text-sm text-foreground">관계 팁</h4>
                        </div>
                        <div className="p-3 rounded-xl bg-amber-50/80" style={{ border: '1px solid rgba(251,191,36,0.2)' }}>
                          {selectedPerson.person.insight.tips.map((tip, idx) => (
                            <div key={idx} className="flex items-start gap-2 mb-1.5 last:mb-0">
                              <span className="text-amber-500 text-xs">•</span>
                              <span className="text-xs text-amber-800">{tip}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-8 text-center"
                  >
                    <div 
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                      style={{ background: `${selectedPerson.color}15` }}
                    >
                      <BookOpen className="w-6 h-6" style={{ color: selectedPerson.color }} />
                    </div>
                    <p className="text-sm font-medium text-foreground/60">아직 분석 중이에요</p>
                    <p className="text-xs text-foreground/40 mt-1">곧 맞춤형 코칭을 받아보실 수 있어요</p>
                  </motion.div>
                )}

                <div className="flex gap-2 mt-2">
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    onClick={openEventModal}
                    className="flex-1 py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                    style={{
                      background: 'rgba(139,92,246,0.1)',
                      color: '#8B5CF6',
                      border: '1.5px solid rgba(139,92,246,0.2)',
                    }}
                    whileTap={{ scale: 0.98 }}
                    data-testid="add-event-button"
                  >
                    <Calendar className="w-4 h-4" />
                    일정 추가
                  </motion.button>
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="flex-1 py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                    style={{
                      background: `linear-gradient(135deg, ${selectedPerson.color} 0%, ${selectedPerson.color}cc 100%)`,
                      boxShadow: `0 4px 16px ${selectedPerson.color}40`,
                    }}
                    whileTap={{ scale: 0.98 }}
                    data-testid="start-coaching-button"
                  >
                    <Sparkles className="w-4 h-4" />
                    AI 코칭
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Event Creation Modal */}
      <AnimatePresence>
        {showEventModal && selectedPerson && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[60] flex items-center justify-center px-4"
            onClick={() => setShowEventModal(false)}
          >
            <div 
              className="absolute inset-0"
              style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[340px] rounded-2xl overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 100%)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-violet-500" />
                    <h3 className="font-bold text-foreground">{selectedPerson.person.name}님과 일정</h3>
                  </div>
                  <button
                    onClick={() => setShowEventModal(false)}
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.05)' }}
                    data-testid="close-event-modal"
                  >
                    <X className="w-4 h-4 text-foreground/50" />
                  </button>
                </div>

                {/* Event Type */}
                <div className="mb-4">
                  <label className="text-[11px] font-medium text-foreground/50 mb-2 block">일정 유형</label>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(eventTypeConfig).map(([type, config]) => {
                      const isSelected = eventForm.type === type;
                      const TypeIcon = config.icon;
                      return (
                        <button
                          key={type}
                          onClick={() => {
                            setEventForm(prev => ({ 
                              ...prev, 
                              type,
                              title: `${selectedPerson.person.name} ${config.label}`,
                              isRecurring: type === 'birthday' || type === 'anniversary',
                            }));
                          }}
                          className="px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                          style={{
                            background: isSelected ? `${config.color}15` : 'rgba(0,0,0,0.03)',
                            border: `1.5px solid ${isSelected ? config.color : 'transparent'}`,
                          }}
                          data-testid={`event-type-${type}`}
                        >
                          <TypeIcon className="w-3.5 h-3.5" style={{ color: isSelected ? config.color : '#9CA3AF' }} />
                          <span className="text-[10px] font-medium" style={{ color: isSelected ? config.color : '#6B7280' }}>
                            {config.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Title */}
                <div className="mb-3">
                  <label className="text-[11px] font-medium text-foreground/50 mb-1.5 block">제목</label>
                  <input
                    type="text"
                    value={eventForm.title}
                    onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] text-foreground"
                    style={{ border: '1.5px solid rgba(0,0,0,0.08)', outline: 'none', background: 'transparent' }}
                    data-testid="event-title-input"
                  />
                </div>

                {/* Date */}
                <div className="mb-3">
                  <label className="text-[11px] font-medium text-foreground/50 mb-1.5 block">날짜</label>
                  <input
                    type="date"
                    value={eventForm.date}
                    onChange={(e) => setEventForm(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] text-foreground"
                    style={{ border: '1.5px solid rgba(0,0,0,0.08)', outline: 'none', background: 'transparent' }}
                    data-testid="event-date-input"
                  />
                </div>

                {/* Recurring Toggle */}
                <div className="mb-3">
                  <button
                    onClick={() => setEventForm(prev => ({ ...prev, isRecurring: !prev.isRecurring }))}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center justify-between"
                    style={{ 
                      border: `1.5px solid ${eventForm.isRecurring ? 'rgba(139,92,246,0.3)' : 'rgba(0,0,0,0.08)'}`,
                      background: eventForm.isRecurring ? 'rgba(139,92,246,0.05)' : 'transparent',
                    }}
                    data-testid="event-recurring-toggle"
                  >
                    <div className="flex items-center gap-2">
                      <Repeat className="w-4 h-4" style={{ color: eventForm.isRecurring ? '#8B5CF6' : '#9CA3AF' }} />
                      <span className="text-[12px] font-medium" style={{ color: eventForm.isRecurring ? '#8B5CF6' : '#6B7280' }}>
                        매년 반복
                      </span>
                    </div>
                    <div 
                      className="w-10 h-5 rounded-full p-0.5 transition-colors"
                      style={{ background: eventForm.isRecurring ? '#8B5CF6' : 'rgba(0,0,0,0.1)' }}
                    >
                      <motion.div
                        className="w-4 h-4 rounded-full bg-white shadow"
                        animate={{ x: eventForm.isRecurring ? 20 : 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </div>
                  </button>
                  {eventForm.isRecurring && (
                    <p className="text-[10px] text-violet-500 mt-1.5 pl-1">
                      이 일정은 매년 같은 날짜에 반복됩니다
                    </p>
                  )}
                </div>

                {/* Note */}
                <div className="mb-4">
                  <label className="text-[11px] font-medium text-foreground/50 mb-1.5 block">메모 (선택)</label>
                  <textarea
                    value={eventForm.note}
                    onChange={(e) => setEventForm(prev => ({ ...prev, note: e.target.value }))}
                    placeholder="추가 메모..."
                    rows={2}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] text-foreground resize-none"
                    style={{ border: '1.5px solid rgba(0,0,0,0.08)', outline: 'none', background: 'transparent' }}
                    data-testid="event-note-input"
                  />
                </div>

                {/* Submit */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCreateEvent}
                  disabled={!eventForm.title || !eventForm.date || createEventMutation.isPending}
                  className="w-full py-3 rounded-xl font-semibold text-[13px] text-white disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                    boxShadow: '0 4px 16px rgba(139,92,246,0.3)',
                  }}
                  data-testid="submit-event-button"
                >
                  {createEventMutation.isPending ? '추가 중...' : '일정 추가하기'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
