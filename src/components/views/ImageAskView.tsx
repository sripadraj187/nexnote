"use client";

import { Subject, AnswerMode } from "@/types/notebook";
import { useState, useRef } from "react";
import { Camera, Upload, X, Sparkles, Loader2, Image as ImageIcon } from "lucide-react";
import { readImageFile } from "@/lib/validation/images";
import type { ImageMediaType } from "@/types/ai";

interface ImageAskViewProps {
  onGenerate: (question: string, subject: Subject, mode: AnswerMode, imageBase64?: string, imageMediaType?: ImageMediaType) => void;
  isGenerating: boolean;
}

export function ImageAskView({ onGenerate, isGenerating }: ImageAskViewProps) {
  const [image, setImage] = useState<{ base64: string; previewUrl: string; name: string; mediaType: ImageMediaType } | null>(null);
  const [question, setQuestion] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    void readImageFile(file)
      .then((imageData) => setImage({ ...imageData, name: file.name }))
      .catch((error: unknown) => alert(error instanceof Error ? error.message : "Image upload failed."));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleGenerate = () => {
    if (!image) return;
    const q = question.trim() || "Solve this problem step by step";
    onGenerate(q, "auto", "detailed", image.base64, image.mediaType);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 mb-4 shadow-lg">
            <Camera className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-200 mb-2">Ask with Image</h1>
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm mx-auto">
            Upload a photo of a textbook question, handwritten problem, or exam paper.
            NexNote.ai will solve it and write the answer into your notebook.
          </p>
        </div>

        {/* Upload Area */}
        {!image ? (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
              isDragging
                ? "border-indigo-400 bg-indigo-950/30"
                : "border-slate-700 hover:border-slate-600 bg-slate-800/50"
            }`}
            role="button"
            aria-label="Upload image area"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              aria-label="Image file upload"
            />
            <Upload className="w-10 h-10 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-300 font-medium mb-1">Drop your image here</p>
            <p className="text-sm text-slate-500 mb-4">or click to browse</p>
            <div className="flex flex-wrap gap-2 justify-center text-xs text-slate-600">
              {["Textbook question", "Handwritten problem", "Exam screenshot", "Lab diagram"].map((t) => (
                <span key={t} className="bg-slate-700 px-3 py-1 rounded-full">{t}</span>
              ))}
            </div>
            <p className="text-xs text-slate-600 mt-4">Max 3 MB · JPG, PNG, GIF, WEBP</p>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in">
            {/* Image preview */}
            <div className="relative rounded-xl overflow-hidden bg-slate-800 border border-slate-700">
              {/* Blob preview — next/image not used for object URLs */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.previewUrl} alt="Uploaded question" className="w-full max-h-72 object-contain" />
              <button
                onClick={() => setImage(null)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/80 flex items-center justify-center text-slate-300 hover:text-white"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                <ImageIcon className="w-3 h-3" />
                Image detected
              </div>
            </div>

            {/* Optional question */}
            <div>
              <label htmlFor="image-question" className="block text-sm text-slate-400 mb-1.5">
                Add a specific question (optional)
              </label>
              <textarea
                id="image-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Solve this equation step by step, or explain this diagram…"
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-xl px-4 py-3 text-sm resize-none h-20 focus:outline-none focus:border-indigo-500 placeholder-slate-500"
              />
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-semibold text-sm transition-all"
              id="image-generate-btn"
            >
              {isGenerating ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Writing notebook…</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Generate Solution</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
