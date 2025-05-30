export async function generateWithOllama(prompt: string): Promise<string> {
  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2:latest', // or your preferred model
        prompt,
        stream: false
      })
    });
    
    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    return data.response || '';
  } catch (error) {
    console.error('Error generating with Ollama:', error);
    throw error;
  }
}

export const generateSection = async (section: string, data: any): Promise<string> => {
  const prompt = createPrompt(section, data);
  return await generateWithOllama(prompt);
};

const createPrompt = (section: string, data: any): string => {
  const baseInstruction = `You are a strategic positioning consultant using a career positioning canvas methodology. This systematic framework transforms personal assets into differentiated market positioning through interconnected strategic elements. Each canvas section serves a specific strategic function to build competitive career positioning. Synthesize inputs into strategic positioning language (2-3 sentences max). `;
  
  switch (section) {
    case 'uniqueValue':
      return `${baseInstruction}Create a differentiated value proposition by strategically combining energy sources: "${data.energy}" with core strengths: "${data.strengths}". Focus on unique competitive advantages this combination creates in the professional market.`;
      
    case 'targetMarket':
      return `${baseInstruction}Identify the specific market segment where values: "${data.values}" create alignment and opportunities: "${data.opportunities}" represent unmet needs or gaps. Define who specifically needs this unique combination.`;
      
    case 'positioning':
      return `${baseInstruction}Craft a strategic positioning statement that differentiates this unique value: "${data.uniqueValue}" for the identified target market: "${data.targetMarket}" while maintaining values alignment: "${data.values}". Focus on competitive differentiation.`;
      
    case 'nextSteps':
      return `${baseInstruction}Design strategic actions to capture opportunities: "${data.opportunities}" using the established positioning: "${data.positioning}". Prioritize moves that strengthen market position and competitive advantage.`;
      
    case 'connectionInsights':
      return `${baseInstruction}Analyze strategic coherence across this positioning framework. Identify key synergies, potential conflicts, and strategic implications: ${JSON.stringify(data, null, 2)}`;
      
    default:
      return `${baseInstruction}Generate strategic positioning content for ${section}: ${JSON.stringify(data)}`;
  }
};