"use client";

import { TARGET_FIELDS, type ColumnMapping } from "@/lib/import/fields";

interface ColumnMappingFormProps {
  headers: string[];
  mapping: ColumnMapping;
  onChange: (mapping: ColumnMapping) => void;
}

export function ColumnMappingForm({
  headers,
  mapping,
  onChange,
}: ColumnMappingFormProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {TARGET_FIELDS.map(({ field, label, required }) => (
        <div key={field}>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
          <select
            value={mapping[field] ?? ""}
            onChange={(e) =>
              onChange({ ...mapping, [field]: e.target.value || undefined })
            }
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          >
            <option value="">
              {required ? "-- selecione --" : "-- não mapear --"}
            </option>
            {headers.map((header) => (
              <option key={header} value={header}>
                {header}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
