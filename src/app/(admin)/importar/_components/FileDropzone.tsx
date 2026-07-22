"use client";

import { useRef, useState, type DragEvent } from "react";

interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
}

export function FileDropzone({ onFileSelected }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file) onFileSelected(file);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center transition-colors ${
        dragOver
          ? "border-zinc-500 bg-zinc-100 dark:bg-zinc-800"
          : "border-zinc-300 dark:border-zinc-700"
      }`}
    >
      <p className="text-zinc-700 dark:text-zinc-300">
        Arraste o arquivo exportado do TicTag aqui, ou clique para escolher
      </p>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
        .csv, .xlsx ou .xls
      </p>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelected(file);
        }}
      />
    </div>
  );
}
