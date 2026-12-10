"use client";

import { TableBlock as TableBlockType } from "@/types/notebook";

interface TableBlockProps {
  block: TableBlockType;
}

export function TableBlock({ block }: TableBlockProps) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 shadow-sm">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-indigo-50">
            {block.headers.map((header, i) => (
              <th
                key={i}
                className="px-4 py-2.5 text-left font-semibold text-indigo-700 text-xs uppercase tracking-wide border-b border-slate-200"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, ri) => (
            <tr
              key={ri}
              className={ri % 2 === 0 ? "bg-white" : "bg-slate-50"}
            >
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className="px-4 py-2.5 text-slate-700 border-b border-slate-100 leading-relaxed"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {block.caption && (
        <div className="px-4 py-2 bg-slate-50 text-xs text-slate-500 italic border-t border-slate-200">
          {block.caption}
        </div>
      )}
    </div>
  );
}
