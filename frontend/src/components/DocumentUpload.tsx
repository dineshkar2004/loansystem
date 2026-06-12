import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import API from '../services/api';

interface DocumentUploadProps {
  applicationId: number;
  documentType: 'ID_PROOF' | 'SALARY_SLIP' | 'BANK_STATEMENT';
  label: string;
  onUploadSuccess: () => void;
  existingFile?: { id: number; fileName: string; fileType: string } | null;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  applicationId,
  documentType,
  label,
  onUploadSuccess,
  existingFile = null,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [successFile, setSuccessFile] = useState<{ id: number; fileName: string; fileType: string } | null>(existingFile);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const selected = e.target.files?.[0];
    if (!selected) return;

    const fiveMb = 5 * 1024 * 1024;
    if (selected.size > fiveMb) {
      setError('File size exceeds 5MB limit');
      return;
    }

    if (selected.type !== 'application/pdf' && selected.type !== 'image/jpeg' && selected.type !== 'image/png' && selected.type !== 'image/jpg') {
      setError('Invalid format. Only PDF, JPG, JPEG are allowed.');
      return;
    }

    setFile(selected);

    if (selected.type.startsWith('image/')) {
      const url = URL.createObjectURL(selected);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const uploadFile = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(10);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('applicationId', applicationId.toString());
    formData.append('documentType', documentType);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 15;
        });
      }, 150);

      const response = await API.post('/api/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      clearInterval(progressInterval);
      setProgress(100);
      setSuccessFile(response.data);
      setFile(null);
      onUploadSuccess();
    } catch (err: any) {
      setProgress(0);
      const backendError = err.response?.data?.message || err.message;
      if (backendError && (backendError.includes('Antivirus') || backendError.includes('Signature') || backendError.includes('signature') || backendError.includes('Scan') || backendError.includes('scan'))) {
        setError('Antivirus Scan Failed: Malicious file signature detected!');
      } else {
        setError(backendError || 'Upload failed. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  const triggerSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 flex flex-col gap-3 shadow-none">
      <div className="flex justify-between items-center">
        <span className="text-xs font-semibold text-zinc-300">{label}</span>
        {successFile && (
          <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono uppercase tracking-wide">
            <CheckCircle2 className="w-3 h-3" /> Uploaded
          </span>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf, .jpg, .jpeg"
      />

      <div className="flex items-center gap-4 bg-zinc-900/20 p-3 rounded-lg border border-zinc-850">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Preview"
            className="w-12 h-12 rounded object-cover border border-zinc-800"
          />
        ) : successFile && successFile.fileType.startsWith('image/') ? (
          <img
            src={`http://localhost:8080/api/documents/${successFile.id}/content`}
            alt="Preview"
            className="w-12 h-12 rounded object-cover border border-zinc-800"
          />
        ) : (
          <div className="w-12 h-12 rounded bg-zinc-900 flex items-center justify-center border border-zinc-800 text-zinc-550">
            <FileText className="w-5 h-5 text-zinc-500" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-xs text-zinc-200 font-medium truncate">
            {file ? file.name : successFile ? successFile.fileName : 'No file selected'}
          </p>
          <p className="text-[10px] text-zinc-500">
            {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'PDF or JPEG, Max 5MB'}
          </p>
        </div>

        <div>
          {file ? (
            <button
              onClick={uploadFile}
              disabled={uploading}
              className="px-3 py-1.5 bg-white text-zinc-950 hover:bg-zinc-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              {uploading ? (
                <RefreshCw className="w-3 h-3 animate-spin text-zinc-950" />
              ) : (
                <Upload className="w-3 h-3" />
              )}
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          ) : (
            <button
              onClick={triggerSelect}
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white rounded-lg text-xs font-semibold border border-zinc-800 transition-colors cursor-pointer"
            >
              Choose
            </button>
          )}
        </div>
      </div>

      {uploading && (
        <div className="w-full bg-zinc-900 rounded-full h-1 overflow-hidden">
          <div
            className="bg-white h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {error && (
        <div className="text-xs text-red-400 bg-red-950/20 p-2.5 rounded-lg border border-red-900/50 flex items-start gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
