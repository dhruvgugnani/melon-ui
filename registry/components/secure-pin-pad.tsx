"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface SecurePinPadProps extends React.ComponentPropsWithoutRef<"div"> {
  pinLength?: number;
  onComplete?: (pin: string) => Promise<boolean>;
  title?: string;
  subtitle?: string;
  theme?: "dark" | "light";
}

export function SecurePinPad({
  pinLength = 4,
  onComplete,
  title = "SECURE ACCESS",
  subtitle = "ENTER PIN TO DECRYPT",
  theme = "dark",
  className = "",
  style,
  ...props
}: SecurePinPadProps) {
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handlePress = useCallback(
    (digit: string) => {
      if (status !== "idle" && status !== "error") return;

      if (status === "error") {
        setStatus("idle");
        setPin(digit);
        return;
      }

      if (pin.length < pinLength) {
        setPin((prev) => prev + digit);
      }
    },
    [pin, pinLength, status]
  );

  const handleDelete = useCallback(() => {
    if (status !== "idle" && status !== "error") return;
    if (status === "error") {
      setStatus("idle");
      setPin("");
      return;
    }
    setPin((prev) => prev.slice(0, -1));
  }, [status]);

  const verifyPin = useCallback(
    async (currentPin: string) => {
      setStatus("verifying");
      if (onComplete) {
        try {
          const isValid = await onComplete(currentPin);
          setStatus(isValid ? "success" : "error");
        } catch (e) {
          setStatus("error");
        }
      } else {
        // Mock verification
        setTimeout(() => {
          if (currentPin === "1234") {
            setStatus("success");
          } else {
            setStatus("error");
          }
        }, 800);
      }
    },
    [onComplete]
  );

  useEffect(() => {
    if (pin.length === pinLength) {
      verifyPin(pin);
    }
  }, [pin, pinLength, verifyPin]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== "idle" && status !== "error") return;
      if (e.key >= "0" && e.key <= "9") {
        handlePress(e.key);
      } else if (e.key === "Backspace") {
        handleDelete();
      } else if (e.key === "Escape") {
        setPin("");
        setStatus("idle");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePress, handleDelete, status]);

  if (!mounted) return null;

  const isDark = theme === "dark";

  const bgColors = {
    dark: "bg-[#0b0b0d]",
    light: "bg-[#f4f4f5]",
  };

  const borderColors = {
    dark: "border-[#1a1a1e]",
    light: "border-[#e4e4e7]",
  };

  const textColors = {
    dark: "text-white",
    light: "text-black",
  };

  const subTextColors = {
    dark: "text-white/40",
    light: "text-black/40",
  };

  const statusColors = {
    idle: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
    verifying: "#00f0ff",
    success: "#7fff5e",
    error: "#ff5c71",
  };

  const keys = [
    { label: "1", sub: "" },
    { label: "2", sub: "ABC" },
    { label: "3", sub: "DEF" },
    { label: "4", sub: "GHI" },
    { label: "5", sub: "JKL" },
    { label: "6", sub: "MNO" },
    { label: "7", sub: "PQRS" },
    { label: "8", sub: "TUV" },
    { label: "9", sub: "WXYZ" },
    { label: "C", sub: "CLR", action: handleDelete },
    { label: "0", sub: "" },
    { label: "X", sub: "DEL", action: handleDelete },
  ];

  return (
    <div
      className={`relative p-8 rounded-3xl ${bgColors[theme]} ${borderColors[theme]} border shadow-2xl flex flex-col items-center select-none ${className}`}
      style={{
        width: 320,
        ...style,
      }}
      {...props}
    >
      <div className="w-full flex flex-col items-center mb-8">
        <h3 className={`font-mono text-sm tracking-[0.2em] mb-1 ${textColors[theme]}`}>{title}</h3>
        <p className={`font-mono text-[10px] tracking-widest uppercase ${subTextColors[theme]}`}>{subtitle}</p>
      </div>

      {/* Display Area */}
      <motion.div
        className={`w-full h-16 rounded-xl flex items-center justify-center gap-4 mb-8 overflow-hidden relative shadow-inner`}
        style={{
          backgroundColor: isDark ? "#050505" : "#e4e4e7",
          boxShadow: isDark ? "inset 0 2px 10px rgba(0,0,0,0.5)" : "inset 0 2px 10px rgba(0,0,0,0.1)",
        }}
        animate={status === "error" ? { x: [-5, 5, -5, 5, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at center, ${statusColors[status]} 1px, transparent 1px)`,
            backgroundSize: "4px 4px",
          }}
        />

        {Array.from({ length: pinLength }).map((_, i) => (
          <div key={i} className="relative flex items-center justify-center w-4 h-4">
            <motion.div
              className="absolute w-2 h-2 rounded-full"
              style={{ backgroundColor: isDark ? "#333" : "#ccc" }}
            />
            <AnimatePresence>
              {pin.length > i && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: 1,
                    opacity: 1,
                    backgroundColor: status === "idle" ? (isDark ? "#fff" : "#000") : statusColors[status],
                    boxShadow: status !== "idle" ? `0 0 10px ${statusColors[status]}` : "none"
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", damping: 15, stiffness: 300 }}
                  className="absolute w-3 h-3 rounded-full"
                />
              )}
            </AnimatePresence>
          </div>
        ))}

        {/* Scan line effect during verification */}
        <AnimatePresence>
          {status === "verifying" && (
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              exit={{ opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent skew-x-12"
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* Keypad Grid */}
      <div className="grid grid-cols-3 gap-3 w-full">
        {keys.map((key, i) => {
          const isAction = key.label === "C" || key.label === "X";
          return (
            <KeyButton
              key={i}
              label={key.label}
              sub={key.sub}
              isDark={isDark}
              onClick={() => {
                if (key.action) key.action();
                else handlePress(key.label);
              }}
              isAction={isAction}
              disabled={status === "verifying" || status === "success"}
            />
          );
        })}
      </div>
    </div>
  );
}

interface KeyButtonProps {
  label: string;
  sub: string;
  isDark: boolean;
  onClick: () => void;
  isAction?: boolean;
  disabled?: boolean;
}

function KeyButton({ label, sub, isDark, onClick, isAction, disabled }: KeyButtonProps) {
  const bgNormal = isDark ? "#141417" : "#ffffff";
  const bgHover = isDark ? "#1f1f23" : "#f8f8f8";
  const textPrimary = isDark ? "#fff" : "#000";
  const textSub = isDark ? "#666" : "#aaa";

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    if (!disabled) onClick();
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92, y: 2 }}
      onPointerDown={handlePointerDown}
      disabled={disabled}
      className={`relative w-full aspect-square rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      style={{
        backgroundColor: bgNormal,
        boxShadow: isDark
          ? "0 4px 0 rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)"
          : "0 4px 0 rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,1)",
      }}
      whileHover={!disabled ? { backgroundColor: bgHover } : {}}
      aria-label={isAction ? sub : `Digit ${label}`}
    >
      <span
        className="font-medium"
        style={{
          fontSize: isAction ? "1rem" : "1.5rem",
          color: textPrimary,
          fontFamily: isAction ? "var(--font-mono, monospace)" : "inherit"
        }}
      >
        {label}
      </span>
      {sub && (
        <span
          className="text-[9px] font-mono tracking-wider mt-0.5"
          style={{ color: textSub }}
        >
          {sub}
        </span>
      )}
    </motion.button>
  );
}
