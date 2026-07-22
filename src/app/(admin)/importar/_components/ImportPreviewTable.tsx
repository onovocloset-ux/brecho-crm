interface ImportPreviewTableProps {
  headers: string[];
  rows: Record<string, string>[];
}

export function ImportPreviewTable({ headers, rows }: ImportPreviewTableProps) {
  const amostra = rows.slice(0, 5);

  return (
    <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-zinc-50 dark:bg-zinc-900">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-3 py-2 font-medium text-zinc-700 dark:text-zinc-300">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {amostra.map((row, i) => (
            <tr key={i} className="border-t border-zinc-200 dark:border-zinc-800">
              {headers.map((header) => (
                <td key={header} className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                  {row[header]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-zinc-200 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
        Mostrando {amostra.length} de {rows.length} linhas
      </p>
    </div>
  );
}
