"use client";

import * as React from "react";
import { useState, useId } from "react";
import { motion } from "framer-motion";

export interface TabItem {
  id: string;
  label: string;
}

export interface ElasticTabBarProps extends Omit<React.ComponentPropsWithoutRef<"div">, "onChange"> {
  tabs?: TabItem[];
  activeTab?: string;
  onChange?: (id: string) => void;
  activeColor?: string;
  indicatorColor?: string;
  textColor?: string;
  hoverColor?: string;
}

export function ElasticTabBar({
  tabs = [
    { id: "overview", label: "Overview" },
    { id: "analytics", label: "Analytics" },
    { id: "reports", label: "Reports" },
    { id: "settings", label: "Settings" }
  ],
  activeTab: externalActiveTab,
  onChange,
  activeColor = "#ffffff",
  indicatorColor = "#2a2a2a",
  textColor = "#888888",
  hoverColor = "#cccccc",
  className = "",
  style,
  ...props
}: ElasticTabBarProps) {
  const [internalActiveTab, setInternalActiveTab] = useState(tabs[0]?.id);
  const activeTabId = externalActiveTab !== undefined ? externalActiveTab : internalActiveTab;
  const layoutId = useId();

  const handleTabClick = (id: string) => {
    if (externalActiveTab === undefined) {
      setInternalActiveTab(id);
    }
    onChange?.(id);
  };

  return (
    <div
      className={`relative inline-flex items-center p-1.5 rounded-full bg-[#0a0a0a] border border-white/10 ${className}`}
      style={style}
      role="tablist"
      {...props}
    >
      {tabs.map((tab) => {
        const isActive = activeTabId === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            className="relative px-5 py-2 text-sm font-medium rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            style={{
              color: isActive ? activeColor : textColor,
              transition: "color 0.2s ease",
              WebkitTapHighlightColor: "transparent"
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.color = hoverColor;
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.color = textColor;
              }
            }}
            aria-selected={isActive}
            role="tab"
          >
            <span className="relative z-10">{tab.label}</span>
            {isActive && (
              <motion.div
                layoutId={`indicator-${layoutId}`}
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: indicatorColor }}
                initial={false}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 30,
                  mass: 0.8
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}


import { AnimatePresence } from "framer-motion";

export function ElasticTabBarDemo() {
  const [activeTab, setActiveTab] = useState("overview");

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="flex flex-col gap-3">
            <h3 className="text-white text-lg font-medium">System Overview</h3>
            <p className="text-[#888] text-sm">All core systems are functioning normally. CPU utilization is at 42%.</p>
          </div>
        );
      case "analytics":
        return (
          <div className="flex flex-col gap-3">
            <h3 className="text-white text-lg font-medium">Traffic Analytics</h3>
            <p className="text-[#888] text-sm">Incoming traffic has increased by 14% over the last 24 hours.</p>
          </div>
        );
      case "reports":
        return (
          <div className="flex flex-col gap-3">
            <h3 className="text-white text-lg font-medium">Monthly Reports</h3>
            <p className="text-[#888] text-sm">Generated 12 new automated reports. 2 pending review.</p>
          </div>
        );
      case "settings":
        return (
          <div className="flex flex-col gap-3">
            <h3 className="text-white text-lg font-medium">Preferences</h3>
            <p className="text-[#888] text-sm">Configure system alerts, notification channels, and display settings.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-[#000000] border border-white/5 rounded-xl">
      <ElasticTabBar activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-12 w-full max-w-[400px] h-[120px] p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 p-6"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
