# Quick MVP Tasks

## TASK-001: Setup Project
```bash
npx create-next-app@latest canvas-app --typescript --tailwind --app
cd canvas-app
npm install lucide-react
npm run dev
```

## TASK-002: Create Types
**File**: `types/canvas.ts`
```typescript
export interface CanvasData {
  energy: string;
  values: string;
  strengths: string;
  opportunities: string;
  uniqueValue: string;
  targetMarket: string;
  positioning: string;
  nextSteps: string;
  connectionInsights: string;
}
```

## TASK-003: Create Ollama Client
**File**: `lib/ollama.ts`
```typescript
export async function generateWithOllama(prompt: string): Promise<string> {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama2', // or your preferred model
      prompt,
      stream: false
    })
  });
  const data = await response.json();
  return data.response;
}
```

## TASK-004: Create Connections Logic
**File**: `lib/connections.ts`
```typescript
export const COMBINATIONS = {
  uniqueValue: ['energy', 'strengths'],
  targetMarket: ['values', 'opportunities'],
  positioning: ['uniqueValue', 'targetMarket', 'values'],
  nextSteps: ['opportunities', 'positioning']
};

export function canGenerate(section: string, data: any): boolean {
  return COMBINATIONS[section]?.every(key => data[key]?.trim()) || false;
}
```

## TASK-005: Create AI Prompts
**File**: `lib/prompts.ts`
```typescript
export const PROMPTS = {
  uniqueValue: (energy: string, strengths: string) => 
    `Based on these energy sources: "${energy}" and strengths: "${strengths}", write a unique value proposition for the job market. Focus on what makes this combination special.`,
    
  targetMarket: (values: string, opportunities: string) => 
    `Based on these values: "${values}" and opportunities: "${opportunities}", identify the target market that would value this person's contribution.`,
    
  // Add other prompts...
};
```

## TASK-006: Create Magic Button
**File**: `components/magic-button.tsx`
```typescript
'use client';
import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface Props {
  section: string;
  canGenerate: boolean;
  onGenerate: () => Promise<void>;
}

export function MagicButton({ section, canGenerate, onGenerate }: Props) {
  const [loading, setLoading] = useState(false);
  
  if (!canGenerate) return null;
  
  return (
    <button
      onClick={async () => {
        setLoading(true);
        await onGenerate();
        setLoading(false);
      }}
      disabled={loading}
      className="flex items-center gap-1 px-2 py-1 bg-purple-500 text-white rounded text-xs hover:bg-purple-600"
    >
      <Sparkles size={12} />
      {loading ? 'Generating...' : 'Generate'}
    </button>
  );
}
```

## TASK-007: Create Canvas Section
**File**: `components/canvas-section.tsx`
```typescript
'use client';
import { MagicButton } from './magic-button';

interface Props {
  id: string;
  title: string;
  emoji: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  canGenerate?: boolean;
  onGenerate?: () => Promise<void>;
  isCore?: boolean;
}

