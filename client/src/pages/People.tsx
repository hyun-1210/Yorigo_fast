import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, TrendingUp, TrendingDown, Minus, Users, Sparkles, Heart, Zap, PenLine, Target } from 'lucide-react';
import { relationshipGroups, getStatusFromSatisfaction } from '@/lib/data';

export default function People() {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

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
    if (days <= 14) return { label: `${days}일 전`, color: '#F97316', trend: 'down' };
    return { label: `${days}일 전`, color: '#EF4444', trend: 'down' };
  };

  const TrendIcon = ({ trend, color }: { trend: string; color: string }) => {
    if (trend === 'up') return <TrendingUp className="w-3 h-3" style={{ color }} />;
    if (trend === 'down') return <TrendingDown className="w-3 h-3" style={{ color }} />;
    return <Minus className="w-3 h-3" style={{ color }} />;
  };

  const filteredPeople = sortedPeople.filter(person => !selectedGroup || person.groupId === selectedGroup);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 pt-3 pb-4 shrink-0">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-4 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.8) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(236,72,153,0.12), 0 2px 8px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.9)',
            border: '1px solid rgba(255,255,255,0.7)',
          }}
        >
          <div 
            className="absolute inset-0 opacity-40"
            style={{
              background: 'linear-gradient(135deg, rgba(244,114,182,0.12) 0%, rgba(167,139,250,0.08) 50%, rgba(96,165,250,0.08) 100%)',
            }}
          />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
                  boxShadow: '0 4px 16px rgba(236,72,153,0.4)',
                }}
              >
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">내 사람들</h1>
                <p className="text-xs text-foreground/50">소중한 관계를 한눈에</p>
              </div>
            </div>
            <motion.div
              className="flex flex-col items-end"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <span 
                className="text-2xl font-bold"
                style={{
                  background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {allPeople.length}
              </span>
              <span className="text-[10px] text-foreground/40 font-medium">명</span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <div className="px-5 pb-3 shrink-0">
        <div 
          className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-hide"
        >
          <motion.button
            onClick={() => setSelectedGroup(null)}
            className="px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all relative overflow-hidden"
            style={{
              background: selectedGroup === null 
                ? 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)'
                : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
              color: selectedGroup === null ? '#fff' : 'rgba(0,0,0,0.5)',
              border: selectedGroup === null ? 'none' : '1px solid rgba(255,255,255,0.6)',
              boxShadow: selectedGroup === null ? '0 4px 12px rgba(139,92,246,0.3)' : 'none',
            }}
            whileTap={{ scale: 0.95 }}
            data-testid="filter-all"
          >
            전체 {allPeople.length}
          </motion.button>
          {relationshipGroups.map(group => (
            <motion.button
              key={group.id}
              onClick={() => setSelectedGroup(group.id)}
              className="px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all relative overflow-hidden"
              style={{
                background: selectedGroup === group.id 
                  ? `linear-gradient(135deg, ${group.color} 0%, ${group.color}cc 100%)`
                  : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                color: selectedGroup === group.id ? '#fff' : 'rgba(0,0,0,0.5)',
                border: selectedGroup === group.id ? 'none' : '1px solid rgba(255,255,255,0.6)',
                boxShadow: selectedGroup === group.id ? `0 4px 12px ${group.color}40` : 'none',
              }}
              whileTap={{ scale: 0.95 }}
              data-testid={`filter-${group.id}`}
            >
              {group.name} {group.members.length}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <AnimatePresence mode="popLayout">
          {filteredPeople.map((person, index) => {
            const status = getContactStatus(person.lastContact);
            return (
              <motion.div
                key={person.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -100, scale: 0.9 }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
                className="mb-2.5"
              >
                <motion.div 
                  className="relative p-3.5 rounded-2xl overflow-hidden cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: `0 4px 20px ${person.groupColor}12, 0 2px 8px rgba(0,0,0,0.04)`,
                    border: `1px solid ${person.groupColor}20`,
                  }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  data-testid={`person-card-${person.id}`}
                >
                  <div 
                    className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
                    style={{ background: person.groupColor }}
                  />
                  
                  <div 
                    className="absolute top-0 right-0 w-24 h-24 opacity-15 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at top right, ${person.groupColor}50 0%, transparent 70%)`,
                    }}
                  />

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <motion.div 
                        className="relative"
                        whileHover={{ scale: 1.05 }}
                      >
                        <div 
                          className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-bold text-sm"
                          style={{ 
                            background: `linear-gradient(135deg, ${person.groupColor} 0%, ${person.groupColor}cc 100%)`,
                            boxShadow: `0 4px 12px ${person.groupColor}40`,
                          }}
                        >
                          {person.name.charAt(0)}
                        </div>
                        <div 
                          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center"
                          style={{ 
                            background: status.color,
                            boxShadow: `0 2px 6px ${status.color}50`,
                          }}
                        >
                          <TrendIcon trend={status.trend} color="#fff" />
                        </div>
                      </motion.div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground text-sm">{person.name}</span>
                          <span 
                            className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                            style={{ 
                              background: `${person.groupColor}15`,
                              color: person.groupColor 
                            }}
                          >
                            {person.groupName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] text-foreground/50">{person.role}</span>
                          <span className="text-foreground/20">|</span>
                          <span 
                            className="text-[11px] font-medium"
                            style={{ color: status.color }}
                          >
                            {status.label}
                          </span>
                          <span className="text-foreground/20">|</span>
                          <div className="flex items-center gap-1">
                            <Target className="w-3 h-3" style={{ color: person.groupColor }} />
                            <span 
                              className="text-[11px] font-semibold"
                              style={{ color: person.groupColor }}
                            >
                              {person.satisfaction || 75}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <motion.button 
                        className="px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                        style={{
                          background: `linear-gradient(135deg, ${person.groupColor}15 0%, ${person.groupColor}08 100%)`,
                          border: `1px solid ${person.groupColor}20`,
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        data-testid={`coaching-${person.id}`}
                      >
                        <Zap className="w-3 h-3" style={{ color: person.groupColor }} />
                        <span className="text-[9px] font-semibold" style={{ color: person.groupColor }}>코칭</span>
                      </motion.button>
                      <motion.button 
                        className="w-7 h-7 rounded-lg flex items-center justify-center"
                        style={{
                          background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(139,92,246,0.05) 100%)',
                        }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        data-testid={`note-${person.id}`}
                      >
                        <PenLine className="w-3 h-3 text-violet-500" />
                      </motion.button>
                      <ChevronRight className="w-4 h-4 text-foreground/25" />
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredPeople.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <motion.div 
              className="w-20 h-20 rounded-3xl flex items-center justify-center mb-4"
              style={{
                background: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(139,92,246,0.05) 100%)',
                boxShadow: '0 8px 32px rgba(139,92,246,0.15)',
              }}
              animate={{ 
                scale: [1, 1.05, 1],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Heart className="w-10 h-10 text-violet-500" />
            </motion.div>
            <p className="text-base font-semibold text-foreground">아직 등록된 사람이 없어요</p>
            <p className="text-sm text-foreground/50 mt-1">소중한 사람을 추가해보세요</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
