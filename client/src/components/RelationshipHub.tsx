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

  return (
    <div className="px-4 py-4">
      <div className="relative h-[280px] flex items-center justify-center">
        <div className="relative w-[280px] h-[280px]">
          <svg 
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 280 280"
          >
            <defs>
              {relationshipGroups.slice(0, 5).map((group, index) => (
                <linearGradient 
                  key={`gradient-${index}`} 
                  id={`wedgeGradient-${index}`} 
                  x1="50%" 
                  y1="50%" 
                  x2="100%" 
                  y2="0%"
                >
                  <stop offset="0%" stopColor={`${group.color}15`} />
                  <stop offset="100%" stopColor={`${group.color}35`} />
                </linearGradient>
              ))}
              <filter id="glow">
                <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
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
                  fill={`url(#wedgeGradient-${index})`}
                  stroke={isSelected ? group.color : 'rgba(255,255,255,0.15)'}
                  strokeWidth={isSelected ? 2 : 1}
                  filter="url(#glow)"
                  className="cursor-pointer"
                  style={{
                    opacity: isSelected || isHovered ? 1 : 0.8,
                  }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ 
                    opacity: isSelected || isHovered ? 1 : 0.8, 
                    scale: 1,
                  }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                  onClick={() => onSelectGroup(isSelected ? null : group.id)}
                  onMouseEnter={() => setHoveredGroup(group.id)}
                  onMouseLeave={() => setHoveredGroup(null)}
                  data-testid={`hub-node-${group.id}`}
                />
              );
            })}

            {vertices.map((vertex, index) => (
              <motion.line
                key={`line-${index}`}
                x1={centerX}
                y1={centerY}
                x2={vertex.x}
                y2={vertex.y}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.05 }}
              />
            ))}
          </svg>

          {relationshipGroups.slice(0, 5).map((group, index) => {
            const pos = labelPositions[index];
            const isSelected = selectedGroup === group.id;
            const isHovered = hoveredGroup === group.id;
            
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
                className="absolute flex items-center justify-center cursor-pointer z-10 pointer-events-auto"
                style={{
                  left: pos.x,
                  top: pos.y,
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <motion.div
                  className="px-2.5 py-1 rounded-full backdrop-blur-md"
                  style={{
                    background: isSelected || isHovered
                      ? `linear-gradient(135deg, ${group.color}60 0%, ${group.color}40 100%)`
                      : 'rgba(255,255,255,0.08)',
                    boxShadow: isSelected || isHovered
                      ? `0 4px 16px ${group.color}40`
                      : '0 2px 8px rgba(0,0,0,0.1)',
                    border: isSelected 
                      ? `1.5px solid ${group.color}` 
                      : '1px solid rgba(255,255,255,0.1)',
                  }}
                  animate={{
                    scale: isSelected ? 1.1 : isHovered ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <span 
                    className="text-[11px] font-semibold whitespace-nowrap"
                    style={{ 
                      color: isSelected || isHovered ? '#fff' : 'var(--foreground)',
                      opacity: isSelected || isHovered ? 1 : 0.7,
                      textShadow: isSelected || isHovered ? '0 1px 2px rgba(0,0,0,0.3)' : 'none',
                    }}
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
              background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.08) 100%)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.25)',
              border: '1px solid rgba(255,255,255,0.18)',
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
                  <p className="text-lg font-bold" style={{ color: selectedGroupData.color }}>
                    {selectedGroupData.satisfaction}%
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
                  <p className="text-xl font-bold bg-gradient-to-br from-purple-400 to-violet-500 bg-clip-text text-transparent">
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
                background: `linear-gradient(135deg, ${selectedGroupData.color}15 0%, ${selectedGroupData.color}08 100%)`,
                boxShadow: '0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.15)',
                border: `1px solid ${selectedGroupData.color}30`,
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-semibold backdrop-blur-xl"
                    style={{ 
                      background: `linear-gradient(135deg, ${selectedGroupData.color}50 0%, ${selectedGroupData.color}30 100%)`,
                      color: '#fff',
                      border: `1px solid ${selectedGroupData.color}50`,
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