export function CanvasSection({ id, title, emoji, value, onChange, placeholder, canGenerate, onGenerate, isCore }: Props) {
  return (
    <div className="bg-white p-4 rounded-lg border">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold flex items-center gap-2">
          <span>{emoji}</span>
          {title}
          {isCore && <span className="text-xs bg-blue-100 px-2 py-1 rounded">CORE</span>}
        </h3>
        {onGenerate && (
          <MagicButton 
            section={id} 
            canGenerate={canGenerate || false} 
            onGenerate={onGenerate} 
          />
        )}
      </div>
      <textarea
        className="w-full h-32 p-2 border rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
```

## TASK-008: Create API Route
**File**: `app/api/ai/route.ts`
```typescript
import { generateWithOllama } from '@/lib/ollama';
import { PROMPTS } from '@/lib/prompts';

export async function POST(request: Request) {
  const { section, data, jobDescription } = await request.json();
  
  try {
    let prompt = '';
    
    if (section === 'coverLetter') {
      prompt = `Generate a cover letter based on this canvas data: ${JSON.stringify(data)} and job description: ${jobDescription}`;
    } else {
      const promptFunction = PROMPTS[section];
      if (!promptFunction) throw new Error('Unknown section');
      
      // Call prompt function with appropriate data
      prompt = promptFunction(...Object.values(data));
    }
    
    const response = await generateWithOllama(prompt);
    return Response.json({ content: response });
  } catch (error) {
    return Response.json({ error: 'Generation failed' }, { status: 500 });
  }
}
```

## TASK-009: Create Cover Letter Modal
**File**: `components/cover-letter-modal.tsx`
```typescript
'use client';
import { useState } from 'react';
import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  canvasData: any;
}

export function CoverLetterModal({ isOpen, onClose, canvasData }: Props) {
  const [jobDescription, setJobDescription] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(false);
  
  if (!isOpen) return null;
  
  const generateCoverLetter = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          section: 'coverLetter', 
          data: canvasData, 
          jobDescription 
        })
      });
      const { content } = await response.json();
      setCoverLetter(content);
    } catch (error) {
      console.error('Generation failed:', error);
    }
    setLoading(false);
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Generate Cover Letter</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        
        <textarea
          className="w-full h-32 p-3 border rounded mb-4"
          placeholder="Paste job description here..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
        
        <button
          onClick={generateCoverLetter}
          disabled={!jobDescription.trim() || loading}
          className="bg-blue-500 text-white px-4 py-2 rounded mb-4 disabled:bg-gray-300"
        >
          {loading ? 'Generating...' : 'Generate Cover Letter'}
        </button>
        
        {coverLetter && (
          <div className="border rounded p-4 bg-gray-50">
            <h3 className="font-semibold mb-2">Generated Cover Letter:</h3>
            <pre className="whitespace-pre-wrap text-sm">{coverLetter}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
```

## TASK-010: Create Main Canvas Page
**File**: `app/page.tsx`
```typescript
'use client';
import { useState, useEffect } from 'react';
import { CanvasSection } from '@/components/canvas-section';
import { CoverLetterModal } from '@/components/cover-letter-modal';
import { canGenerate } from '@/lib/connections';
import { CanvasData } from '@/types/canvas';

export default function CanvasPage() {
  const [data, setData] = useState<CanvasData>({
    energy: '', values: '', strengths: '', opportunities: '',
    uniqueValue: '', targetMarket: '', positioning: '', nextSteps: '', connectionInsights: ''
  });
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  
  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('canvasData', JSON.stringify(data));
  }, [data]);
  
  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('canvasData');
    if (saved) setData(JSON.parse(saved));
  }, []);
  
  const updateData = (key: keyof CanvasData, value: string) => {
    setData(prev => ({ ...prev, [key]: value }));
  };
  
  const generateSection = async (section: keyof CanvasData) => {
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, data })
      });
      const { content } = await response.json();
      updateData(section, content);
    } catch (error) {
      console.error('Generation failed:', error);
    }
  };
  
  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8">Personal Market Positioning Canvas</h1>
      
      <button
        onClick={() => setShowCoverLetter(true)}
        className="mb-6 bg-green-600 text-white px-4 py-2 rounded"
      >
        Generate Cover Letter
      </button>
      
      <div className="grid grid-cols-4 gap-4">
        {/* Core Elements Row */}
        <CanvasSection id="energy" title="Energy Sources" emoji="🔋" value={data.energy} onChange={(v) => updateData('energy', v)} placeholder="What gives you energy..." isCore />
        <CanvasSection id="values" title="Values" emoji="⭐" value={data.values} onChange={(v) => updateData('values', v)} placeholder="What values feel alive..." isCore />
        <CanvasSection id="strengths" title="Strengths" emoji="💪" value={data.strengths} onChange={(v) => updateData('strengths', v)} placeholder="What are you naturally strong at..." isCore />
        <CanvasSection id="opportunities" title="Opportunities" emoji="🎯" value={data.opportunities} onChange={(v) => updateData('opportunities', v)} placeholder="What opportunities are surfacing..." isCore />
        
        {/* Generated Sections */}
        <CanvasSection 
          id="uniqueValue" title="Unique Value" emoji="💎" value={data.uniqueValue} 
          onChange={(v) => updateData('uniqueValue', v)} placeholder="How do Energy + Strengths create value..."
          canGenerate={canGenerate('uniqueValue', data)} onGenerate={() => generateSection('uniqueValue')}
        />
        <CanvasSection 
          id="targetMarket" title="Target Market" emoji="👥" value={data.targetMarket}
          onChange={(v) => updateData('targetMarket', v)} placeholder="Who values what you offer..."
          canGenerate={canGenerate('targetMarket', data)} onGenerate={() => generateSection('targetMarket')}
        />
        {/* Add remaining sections... */}
      </div>
      
      <CoverLetterModal 
        isOpen={showCoverLetter} 
        onClose={() => setShowCoverLetter(false)} 
        canvasData={data} 
      />
    </div>
  );
}
```

## Test After Each Task
1. `npm run dev`
2. Verify feature works
3. Check console for errors
4. Test with actual Ollama generation