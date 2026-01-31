import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div 
      className="h-full flex flex-col items-center justify-center px-8"
      style={{
        background: 'linear-gradient(180deg, rgba(139,92,246,0.06) 0%, rgba(255,255,255,0) 40%, rgba(236,72,153,0.04) 100%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="text-center"
      >
        <motion.div 
          className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 50%, #EC4899 100%)',
            boxShadow: '0 12px 40px rgba(139,92,246,0.4)',
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>
        
        <h1 className="text-3xl font-bold text-foreground tracking-tight">온기</h1>
        <p className="text-xs text-foreground/40 tracking-widest mt-1 mb-4">ONGI</p>
        
        <p className="text-sm text-foreground/50 leading-relaxed">
          소중한 관계를<br />체계적으로 관리하세요
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="w-full mt-12"
      >
        <motion.a
          href="/api/login"
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-[14px] font-semibold text-white"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
            boxShadow: '0 8px 24px rgba(139,92,246,0.35)',
          }}
          whileHover={{ scale: 1.02, boxShadow: '0 12px 32px rgba(139,92,246,0.45)' }}
          whileTap={{ scale: 0.98 }}
          data-testid="button-login"
        >
          시작하기
          <ArrowRight className="w-4 h-4" />
        </motion.a>
        
        <div className="flex items-center justify-center gap-3 mt-5">
          {['Google', 'GitHub', 'Apple'].map((provider) => (
            <span 
              key={provider}
              className="text-[10px] text-foreground/30 font-medium"
            >
              {provider}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
