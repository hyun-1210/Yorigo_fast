import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { relationshipGroups } from '@/lib/data';
import { 
  User, 
  Settings, 
  Bell, 
  Target, 
  TrendingUp, 
  Award,
  ChevronRight,
  Moon,
  HelpCircle,
  LogOut
} from 'lucide-react';

export default function Profile() {
  const totalConnections = relationshipGroups.reduce((sum, g) => sum + g.members.length, 0);
  const avgSatisfaction = Math.round(
    relationshipGroups.reduce((sum, g) => sum + g.satisfaction, 0) / relationshipGroups.length
  );

  return (
    <div className="min-h-full pb-4">
      <div className="px-5 pt-8 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
            <AvatarFallback className="bg-gradient-to-br from-primary to-purple-600 text-white text-2xl font-bold">
              사용자
            </AvatarFallback>
          </Avatar>
          <h1 className="text-xl font-bold text-foreground mb-1">사용자님</h1>
          <p className="text-sm text-muted-foreground mb-4">관계 관리를 시작한 지 30일째</p>
          <div className="flex justify-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Award className="w-3 h-3" />
              관계 탐험가
            </Badge>
          </div>
        </motion.div>
      </div>

      <div className="px-4 grid grid-cols-3 gap-3 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-primary">{totalConnections}</p>
              <p className="text-xs text-muted-foreground">총 연결</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
        >
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-500">{avgSatisfaction}%</p>
              <p className="text-xs text-muted-foreground">평균 만족도</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-500">{relationshipGroups.length}</p>
              <p className="text-xs text-muted-foreground">그룹</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="px-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card>
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-foreground">이번 주 하이라이트</h2>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    </div>
                    <span className="text-sm text-foreground">가족 만족도 상승</span>
                  </div>
                  <span className="text-sm font-medium text-green-500">+5%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <Target className="w-4 h-4 text-blue-500" />
                    </div>
                    <span className="text-sm text-foreground">목표 달성률</span>
                  </div>
                  <span className="text-sm font-medium text-blue-500">72%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="px-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-foreground">내 목표 비율</h2>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <div className="space-y-3">
                {relationshipGroups.map((group) => (
                  <div key={group.id} className="flex items-center gap-3">
                    <div 
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ background: group.color }}
                    />
                    <span className="text-sm text-foreground flex-1">{group.name}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-500"
                          style={{ 
                            width: `${group.percent}%`,
                            background: group.color
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground w-8 text-right">
                        {group.percent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Card>
            <CardContent className="p-2">
              <div className="space-y-1">
                <button 
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  data-testid="button-edit-profile"
                >
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-foreground">프로필 수정</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
                <button 
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  data-testid="button-notifications"
                >
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-foreground">알림 설정</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
                <button 
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  data-testid="button-settings"
                >
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-foreground">설정</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
                <button 
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  data-testid="button-dark-mode"
                >
                  <div className="flex items-center gap-3">
                    <Moon className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-foreground">다크 모드</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
                <button 
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  data-testid="button-help"
                >
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-foreground">도움말</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
                <button 
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors text-red-500"
                  data-testid="button-logout"
                >
                  <div className="flex items-center gap-3">
                    <LogOut className="w-5 h-5" />
                    <span className="text-sm">로그아웃</span>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="px-4 py-6 text-center">
        <p className="text-xs text-muted-foreground">버전 1.0.0</p>
      </div>
    </div>
  );
}
