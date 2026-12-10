"use client";

import { DiagramBlock as DiagramBlockType } from "@/types/notebook";
import { ChloroplastDiagram } from "@/components/diagrams/ChloroplastDiagram";
import { CircuitDiagram } from "@/components/diagrams/CircuitDiagram";
import { CellDiagram } from "@/components/diagrams/CellDiagram";
import { ChemicalStructure } from "@/components/diagrams/ChemicalStructure";
import { BinaryTreeDiagram } from "@/components/diagrams/BinaryTreeDiagram";
import { ForceDiagram } from "@/components/diagrams/ForceDiagram";
import { Image as ImageIcon } from "lucide-react";

interface DiagramBlockProps {
  block: DiagramBlockType;
}

export function DiagramBlock({ block }: DiagramBlockProps) {
  const renderDiagram = () => {
    const type = block.diagramType?.toLowerCase() || "";

    if (type.includes("chloroplast")) return <ChloroplastDiagram />;
    if (type.includes("cell")) return <CellDiagram />;
    if (type.includes("circuit") || type.includes("kcl") || type.includes("kvl")) return <CircuitDiagram />;
    if (type.includes("water") || type.includes("h2o")) return <ChemicalStructure type="water" />;
    if (type.includes("benzene") || type.includes("molecule") || type.includes("chemical")) return <ChemicalStructure type="benzene" />;
    if (type.includes("tree") || type.includes("binary") || type.includes("search")) return <BinaryTreeDiagram />;
    if (type.includes("force") || type.includes("fbd") || type.includes("free_body")) return <ForceDiagram />;

    // Generic fallback with clear description
    return (
      <div className="flex flex-col items-center justify-center h-40 bg-slate-50 dark:bg-slate-800/40 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 gap-2 p-4">
        <ImageIcon className="w-8 h-8 text-slate-400" />
        <p className="text-sm text-slate-600 dark:text-slate-300 text-center font-medium">
          {block.title || `${block.diagramType} Diagram`}
        </p>
        <p className="text-xs text-slate-400 text-center max-w-sm">
          {block.description || "Educational diagram illustrating key components and relationships."}
        </p>
      </div>
    );
  };

  return (
    <div className="my-4">
      {block.title && (
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 text-center">
          {block.title}
        </p>
      )}
      {renderDiagram()}
      {block.description && (
        <p className="text-xs text-slate-400 text-center mt-2 italic">{block.description}</p>
      )}
    </div>
  );
}
