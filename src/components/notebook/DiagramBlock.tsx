"use client";

import { DiagramBlock as DiagramBlockType } from "@/types/notebook";
import { ChloroplastDiagram } from "@/components/diagrams/ChloroplastDiagram";
import { CircuitDiagram } from "@/components/diagrams/CircuitDiagram";
import { CellDiagram } from "@/components/diagrams/CellDiagram";
import { ChemicalStructure } from "@/components/diagrams/ChemicalStructure";
import { BinaryTreeDiagram } from "@/components/diagrams/BinaryTreeDiagram";
import { ForceDiagram } from "@/components/diagrams/ForceDiagram";
import { GeneratedDiagram } from "@/components/diagrams/GeneratedDiagram";

interface DiagramBlockProps {
  block: DiagramBlockType;
}

function legacyDiagram(type: string) {
  switch (type.trim().toLowerCase().replaceAll(/[ -]+/g, "_")) {
    case "chloroplast": return <ChloroplastDiagram />;
    case "cell":
    case "plant_cell": return <CellDiagram />;
    case "circuit": return <CircuitDiagram />;
    case "circuit_junction": return <CircuitDiagram variant="laws" />;
    case "kcl": return <CircuitDiagram variant="junction" />;
    case "kvl": return <CircuitDiagram variant="series" />;
    case "water":
    case "h2o": return <ChemicalStructure type="water" />;
    case "benzene": return <ChemicalStructure type="benzene" />;
    case "binary_tree":
    case "binary_search_tree": return <BinaryTreeDiagram />;
    case "force":
    case "fbd":
    case "free_body": return <ForceDiagram />;
    default: return null;
  }
}

export function DiagramBlock({ block }: DiagramBlockProps) {
  const drawing = block.drawing
    ? <GeneratedDiagram drawing={block.drawing} title={block.title} description={block.description} />
    : legacyDiagram(block.diagramType ?? "");

  return (
    <figure className="my-4 break-inside-avoid">
      {block.title && (
        <figcaption className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 text-center">
          {block.title}
        </figcaption>
      )}
      {drawing ?? <p className="text-xs text-slate-500 text-center">Drawing unavailable for this saved diagram.</p>}
      {block.description && (
        <p className="text-xs text-slate-400 text-center mt-2 italic">{block.description}</p>
      )}
    </figure>
  );
}
