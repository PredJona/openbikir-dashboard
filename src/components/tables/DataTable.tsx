import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Download, RotateCcw, Search } from "lucide-react";
import type { SurveyResponse } from "../../types/survey";

const columns: ColumnDef<SurveyResponse>[] = [
  { accessorKey: "id", header: "#" },
  { accessorKey: "ageRaw", header: "Edad" },
  { accessorKey: "sex", header: "Sexo" },
  { accessorKey: "shift", header: "Turno" },
  { accessorKey: "sleepHours", header: "Sueño" },
  { accessorKey: "aiTool", header: "IA usada" },
  { accessorKey: "studyHours", header: "Estudio" },
  { accessorKey: "caffeine", header: "Cafeína" },
  { accessorKey: "academicIndex", header: "Índice" },
  { accessorKey: "academicPerformance", header: "Rendimiento" },
];

function unique(rows: SurveyResponse[], key: keyof SurveyResponse): string[] {
  return [...new Set(rows.map((row) => String(row[key] ?? "")).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
}

function downloadCsv(rows: SurveyResponse[]) {
  const header = columns.map((column) => String(column.header)).join(",");
  const body = rows
    .map((row) =>
      columns
        .map((column) => {
          const key = "accessorKey" in column ? column.accessorKey : "";
          const value = String(row[key as keyof SurveyResponse] ?? "");
          return `"${value.replace(/"/g, '""')}"`;
        })
        .join(","),
    )
    .join("\n");
  const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "sofia-stats-respuestas.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function DataTable({ rows, compact = false }: { rows: SurveyResponse[]; compact?: boolean }) {
  const [global, setGlobal] = useState("");
  const [sex, setSex] = useState("all");
  const [shift, setShift] = useState("all");
  const [aiTool, setAiTool] = useState("all");
  const [performance, setPerformance] = useState("all");
  const [sorting, setSorting] = useState<SortingState>([]);

  const filtered = useMemo(() => {
    const query = global.trim().toLowerCase();
    return rows.filter((row) => {
      if (sex !== "all" && row.sex !== sex) return false;
      if (shift !== "all" && row.shift !== shift) return false;
      if (aiTool !== "all" && row.aiTool !== aiTool) return false;
      if (performance !== "all" && row.academicPerformance !== performance) return false;
      if (!query) return true;
      return Object.values(row).some((value) => String(value).toLowerCase().includes(query));
    });
  }, [aiTool, global, performance, rows, sex, shift]);

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: compact ? 8 : 12 } },
  });

  const reset = () => {
    setGlobal("");
    setSex("all");
    setShift("all");
    setAiTool("all");
    setPerformance("all");
    setSorting([]);
  };

  return (
    <section className="app-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-white">Base de respuestas</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{filtered.length} registros visibles de {rows.length}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="soft-button" onClick={() => downloadCsv(filtered)}>
            <Download className="h-4 w-4" /> CSV
          </button>
          <button type="button" className="soft-button" onClick={reset}>
            <RotateCcw className="h-4 w-4" /> Limpiar
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.5fr_repeat(4,1fr)]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="control w-full pl-9" placeholder="Buscar en respuestas" value={global} onChange={(event) => setGlobal(event.target.value)} />
        </label>
        <select className="control" value={sex} onChange={(event) => setSex(event.target.value)}>
          <option value="all">Sexo</option>
          {unique(rows, "sex").map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="control" value={shift} onChange={(event) => setShift(event.target.value)}>
          <option value="all">Turno</option>
          {unique(rows, "shift").map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="control" value={aiTool} onChange={(event) => setAiTool(event.target.value)}>
          <option value="all">IA usada</option>
          {unique(rows, "aiTool").map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="control" value={performance} onChange={(event) => setPerformance(event.target.value)}>
          <option value="all">Rendimiento</option>
          {unique(rows, "academicPerformance").map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
        <table className="min-w-[980px] w-full text-sm">
        <thead className="table-head">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 font-bold">
                    <button type="button" onClick={header.column.getToggleSortingHandler()} className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      <span>{header.column.getIsSorted() === "asc" ? "↑" : header.column.getIsSorted() === "desc" ? "↓" : ""}</span>
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-ink-800">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className={row.original.warnings.length ? "bg-amber-50/70 dark:bg-amber-500/10" : ""}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 text-slate-700 dark:text-slate-200">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <span>Página {table.getState().pagination.pageIndex + 1} de {table.getPageCount()}</span>
        <div className="flex gap-2">
          <button className="soft-button" type="button" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            Anterior
          </button>
          <button className="soft-button" type="button" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Siguiente
          </button>
        </div>
      </div>
    </section>
  );
}
