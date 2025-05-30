export interface CanvasData {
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

export interface SectionProps {
  id: keyof CanvasData;
  title: string;
  emoji: string;
  placeholder: string;
  gridArea: string;
  color: string;
  connections?: string;
  isCore?: boolean;
  value: string;
  onChange: (value: string) => void;
  onGenerate?: () => Promise<void>;
  canGenerate?: boolean;
}
