
import React, { useState, useRef, useCallback } from 'react';
import { Layout } from './components/Layout';
import { generateFashionImage } from './services/geminiService';
import { ToolType, HistoryItem } from './types';

const App: React.FC = () => {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [activeTool, setActiveTool] = useState<ToolType>(ToolType.PROMPT);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCurrentImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (customPrompt?: string) => {
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt.trim()) return;

    setLoading(true);
    try {
      const result = await generateFashionImage(finalPrompt, currentImage || undefined);
      setCurrentImage(result);
      
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        imageUrl: result,
        prompt: finalPrompt,
        type: activeTool,
        timestamp: Date.now()
      };
      setHistory(prev => [newHistoryItem, ...prev]);
    } catch (error) {
      console.error("Processing failed", error);
      alert("Failed to generate. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const tools = [
    { id: ToolType.PROMPT, label: 'Prompt', description: 'Create from scratch' },
    { id: ToolType.STYLE, label: 'Style', description: 'Modify design details' },
    { id: ToolType.FABRIC, label: 'Fabric', description: 'Change texture/material' },
    { id: ToolType.MODEL, label: 'Model', description: 'Change pose/identity' },
    { id: ToolType.SKETCH, label: 'Sketch', description: 'Lineart to render' },
  ];

  const getToolPlaceholder = () => {
    switch (activeTool) {
      case ToolType.STYLE: return "e.g., Change the neckline to a V-neck and add ruffles to the sleeves...";
      case ToolType.FABRIC: return "e.g., Change the material to heavy black silk with a matte finish...";
      case ToolType.MODEL: return "e.g., Replace the model with a tall male model in a walking pose...";
      case ToolType.SKETCH: return "e.g., Render this sketch into a realistic leather jacket garment...";
      default: return "Describe the fashion piece you want to create...";
    }
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar Controls */}
        <div className="lg:col-span-4 space-y-8">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Core Functions</h2>
            <div className="grid grid-cols-2 gap-2">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => setActiveTool(tool.id)}
                  className={`p-4 text-left border transition-all ${
                    activeTool === tool.id 
                      ? 'border-white bg-white text-black' 
                      : 'border-zinc-800 hover:border-zinc-500'
                  }`}
                >
                  <div className="text-xs font-bold uppercase">{tool.label}</div>
                  <div className={`text-[10px] mt-1 ${activeTool === tool.id ? 'text-zinc-600' : 'text-zinc-500'}`}>
                    {tool.description}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Input Source</h2>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-zinc-800 p-8 text-center cursor-pointer hover:border-zinc-600 transition-colors group"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileUpload}
              />
              <div className="text-xs font-medium text-zinc-500 group-hover:text-zinc-300">
                {currentImage ? 'Click to replace base image' : 'Upload photo or sketch'}
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Directives</h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={getToolPlaceholder()}
              className="w-full h-32 bg-zinc-900 border border-zinc-800 p-4 text-sm focus:outline-none focus:border-white resize-none transition-colors"
            />
            <button
              disabled={loading || !prompt}
              onClick={() => processImage()}
              className="w-full bg-white text-black font-black uppercase tracking-tighter py-4 hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Synthesizing...' : 'Generate Design'}
            </button>
          </section>
        </div>

        {/* Preview Area */}
        <div className="lg:col-span-8 space-y-8">
          <div className="aspect-[3/4] bg-zinc-900 border border-zinc-800 relative overflow-hidden flex items-center justify-center">
            {currentImage ? (
              <img 
                src={currentImage} 
                alt="Fashion Preview" 
                className={`w-full h-full object-contain transition-opacity duration-700 ${loading ? 'opacity-40' : 'opacity-100'}`}
              />
            ) : (
              <div className="text-center p-8">
                <div className="text-6xl font-thin mb-4">∞</div>
                <p className="text-xs text-zinc-500 uppercase tracking-widest">Awaiting creation</p>
              </div>
            )}
            
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em]">Neural Processing</span>
                </div>
              </div>
            )}
          </div>

          {/* History / Variants */}
          {history.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Revision History</h2>
              <div className="flex gap-4 overflow-x-auto pb-4">
                {history.map((item) => (
                  <div 
                    key={item.id} 
                    className="flex-shrink-0 w-32 group cursor-pointer"
                    onClick={() => setCurrentImage(item.imageUrl)}
                  >
                    <div className="aspect-[3/4] bg-zinc-900 border border-zinc-800 overflow-hidden mb-2">
                      <img src={item.imageUrl} alt="History variant" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <p className="text-[10px] text-zinc-500 truncate uppercase">{item.type}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default App;
