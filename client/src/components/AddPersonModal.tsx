import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, ChevronDown, Check } from 'lucide-react';
import { useRelationships, useCreatePerson } from '@/hooks/useRelationships';
import { useToast } from '@/hooks/use-toast';

interface AddPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedGroupId?: string;
  preselectedSubCategoryId?: string;
}

const goalOptions = [
  { value: 'priority', label: '최우선', desc: '매일 신경 쓰고 싶어요' },
  { value: 'close', label: '가깝게', desc: '자주 연락하고 싶어요' },
  { value: 'regular', label: '정기적', desc: '정기적으로 연락해요' },
  { value: 'casual', label: '가끔', desc: '필요할 때 연락해요' },
  { value: 'minimal', label: '최소한', desc: '특별한 경우에만' },
] as const;

export default function AddPersonModal({ isOpen, onClose, preselectedGroupId, preselectedSubCategoryId }: AddPersonModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState(preselectedGroupId || '');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(preselectedSubCategoryId || '');
  const [goal, setGoal] = useState<'minimal' | 'casual' | 'regular' | 'close' | 'priority'>('regular');
  const [satisfaction, setSatisfaction] = useState(50);
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  const [showSubCategoryDropdown, setShowSubCategoryDropdown] = useState(false);
  const [showGoalDropdown, setShowGoalDropdown] = useState(false);

  const { data: groups } = useRelationships();
  const createPersonMutation = useCreatePerson();
  const { toast } = useToast();

  const selectedGroup = useMemo(() => {
    return groups?.find(g => g.id === selectedGroupId);
  }, [groups, selectedGroupId]);

  const subCategories = useMemo(() => {
    return selectedGroup?.subCategories || [];
  }, [selectedGroup]);

  const selectedSubCategory = useMemo(() => {
    return subCategories.find(sc => sc.id === selectedSubCategoryId);
  }, [subCategories, selectedSubCategoryId]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast({ title: '이름을 입력해주세요', variant: 'destructive' });
      return;
    }
    if (!selectedGroupId) {
      toast({ title: '카테고리를 선택해주세요', variant: 'destructive' });
      return;
    }

    try {
      await createPersonMutation.mutateAsync({
        groupId: selectedGroupId,
        subCategoryId: selectedSubCategoryId || null,
        name: name.trim(),
        role: role.trim() || undefined,
        satisfaction,
        goal,
      });

      toast({ title: `${name}님이 추가되었습니다` });
      resetForm();
      onClose();
    } catch (error) {
      toast({ title: '추가 중 오류가 발생했습니다', variant: 'destructive' });
    }
  };

  const resetForm = () => {
    setName('');
    setRole('');
    setSelectedGroupId(preselectedGroupId || '');
    setSelectedSubCategoryId(preselectedSubCategoryId || '');
    setGoal('regular');
    setSatisfaction(50);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            className="relative w-full max-w-[390px] bg-white rounded-t-3xl overflow-hidden"
            style={{
              maxHeight: '85vh',
              boxShadow: '0 -10px 40px rgba(0,0,0,0.15)',
            }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="sticky top-0 bg-white z-10 px-5 pt-4 pb-3 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ 
                      background: 'linear-gradient(135deg, hsl(255, 85%, 65%) 0%, hsl(280, 85%, 55%) 100%)',
                    }}
                  >
                    <UserPlus className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground">새 사람 추가</h2>
                </div>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover-elevate"
                  style={{ background: 'rgba(0,0,0,0.05)' }}
                  data-testid="button-close-add-person"
                >
                  <X className="w-4 h-4 text-foreground/60" />
                </button>
              </div>
            </div>

            <div className="px-5 py-4 space-y-4 overflow-y-auto" style={{ maxHeight: 'calc(85vh - 140px)' }}>
              <div>
                <label className="block text-sm font-medium text-foreground/70 mb-2">이름 *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="이름을 입력하세요"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none transition-all text-foreground"
                  data-testid="input-person-name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground/70 mb-2">관계</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="예: 어머니, 상사, 친구"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none transition-all text-foreground"
                  data-testid="input-person-role"
                />
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-foreground/70 mb-2">카테고리 *</label>
                <button
                  type="button"
                  onClick={() => setShowGroupDropdown(!showGroupDropdown)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 flex items-center justify-between text-left hover-elevate"
                  data-testid="button-select-group"
                >
                  {selectedGroup ? (
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ background: selectedGroup.color }}
                      />
                      <span className="text-foreground">{selectedGroup.name}</span>
                    </div>
                  ) : (
                    <span className="text-foreground/40">카테고리 선택</span>
                  )}
                  <ChevronDown className="w-4 h-4 text-foreground/40" />
                </button>
                <AnimatePresence>
                  {showGroupDropdown && (
                    <motion.div
                      className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-gray-200 shadow-lg z-20 overflow-hidden"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      {groups?.map((group) => (
                        <button
                          key={group.id}
                          type="button"
                          onClick={() => {
                            setSelectedGroupId(group.id);
                            setSelectedSubCategoryId('');
                            setShowGroupDropdown(false);
                          }}
                          className="w-full px-4 py-3 flex items-center gap-2 hover-elevate text-left"
                          data-testid={`option-group-${group.id}`}
                        >
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ background: group.color }}
                          />
                          <span className="text-foreground">{group.name}</span>
                          {selectedGroupId === group.id && (
                            <Check className="w-4 h-4 text-purple-500 ml-auto" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {subCategories.length > 0 && (
                <div className="relative">
                  <label className="block text-sm font-medium text-foreground/70 mb-2">세부 카테고리</label>
                  <button
                    type="button"
                    onClick={() => setShowSubCategoryDropdown(!showSubCategoryDropdown)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 flex items-center justify-between text-left hover-elevate"
                    data-testid="button-select-subcategory"
                  >
                    {selectedSubCategory ? (
                      <span className="text-foreground">{selectedSubCategory.name}</span>
                    ) : (
                      <span className="text-foreground/40">세부 카테고리 선택 (선택사항)</span>
                    )}
                    <ChevronDown className="w-4 h-4 text-foreground/40" />
                  </button>
                  <AnimatePresence>
                    {showSubCategoryDropdown && (
                      <motion.div
                        className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-gray-200 shadow-lg z-20 overflow-hidden"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSubCategoryId('');
                            setShowSubCategoryDropdown(false);
                          }}
                          className="w-full px-4 py-3 flex items-center hover-elevate text-left"
                        >
                          <span className="text-foreground/60">선택 안함</span>
                        </button>
                        {subCategories.map((sc) => (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => {
                              setSelectedSubCategoryId(sc.id);
                              setShowSubCategoryDropdown(false);
                            }}
                            className="w-full px-4 py-3 flex items-center justify-between hover-elevate text-left"
                            data-testid={`option-subcategory-${sc.id}`}
                          >
                            <span className="text-foreground">{sc.name}</span>
                            {selectedSubCategoryId === sc.id && (
                              <Check className="w-4 h-4 text-purple-500" />
                            )}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <div className="relative">
                <label className="block text-sm font-medium text-foreground/70 mb-2">관계 목표</label>
                <button
                  type="button"
                  onClick={() => setShowGoalDropdown(!showGoalDropdown)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 flex items-center justify-between text-left hover-elevate"
                  data-testid="button-select-goal"
                >
                  <span className="text-foreground">
                    {goalOptions.find(g => g.value === goal)?.label}
                  </span>
                  <ChevronDown className="w-4 h-4 text-foreground/40" />
                </button>
                <AnimatePresence>
                  {showGoalDropdown && (
                    <motion.div
                      className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-gray-200 shadow-lg z-20 overflow-hidden"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      {goalOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setGoal(option.value);
                            setShowGoalDropdown(false);
                          }}
                          className="w-full px-4 py-3 flex items-center justify-between hover-elevate text-left"
                          data-testid={`option-goal-${option.value}`}
                        >
                          <div>
                            <div className="text-foreground font-medium">{option.label}</div>
                            <div className="text-xs text-foreground/50">{option.desc}</div>
                          </div>
                          {goal === option.value && (
                            <Check className="w-4 h-4 text-purple-500" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground/70 mb-2">
                  현재 만족도: {satisfaction}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={satisfaction}
                  onChange={(e) => setSatisfaction(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  data-testid="slider-satisfaction"
                />
                <div className="flex justify-between text-xs text-foreground/40 mt-1">
                  <span>불만족</span>
                  <span>매우 만족</span>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white px-5 py-4 border-t border-gray-100">
              <motion.button
                onClick={handleSubmit}
                disabled={createPersonMutation.isPending}
                className="w-full py-3.5 rounded-xl font-semibold text-white"
                style={{
                  background: 'linear-gradient(135deg, hsl(255, 85%, 65%) 0%, hsl(280, 85%, 55%) 100%)',
                }}
                whileTap={{ scale: 0.98 }}
                data-testid="button-submit-add-person"
              >
                {createPersonMutation.isPending ? '추가 중...' : '추가하기'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
