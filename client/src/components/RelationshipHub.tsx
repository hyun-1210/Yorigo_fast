import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { relationshipGroups, getStatusFromSatisfaction, getStatusColor } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare, X, ChevronRight } from 'lucide-react';

interface RelationshipHubProps {
  selectedGroup: string | null;
  onSelectGroup: (groupId: string | null) => void;
}

export default function RelationshipHub({ selectedGroup, onSelectGroup }: RelationshipHubProps) {
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);
  
  const totalScore = useMemo(() => {
    const weightedSum = relationshipGroups.reduce((sum, g) => sum + (g.satisfaction * g.percent / 100), 0);
    return Math.round(weightedSum);
  }, []);

  const selectedGroupData = selectedGroup 
    ? relationshipGroups.find(g => g.id === selectedGroup)
    : null;

  const nodeCount = 5;
  const angleStep = (2 * Math.PI) / nodeCount;
  const radius = 100;
  const centerX = 140;
  const centerY = 140;

  const points = relationshipGroups.slice(0, 5).map((_, index) => {
    const angle = angleStep * index - Math.PI / 2;
    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    };
  });

  const pentagonPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <div className="px-4 py-4">
      <div className="relative h-[280px] flex items-center justify-center">
        <div className="relative w-[280px] h-[280px]">
          <svg 
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 280 280"
          >
            <defs>
              <linearGradient id="pentagonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(139, 92, 246, 0.15)" />
                <stop offset="50%" stopColor="rgba(168, 85, 247, 0.08)" />
                <stop offset="100%" stopColor="rgba(139, 92, 246, 0.12)" />
              </linearGradient>
              <linearGradient id="strokeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.3)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0.1)" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            <motion.path
              d={pentagonPath}
              fill="url(#pentagonGradient)"
              stroke="url(#strokeGradient)"
              strokeWidth="1.5"
              filter="url(#glow)"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            />

            {points.map((point, i) => (
              <motion.line
                key={`line-${i}`}
                x1={centerX}
                y1={centerY}
                x2={point.x}
                y2={point.y}
                stroke="rgba(139, 92, 246, 0.15)"
                strokeWidth="1"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
              />
            ))}
          </svg>

          {relationshipGroups.slice(0, 5).map((group, index) => {
            const angle = angleStep * index - Math.PI / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const isSelected = selectedGroup === group.id;
            const isHovered = hoveredGroup === group.id;
            
            const baseSize = 44;
            const satisfactionRatio = group.satisfaction / 100;
            
            return (
              <motion.button
                key={group.id}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectGroup(isSelected ? null : group.id);
                }}
                onMouseEnter={() => setHoveredGroup(group.id)}
                onMouseLeave={() => setHoveredGroup(null)}
                className="absolute flex flex-col items-center justify-center cursor-pointer z-10"
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
                data-testid={`hub-node-${group.id}`}
              >
                <motion.div
                  className="rounded-2xl flex items-center justify-center backdrop-blur-xl overflow-hidden"
                  style={{
                    width: baseSize,
                    height: baseSize,
                    background: `linear-gradient(135deg, ${group.color}40 0%, ${group.color}20 100%)`,
                    boxShadow: isSelected || isHovered
                      ? `0 8px 32px ${group.color}50, inset 0 1px 0 rgba(255,255,255,0.2)`
                      : `0 4px 16px ${group.color}30, inset 0 1px 0 rgba(255,255,255,0.15)`,
                    border: `1px solid ${isSelected ? group.color : 'rgba(255,255,255,0.15)'}`,
                  }}
                  animate={{
                    scale: isSelected ? 1.15 : isHovered ? 1.08 : 1,
                  }}
                  transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <span 
                    className="text-xs font-semibold drop-shadow-sm"
                    style={{ color: group.color }}
                  >
                    {group.name}
                  </span>
                </motion.div>
                
                <motion.div 
                  className="mt-1.5 h-1 rounded-full overflow-hidden"
                  style={{ 
                    width: 32,
                    background: 'rgba(255,255,255,0.1)',
                  }}
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.08 }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{ 
                      background: `linear-gradient(90deg, ${group.color}, ${group.color}80)`,
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${satisfactionRatio * 100}%` }}
                    transition={{ duration: 0.6, delay: 0.5 + index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
                  />
                </motion.div>
              </motion.button>
            );
          })}

          <motion.div 
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-2xl flex flex-col items-center justify-center backdrop-blur-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <AnimatePresence mode="wait">
              {selectedGroup && selectedGroupData ? (
                <motion.div
                  key="selected"
                  initial={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                  transition={{ duration: 0.3 }}
                  className="text-center"
                >
                  <p className="text-[10px] text-foreground/50 font-medium">포커스</p>
                  <p className="text-base font-bold" style={{ color: selectedGroupData.color }}>
                    {selectedGroupData.name}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="default"
                  initial={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                  transition={{ duration: 0.3 }}
                  className="text-center"
                >
                  <p className="text-[10px] text-foreground/50 font-medium">균형</p>
                  <p className="text-2xl font-bold bg-gradient-to-br from-purple-400 to-violet-500 bg-clip-text text-transparent">
                    {totalScore}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {selectedGroupData && (
          <motion.div
            initial={{ opacity: 0, y: 20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 20, height: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="mt-4"
          >
            <div 
              className="rounded-2xl overflow-hidden backdrop-blur-xl p-4"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.05) 100%)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-semibold backdrop-blur-xl"
                    style={{ 
                      background: `linear-gradient(135deg, ${selectedGroupData.color}40 0%, ${selectedGroupData.color}20 100%)`,
                      color: selectedGroupData.color,
                      border: `1px solid ${selectedGroupData.color}40`,
                    }}
                  >
                    {selectedGroupData.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{selectedGroupData.name}</h3>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-foreground/60">{selectedGroupData.percent}%</span>
                      <span className="text-foreground/30">|</span>
                      <span className="text-foreground/60">만족도 {selectedGroupData.satisfaction}%</span>
                      <Badge 
                        variant="secondary"
                        className={`text-[10px] px-1.5 py-0 ${getStatusColor(getStatusFromSatisfaction(selectedGroupData.satisfaction))}`}
                      >
                        {getStatusFromSatisfaction(selectedGroupData.satisfaction)}
                      </Badge>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => onSelectGroup(null)}
                  className="p-1.5 rounded-full transition-colors"
                  style={{ background: 'rgba(255,255,255,0.1)' }}
                  data-testid="button-close-detail"
                >
                  <X className="w-3.5 h-3.5 text-foreground/60" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-3">
                {selectedGroupData.members.map((member) => (
                  <Badge 
                    key={member.id} 
                    variant="outline"
                    className="text-xs gap-1 bg-white/5 border-white/10"
                  >
                    {member.name}
                    {member.lastContact !== undefined && member.lastContact > 0 && (
                      <span className="text-foreground/40 text-[10px]">
                        {member.lastContact}일
                      </span>
                    )}
                  </Badge>
                ))}
              </div>

              <Button 
                className="w-full gap-2 rounded-xl"
                size="sm"
                style={{
                  background: `linear-gradient(135deg, ${selectedGroupData.color} 0%, ${selectedGroupData.color}cc 100%)`,
                }}
                data-testid="button-generate-message"
              >
                <MessageSquare className="w-4 h-4" />
                문자 초안 생성
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
