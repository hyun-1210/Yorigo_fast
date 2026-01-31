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

const nodeColors = [
  { fill: '#A78BFA', glow: 'rgba(167, 139, 250, 0.6)' },
  { fill: '#60A5FA', glow: 'rgba(96, 165, 250, 0.6)' },
  { fill: '#34D399', glow: 'rgba(52, 211, 153, 0.6)' },
  { fill: '#F472B6', glow: 'rgba(244, 114, 182, 0.6)' },
  { fill: '#FBBF24', glow: 'rgba(251, 191, 36, 0.6)' },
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
  const maxRadius = 130;
  const centerX = 180;
  const centerY = 180;

  const gridLevels = [0.33, 0.66, 1];

  const dataPoints = relationshipGroups.slice(0, 5).map((group, index) => {
    const angle = angleStep * index - Math.PI / 2;
    const satisfactionRatio = group.satisfaction / 100;
    const pointRadius = maxRadius * satisfactionRatio;
    
    return {
      group,
      index,
      angle,
      x: centerX + Math.cos(angle) * pointRadius,
      y: centerY + Math.sin(angle) * pointRadius,
      outerX: centerX + Math.cos(angle) * maxRadius,
      outerY: centerY + Math.sin(angle) * maxRadius,
    };
  });

  const radarPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <div className="px-5 py-2">
      <motion.div 
        className="flex items-center justify-between mb-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-[15px] font-semibold text-foreground">관계 현황</h2>
        <AnimatePresence mode="wait">
          {selectedGroup && selectedGroupData ? (
            <motion.div
              key="selected"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2"
            >
              <span className="text-[12px] text-foreground/50">{selectedGroupData.name}</span>
              <div 
                className="px-2.5 py-1 rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${selectedGroupData.color}30 0%, ${selectedGroupData.color}15 100%)`,
                }}
              >
                <span 
                  className="text-[13px] font-bold"
                  style={{ color: selectedGroupData.color }}
                >
                  {selectedGroupData.satisfaction}점
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="default"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2"
            >
              <span className="text-[12px] text-foreground/50">평균 만족도</span>
              <div 
                className="px-2.5 py-1 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, rgba(167,139,250,0.25) 0%, rgba(96,165,250,0.15) 100%)',
                }}
              >
                <span className="text-[13px] font-bold text-white">
                  {totalScore}점
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="relative flex items-center justify-center" style={{ height: '360px' }}>
        <div className="relative" style={{ width: '360px', height: '360px' }}>
          <svg 
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 360 360"
          >
            <defs>
              <linearGradient id="radarFillGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.4" />
                <stop offset="25%" stopColor="#60A5FA" stopOpacity="0.35" />
                <stop offset="50%" stopColor="#34D399" stopOpacity="0.35" />
                <stop offset="75%" stopColor="#F472B6" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="radarStrokeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A78BFA" stopOpacity="1" />
                <stop offset="25%" stopColor="#60A5FA" stopOpacity="1" />
                <stop offset="50%" stopColor="#34D399" stopOpacity="1" />
                <stop offset="75%" stopColor="#F472B6" stopOpacity="1" />
                <stop offset="100%" stopColor="#FBBF24" stopOpacity="1" />
              </linearGradient>
              <filter id="radarGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            {gridLevels.map((level, levelIndex) => {
              const gridRadius = maxRadius * level;
              const gridPoints = Array.from({ length: nodeCount }, (_, i) => {
                const angle = angleStep * i - Math.PI / 2;
                return {
                  x: centerX + Math.cos(angle) * gridRadius,
                  y: centerY + Math.sin(angle) * gridRadius,
                };
              });
              const gridPath = gridPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';
              
              return (
                <motion.path
                  key={`grid-${levelIndex}`}
                  d={gridPath}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: levelIndex * 0.08 }}
                />
              );
            })}

            {dataPoints.map((point, index) => (
              <motion.line
                key={`axis-${index}`}
                x1={centerX}
                y1={centerY}
                x2={point.outerX}
                y2={point.outerY}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
                strokeDasharray="2 4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.15 + index * 0.05 }}
              />
            ))}

            <motion.path
              d={radarPath}
              fill="url(#radarFillGradient)"
              stroke="url(#radarStrokeGradient)"
              strokeWidth="2"
              strokeLinejoin="round"
              filter="url(#radarGlow)"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            />

            {dataPoints.map((point, index) => {
              const isSelected = selectedGroup === point.group.id;
              const isHovered = hoveredGroup === point.group.id;
              const colors = nodeColors[index];
              const isActive = isSelected || isHovered;
              
              return (
                <motion.circle
                  key={`data-point-${index}`}
                  cx={point.x}
                  cy={point.y}
                  r={isActive ? 6 : 4}
                  fill={colors.fill}
                  stroke="#fff"
                  strokeWidth={isActive ? 2 : 1.5}
                  className="cursor-pointer"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.3 }}
                  transition={{ duration: 0.4, delay: 0.5 + index * 0.04 }}
                  style={{
                    filter: isActive ? `drop-shadow(0 0 8px ${colors.glow})` : 'none',
                  }}
                  onClick={() => onSelectGroup(isSelected ? null : point.group.id)}
                  onMouseEnter={() => setHoveredGroup(point.group.id)}
                  onMouseLeave={() => setHoveredGroup(null)}
                  data-testid={`hub-node-${point.group.id}`}
                />
              );
            })}
          </svg>

          {dataPoints.map((point, index) => {
            const isSelected = selectedGroup === point.group.id;
            const isHovered = hoveredGroup === point.group.id;
            const colors = nodeColors[index];
            const isActive = isSelected || isHovered;
            
            const labelOffset = 35;
            const labelX = centerX + Math.cos(point.angle) * (maxRadius + labelOffset);
            const labelY = centerY + Math.sin(point.angle) * (maxRadius + labelOffset);
            
            return (
              <motion.button
                key={`label-${point.group.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectGroup(isSelected ? null : point.group.id);
                }}
                onMouseEnter={() => setHoveredGroup(point.group.id)}
                onMouseLeave={() => setHoveredGroup(null)}
                className="absolute flex items-center justify-center z-20"
                style={{
                  left: labelX,
                  top: labelY,
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.6 + index * 0.05 }}
              >
                <motion.div
                  className="px-2.5 py-1 rounded-full cursor-pointer"
                  style={{
                    background: isActive 
                      ? `linear-gradient(135deg, ${colors.fill} 0%, ${colors.fill}cc 100%)`
                      : `linear-gradient(135deg, ${colors.fill}40 0%, ${colors.fill}25 100%)`,
                    boxShadow: isActive 
                      ? `0 2px 12px ${colors.glow}`
                      : `0 2px 8px ${colors.fill}20`,
                    border: `1.5px solid ${isActive ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.15)'}`,
                  }}
                  animate={{ scale: isActive ? 1.08 : 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <span 
                    className="text-[11px] font-bold whitespace-nowrap text-white"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
                  >
                    {point.group.name}
                  </span>
                </motion.div>
              </motion.button>
            );
          })}

          <motion.div 
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)',
              boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
        </div>
      </div>

      <AnimatePresence>
        {selectedGroupData && (
          <motion.div
            initial={{ opacity: 0, y: 16, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 16, height: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="mt-3"
          >
            <div 
              className="rounded-2xl overflow-hidden p-4"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-semibold text-white"
                    style={{ 
                      background: `linear-gradient(135deg, ${selectedGroupData.color} 0%, ${selectedGroupData.color}cc 100%)`,
                    }}
                  >
                    {selectedGroupData.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-[15px]">{selectedGroupData.name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[12px] text-foreground/50">{selectedGroupData.percent}% 비중</span>
                      <span className="text-foreground/20">·</span>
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
                  className="p-1.5 rounded-full transition-colors hover:bg-white/10"
                  data-testid="button-close-detail"
                >
                  <X className="w-4 h-4 text-foreground/40" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {selectedGroupData.members.map((member) => (
                  <div 
                    key={member.id}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px]"
                    style={{ 
                      background: 'rgba(255,255,255,0.06)',
                    }}
                  >
                    <span className="text-foreground/80 font-medium">{member.name}</span>
                    {member.lastContact !== undefined && member.lastContact > 0 && (
                      <span className="text-foreground/35">
                        {member.lastContact}일
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <Button 
                className="w-full gap-2 rounded-xl h-11"
                style={{
                  background: `linear-gradient(135deg, ${selectedGroupData.color} 0%, ${selectedGroupData.color}dd 100%)`,
                }}
                data-testid="button-generate-message"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="font-medium">문자 초안 생성</span>
                <ChevronRight className="w-4 h-4 ml-auto" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
