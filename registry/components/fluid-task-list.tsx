"use client";

import * as React from "react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface Task {
  id: string;
  text: string;
  completed?: boolean;
}

export interface FluidTaskListProps extends React.ComponentPropsWithoutRef<"div"> {
  initialTasks?: Task[];
  accentColor?: string;
  textColor?: string;
  completedTextColor?: string;
  itemBgColor?: string;
}

const DEFAULT_TASKS: Task[] = [
  { id: "1", text: "Finalize quarterly roadmap", completed: false },
  { id: "2", text: "Review pull requests", completed: false },
  { id: "3", text: "Design system sync", completed: false },
  { id: "4", text: "Update documentation", completed: true },
];

export function FluidTaskList({
  initialTasks = DEFAULT_TASKS,
  accentColor = "#7fff5e",
  textColor = "#ffffff",
  completedTextColor = "rgba(255, 255, 255, 0.4)",
  itemBgColor = "rgba(255, 255, 255, 0.03)",
  className = "",
  ...props
}: FluidTaskListProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const toggleTask = (id: string) => {
    setTasks((prev) => {
      const index = prev.findIndex((t) => t.id === id);
      if (index === -1) return prev;

      const newTasks = [...prev];
      newTasks[index] = { ...newTasks[index], completed: !newTasks[index].completed };

      // Sort tasks: incomplete first, then completed.
      // Using stable sort approach or just simple partition to maintain order within groups.
      const incomplete = newTasks.filter((t) => !t.completed);
      const completed = newTasks.filter((t) => t.completed);

      return [...incomplete, ...completed];
    });
  };

  return (
    <div className={`w-full max-w-md ${className}`} {...props}>
      <motion.ul
        layout
        className="flex flex-col gap-2 p-1"
      >
        <AnimatePresence initial={false}>
          {tasks.map((task) => (
            <motion.li
              key={task.id}
              layout
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              transition={{
                layout: { type: "spring", bounce: 0.2, duration: 0.6 },
                opacity: { duration: 0.2 },
              }}
              className="group relative flex cursor-pointer items-center gap-4 rounded-xl border border-white/5 p-4 transition-colors"
              style={{ backgroundColor: itemBgColor }}
              onClick={() => toggleTask(task.id)}
              whileHover={{ scale: 1.01, backgroundColor: "rgba(255, 255, 255, 0.05)" }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Checkbox */}
              <div
                className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/20 shadow-inner transition-colors duration-300"
                style={{
                  borderColor: task.completed ? accentColor : "rgba(255,255,255,0.2)",
                  backgroundColor: task.completed ? `${accentColor}20` : "rgba(0,0,0,0.2)",
                }}
              >
                <AnimatePresence>
                  {task.completed && (
                    <motion.svg
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={accentColor}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </div>

              {/* Text */}
              <div className="relative flex-1 overflow-hidden">
                <motion.span
                  layout
                  className="block truncate text-base font-medium transition-colors duration-300"
                  style={{ color: task.completed ? completedTextColor : textColor }}
                >
                  {task.text}
                </motion.span>

                {/* Strikethrough line */}
                <motion.div
                  initial={false}
                  animate={{
                    width: task.completed ? "100%" : "0%",
                    opacity: task.completed ? 1 : 0,
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full"
                  style={{ backgroundColor: completedTextColor }}
                />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
