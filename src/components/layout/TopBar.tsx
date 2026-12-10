"use client";

import { Subject, AnswerMode } from "@/types/notebook";
import { SUBJECTS, getSubjectInfo, detectSubject } from "@/lib/subjects";
import { readImageFile } from "@/lib/validation/images";
import type { ImageMediaType } from "@/types/ai";
import {
  PenLine, Paperclip, X, Loader2, Image as ImageIcon, Settings,
} from "lucide-react";
import { useState, useRef, useCallback, useMemo } from "react";
import { AISettingsModal } from "./AISettingsModal";

interface TopBarProps {
  onGenerate: (question: string, subject: Subject, mode: AnswerMode, imageBase64?: string, imageMediaType?: ImageMediaType) => void;
  isGenerating: boolean;
  selectedSubject: Subject;
  onSubjectChange: (s: Subject) => void;
  selectedMode: AnswerMode;
  writingReady: boolean;
  futureFontName?: string;
  onOpenHandwriting: () => void;
}

export function TopBar({
  onGenerate, isGenerating, selectedSubject, onSubjectChange, selectedMode, writingReady, futureFontName, onOpenHandwriting,
}: TopBarProps) {
  const [question, setQuestion] = useState("");
  const [uploadedImage, setUploadedImage] = useState<{ base64: string; name: string; mediaType: ImageMediaType } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const detectedSubject = useMemo((): Subject | null => {
    if (question.length < 10) return null;
    const detected = detectSubject(question);
    return detected !== "general" ? detected : null;
  }, [question]);

  const handleSubmit = useCallback(() => {
    const q = question.trim();
    if (!q && !uploadedImage) return;
    if (isGenerating || !writingReady) return;

    const subject = selectedSubject === "auto"
      ? (detectedSubject ?? "general")
      : selectedSubject;

    onGenerate(q || "Analyze this image", subject, selectedMode, uploadedImage?.base64, uploadedImage?.mediaType);
  }, [question, selectedSubject, selectedMode, detectedSubject, uploadedImage, isGenerating, writingReady, onGenerate]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    void readImageFile(file)
      .then(({ base64, mediaType }) => setUploadedImage({ base64, mediaType, name: file.name }))
      .catch((error: unknown) => alert(error instanceof Error ? error.message : "Image upload failed."));
  };

  const detectedLabel = detectedSubject ? getSubjectInfo(detectedSubject).label : null;

  return (
    <div className="studio-compose no-print">
      <form className="studio-composer" onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}>
        <textarea
          id="question-input"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a question or attach a photo..."
          aria-label="Enter your question"
          rows={1}
        />

        {uploadedImage && (
          <div className="studio-attachment">
            <ImageIcon size={15} aria-hidden="true" />
            <span>{uploadedImage.name}</span>
            <button type="button" onClick={() => {
              setUploadedImage(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }} aria-label="Remove image">
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="studio-compose-actions">
          <select
            aria-label="Question subject"
            value={selectedSubject}
            onChange={(event) => onSubjectChange(event.target.value as Subject)}
          >
            <option value="auto">{detectedLabel ? `Auto · ${detectedLabel}` : "Auto subject"}</option>
            {SUBJECTS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={handleFileUpload}
            aria-label="Upload image"
          />
          <button type="button" className="studio-icon-button" onClick={() => fileInputRef.current?.click()} title="Attach a photo" aria-label="Upload image for question">
            <Paperclip size={17} aria-hidden="true" />
          </button>
          <button type="button" className="studio-icon-button" onClick={() => setSettingsOpen(true)} title="AI model settings" aria-label="AI model settings">
            <Settings size={17} aria-hidden="true" />
          </button>
          <button
            type="submit"
            id="generate-btn"
            disabled={isGenerating || !writingReady || (!question.trim() && !uploadedImage)}
            aria-label="Generate notebook answer"
          >
            {isGenerating ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <PenLine size={16} aria-hidden="true" />}
            {isGenerating ? "Writing…" : "Write answer"}
          </button>
        </div>
      </form>
      {futureFontName && (
        <div className="nx-future-indicator">
          <button type="button" onClick={onOpenHandwriting} aria-label={`Future answers use ${futureFontName}. Open handwriting settings.`}>
            <PenLine size={13} aria-hidden="true" /> Future answers <strong>{futureFontName}</strong>
          </button>
        </div>
      )}
      <AISettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
