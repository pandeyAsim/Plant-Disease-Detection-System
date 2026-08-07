import React, { useState, useRef, useCallback } from "react";
import { FiUploadCloud, FiX, FiSearch, FiLoader, FiImage } from "react-icons/fi";
import toast from "react-hot-toast";

import { predictDisease } from "../services/predictionService";
import { resolveImageUrl } from "../utils/imageUrl";
import ResultCard from "../components/ResultCard.jsx";
import Spinner from "../components/Spinner.jsx";

const MAX_SIZE_MB = 5;
const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png"];

export default function Predict() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  const handleFile = useCallback((selectedFile) => {
    if (!selectedFile) return;

    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      toast.error("Please upload a JPG or PNG image.");
      return;
    }
    if (selectedFile.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`Image must be under ${MAX_SIZE_MB}MB.`);
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setResult(null);
  }, []);

  const onInputChange = (e) => handleFile(e.target.files?.[0]);

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const clearImage = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onPredict = async () => {
    if (!file) return;
    setIsLoading(true);
    setResult(null);
    try {
      const data = await predictDisease(file);
      setResult(data);
      toast.success("Diagnosis complete");
    } catch (err) {
      const message = err.response?.data?.detail || "Prediction failed. Please try again.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="text-center">
        <span className="section-eyebrow">Diagnose</span>
        <h1 className="mt-3 font-display text-3xl font-semibold text-canopy-900">
          Upload a leaf photo
        </h1>
        <p className="mt-2 text-canopy-900/60">
          Clear, top-down, well-lit photos give the most accurate results.
        </p>
      </div>

      <div className="mt-10">
        {!previewUrl ? (
          <label
            htmlFor="leaf-upload"
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
              isDragging ? "border-canopy-500 bg-canopy-50" : "border-canopy-200 bg-white hover:border-canopy-400"
            }`}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-canopy-100 text-canopy-700">
              <FiUploadCloud className="h-6 w-6" />
            </div>
            <p className="font-medium text-canopy-900">Drag and drop your image here</p>
            <p className="text-sm text-canopy-900/50">or click to browse — JPG or PNG, up to {MAX_SIZE_MB}MB</p>
            <input
              id="leaf-upload"
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              className="hidden"
              onChange={onInputChange}
            />
          </label>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-canopy-100 bg-white">
            <div className="relative">
              <img src={previewUrl} alt="Leaf preview" className="max-h-96 w-full object-contain bg-canopy-50" />
              <button
                onClick={clearImage}
                aria-label="Remove image"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-canopy-700 shadow-sm hover:bg-white"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-canopy-100 p-4">
              <div className="flex items-center gap-2 text-sm text-canopy-900/60">
                <FiImage className="h-4 w-4" /> {file?.name}
              </div>
              <button onClick={onPredict} disabled={isLoading} className="btn-primary">
                {isLoading ? (
                  <>
                    <FiLoader className="h-4 w-4 animate-spin" /> Analyzing...
                  </>
                ) : (
                  <>
                    <FiSearch className="h-4 w-4" /> Predict
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="mt-10">
          <Spinner size="lg" label="Analyzing your leaf photo..." />
        </div>
      )}

      {result && !isLoading && (
        <div className="mt-10">
          {/* Prefer the image the backend actually saved (so it matches what
              History/Dashboard show later); fall back to the local preview
              if the API response doesn't include an image path yet. */}
          <ResultCard
            result={result}
            imageUrl={resolveImageUrl(result.image_path || result.image_url) || previewUrl}
          />
        </div>
      )}
    </div>
  );
}
