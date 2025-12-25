export interface Photo {
  id: string;
  url: string;
  // Position is now determined by the tree logic
}

export interface RenderableItem {
  type: 'particle' | 'photo';
  z: number; // Depth for sorting
  draw: (ctx: CanvasRenderingContext2D) => void;
}