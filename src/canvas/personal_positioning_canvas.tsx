"use client";
import React, { useState, useCallback, useEffect } from 'react';
import { Download, RotateCcw, ArrowRight, Lightbulb, Sparkles } from 'lucide-react';
import { CanvasSection } from '../lib/components/CanvasSection';
import { generateSection } from '../lib/ollama';
import { canGenerate, getDependentSections } from '../lib/connections';
import { CanvasData } from '../types/canvas';

const DEFAULT_CANVAS_DATA: CanvasData = {
  energy: '',
  values: '',
  strengths: '',
  opportunities: '',
  uniqueValue: '',
  targetMarket: '',
  positioning: '',
  nextSteps: '',
  connectionInsights: ''
};

const PersonalPositioningCanvas = () => {
  const [canvasData, setCanvasData] = useState<CanvasData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('canvasData');
      return saved ? JSON.parse(saved) : DEFAULT_CANVAS_DATA;
    }
    return DEFAULT_CANVAS_DATA;
  });

  const [showConnections, setShowConnections] = useState(false);
  const [isGenerating, setIsGenerating] = useState<Record<string, boolean>>({});
  const [aiError, setAiError] = useState<string | null>(null);

  // Save to localStorage whenever canvasData changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('canvasData', JSON.stringify(canvasData));
    }
  }, [canvasData]);

  const updateSection = useCallback((section: keyof CanvasData, value: string) => {
    setCanvasData(prev => {
      const newData = {
        ...prev,
        [section]: value
      };
      
      // Clear dependent sections when a core section changes
      if (['energy', 'values', 'strengths', 'opportunities'].includes(section)) {
        const dependents = getDependentSections(section);
        dependents.forEach(dep => {
          newData[dep] = '';
        });
      }
      
      return newData;
    });
  }, []);

  const generateWithAi = useCallback(async (section: keyof CanvasData) => {
    if (isGenerating[section]) return;
    
    try {
      setIsGenerating(prev => ({ ...prev, [section]: true }));
      setAiError(null);
      
      const result = await generateSection(section, canvasData);
      updateSection(section, result);
    } catch (error) {
      console.error('AI generation failed:', error);
      setAiError(`Failed to generate ${section}. Please try again.`);
    } finally {
      setIsGenerating(prev => ({ ...prev, [section]: false }));
    }
  }, [canvasData, isGenerating, updateSection]);

  const canGenerateSection = useCallback((section: keyof CanvasData): boolean => {
    return canGenerate(section as any, canvasData) && !isGenerating[section];
  }, [canvasData, isGenerating]);

  const resetCanvas = () => {
    if (confirm('Are you sure you want to reset the canvas? This cannot be undone.')) {
      setCanvasData(DEFAULT_CANVAS_DATA);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('canvasData');
      }
    }
  };

  const exportCanvas = () => {
    const content = `PERSONAL MARKET POSITIONING CANVAS

CORE ELEMENTS (Your Foundation):

🔋 ENERGY SOURCES
${canvasData.energy || 'Not filled'}

⭐ VALUES
${canvasData.values || 'Not filled'}

💪 STRENGTHS
${canvasData.strengths || 'Not filled'}

🎯 OPPORTUNITIES
${canvasData.opportunities || 'Not filled'}

MARKET POSITIONING (How They Connect):

💎 UNIQUE VALUE (Energy + Strengths → Market)
${canvasData.uniqueValue || 'Not filled'}

👥 TARGET MARKET (Opportunities + Values alignment)
${canvasData.targetMarket || 'Not filled'}

📢 POSITIONING MESSAGE (How you present yourself)
${canvasData.positioning || 'Not filled'}

🚀 NEXT STEPS (Concrete actions)
${canvasData.nextSteps || 'Not filled'}

💡 CONNECTION INSIGHTS
${canvasData.connectionInsights || 'Not filled'}

Generated on ${new Date().toLocaleDateString()}`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'personal-positioning-canvas.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderSection = (id: keyof CanvasData, title: string, emoji: string, placeholder: string, gridArea: string, color: string, connections?: string, isCore = false) => {
    return (
      <CanvasSection
        id={id}
        title={title}
        emoji={emoji}
        value={canvasData[id]}
        onChange={(value) => updateSection(id, value)}
        placeholder={placeholder}
        gridArea={gridArea}
        color={color}
        connections={showConnections ? connections : undefined}
        isCore={isCore}
        onGenerate={() => generateWithAi(id as any)}
        canGenerate={!isCore && canGenerateSection(id as any)}
      />
    );
  };

  const handleGenerateInsights = async () => {
    await generateWithAi('connectionInsights');
  };

  const ConnectionInsight = ({ 
    from, 
    to, 
    insight, 
    visible 
  }: { 
    from: string; 
    to: string; 
    insight: string; 
    visible: boolean 
  }) => {
    if (!visible) return null;
    
    return (
      <div className="text-xs bg-blue-50 border border-blue-200 rounded p-2 m-1">
        <strong className="text-blue-800">{from} + {to}:</strong>
        <span className="text-blue-700"> {insight}</span>
      </div>
    );
  };

  return (
    <div className="max-w-8xl mx-auto p-6 bg-white">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Personal Market Positioning Canvas
        </h1>
        <p className="text-gray-600 max-w-3xl mx-auto">
          Map your four core elements (Energy, Values, Strengths, Opportunities) and see how they connect to create your unique market position.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mb-6">
        <button
          onClick={() => setShowConnections(!showConnections)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            showConnections ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
          }`}
        >
          <ArrowRight size={16} />
          {showConnections ? 'Hide' : 'Show'} Connections
        </button>
        <button
          onClick={exportCanvas}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download size={16} />
          Export Canvas
        </button>
        <button
          onClick={resetCanvas}
          className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      {/* AI Status */}
      {aiError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{aiError}</span>
        </div>
      )}

      {/* Canvas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* TOP ROW - THE 4 CORE ELEMENTS */}
        {renderSection(
          'energy',
          'Energy Sources',
          '🔋',
          'What gives you energy, lights you up, or helps you feel grounded? What drains you?',
          '1 / 1 / 2 / 2',
          'bg-green-50',
          'Strengths, Unique Value',
          true
        )}
        
        {renderSection(
          'values',
          'Values',
          '⭐',
          'What values feel especially alive right now? Where are they being honored or ignored?',
          '1 / 2 / 2 / 3',
          'bg-purple-50',
          'Target Market, Positioning',
          true
        )}
        {renderSection(
          'strengths',
          'Strengths',
          '💪',
          'What are you naturally good at? What skills have you developed?',
          '1 / 3 / 2 / 4',
          'bg-yellow-50',
          'Energy, Unique Value',
          true
        )}
        
        {renderSection(
          'opportunities',
          'Opportunities',
          '🎯',
          'What opportunities exist in your field/industry? What trends or needs align with your strengths?',
          '1 / 4 / 2 / 5',
          'bg-blue-50',
          'Target Market, Next Steps',
          true
        )}

        {/* SECOND ROW - CONNECTIONS */}
        {renderSection(
          'uniqueValue',
          'Unique Value',
          '💎',
          'How do your energy and strengths combine to create something unique?',
          '2 / 1 / 3 / 3',
          'bg-pink-50',
          'Energy + Stregth'
        )}
        
        {renderSection(
          'targetMarket',
          'Target Market',
          '👥',
          'Who would most benefit from your unique combination of values and opportunities?',
          '2 / 3 / 3 / 5',
          'bg-indigo-50',
          'Value + Opportunities'
        )}

        {/* THIRD ROW - POSITIONING */}
        {renderSection(
          'positioning',
          'Positioning',
          '📢',
          'How should you present yourself based on your unique value and target market?',
          '3 / 1 / 4 / 4',
          'bg-teal-50',
          'All elements above'
        )}
        
        {renderSection(
          'nextSteps',
          'Next Steps',
          '🚀',
          'What specific actions can you take to move toward your goals?',
          '3 / 4 / 4 / 5',
          'bg-orange-50',
          'Opportunities + Strength'
        )}

        {/* FOURTH ROW - INSIGHTS */}
        <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4" style={{ gridArea: '4 / 1 / 5 / 5' }}>
          <div className="md:col-span-3">
            <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <span>💡</span>
              <span>Connection Insights</span>
            </h3>
            <textarea
              className="w-full h-40 p-2 border border-gray-200 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="What patterns or insights emerge when you look at all these elements together?"
              value={canvasData.connectionInsights}
              onChange={(e) => updateSection('connectionInsights', e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2 justify-center">
            <button
              onClick={handleGenerateInsights}
              disabled={!Object.values(canvasData).some(Boolean) || isGenerating.connectionInsights}
              className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                !Object.values(canvasData).some(Boolean) || isGenerating.connectionInsights
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              }`}
            >
              <Sparkles size={16} className={isGenerating.connectionInsights ? 'animate-pulse' : ''} />
              {isGenerating.connectionInsights ? 'Analyzing...' : 'Generate Insights'}
            </button>
            <p className="text-xs text-gray-500 mt-2">
              Analyze your canvas to discover patterns and insights
            </p>
          </div>
        </div>

        {showConnections && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6 col-span-full">
            <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
              <Lightbulb size={16} />
              How Your Core Elements Connect to Market Position
            </h3>
            <div className="grid md:grid-cols-2 gap-3">
              <ConnectionInsight
                from="Energy"
                to="Strengths"
                insight="What energizes you should align with what you're naturally good at"
                visible={true}
              />
              <ConnectionInsight
                from="Values"
                to="Opportunities"
                insight="Look for opportunities that honor your core values"
                visible={true}
              />
              <ConnectionInsight
                from="Strengths"
                to="Unique Value"
                insight="Your natural abilities become your market differentiator"
                visible={true}
              />
              <ConnectionInsight
                from="Energy + Values"
                to="Sustainability"
                insight="Positions that drain your energy or conflict with values won't last"
                visible={true}
              />
            </div>
          </div>
        )}
      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-4 mt-6">
        <h3 className="font-semibold text-gray-800 mb-3">Workshop Flow:</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-gray-700 mb-2">1️⃣ Start with Core Elements</h4>
            <p className="text-gray-600">Use your reflection prompts to fill the four CORE sections first (top row with blue borders)</p>
          </div>
          <div>
            <h4 className="font-medium text-gray-700 mb-2">2️⃣ Find Connections</h4>
            <p className="text-gray-600">See how your core elements combine to create market value and identify your target audience</p>
          </div>
          <div>
            <h4 className="font-medium text-gray-700 mb-2">3️⃣ Position & Act</h4>
            <p className="text-gray-600">Craft your positioning message and plan concrete next steps beyond traditional CV approaches</p>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}; 

export default PersonalPositioningCanvas;