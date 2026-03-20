"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

type UploadStatus = "idle" | "uploading" | "transcribing" | "analyzing" | "done" | "error";

export default function UploadPage() {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleUpload(file: File) {
    setSelectedFile(file);
    setStatus("uploading");
    setError("");

    try {
      const formData = new FormData();
      formData.append("audio", file);

      setStatus("transcribing");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Upload failed");
      }

      setStatus("done");
      const data = await response.json();

      setTimeout(() => {
        router.push(`/calls/${data.id}`);
      }, 1000);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  }

  const isProcessing = ["uploading", "transcribing", "analyzing"].includes(status);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Upload Call Recording</h1>
        <p className="text-slate-500 mt-1">
          Upload an audio file to transcribe and analyze with AI
        </p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
          dragActive
            ? "border-blue-500 bg-blue-50"
            : isProcessing
            ? "border-slate-200 bg-slate-50"
            : "border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50 cursor-pointer"
        }`}
        onClick={() => !isProcessing && fileRef.current?.click()}
      >
        <input
          ref={fileRef}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg,.flac"
          className="hidden"
          onChange={handleFileSelect}
          disabled={isProcessing}
        />

        {status === "idle" && (
          <>
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-slate-700">
              Drop your audio file here
            </p>
            <p className="text-sm text-slate-400 mt-2">
              or click to browse &middot; MP3, WAV, M4A, WebM up to 25MB
            </p>
          </>
        )}

        {isProcessing && (
          <div className="space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
            {selectedFile && (
              <p className="text-sm text-slate-500 font-medium">{selectedFile.name}</p>
            )}
            <p className="text-lg font-semibold text-slate-700">
              {status === "uploading" && "Uploading file..."}
              {status === "transcribing" && "Transcribing & analyzing with AI..."}
              {status === "analyzing" && "Running AI analysis..."}
            </p>
            <p className="text-sm text-slate-400">
              This may take 30-60 seconds depending on the file length
            </p>
          </div>
        )}

        {status === "done" && (
          <div className="space-y-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-green-700">Analysis Complete!</p>
            <p className="text-sm text-slate-400">Redirecting to call details...</p>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-3">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-red-700">Upload Failed</p>
            <p className="text-sm text-red-500">{error}</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setStatus("idle");
                setError("");
                setSelectedFile(null);
              }}
              className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      <div className="mt-8 bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-3">What happens after upload?</h3>
        <div className="space-y-3">
          {[
            { step: "1", title: "Transcription", desc: "Audio is converted to text using OpenAI Whisper" },
            { step: "2", title: "AI Analysis", desc: "GPT analyzes sentiment, performance, and discovery quality" },
            { step: "3", title: "Insights Generated", desc: "Scores, keywords, action items, and notes are extracted" },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-3">
              <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {item.step}
              </span>
              <div>
                <p className="text-sm font-medium text-slate-700">{item.title}</p>
                <p className="text-xs text-slate-400">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
