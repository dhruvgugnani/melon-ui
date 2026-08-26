"use client";

import React from "react";
import { MagneticDropzone as MagneticDropzoneComponent } from "../../../../../../registry/components/magnetic-dropzone";

export function MagneticDropzone() {
  const handleDrop = (files: File[]) => {
    console.log("Files dropped:", files);
  };

  return (
    <div className="w-full flex items-center justify-center p-8 min-h-[400px]">
      <MagneticDropzoneComponent onDropFiles={handleDrop} />
    </div>
  );
}

export default MagneticDropzone;
