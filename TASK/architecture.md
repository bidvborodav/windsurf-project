# Single Page Canvas Architecture

## Tech Stack
- **Frontend**: Next.js 14, React, Tailwind CSS
- **AI**: Local Ollama API
- **State**: React useState + localStorage
- **UI**: Lucide React icons

## File Structure
```
canvas-app/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx                    # Single canvas page
│   └── api/
│       └── ai/
│           └── route.ts            # AI generation endpoint
├── components/
│   ├── canvas-section.tsx          # Individual section with magic button
│   ├── magic-button.tsx            # AI generation trigger
│   └── cover-letter-modal.tsx      # Cover letter generation
├── lib/
│   ├── ollama.ts                   # Ollama API client
│   ├── prompts.ts                  # AI prompt templates
│   └── connections.ts              # Element combination logic
└── types/
    └── canvas.ts                   # TypeScript interfaces
```

## Data Flow
```
User Input → useState → localStorage → Magic Button → Ollama API → Section Update
```

## Canvas Data Structure
```typescript
interface CanvasData {
  // Core elements
  energy: string;
  values: string;
  strengths: string;
  opportunities: string;
  // Generated sections
  uniqueValue: string;      // From: energy + strengths
  targetMarket: string;     // From: values + opportunities  
  positioning: string;      // From: uniqueValue + targetMarket + values
  nextSteps: string;        // From: opportunities + positioning
  connectionInsights: string;
}
```

## AI Generation Logic
```typescript
const COMBINATIONS = {
  uniqueValue: ['energy', 'strengths'],
  targetMarket: ['values', 'opportunities'],
  positioning: ['uniqueValue', 'targetMarket', 'values'],
  nextSteps: ['opportunities', 'positioning']
}
```

## Key Components

### Magic Button Logic
- Shows only when prerequisite elements are filled
- Handles loading state during generation
- Populates section with AI response

### Cover Letter Modal
- Opens from main canvas
- Takes job description input
- Combines canvas data + job requirements
- Generates and displays cover letter

## API Endpoint
Single route: `POST /api/ai` handles both section generation and cover letters