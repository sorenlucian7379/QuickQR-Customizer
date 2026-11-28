import { useEffect, useRef } from 'react';
import { QrDesignConfig } from '../types/qr';
import { renderQrToCanvas } from '../utils/qrRenderer';

interface QrThumbnailProps {
  config: QrDesignConfig;
  size?: number;
  className?: string;
}

export function QrThumbnail({ config, size = 180, className = '' }: QrThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    renderQrToCanvas(canvas, config, size * 2).catch(() => {
      // ignore transient render error on unmount
    });

    return () => {
      cancelled = true;
      void cancelled;
    };
  }, [config, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: 'auto' }}
      className={`block max-w-full rounded-lg ${className}`}
    />
  );
}
