
export enum ToolType {
  STYLE = 'STYLE',
  FABRIC = 'FABRIC',
  MODEL = 'MODEL',
  SKETCH = 'SKETCH',
  PROMPT = 'PROMPT'
}

export interface HistoryItem {
  id: string;
  imageUrl: string;
  prompt: string;
  type: ToolType;
  timestamp: number;
}
