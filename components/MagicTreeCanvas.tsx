import React, { useRef, useEffect } from 'react';
import { Photo, RenderableItem } from '../types';
import { COLORS } from '../constants';

interface MagicTreeCanvasProps {
  photos: Photo[];
  onPhotoClick?: (photo: Photo) => void;
}

interface TreeObject {
  // Common 3D properties
  angle: number;
  heightPct: number;
  radiusPct: number;
  
  // Timing
  delay: number; // Delay in ms relative to animation start
  
  // Type specific
  type: 'particle' | 'photo' | 'star';
  
  // Particle/Star props
  size?: number;
  color?: string;
  flickerOffset?: number;
  
  // Photo props
  img?: HTMLImageElement;
  photoId?: string;
  hoverScale?: number;
}

const MagicTreeCanvas: React.FC<MagicTreeCanvasProps> = ({ photos, onPhotoClick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const hoveredPhotoRef = useRef<string | null>(null);

  // Animation State Refs
  const objectsRef = useRef<TreeObject[]>([]);
  const rotationRef = useRef(0);
  
  // This is the absolute timestamp when the first frame was drawn
  const animationStartRef = useRef<number | null>(null);
  
  const processedPhotoIdsRef = useRef<Set<string>>(new Set());
  const animationFrameIdRef = useRef<number>(0);
  const isInitializedRef = useRef(false);

  // 1. Preload images
  useEffect(() => {
    photos.forEach(photo => {
      if (!loadedImagesRef.current.has(photo.id)) {
        const img = new Image();
        img.src = photo.url;
        loadedImagesRef.current.set(photo.id, img);
      }
    });

    // 2. Inject new photos
    if (objectsRef.current.length > 0) {
      // For new photos added AFTER start, we calculate a delay relative to the *original* start time
      // so they appear to start animating "now".
      const now = Date.now();
      const baseTime = animationStartRef.current || now;
      const currentElapsed = now - baseTime;

      photos.forEach((photo, index) => {
        if (!processedPhotoIdsRef.current.has(photo.id)) {
          // Distribute new photos
          const h = 0.1 + (Math.random() * 0.8); 
          const angle = Math.random() * Math.PI * 2; 
          
          const baseCone = 1 - Math.pow(h, 0.95);
          const r = baseCone * 1.15; 

          const newObj: TreeObject = {
            type: 'photo',
            angle: angle,
            heightPct: h,
            radiusPct: r,
            photoId: photo.id,
            hoverScale: 1.0,
            // The delay is essentially the current elapsed time, effectively starting animation "now"
            delay: currentElapsed 
          };

          objectsRef.current.push(newObj);
          processedPhotoIdsRef.current.add(photo.id);
        }
      });
    }
  }, [photos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    // Initialize Static Tree Parts
    const initStaticTree = () => {
      if (isInitializedRef.current) return;
      
      const newObjects: TreeObject[] = [];
      const particleCount = 8000; 
      
      // 1. Generate Particles
      for (let i = 0; i < particleCount; i++) {
        const h = i / particleCount; 
        const angle = h * 120 * Math.PI + (Math.random() * 0.7); 
        const baseCone = 1 - Math.pow(h, 0.95); 
        const r = baseCone * (0.85 + Math.random() * 0.15); 

        const rand = Math.random();
        let color = COLORS.PINK_DEEP;
        let size = Math.random() * 1.5 + 0.5;

        if (rand > 0.98) { color = COLORS.WHITE; size = Math.random() * 3 + 1; }
        else if (rand > 0.90) { color = COLORS.GOLD; size = Math.random() * 2 + 0.8; }
        else if (rand > 0.75) { color = COLORS.RED_NEON; }
        else if (rand > 0.40) { color = COLORS.PINK_HOT; }
        else { color = COLORS.PINK_LIGHT; }

        newObjects.push({
          type: 'particle',
          angle: angle,
          heightPct: h,
          radiusPct: Math.max(0.01, r), 
          size: size,
          color: color,
          flickerOffset: Math.random() * 100,
          delay: 0 // Start immediately when animation loop begins
        });
      }

      // 2. Add Top Star
      for(let k=0; k<20; k++) {
          newObjects.push({
              type: 'star',
              angle: Math.random() * Math.PI * 2,
              heightPct: 1.0 + (Math.random() * 0.04),
              radiusPct: Math.random() * 0.04,
              size: Math.random() * 4 + 2,
              color: COLORS.GOLD,
              flickerOffset: Math.random() * 50,
              delay: 0
          });
      }

      objectsRef.current = newObjects;
      
      // Initial Photo Load
      photos.forEach((photo, index) => {
         if (!processedPhotoIdsRef.current.has(photo.id)) {
            const h = 0.1 + (index / (photos.length || 1)) * 0.75; 
            const angle = index * (Math.PI * 2 * 1.618); 
            const baseCone = 1 - Math.pow(h, 0.95);
            const r = baseCone * 1.15; 

            objectsRef.current.push({
              type: 'photo',
              angle: angle,
              heightPct: h,
              radiusPct: r,
              photoId: photo.id,
              hoverScale: 1.0,
              delay: index * 200 // Stagger initial photos slightly
            });
            processedPhotoIdsRef.current.add(photo.id);
         }
      });

      isInitializedRef.current = true;
    };

    const draw = () => {
      const now = Date.now();
      
      // ANCHOR: Set the start time ONLY on the first valid draw frame
      // This ensures we never "miss" the start of the animation due to loading lag
      if (animationStartRef.current === null) {
          animationStartRef.current = now;
      }

      ctx.fillStyle = '#0f0204'; 
      ctx.fillRect(0, 0, width, height);

      rotationRef.current += 0.003; 

      const treeBaseY = height - 80; 
      const treeHeight = Math.min(height * 0.7, 850); 
      const maxRadius = Math.min(width * 0.35, 600); 
      const centerX = width / 2;
      const baseTime = animationStartRef.current;

      const renderList: RenderableItem[] = [];
      let bestZ = -Infinity;
      let currentHoveredId: string | null = null;

      const objects = objectsRef.current; 

      for (let i = 0; i < objects.length; i++) {
        const obj = objects[i];
        
        // Calculate progress based on time elapsed since FIRST FRAME minus object specific delay
        const timeSinceStart = now - baseTime;
        const objectActiveTime = timeSinceStart - obj.delay;
        
        let progress = objectActiveTime / 6000; // 6 seconds duration
        
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;
        
        // Easing: Ease Out Quart
        const ease = 1 - Math.pow(1 - progress, 4); 

        // Spiral Twist
        const twistRotation = (1 - ease) * Math.PI * 5; 

        // Growth logic
        const currentH = treeBaseY - (obj.heightPct * treeHeight * ease);
        const currentR = maxRadius * obj.radiusPct * ease;
        
        const finalAngle = obj.angle + rotationRef.current + twistRotation;
        
        const x = Math.cos(finalAngle) * currentR;
        const z = Math.sin(finalAngle) * currentR; 
        
        const perspective = 1000; 
        const scale = perspective / (perspective - z); 
        
        const screenX = centerX + x * scale;
        const screenY = currentH; 

        let finalScale = scale;
        let isHovered = false;
        
        // Interaction Logic
        if (obj.type === 'photo') {
           const dx = mouseRef.current.x - screenX;
           const dy = mouseRef.current.y - screenY;
           const dist = Math.sqrt(dx*dx + dy*dy);
           const size = 45 * scale; 
           
           if (dist < size) {
             if (z > bestZ) {
                bestZ = z;
                currentHoveredId = obj.photoId || null;
             }
             obj.hoverScale = (obj.hoverScale || 1.0) * 0.9 + 1.5 * 0.1; 
             isHovered = true;
           } else {
             obj.hoverScale = (obj.hoverScale || 1.0) * 0.9 + 1.0 * 0.1;
           }
           finalScale *= (obj.hoverScale || 1.0);
        }

        // Visibility / Alpha
        const alpha = ease;
        
        if (alpha <= 0.01) continue;

        if (obj.type === 'particle' || obj.type === 'star') {
            renderList.push({
                type: 'particle',
                z: z,
                draw: (ctx) => {
                    const flicker = Math.sin(now * 0.008 + (obj.flickerOffset||0)) * 0.2 + 0.8;
                    
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, (obj.size||1) * scale, 0, Math.PI * 2);
                    ctx.fillStyle = obj.color || '#fff';
                    ctx.globalAlpha = alpha * flicker;
                    
                    if (scale > 0.6 || obj.type === 'star') {
                         ctx.shadowBlur = (obj.size || 1) * 3 * scale;
                         ctx.shadowColor = obj.color || '#fff';
                    } else {
                        ctx.shadowBlur = 0;
                    }
                    
                    ctx.fill();
                    ctx.globalAlpha = 1;
                }
            });
        } else if (obj.type === 'photo') {
            const img = loadedImagesRef.current.get(obj.photoId || '');
            if (img) {
                renderList.push({
                    type: 'photo',
                    z: z,
                    draw: (ctx) => {
                        ctx.globalAlpha = alpha;
                        
                        const size = 28; 
                        const w = size * finalScale;
                        const h = size * finalScale;
                        
                        ctx.save();
                        ctx.translate(screenX, screenY);

                        if (isHovered) {
                            ctx.shadowBlur = 30;
                            ctx.shadowColor = COLORS.PINK_HOT;
                            ctx.strokeStyle = COLORS.WHITE;
                            ctx.lineWidth = 2 * finalScale;
                        } else {
                            ctx.shadowBlur = 10;
                            ctx.shadowColor = 'rgba(255, 182, 193, 0.5)';
                            ctx.strokeStyle = COLORS.PINK_PALE;
                            ctx.lineWidth = 1.5 * finalScale;
                        }
                        
                        ctx.beginPath();
                        ctx.arc(0, 0, w, 0, Math.PI * 2);
                        ctx.closePath();
                        ctx.stroke(); 
                        
                        ctx.clip();
                        ctx.drawImage(img, -w, -h, w*2, h*2);
                        
                        ctx.restore();
                        ctx.globalAlpha = 1;
                    }
                });
            }
        }
      }
      
      hoveredPhotoRef.current = currentHoveredId;
      
      if (canvas.style.cursor !== (currentHoveredId ? 'pointer' : 'crosshair')) {
        canvas.style.cursor = currentHoveredId ? 'pointer' : 'crosshair';
      }

      renderList.sort((a, b) => a.z - b.z);
      renderList.forEach(item => item.draw(ctx));

      animationFrameIdRef.current = requestAnimationFrame(draw);
    };

    const handleMouseMove = (e: MouseEvent) => {
        const rect = canvas.getBoundingClientRect();
        mouseRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    const handleClick = () => {
        if (hoveredPhotoRef.current && onPhotoClick) {
            const photo = photos.find(p => p.id === hoveredPhotoRef.current);
            if (photo) {
                onPhotoClick(photo);
            }
        }
    };

    const handleResize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    };

    // CRITICAL FIX: Set canvas size immediately on mount so we don't draw off-screen
    handleResize();

    initStaticTree();
    
    window.addEventListener('resize', handleResize);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);
    
    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationFrameIdRef.current);
    };
  }, []); 

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-0 cursor-crosshair" />;
};

export default MagicTreeCanvas;