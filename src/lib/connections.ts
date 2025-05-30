import { CanvasData } from '../types/canvas';

type CoreSection = 'energy' | 'values' | 'strengths' | 'opportunities';
type GeneratedSection = 'uniqueValue' | 'targetMarket' | 'positioning' | 'nextSteps' | 'connectionInsights';
type SectionKey = CoreSection | GeneratedSection;

const COMBINATIONS: Record<GeneratedSection, SectionKey[]> = {
  uniqueValue: ['energy', 'strengths'],
  targetMarket: ['values', 'opportunities'],
  positioning: ['uniqueValue', 'targetMarket', 'values'],
  nextSteps: ['opportunities', 'positioning', 'strengths'],
  connectionInsights: ['energy', 'values', 'strengths', 'opportunities', 'uniqueValue', 'targetMarket', 'positioning', 'nextSteps']
} as const;

export function canGenerate(section: GeneratedSection, data: Partial<CanvasData>): boolean {
  const requiredFields = COMBINATIONS[section] || [];
  return requiredFields.every(key => data[key as keyof CanvasData]?.trim().length > 0);
}

export function getSectionDependencies(section: GeneratedSection): SectionKey[] {
  return [...COMBINATIONS[section]];
}

export function getDependentSections(section: SectionKey): GeneratedSection[] {
  return (Object.entries(COMBINATIONS) as [GeneratedSection, SectionKey[]][])
    .filter(([_, deps]) => deps.includes(section))
    .map(([key]) => key);
}

export function isCoreSection(section: string): section is CoreSection {
  return ['energy', 'values', 'strengths', 'opportunities'].includes(section);
}

export function isGeneratedSection(section: string): section is GeneratedSection {
  return section in COMBINATIONS;
}
