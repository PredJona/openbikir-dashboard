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
import type { DeveloperResponse } from "../../types/developer";
import { translateCategory } from "../../lib/categoryLabels";

const columns: ColumnDef<DeveloperResponse>[] = [
  { accessorKey: "responseId", header: "ID" },
  { accessorKey: "country", header: "País", cell: ({ getValue }) => translateCategory(String(getValue() ?? "")) },
  { accessorKey: "remoteWork", header: "Modalidad", cell: ({ getValue }) => translateCategory(String(getValue() ?? "")) },
  { accessorKey: "devType", header: "Perfil" },
  { accessorKey: "industry", header: "Industria" },
  { accessorKey: "aiSelect", header: "IA", cell: ({ getValue }) => translateCategory(String(getValue() ?? "")) },
  { accessorKey: "yearsCodeProNum", header: "Experiencia" },
  { accessorKey: "convertedCompYearly", header: "Salario USD" },
  { accessorKey: "convertedCompYearlyP99", header: "Salario <= P99" },
  { accessorKey: "jobSat", header: "JobSat" },
  { accessorKey: "age", header: "Edad" },
];

const numericColumns = new Set(["yearsCodeProNum", "convertedCompYearly", "convertedCompYearlyP99", "jobSat"]);

function unique(rows: DeveloperResponse[], key: keyof DeveloperResponse): string[] {
  return [...new Set(rows.map((row) => String(row[key] ?? "")).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
}

function downloadCsv(rows: DeveloperResponse[]) {
  const header = columns.map((column) => String(column.header)).join(",");
  const body = rows
    .map((row) =>
      columns
        .map((column) => {
          const key = "accessorKey" in column ? column.accessorKey : "";
          const value = String(row[key as keyof DeveloperResponse] ?? "");
          return `"${value.replace(/"/g, '""')}"`;
        })
        .join(","),
    )
    .join("\n");
  const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "stackdev-sample-500-filtrado.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function DataTable({ rows, compact = false }: { rows: DeveloperResponse[]; compact?: boolean }) {
  const [global, setGlobal] = useState("");
  const [country, setCountry] = useState("all");
  const [remoteWork, setRemoteWork] = useState("all");
  const [aiSelect, setAiSelect] = useState("all");
  const [age, setAge] = useState("all");
  const [sorting, setSorting] = useState<SortingState>([]);

  const filtered = useMemo(() => {
    const query = global.trim().toLowerCase();
    return rows.filter((row) => {
      if (country !== "all" && row.country !== country) return false;
      if (remoteWork !== "all" && row.remoteWork !== remoteWork) return false;
      if (aiSelect !== "all" && row.aiSelect !== aiSelect) return false;
      if (age !== "all" && row.age !== age) return false;
      if (!query) return true;
      return Object.values(row).some((value) => String(value).toLowerCase().includes(query));
    });
  }, [age, aiSelect, country, global, remoteWork, rows]);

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
    setCountry("all");
    setRemoteWork("all");
    setAiSelect("all");
    setAge("all");
    setSorting([]);
  };

  return (
    <section className="app-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-white">Muestra activa normalizada</h2>
          <p className="mt-1 card-subtitle">{filtered.length} registros visibles de {rows.length}; los campos vacios corresponden a respuestas faltantes.</p>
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
        <input className="control w-full pl-9" placeholder="Buscar en sample_500" value={global} onChange={(event) => setGlobal(event.target.value)} />
        </label>
        <select className="control" value={country} onChange={(event) => setCountry(event.target.value)}>
          <option value="all">País</option>
          {unique(rows, "country").map((item) => <option key={item} value={item}>{translateCategory(item)}</option>)}
        </select>
        <select className="control" value={remoteWork} onChange={(event) => setRemoteWork(event.target.value)}>
          <option value="all">Modalidad</option>
          {unique(rows, "remoteWork").map((item) => <option key={item} value={item}>{translateCategory(item)}</option>)}
        </select>
        <select className="control" value={aiSelect} onChange={(event) => setAiSelect(event.target.value)}>
          <option value="all">Adopción IA</option>
          {unique(rows, "aiSelect").map((item) => <option key={item} value={item}>{translateCategory(item)}</option>)}
        </select>
        <select className="control" value={age} onChange={(event) => setAge(event.target.value)}>
          <option value="all">Edad</option>
          {unique(rows, "age").map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
        <table className="min-w-[1280px] w-full text-sm">
        <thead className="table-head">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th key={header.id} className={`px-4 py-3 font-bold ${numericColumns.has(header.column.id) ? "num-cell" : "text-left"}`}>
                    <button type="button" onClick={header.column.getToggleSortingHandler()} className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      <span>{header.column.getIsSorted() === "asc" ? "↑" : header.column.getIsSorted() === "desc" ? "↓" : ""}</span>
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="table-body">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className={row.original.warnings.length ? "bg-amber-50/70 dark:bg-amber-500/10" : ""}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className={`px-4 py-3 text-slate-700 dark:text-slate-200 ${numericColumns.has(cell.column.id) ? "num-cell" : ""}`}>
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
