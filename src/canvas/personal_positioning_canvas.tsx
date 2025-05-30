"use client";
import React, { useState } from 'react';
import { Download, RotateCcw, ArrowRight, Lightbulb } from 'lucide-react';

const PersonalPositioningCanvas = () => {
  const [canvasData, setCanvasData] = useState({
    energy: '',
    values: '',
    strengths: '',
    opportunities: '',
    uniqueValue: '',
    targetMarket: '',
    positioning: '',
    nextSteps: '',
    connectionInsights: ''
  });

  const [showConnections, setShowConnections] = useState(false);
  const [activeSection, setActiveSection] = useState(null);

  const updateSection = (section, value) => {
    setCanvasData(prev => ({
      ...prev,
      [section]: value
    }));
  };

  const resetCanvas = () => {
    setCanvasData({
      energy: '',
      values: '',
      strengths: '',
      opportunities: '',
      uniqueValue: '',
      targetMarket: '',
      positioning: '',
      nextSteps: '',
      connectionInsights: ''
    });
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

  const Section = ({ id, title, emoji, placeholder, gridArea, color, connections, isCore = false }) => {
    const [localValue, setLocalValue] = React.useState(canvasData[id]);

    React.useEffect(() => {
      setLocalValue(canvasData[id]);
    }, [canvasData[id]]);

    return (
      <div 
        className={`${color} p-4 rounded-lg border-2 transition-all duration-200 relative ${
          activeSection === id ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-gray-300'
        } ${isCore ? 'border-l-4 border-l-blue-500' : ''}`}
        style={{ gridArea }}
        onClick={() => setActiveSection(activeSection === id ? null : id)}
      >
        <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
          <span className={isCore ? 'text-lg' : ''}>{emoji}</span>
          <span className={isCore ? 'text-blue-800' : ''}>{title}</span>
          {isCore && <span className="text-xs bg-blue-100 px-2 py-1 rounded text-blue-700">CORE</span>}
        </h3>
        {connections && showConnections && (
          <div className="text-xs text-blue-600 mb-2 font-medium">
            Connects to: {connections}
          </div>
        )}
        <textarea
          className="w-full h-40 p-2 border border-gray-200 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          placeholder={placeholder}
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={(e) => {
            updateSection(id, e.target.value);
            setLocalValue(e.target.value);
          }}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    );
  };

  const ConnectionInsight = ({ from, to, insight, visible }) => (
    visible && (
      <div className="text-xs bg-blue-50 border border-blue-200 rounded p-2 m-1">
        <strong className="text-blue-800">{from} + {to}:</strong>
        <span className="text-blue-700"> {insight}</span>
      </div>
    )
  );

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

      {/* Canvas Grid */}
      <div className="grid grid-cols-4 grid-rows-4 gap-4 mb-6">
        
        {/* TOP ROW - THE 4 CORE ELEMENTS */}
        <Section
          id="energy"
          title="Energy Sources"
          emoji="🔋"
          placeholder="What gives you energy, lights you up, or helps you feel grounded? What drains you?"
          gridArea="1 / 1 / 2 / 2"
          color="bg-green-50"
          connections="Strengths, Unique Value"
          isCore={true}
        />
        
        <Section
          id="values"
          title="Values"
          emoji="⭐"
          placeholder="What values feel especially alive right now? Where are they being honored or ignored?"
          gridArea="1 / 2 / 2 / 3"
          color="bg-purple-50"
          connections="Target Market, Positioning"
          isCore={true}
        />
        
        <Section
          id="strengths"
          title="Strengths"
          emoji="💪"
          placeholder="What are you naturally strong at? What comes easily? What do others come to you for?"
          gridArea="1 / 3 / 2 / 4"
          color="bg-orange-50"
          connections="Energy, Unique Value"
          isCore={true}
        />
        
        <Section
          id="opportunities"
          title="Opportunities"
          emoji="🎯"
          placeholder="What opportunities are whispering? What keeps surfacing through people, patterns, or nudges?"
          gridArea="1 / 4 / 2 / 5"
          color="bg-blue-50"
          connections="Target Market, Next Steps"
          isCore={true}
        />

        {/* MIDDLE ROWS - HOW THEY CONNECT TO MARKET */}
        <Section
          id="uniqueValue"
          title="Unique Value"
          emoji="💎"
          placeholder="How do your Energy + Strengths create unique value for the market? What's your special combination?"
          gridArea="2 / 1 / 3 / 3"
          color="bg-yellow-50"
          connections="Energy + Strengths"
        />
        
        <Section
          id="targetMarket"
          title="Target Market"
          emoji="👥"
          placeholder="Who specifically values what you offer? Where do your Values align with market Opportunities?"
          gridArea="2 / 3 / 3 / 5"
          color="bg-pink-50"
          connections="Values + Opportunities"
        />

        {/* BOTTOM ROWS - ACTION & POSITIONING */}
        <Section
          id="positioning"
          title="Market Positioning"
          emoji="📢"
          placeholder="How do you communicate your unique value to your target market? What's your story?"
          gridArea="3 / 1 / 4 / 3"
          color="bg-indigo-50"
          connections="All elements above"
        />
        
        <Section
          id="nextSteps"
          title="Next Steps"
          emoji="🚀"
          placeholder="What 2-3 concrete actions will you take? Think beyond CVs: networking, content, direct outreach, portfolio building."
          gridArea="3 / 3 / 4 / 5"
          color="bg-teal-50"
          connections="Opportunities + Positioning"
        />

        {/* CONNECTION INSIGHTS */}
        <Section
          id="connectionInsights"
          title="Connection Insights"
          emoji="💡"
          placeholder="What do you notice about how your 4 core elements connect? What patterns or tensions do you see?"
          gridArea="4 / 1 / 5 / 5"
          color="bg-gray-50"
          connections="All elements above"
        />
      </div>

      {/* Connection Guide */}
      {showConnections && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
            <Lightbulb size={16} />
            How Your Core Elements Connect to Market Position
          </h3>
          <div className="grid md:grid-cols-2 gap-3">
            <ConnectionInsight
              from="Energy" to="Strengths"
              insight="What energizes you should align with what you're naturally good at"
              visible={true}
            />
            <ConnectionInsight
              from="Values" to="Opportunities"
              insight="Look for opportunities that honor your core values"
              visible={true}
            />
            <ConnectionInsight
              from="Strengths" to="Unique Value"
              insight="Your natural abilities become your market differentiator"
              visible={true}
            />
            <ConnectionInsight
              from="Opportunities" to="Target Market"
              insight="Market opportunities reveal who needs what you offer"
              visible={true}
            />
            <ConnectionInsight
              from="Energy + Values" to="Sustainability"
              insight="Positions that drain your energy or conflict with values won't last"
              visible={true}
            />
            <ConnectionInsight
              from="All 4 Elements" to="Authentic Positioning"
              insight="When all align, your market position feels natural and sustainable"
              visible={true}
            />
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-4">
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
  );
};

export default PersonalPositioningCanvas;