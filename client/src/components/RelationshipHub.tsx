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
  { fill: '#A78BFA', glow: 'rgba(167, 139, 250, 0.5)' },
  { fill: '#60A5FA', glow: 'rgba(96, 165, 250, 0.5)' },
  { fill: '#34D399', glow: 'rgba(52, 211, 153, 0.5)' },
  { fill: '#F472B6', glow: 'rgba(244, 114, 182, 0.5)' },
  { fill: '#FBBF24', glow: 'rgba(251, 191, 36, 0.5)' },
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
  const maxRadius = 115;
  const centerX = 150;
  const centerY = 150;

  const gridLevels = [0.25, 0.5, 0.75, 1];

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
      labelX: centerX + Math.cos(angle) * (maxRadius + 28),
      labelY: centerY + Math.sin(angle) * (maxRadius + 28),
    };
  });

  const radarPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  const gradientStops = nodeColors.map((color, i) => ({
    offset: `${(i / (nodeColors.length - 1)) * 100}%`,
    color: color.fill,
  }));

  return (
    <div className="px-4 py-4">
      <div className="relative h-[300px] flex items-center justify-center">
        <div className="relative w-[300px] h-[300px]">
          <svg 
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 300 300"
          >
            <defs>
              <linearGradient id="radarFillGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                {gradientStops.map((stop, i) => (
                  <stop key={i} offset={stop.offset} stopColor={stop.color} stopOpacity="0.45" />
                ))}
              </linearGradient>
              <linearGradient id="radarStrokeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                {gradientStops.map((stop, i) => (
                  <stop key={i} offset={stop.offset} stopColor={stop.color} stopOpacity="1" />
                ))}
              </linearGradient>
              <filter id="radarGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feMerge>
                  <feMergeNode in="blur"/>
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
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: levelIndex * 0.05 }}
                />
              );
            })}

            {dataPoints.map((point, index) => (
              <motion.line
                key={`axis-${index}`}
                x1={centerX}
                y1={centerY}
                x2={centerX + Math.cos(point.angle) * maxRadius}
                y2={centerY + Math.sin(point.angle) * maxRadius}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 + index * 0.05 }}
              />
            ))}

            <motion.path
              d={radarPath}
              fill="url(#radarFillGradient)"
              stroke="url(#radarStrokeGradient)"
              strokeWidth="3"
              strokeLinejoin="round"
              filter="url(#radarGlow)"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            />

            {dataPoints.map((point, index) => {
              const isSelected = selectedGroup === point.group.id;
              const isHovered = hoveredGroup === point.group.id;
              const colors = nodeColors[index];
              
              return (
                <motion.circle
                  key={`data-point-${index}`}
                  cx={point.x}
                  cy={point.y}
                  r={isSelected || isHovered ? 8 : 6}
                  fill={colors.fill}
                  stroke="#fff"
                  strokeWidth="2.5"
                  filter="url(#softGlow)"
                  className="cursor-pointer"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ 
                    scale: 1, 
                    opacity: 1,
                  }}
                  whileHover={{ scale: 1.2 }}
                  transition={{ duration: 0.4, delay: 0.4 + index * 0.05 }}
                  style={{
                    filter: isSelected || isHovered ? `drop-shadow(0 0 10px ${colors.glow})` : undefined,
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
                className="absolute flex flex-col items-center justify-center z-20"
                style={{
                  left: point.labelX,
                  top: point.labelY,
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.5 + index * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <motion.div
                  className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md cursor-pointer"
                  style={{
                    background: isSelected || isHovered 
                      ? `linear-gradient(135deg, ${colors.fill} 0%, ${colors.fill}cc 100%)`
                      : `linear-gradient(135deg, ${colors.fill}50 0%, ${colors.fill}30 100%)`,
                    boxShadow: isSelected || isHovered
                      ? `0 4px 20px ${colors.glow}`
                      : `0 2px 12px ${colors.fill}30`,
                    border: `2px solid ${isSelected ? '#fff' : 'rgba(255,255,255,0.4)'}`,
                  }}
                  animate={{
                    scale: isSelected ? 1.12 : isHovered ? 1.06 : 1,
                  }}
                  transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <span 
                    className="text-[10px] font-bold whitespace-nowrap text-white"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
                  >
                    {point.group.name}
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
