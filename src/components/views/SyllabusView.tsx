"use client";

import { Upload, BookOpen, AlertCircle, FileText, X } from "lucide-react";
import { useRef, useState } from "react";

const MAX_DOCUMENT_SIZE = 20 * 1024 * 1024;
const ACCEPTED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

export function SyllabusView() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const selectFile = (file: File) => {
    const hasSupportedExtension = /\.(pdf|docx|txt)$/i.test(file.name);
    if (!ACCEPTED_MIME_TYPES.has(file.type) && !(hasSupportedExtension && !file.type)) {
      setError("Choose a PDF, DOCX, TXT, or supported image file.");
      return;
    }
    if (file.size > MAX_DOCUMENT_SIZE) {
      setError("Files must be 20 MB or smaller.");
      return;
    }

    setError(null);
    setSelectedFile(file);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-200">Syllabus & Notes</h1>
            <p className="text-sm text-slate-500">Upload your course material for context-aware answers</p>
          </div>
        </div>

        {/* Info banner */}
        <div className="flex gap-3 p-4 bg-amber-950/40 border border-amber-800/50 rounded-xl mb-6">
          <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-300">Coming Soon</p>
            <p className="text-xs text-amber-500 mt-0.5 leading-relaxed">
              Document RAG (Retrieval-Augmented Generation) is planned for v2. When configured,
              NexNote.ai will use your syllabus to generate curriculum-aligned answers.
            </p>
          </div>
        </div>

        {/* Upload area */}
        <div
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
            isDragging ? "border-indigo-400 bg-indigo-950/30" : "border-slate-700 hover:border-slate-600"
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            const file = event.dataTransfer.files[0];
            if (file) selectFile(file);
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) selectFile(file);
              event.target.value = "";
            }}
            aria-label="Choose syllabus or notes file"
          />
          {selectedFile ? (
            <div className="flex flex-col items-center gap-3">
              <FileText className="w-9 h-9 text-indigo-400" />
              <div>
                <p className="text-sm font-medium text-slate-200 break-all">{selectedFile.name}</p>
                <p className="text-xs text-amber-400 mt-1" role="status">
                  Selected locally. This demo does not process or store documents.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
                Remove file
              </button>
            </div>
          ) : (
            <>
              <Upload className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-300 font-medium mb-1">Upload your syllabus or notes</p>
              <p className="text-sm text-slate-500 mb-4">Drag and drop a file, or choose one</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium"
              >
                Choose a file
              </button>
              <p className="text-xs text-slate-500 mt-4">PDF, DOCX, TXT, JPG, PNG, GIF, or WEBP · Max 20 MB</p>
            </>
          )}
        </div>
        {error && <p className="mt-3 text-sm text-rose-400" role="alert">{error}</p>}

        {/* Planned workflow */}
        <div className="mt-8 space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Planned Workflow</p>
          {[
            { step: "1", label: "Upload syllabus", desc: "PDF, DOCX, or TXT file" },
            { step: "2", label: "Extract topics", desc: "AI reads and structures your curriculum" },
            { step: "3", label: "Ask questions", desc: "Get answers grounded in your course content" },
            { step: "4", label: "Study smarter", desc: "Exam-aligned answers and practice questions" },
          ].map(({ step, label, desc }) => (
            <div key={step} className="flex gap-4 p-3 bg-slate-800/50 rounded-xl border border-slate-800">
              <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-400 flex-shrink-0">{step}</div>
              <div>
                <p className="text-sm font-medium text-slate-300">{label}</p>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
