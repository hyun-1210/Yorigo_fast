import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { relationshipGroups as staticRelationshipGroups, RelationshipGroup } from '@/lib/data';

interface CategorySettings {
  goal: string;
  satisfaction: number;
  importance?: number;
}

interface RelationshipHubProps {
  selectedGroup: string | null;
  onSelectGroup: (groupId: string | null) => void;
  selectedCategories?: string[];
  categorySettings?: Record<string, CategorySettings>;
  groups?: RelationshipGroup[];
}

const summaryMessages = [
  "관계는 망가질 때가 아니라, 방치될 때 무너져요",
  "가족 목표 40% 중 현재 18% — 엄마에게 연락해보세요",
  "지금 연락하면 가장 효과적인 타이밍이에요",
  "중요한 관계일수록 시스템이 챙겨드릴게요",
  "생각하지 않아도 관계가 유지되는 삶을 만들어요",
  "의사결정은 줄이고, 행동만 하세요",
  "당신이 되고 싶은 사람에 가까워지고 있어요",
];

const getNodeColor = (color: string) => {
  return {
    fill: color,
    glow: `${color}99`,
  };
};

export default function RelationshipHub({ selectedGroup, onSelectGroup, selectedCategories, categorySettings, groups: apiGroups }: RelationshipHubProps) {
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);
  
  // Map onboarding category IDs to actual group names
  const categoryToGroupName: Record<string, string> = {
    'family': '가족',
    'work': '직장',
    'friend': '친구',
    'lover': '연인',
    'mentor': '멘토',
    'social': '사회',
    'archive': '과거',
  };
  
  // Reverse mapping: group name to category ID
  const groupNameToCategory: Record<string, string> = Object.fromEntries(
    Object.entries(categoryToGroupName).map(([k, v]) => [v, k])
  );

  // Filter groups based on selected categories from onboarding and apply user's satisfaction values
  const relationshipGroups = useMemo(() => {
    // Use API groups if available, otherwise fall back to static data
    let groups = (apiGroups && apiGroups.length > 0) ? apiGroups : staticRelationshipGroups;
    
    if (selectedCategories && selectedCategories.length > 0) {
      // Map selected category IDs to group names for filtering
      const selectedGroupNames = selectedCategories.map(cat => categoryToGroupName[cat]).filter(Boolean);
      groups = groups.filter(g => selectedGroupNames.includes(g.name));
    }
    
    // Override satisfaction with user's settings if available
    if (categorySettings) {
      groups = groups.map(g => {
        const categoryId = groupNameToCategory[g.name];
        return {
          ...g,
          satisfaction: (categoryId && categorySettings[categoryId]?.satisfaction) || g.satisfaction,
        };
      });
    }
    
    return groups;
  }, [selectedCategories, categorySettings, apiGroups]);
  
  const totalScore = useMemo(() => {
    if (relationshipGroups.length === 0) return 0;
    const avgSatisfaction = relationshipGroups.reduce((sum, g) => sum + g.satisfaction, 0) / relationshipGroups.length;
    return Math.round(avgSatisfaction);
  }, [relationshipGroups]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % summaryMessages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const selectedGroupData = relationshipGroups.find(g => g.id === selectedGroup);

  const nodeCount = relationshipGroups.length;
  const angleStep = (2 * Math.PI) / nodeCount;
  const maxRadius = nodeCount <= 5 ? 100 : nodeCount <= 6 ? 95 : 85;
  const centerX = 140;
  const centerY = 140;

  const gridLevels = [0.33, 0.66, 1];

  const lineExtend = nodeCount <= 5 ? 35 : nodeCount <= 6 ? 32 : 28;
  
  const dataPoints = relationshipGroups.map((group, index) => {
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
      lineEndX: centerX + Math.cos(angle) * (maxRadius + lineExtend),
      lineEndY: centerY + Math.sin(angle) * (maxRadius + lineExtend),
    };
  });

  const radarPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <div className="px-5 py-2 flex flex-col h-full">
      <motion.div 
        className="mb-3 shrink-0"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div 
          className="rounded-2xl p-3 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 4px 24px rgba(139,92,246,0.08), 0 1px 3px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.8)',
            border: '1px solid rgba(255,255,255,0.6)',
          }}
        >
          <div 
            className="absolute inset-0 opacity-30"
            style={{
              background: 'linear-gradient(135deg, rgba(167,139,250,0.15) 0%, rgba(96,165,250,0.1) 50%, rgba(244,114,182,0.1) 100%)',
            }}
          />
          <div className="relative flex flex-col gap-2">
            <div className="h-[18px] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={messageIndex}
                  className="text-[13px] text-foreground/70 font-medium leading-snug"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                >
                  {summaryMessages[messageIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between">
              <AnimatePresence mode="wait">
                {selectedGroup && selectedGroupData ? (
                  <motion.div
                    key="selected-display"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center gap-3"
                  >
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ 
                        background: `linear-gradient(135deg, ${selectedGroupData.color}25 0%, ${selectedGroupData.color}10 100%)`,
                        border: `1.5px solid ${selectedGroupData.color}30`,
                      }}
                    >
                      <span 
                        className="text-[18px] font-bold"
                        style={{ color: selectedGroupData.color }}
                      >
                        {selectedGroupData.name.charAt(0)}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span 
                        className="text-[16px] font-bold leading-tight"
                        style={{ color: selectedGroupData.color }}
                      >
                        {selectedGroupData.name}
                      </span>
                      <span className="text-[11px] text-foreground/40 font-medium">만족도</span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="default-display"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center gap-3"
                  >
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ 
                        background: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(96,165,250,0.1) 100%)',
                        border: '1.5px solid rgba(139,92,246,0.2)',
                      }}
                    >
                      <span 
                        className="text-[16px]"
                        style={{ 
                          background: 'linear-gradient(135deg, #8B5CF6 0%, #60A5FA 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }}
                      >
                        ✦
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[16px] font-bold text-foreground leading-tight">관계 만족도</span>
                      <span className="text-[11px] text-foreground/40 font-medium">전체 평균</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              
            <AnimatePresence mode="wait">
              {selectedGroup && selectedGroupData ? (
                <motion.div
                  key="selected-score"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-baseline gap-0.5"
                >
                  <span 
                    className="text-[32px] font-bold"
                    style={{ 
                      color: selectedGroupData.color,
                      textShadow: `0 2px 12px ${selectedGroupData.color}25`,
                    }}
                  >
                    {selectedGroupData.satisfaction}
                  </span>
                  <span className="text-[14px] font-semibold text-foreground/30">점</span>
                </motion.div>
              ) : (
                <motion.div
                  key="default-score"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-baseline gap-0.5"
                >
                  <span 
                    className="text-[32px] font-bold"
                    style={{ 
                      background: 'linear-gradient(135deg, #8B5CF6 0%, #60A5FA 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    {totalScore}
                  </span>
                  <span className="text-[14px] font-medium text-foreground/40">점</span>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 relative flex items-center justify-center min-h-0">
        <div className="relative" style={{ width: '280px', height: '280px' }}>
          <svg 
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 280 280"
          >
            <defs>
              <radialGradient id="radarFillGradient" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stopColor="#818CF8" stopOpacity="0.6" />
                <stop offset="40%" stopColor="#60A5FA" stopOpacity="0.45" />
                <stop offset="70%" stopColor="#34D399" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#F472B6" stopOpacity="0.25" />
              </radialGradient>
              <linearGradient id="radarStrokeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C4B5FD" stopOpacity="1" />
                <stop offset="30%" stopColor="#93C5FD" stopOpacity="1" />
                <stop offset="60%" stopColor="#6EE7B7" stopOpacity="1" />
                <stop offset="100%" stopColor="#F9A8D4" stopOpacity="1" />
              </linearGradient>
              <linearGradient id="innerGlowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E0E7FF" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#FCE7F3" stopOpacity="0.15" />
              </linearGradient>
              <filter id="radarGlow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="12" result="coloredBlur"/>
                <feColorMatrix in="coloredBlur" type="saturate" values="1.5" result="saturatedBlur"/>
                <feMerge>
                  <feMergeNode in="saturatedBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur"/>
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
                  stroke={`rgba(139,92,246,${0.08 + levelIndex * 0.03})`}
                  strokeWidth="1"
                  strokeDasharray={levelIndex === 0 ? "2 4" : levelIndex === 1 ? "3 3" : "none"}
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
                x2={point.lineEndX}
                y2={point.lineEndY}
                stroke="rgba(139,92,246,0.15)"
                strokeWidth="1"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.15 + index * 0.05 }}
              />
            ))}

            <motion.circle
              cx={centerX}
              cy={centerY}
              r={6}
              fill="rgba(255,255,255,0.8)"
              stroke="rgba(139,92,246,0.4)"
              strokeWidth="2"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              style={{ filter: 'drop-shadow(0 0 6px rgba(139,92,246,0.4))' }}
            />
            <motion.circle
              cx={centerX}
              cy={centerY}
              r={3}
              fill="rgba(139,92,246,0.6)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.25 }}
            />

            <motion.g
              style={{ transformOrigin: '140px 140px' }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ 
                opacity: 1,
                scale: [1, 1.03, 1],
              }}
              transition={{ 
                opacity: { duration: 0.7, delay: 0.3 },
                scale: { duration: 4, repeat: Infinity, ease: "easeInOut" },
              }}
            >
              <motion.path
                d={radarPath}
                fill="url(#radarFillGradient)"
                stroke="none"
                filter="url(#radarGlow)"
                animate={{ 
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{ 
                  opacity: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                }}
              />
              
              <motion.path
                d={radarPath}
                fill="url(#innerGlowGradient)"
                stroke="url(#radarStrokeGradient)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                filter="url(#softGlow)"
              />
            </motion.g>

            {dataPoints.map((point, index) => {
              const isSelected = selectedGroup === point.group.id;
              const isHovered = hoveredGroup === point.group.id;
              const colors = getNodeColor(point.group.color);
              const isActive = isSelected || isHovered;
              
              return (
                <g key={`data-point-${index}`}>
                  <motion.circle
                    cx={point.x}
                    cy={point.y}
                    r={isActive ? 10 : 7}
                    fill={`${colors.fill}30`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.5 + index * 0.03 }}
                    style={{
                      filter: `blur(3px)`,
                    }}
                  />
                  <motion.circle
                    cx={point.x}
                    cy={point.y}
                    r={isActive ? 6 : 4}
                    fill={colors.fill}
                    stroke="rgba(255,255,255,0.9)"
                    strokeWidth={isActive ? 2.5 : 2}
                    className="cursor-pointer"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.3 }}
                    transition={{ duration: 0.4, delay: 0.5 + index * 0.03 }}
                    style={{
                      filter: isActive ? `drop-shadow(0 0 10px ${colors.glow})` : `drop-shadow(0 0 4px ${colors.glow})`,
                    }}
                    onClick={() => onSelectGroup(isSelected ? null : point.group.id)}
                    onMouseEnter={() => setHoveredGroup(point.group.id)}
                    onMouseLeave={() => setHoveredGroup(null)}
                    data-testid={`hub-node-${point.group.id}`}
                  />
                </g>
              );
            })}
          </svg>

          {dataPoints.map((point, index) => {
            const isSelected = selectedGroup === point.group.id;
            const isHovered = hoveredGroup === point.group.id;
            const colors = getNodeColor(point.group.color);
            const isActive = isSelected || isHovered;
            
            const labelX = point.lineEndX;
            const labelY = point.lineEndY;
            
            const fontSize = nodeCount <= 5 ? 12 : nodeCount <= 6 ? 11 : 10;
            const percentSize = nodeCount <= 5 ? 10 : nodeCount <= 6 ? 9 : 8;
            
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
                transition={{ duration: 0.4, delay: 0.6 + index * 0.04 }}
              >
                <motion.div
                  className="flex flex-col items-center cursor-pointer"
                  animate={{ scale: isActive ? 1.1 : 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <span
                    className="font-bold whitespace-nowrap"
                    style={{
                      fontSize: `${fontSize}px`,
                      color: isActive ? colors.fill : 'rgba(0,0,0,0.75)',
                    }}
                  >
                    {point.group.name}
                  </span>
                  <span
                    className="font-semibold whitespace-nowrap"
                    style={{
                      fontSize: `${percentSize}px`,
                      color: isActive ? colors.fill : 'rgba(0,0,0,0.5)',
                    }}
                  >
                    {point.group.satisfaction}%
                  </span>
                </motion.div>
              </motion.button>
            );
          })}

        </div>
      </div>
    </div>
  );
}
