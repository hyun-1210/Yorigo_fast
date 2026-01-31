import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Phone, MessageSquare, Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react';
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
    if (days === undefined || days === 0) return { label: '오늘', color: 'text-green-500', trend: 'up' };
    if (days <= 3) return { label: `${days}일 전`, color: 'text-green-500', trend: 'up' };
    if (days <= 7) return { label: `${days}일 전`, color: 'text-amber-500', trend: 'stable' };
    if (days <= 14) return { label: `${days}일 전`, color: 'text-orange-500', trend: 'down' };
    return { label: `${days}일 전`, color: 'text-red-500', trend: 'down' };
  };

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === 'up') return <TrendingUp className="w-3 h-3 text-green-500" />;
    if (trend === 'down') return <TrendingDown className="w-3 h-3 text-red-500" />;
    return <Minus className="w-3 h-3 text-amber-500" />;
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-5 py-3 shrink-0">
        <h1 className="text-lg font-bold text-foreground">내 사람들</h1>
        <p className="text-xs text-foreground/50 mt-0.5">관계별로 사람들을 관리하세요</p>
      </div>

      <div className="px-5 pb-3 shrink-0">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedGroup(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              selectedGroup === null 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
            }`}
            data-testid="filter-all"
          >
            전체
          </button>
          {relationshipGroups.map(group => (
            <button
              key={group.id}
              onClick={() => setSelectedGroup(group.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                selectedGroup === group.id 
                  ? 'text-white' 
                  : 'bg-muted text-muted-foreground'
              }`}
              style={selectedGroup === group.id ? { backgroundColor: group.color } : {}}
              data-testid={`filter-${group.id}`}
            >
              {group.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <AnimatePresence mode="popLayout">
          {sortedPeople
            .filter(person => !selectedGroup || person.groupId === selectedGroup)
            .map((person, index) => {
              const status = getContactStatus(person.lastContact);
              return (
                <motion.div
                  key={person.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: index * 0.03 }}
                  className="mb-2"
                >
                  <div 
                    className="p-3 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 hover-elevate cursor-pointer"
                    data-testid={`person-card-${person.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                          style={{ backgroundColor: person.groupColor }}
                        >
                          {person.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground text-sm">{person.name}</span>
                            <span 
                              className="text-[10px] px-1.5 py-0.5 rounded-full"
                              style={{ 
                                backgroundColor: `${person.groupColor}20`,
                                color: person.groupColor 
                              }}
                            >
                              {person.groupName}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-xs text-foreground/50">{person.role}</span>
                            <span className="text-foreground/30">·</span>
                            <span className={`text-xs ${status.color}`}>{status.label}</span>
                            <TrendIcon trend={status.trend} />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button 
                          className="p-2 rounded-full hover:bg-muted transition-colors"
                          data-testid={`call-${person.id}`}
                        >
                          <Phone className="w-4 h-4 text-foreground/50" />
                        </button>
                        <button 
                          className="p-2 rounded-full hover:bg-muted transition-colors"
                          data-testid={`message-${person.id}`}
                        >
                          <MessageSquare className="w-4 h-4 text-foreground/50" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-foreground/30" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>
    </div>
  );
}
