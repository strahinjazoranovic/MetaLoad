"use client";

import React from "react";
import { Button } from "../../../ui/button";
import BreadCrumbs from "../../ui/admin/breadCrumbs";

export interface Column<T> {
  header: string;
  accessor: keyof T;
  render?: (item: T) => React.ReactNode;
}

interface ManageTableProps<T> {
  data: T[];
  title: string;
  columns: Column<T>[];
  loading: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  emptyMessage?: string;
}

export default function ManageTable<T extends { id: number }>({
  data,
  title,
  columns,
  loading,
  onEdit,
  onDelete,
  emptyMessage = "No results found.",
}: ManageTableProps<T>) {
  return (
    <main className="mx-auto max-w-5xl w-full pt-20 p-6 lg:px-0">
      <BreadCrumbs
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Manage", href: "/dashboard/manage" },
          { label: title },
        ]}
      />

      <div className="mt-3 w-full rounded-lg border border-white/20 bg-black/60 backdrop-blur-2xl p-4 shadow-lg backdrop-blur-lg sm:p-6">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-xl">
            Manage <span className="font-bold text-amber-400">{title}</span>
          </h1>
        </div>

        {/* Desktop / Tablet Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-150 border-collapse text-left">
            <thead>
              <tr className="border-b border-white/20 text-gray-300">
                {columns.map((column) => (
                  <th
                    key={String(column.accessor)}
                    className="whitespace-nowrap p-3"
                  >
                    {column.header}
                  </th>
                ))}

                {(onEdit || onDelete) && (
                  <th className="whitespace-nowrap p-3 text-right">Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <tr
                    key={index}
                    className="animate-pulse border-b border-white/10"
                  >
                    {columns.map((column) => (
                      <td key={String(column.accessor)} className="p-3">
                        <div className="h-4 w-24 rounded bg-white/20" />
                      </td>
                    ))}

                    {(onEdit || onDelete) && (
                      <td className="p-3">
                        <div className="ml-auto h-9 w-24 rounded bg-white/20" />
                      </td>
                    )}
                  </tr>
                ))
              ) : data.length > 0 ? (
                data.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/10 transition-colors hover:bg-white/5"
                  >
                    {columns.map((column) => (
                      <td key={String(column.accessor)} className="p-3">
                        {column.render
                          ? column.render(item)
                          : String(item[column.accessor] ?? "")}
                      </td>
                    ))}

                    {(onEdit || onDelete) && (
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-2 w">
                          {onEdit && (
                            <Button
                              variant="default"
                              onClick={() => onEdit(item)}
                            >
                              Edit
                            </Button>
                          )}

                          {onDelete && (
                            <Button
                              variant="destructive"
                              onClick={() => onDelete(item)}
                            >
                              Delete
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                    className="py-8 text-center text-gray-400"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card Layout */}
        <div className="flex flex-col gap-3 md:hidden">
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-lg border border-white/10 bg-white/5 p-4"
              >
                <div className="flex flex-col gap-4">
                  {columns.map((column) => (
                    <div key={String(column.accessor)} className="space-y-2">
                      <div className="h-3 w-20 rounded bg-white/20" />
                      <div className="h-4 w-32 rounded bg-white/20" />
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : data.length > 0 ? (
            data.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
              >
                {/* Card fields */}
                <div className="flex flex-col gap-3">
                  {columns.map((column) => (
                    <div
                      key={String(column.accessor)}
                      className="flex flex-col gap-1"
                    >
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        {column.header}
                      </span>

                      <div className="wrap-break-words text-sm text-white">
                        {column.render
                          ? column.render(item)
                          : String(item[column.accessor] ?? "")}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Card actions */}
                {(onEdit || onDelete) && (
                  <div className="mt-4 flex flex-row justify-center gap-2 border-t border-white/10 pt-3">
                    {onEdit && (
                      <Button
                        variant="default"
                        className="w-full"
                        onClick={() => onEdit(item)}
                      >
                        Edit
                      </Button>
                    )}

                    {onDelete && (
                      <Button
                        variant="destructive"
                        className="w-full"
                        onClick={() => onDelete(item)}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-gray-400">{emptyMessage}</div>
          )}
        </div>
      </div>
    </main>
  );
}
