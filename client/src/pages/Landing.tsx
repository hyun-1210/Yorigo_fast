import { motion } from 'framer-motion';
import { Sparkles, Heart, Users, TrendingUp, Shield, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div 
      className="h-full flex flex-col overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, rgba(139,92,246,0.08) 0%, rgba(255,255,255,0) 50%, rgba(236,72,153,0.05) 100%)',
      }}
    >
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 pt-8 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div 
              className="w-20 h-20 mx-auto mb-4 rounded-3xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 50%, #EC4899 100%)',
                boxShadow: '0 8px 32px rgba(139,92,246,0.35)',
              }}
            >
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            
            <h1 className="text-2xl font-bold text-foreground mb-2">ANBU</h1>
            <p className="text-sm text-foreground/60 mb-1">관계 코치</p>
            <p className="text-xs text-foreground/40">소중한 관계를 체계적으로 관리하세요</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-8 space-y-3"
          >
            {[
              { icon: Heart, title: '관계 시각화', desc: '7개 카테고리로 관계를 한눈에', color: '#EC4899' },
              { icon: Users, title: 'AI 코칭', desc: '맞춤형 관계 조언을 받아보세요', color: '#8B5CF6' },
              { icon: TrendingUp, title: 'D-Day 관리', desc: '중요한 날을 놓치지 마세요', color: '#3B82F6' },
              { icon: Shield, title: '스마트 알림', desc: '연락 시점을 똑똑하게 알려줘요', color: '#22C55E' },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + idx * 0.1 }}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 100%)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255,255,255,0.5)',
                }}
              >
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${feature.color}15` }}
                >
                  <feature.icon className="w-5 h-5" style={{ color: feature.color }} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-foreground">{feature.title}</p>
                  <p className="text-[11px] text-foreground/50">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="px-6 pb-8 pt-4 shrink-0"
      >
        <a
          href="/api/login"
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-[15px] font-bold text-white"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 50%, #6366F1 100%)',
            boxShadow: '0 8px 24px rgba(139,92,246,0.35)',
          }}
          data-testid="button-login"
        >
          시작하기
          <ArrowRight className="w-5 h-5" />
        </a>
        <p className="text-center text-[10px] text-foreground/40 mt-3">
          Google, GitHub, Apple 계정으로 간편 로그인
        </p>
      </motion.div>
    </div>
  );
}
