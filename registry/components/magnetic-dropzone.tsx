"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { Upload, File as FileIcon, X } from "lucide-react";

export interface MagneticDropzoneProps extends Omit<React.ComponentPropsWithoutRef<"div">, "onDrop"> {
  onDropFiles?: (files: File[]) => void;
  primaryColor?: string;
  accentColor?: string;
  bgColor?: string;
  maxFiles?: number;
  label?: string;
  sublabel?: string;
}

export function MagneticDropzone({
  onDropFiles,
  primaryColor = "#ff5c71",
  accentColor = "#7fff5e",
  bgColor = "#050505",
  maxFiles = 5,
  label = "Upload Assets",
  sublabel = "DRAG & DROP OR CLICK",
  className = "",
  style,
  ...props
}: MagneticDropzoneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Magnetic cursor tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 200, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = e.clientX - left - width / 2;
    const y = e.clientY - top - height / 2;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  // Icon magnetic translation
  const iconX = useTransform(smoothX, (x) => (x as number) * 0.15);
  const iconY = useTransform(smoothY, (y) => (y as number) * 0.15);

  // Drag events
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files).slice(0, maxFiles - files.length);
      const newFiles = [...files, ...droppedFiles];
      setFiles(newFiles);
      if (onDropFiles) onDropFiles(newFiles);
    }
  }, [files, maxFiles, onDropFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
       const selectedFiles = Array.from(e.target.files).slice(0, maxFiles - files.length);
       const newFiles = [...files, ...selectedFiles];
       setFiles(newFiles);
       if (onDropFiles) onDropFiles(newFiles);
    }
  };

  const removeFile = (indexToRemove: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const newFiles = files.filter((_, i) => i !== indexToRemove);
    setFiles(newFiles);
    if (onDropFiles) onDropFiles(newFiles);
    if (inputRef.current) {
        inputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
      if (bytes === 0) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (!mounted) return <div className={`w-full max-w-md h-[300px] rounded-xl border border-dashed border-white/20 ${className}`} style={{ background: bgColor, ...style }} />;

  return (
    <div
      className={`w-full max-w-md flex flex-col gap-4 font-mono ${className}`}
      style={style}
      {...props}
    >
      <motion.div
        ref={containerRef}
        className="relative h-[200px] rounded-xl overflow-hidden cursor-pointer flex items-center justify-center select-none"
        style={{
          background: bgColor,
          borderColor: isDragging ? accentColor : "rgba(255,255,255,0.2)",
          borderWidth: "1px",
          borderStyle: isDragging ? "solid" : "dashed",
          boxShadow: isDragging ? `0 0 40px -10px ${accentColor}40, inset 0 0 20px -5px ${accentColor}20` : "none"
        }}
        animate={{
          backgroundColor: isDragging ? `${accentColor}0a` : isHovered ? "rgba(255,255,255,0.02)" : bgColor,
        }}
        transition={{ duration: 0.3 }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          type="file"
          ref={inputRef}
          className="hidden"
          multiple
          onChange={handleFileSelect}
        />

        {/* Ambient Glow */}
        <motion.div
            className="absolute w-[200px] h-[200px] rounded-full blur-[60px] opacity-20 pointer-events-none"
            style={{
                background: isDragging ? accentColor : primaryColor,
                left: mouseX,
                top: mouseY,
                x: "-50%",
                y: "-50%",
            }}
            animate={{ opacity: isHovered || isDragging ? 0.4 : 0 }}
            transition={{ duration: 0.3 }}
        />

        {/* Scanning Laser when dragging */}
        <AnimatePresence>
            {isDragging && (
                <motion.div
                    initial={{ top: 0, opacity: 0 }}
                    animate={{
                        top: ["0%", "100%", "0%"],
                        opacity: [0, 1, 1, 0]
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                    className="absolute left-0 w-full h-[1px] shadow-[0_0_8px_2px]"
                    style={{
                        backgroundColor: accentColor,
                        color: accentColor
                    }}
                />
            )}
        </AnimatePresence>

        {/* Magnetic Icon & Text */}
        <motion.div
            className="relative z-10 flex flex-col items-center justify-center gap-4 pointer-events-none"
            style={{ x: iconX, y: iconY }}
        >
            <motion.div
                className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center backdrop-blur-sm"
                style={{
                    background: "rgba(255,255,255,0.03)",
                    boxShadow: isDragging ? `0 0 20px -5px ${accentColor}` : "none",
                    borderColor: isDragging ? `${accentColor}50` : "rgba(255,255,255,0.1)"
                }}
                animate={{ scale: isDragging ? 1.1 : isHovered ? 1.05 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
                <Upload size={20} color={isDragging ? accentColor : isHovered ? primaryColor : "rgba(255,255,255,0.6)"} />
            </motion.div>

            <div className="flex flex-col items-center gap-1">
                <span className="text-sm font-bold text-white tracking-wide uppercase font-sans">
                    {label}
                </span>
                <span className="text-[10px] text-white/40 tracking-widest uppercase">
                    {isDragging ? "DROP NOW" : sublabel}
                </span>
            </div>
        </motion.div>
      </motion.div>

      {/* File List */}
      <AnimatePresence mode="popLayout">
          {files.length > 0 && (
              <div className="flex flex-col gap-2">
                  <div className="text-[10px] text-white/40 tracking-widest uppercase border-b border-white/10 pb-1 mb-1">
                      QUEUE ({files.length}/{maxFiles})
                  </div>
                  {files.map((file, i) => (
                      <motion.div
                          key={`${file.name}-${i}`}
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9, x: -10 }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          className="group relative flex items-center justify-between p-2 rounded-md border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                      >
                          <div className="flex items-center gap-3 overflow-hidden">
                              <div className="w-8 h-8 rounded flex items-center justify-center bg-white/5 border border-white/10 shrink-0">
                                  <FileIcon size={14} className="text-white/60" />
                              </div>
                              <div className="flex flex-col overflow-hidden text-ellipsis whitespace-nowrap pr-4">
                                  <span className="text-xs text-white/80 font-sans truncate">{file.name}</span>
                                  <span className="text-[10px] text-white/40">{formatFileSize(file.size)}</span>
                              </div>
                          </div>

                          <button
                              onClick={(e) => removeFile(i, e)}
                              className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-[#ff5c71]/20 text-white/40 hover:text-[#ff5c71] transition-colors shrink-0"
                              aria-label="Remove file"
                          >
                              <X size={14} />
                          </button>
                      </motion.div>
                  ))}
              </div>
          )}
      </AnimatePresence>
    </div>
  );
}
