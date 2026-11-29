/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useMemo } from "react";
import { buildCandySVG } from "../data/vocabData";

interface CandyIconProps {
  vocabId: number;
  size?: number;
  specialType?: "NONE" | "ROW_BLAST" | "BURST_BOMB";
  className?: string;
}

export const CandyIcon: React.FC<CandyIconProps> = ({
  vocabId,
  size = 48,
  specialType = "NONE",
  className = "",
}) => {
  const svgMarkup = useMemo(
    () => buildCandySVG(vocabId, size, specialType),
    [vocabId, size, specialType]
  );

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
      aria-hidden="true"
    />
  );
};
