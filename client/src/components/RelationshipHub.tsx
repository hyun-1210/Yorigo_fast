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

const wedgeColors = [
  { fill: '#A78BFA', light: '#A78BFA40' },
  { fill: '#60A5FA', light: '#60A5FA40' },
  { fill: '#34D399', light: '#34D39940' },
  { fill: '#F472B6', light: '#F472B640' },
  { fill: '#FBBF24', light: '#FBBF2440' },
];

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
  const radius = 110;
  const labelRadius = 70;
  const centerX = 140;
  const centerY = 140;

  const vertices = relationshipGroups.slice(0, 5).map((_, index) => {
    const angle = angleStep * index - Math.PI / 2;
    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    };
  });

  const labelPositions = relationshipGroups.slice(0, 5).map((_, index) => {
    const angle = angleStep * index - Math.PI / 2 + angleStep / 2;
    return {
      x: centerX + Math.cos(angle) * labelRadius,
      y: centerY + Math.sin(angle) * labelRadius,
    };
  });

  const pentagonPath = vertices.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <div className="px-4 py-4">
      <div className="relative h-[280px] flex items-center justify-center">
        <div className="relative w-[280px] h-[280px]">
          <svg 
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 280 280"
          >
            <defs>
              <linearGradient id="borderGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(167, 139, 250, 0.4)" />
                <stop offset="25%" stopColor="rgba(96, 165, 250, 0.3)" />
                <stop offset="50%" stopColor="rgba(52, 211, 153, 0.3)" />
                <stop offset="75%" stopColor="rgba(244, 114, 182, 0.3)" />
                <stop offset="100%" stopColor="rgba(251, 191, 36, 0.4)" />
              </linearGradient>
              <filter id="softGlow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            {relationshipGroups.slice(0, 5).map((group, index) => {
              const nextIndex = (index + 1) % 5;
              const isSelected = selectedGroup === group.id;
              const isHovered = hoveredGroup === group.id;
              const colors = wedgeColors[index];
              
              const pathD = `
                M ${centerX} ${centerY}
                L ${vertices[index].x} ${vertices[index].y}
                L ${vertices[nextIndex].x} ${vertices[nextIndex].y}
                Z
              `;
              
              return (
                <motion.path
                  key={`wedge-${index}`}
                  d={pathD}
                  fill={isSelected || isHovered ? colors.fill : colors.light}
                  stroke="transparent"
                  className="cursor-pointer"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ 
                    opacity: isSelected || isHovered ? 0.85 : 0.6, 
                    scale: 1,
                  }}
                  transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                  onClick={() => onSelectGroup(isSelected ? null : group.id)}
                  onMouseEnter={() => setHoveredGroup(group.id)}
                  onMouseLeave={() => setHoveredGroup(null)}
                  data-testid={`hub-node-${group.id}`}
                />
              );
            })}

            <motion.path
              d={pentagonPath}
              fill="none"
              stroke="url(#borderGradient)"
              strokeWidth="2"
              filter="url(#softGlow)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            />

            {vertices.map((vertex, index) => (
              <motion.line
                key={`line-${index}`}
                x1={centerX}
                y1={centerY}
                x2={vertex.x}
                y2={vertex.y}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.05 }}
              />
            ))}
          </svg>

          {relationshipGroups.slice(0, 5).map((group, index) => {
            const vertex = vertices[index];
            const isSelected = selectedGroup === group.id;
            const isHovered = hoveredGroup === group.id;
            const colors = wedgeColors[index];
            
            const angle = angleStep * index - Math.PI / 2;
            const labelOffset = 28;
            const labelX = vertex.x + Math.cos(angle) * labelOffset;
            const labelY = vertex.y + Math.sin(angle) * labelOffset;
            
            return (
              <motion.button
                key={`label-${group.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectGroup(isSelected ? null : group.id);
                }}
                onMouseEnter={() => setHoveredGroup(group.id)}
                onMouseLeave={() => setHoveredGroup(null)}
                className="absolute flex flex-col items-center justify-center z-20"
                style={{
                  left: labelX,
                  top: labelY,
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <motion.div
                  className="w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md cursor-pointer"
                  style={{
                    background: isSelected || isHovered 
                      ? `linear-gradient(135deg, ${colors.fill} 0%, ${colors.fill}cc 100%)`
                      : `linear-gradient(135deg, ${colors.fill}60 0%, ${colors.fill}40 100%)`,
                    boxShadow: isSelected || isHovered
                      ? `0 4px 20px ${colors.fill}60`
                      : `0 2px 12px ${colors.fill}40`,
                    border: `2px solid ${isSelected ? '#fff' : 'rgba(255,255,255,0.3)'}`,
                  }}
                  animate={{
                    scale: isSelected ? 1.15 : isHovered ? 1.08 : 1,
                  }}
                  transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <span 
                    className="text-[10px] font-bold whitespace-nowrap text-white"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
                  >
                    {group.name}
                  </span>
                </motion.div>
              </motion.button>
            );
          })}

          <motion.div 
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full flex flex-col items-center justify-center backdrop-blur-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.08) 100%)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.3)',
              border: '1px solid rgba(255,255,255,0.2)',
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <AnimatePresence mode="wait">
              {selectedGroup && selectedGroupData ? (
                <motion.div
                  key="selected"
                  initial={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                  transition={{ duration: 0.25 }}
                  className="text-center"
                >
                  <p className="text-[9px] text-white/70 mb-0.5">만족도</p>
                  <p className="text-lg font-bold text-white" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                    {selectedGroupData.satisfaction}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="default"
                  initial={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                  transition={{ duration: 0.25 }}
                  className="text-center"
                >
                  <p className="text-[9px] text-white/70 mb-0.5">만족도</p>
                  <p className="text-xl font-bold text-white" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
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
                background: `linear-gradient(135deg, ${selectedGroupData.color}20 0%, ${selectedGroupData.color}10 100%)`,
                boxShadow: '0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.15)',
                border: `1px solid ${selectedGroupData.color}40`,
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-semibold backdrop-blur-xl"
                    style={{ 
                      background: `linear-gradient(135deg, ${selectedGroupData.color}60 0%, ${selectedGroupData.color}40 100%)`,
                      color: '#fff',
                      border: `1px solid ${selectedGroupData.color}60`,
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
