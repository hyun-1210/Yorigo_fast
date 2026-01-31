import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { relationshipGroups, getStatusFromSatisfaction, getStatusColor, type RelationshipGroup } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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

  const nodeCount = relationshipGroups.length;
  const angleStep = (2 * Math.PI) / nodeCount;
  const radius = 95;

  return (
    <div className="px-4 py-4">
      <div className="relative h-[280px] flex items-center justify-center">
        <div className="relative w-[280px] h-[280px]">
          {relationshipGroups.map((group, index) => {
            const angle = angleStep * index - Math.PI / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const isSelected = selectedGroup === group.id;
            const isHovered = hoveredGroup === group.id;
            const status = getStatusFromSatisfaction(group.satisfaction);
            
            const baseSize = 32 + (group.percent * 0.8);
            const size = isSelected || isHovered ? baseSize * 1.15 : baseSize;
            
            const glowIntensity = group.satisfaction / 100;
            const saturation = 70 + (group.satisfaction * 0.3);
            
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
                className="absolute rounded-full flex items-center justify-center text-white font-semibold text-xs shadow-lg cursor-pointer border-2 border-white/20 z-10"
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  width: size,
                  height: size,
                  background: group.color,
                  boxShadow: isSelected 
                    ? `0 0 ${30 * glowIntensity}px ${12 * glowIntensity}px ${group.color}80`
                    : `0 0 ${20 * glowIntensity}px ${8 * glowIntensity}px ${group.color}60`,
                  filter: `saturate(${saturation}%)`,
                  transform: `translate(-50%, -50%) scale(${isSelected ? 1.15 : isHovered ? 1.1 : 1})`,
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ 
                  scale: 1, 
                  opacity: status === 'Risk' ? 0.7 : 1,
                }}
                transition={{
                  scale: { duration: 0.3, delay: index * 0.1 },
                }}
                data-testid={`hub-node-${group.id}`}
              >
                <span className="drop-shadow-md pointer-events-none">{group.name}</span>
              </motion.button>
            );
          })}

          <motion.div 
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-card border border-border flex flex-col items-center justify-center shadow-xl"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <AnimatePresence mode="wait">
              {selectedGroup && selectedGroupData ? (
                <motion.div
                  key="selected"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="text-center"
                >
                  <p className="text-xs text-muted-foreground">포커스</p>
                  <p className="text-lg font-bold" style={{ color: selectedGroupData.color }}>
                    {selectedGroupData.name}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="default"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="text-center"
                >
                  <p className="text-xs text-muted-foreground">균형 점수</p>
                  <p className="text-2xl font-bold text-primary">{totalScore}</p>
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
            transition={{ duration: 0.3 }}
            className="mt-4"
          >
            <Card className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                      style={{ background: selectedGroupData.color }}
                    >
                      {selectedGroupData.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{selectedGroupData.name}</h3>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">비율 {selectedGroupData.percent}%</span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground">만족도 {selectedGroupData.satisfaction}%</span>
                        <Badge 
                          variant={getStatusFromSatisfaction(selectedGroupData.satisfaction) === 'OK' ? 'default' : 'secondary'}
                          className={`text-xs ${getStatusColor(getStatusFromSatisfaction(selectedGroupData.satisfaction))}`}
                        >
                          {getStatusFromSatisfaction(selectedGroupData.satisfaction)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => onSelectGroup(null)}
                    className="p-1 rounded-full hover:bg-muted transition-colors"
                    data-testid="button-close-detail"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedGroupData.members.map((member) => (
                    <Badge 
                      key={member.id} 
                      variant="outline"
                      className="gap-1"
                    >
                      {member.name}
                      {member.lastContact !== undefined && member.lastContact > 0 && (
                        <span className="text-muted-foreground text-[10px]">
                          {member.lastContact}일
                        </span>
                      )}
                    </Badge>
                  ))}
                </div>

                <Button 
                  className="w-full gap-2"
                  size="sm"
                  data-testid="button-generate-message"
                >
                  <MessageSquare className="w-4 h-4" />
                  문자 초안 생성
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
