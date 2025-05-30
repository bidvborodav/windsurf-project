import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface MagicButtonProps {
  section: string;
  canGenerate: boolean;
  onGenerate: () => Promise<void>;
  className?: string;
}

export function MagicButton({ 
  section, 
  canGenerate, 
  onGenerate,
  className = ''
}: MagicButtonProps) {
  const [loading, setLoading] = useState(false);
  
  if (!canGenerate) return null;
  
  return (
    <button
      onClick={async () => {
        setLoading(true);
        try {
          await onGenerate();
        } catch (error) {
          console.error('Generation failed:', error);
        } finally {
          setLoading(false);
        }
      }}
      disabled={loading}
      className={`flex items-center gap-1 px-2 py-1 bg-purple-500 text-white rounded text-xs hover:bg-purple-600 transition-colors ${className}`}
      aria-label={`Generate ${section}`}
    >
      <Sparkles size={12} className={loading ? 'animate-pulse' : ''} />
      {loading ? 'Generating...' : 'AI Generate'}
    </button>
  );
}
