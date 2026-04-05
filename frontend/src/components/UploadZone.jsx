import React, { useCallback, useRef, useState } from 'react';

const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

export default function UploadZone({ onUpload }) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const validateAndSet = useCallback(
    (file) => {
      setError('');
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file (PNG, JPG, GIF, WebP, etc.)');
        return;
      }

      if (file.size > MAX_SIZE_BYTES) {
        setError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum is ${MAX_SIZE_MB}MB.`);
        return;
      }

      // Show preview
      const url = URL.createObjectURL(file);
      setPreview(url);
      onUpload(file);
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      validateAndSet(file);
    },
    [validateAndSet]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSet(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          upload-zone relative cursor-pointer rounded-2xl border-2 border-dashed
          p-12 text-center
          ${
            dragOver
              ? 'drag-over border-orange-500 bg-orange-500/10'
              : 'border-gray-600 bg-gray-800/50 hover:border-orange-500/50'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {preview ? (
          <div className="space-y-4">
            <img
              src={preview}
              alt="Preview"
              className="max-h-64 mx-auto rounded-lg shadow-lg border border-gray-700"
            />
            <p className="text-gray-400 text-sm">Uploading and analyzing...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-5xl float-anim inline-block">{'\uD83D\uDDA5\uFE0F'}</div>
            <div>
              <p className="text-gray-200 text-lg font-medium">
                Drop your UI screenshot here
              </p>
              <p className="text-gray-500 text-sm mt-1">
                or click to browse. PNG, JPG, WebP up to {MAX_SIZE_MB}MB
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm text-center">
          {error}
        </div>
      )}
    </div>
  );
}
