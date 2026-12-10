"use client";

import { useEffect, useRef } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import type { Corners, Point } from "@/lib/handwriting/template";

export const CORNER_NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];

interface Props {
  photo: HTMLCanvasElement;
  corners: Corners;
  current: number;
  onCorner: (index: number, point: Point) => void;
  onChangeCorner: (index: number) => void;
  onRotate: (clockwise: boolean) => void;
  onAutoAlign: () => void;
}

export function PhotoAlignment({ photo, corners, current, onCorner, onChangeCorner, onRotate, onAutoAlign }: Props) {
  const preview = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = preview.current;
    if (canvas) canvas.getContext("2d")?.drawImage(photo, 0, 0);
  }, [photo]);
  return (
    <>
      <div className="nx-actions">
        <button type="button" className="nx-secondary" onClick={() => onRotate(false)} aria-label="Rotate photo left"><RotateCcw size={16} /></button>
        <button type="button" className="nx-secondary" onClick={() => onRotate(true)} aria-label="Rotate photo right"><RotateCw size={16} /></button>
        <button type="button" className="nx-secondary" onClick={onAutoAlign}>Find markers</button>
      </div>
      <p className="nx-hint">Position each marker at the centre of its black square. The marked area is cropped and straightened automatically.</p>
      <div className="nx-photo">
        <canvas ref={preview} width={photo.width} height={photo.height} aria-hidden="true" />
        <div className="nx-photo-target" onPointerDown={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          onCorner(current, {
            x: Math.round((event.clientX - box.left) * photo.width / box.width),
            y: Math.round((event.clientY - box.top) * photo.height / box.height),
          });
          onChangeCorner((current + 1) % 4);
        }}>
          {corners.map(({ x, y }, index) => (
            <span key={index} data-current={current === index} aria-hidden="true"
              style={{ left: `${x / photo.width * 100}%`, top: `${y / photo.height * 100}%` }}>{index + 1}</span>
          ))}
        </div>
      </div>
      <div className="nx-align-controls">
        <label>Marker<select aria-label="Registration marker" value={current} onChange={(event) => onChangeCorner(Number(event.target.value))}>
          {CORNER_NAMES.map((label, index) => <option key={label} value={index}>{index + 1}. {label}</option>)}
        </select></label>
        <label>Marker X<input type="number" min="0" max={photo.width - 1} value={Math.round(corners[current].x)}
          onChange={(event) => onCorner(current, { ...corners[current], x: Math.max(0, Math.min(photo.width - 1, Number(event.target.value))) })} /></label>
        <label>Marker Y<input type="number" min="0" max={photo.height - 1} value={Math.round(corners[current].y)}
          onChange={(event) => onCorner(current, { ...corners[current], y: Math.max(0, Math.min(photo.height - 1, Number(event.target.value))) })} /></label>
      </div>
    </>
  );
}
