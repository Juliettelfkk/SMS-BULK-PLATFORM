import React, { useState, useEffect } from "react";
import { ArrowUp, Pencil, Trash2 } from "lucide-react";
import { TableColumn } from "@/types/types";

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (id: number) => void;
  searchTerm?: string;
}

export default function Table<T extends { id: number }>({
  columns = [],
  data = [],
  loading = false,
  onEdit,
  onDelete,
  searchTerm = '',
}: TableProps<T>): React.ReactElement {
  const [sort, setSort] = useState<{ sortKey: string; direction: "asc" | "desc" }>({
    sortKey: "",
    direction: "asc",
  });

  const [filteredData, setFilteredData] = useState<T[]>(data);

  // Effect to handle search and filtering
  useEffect(() => {
    if (!searchTerm) {
      setFilteredData(data);
      return;
    }

    // Perform case-insensitive search across all columns
    const filtered = data.filter(item => 
      columns.some(column => {
        const value = column.key === 'actions' 
          ? '' 
          : String(getNestedValue(item, column.key)).toLowerCase();
        return value.includes(searchTerm.toLowerCase());
      })
    );

    setFilteredData(filtered);
  }, [data, searchTerm, columns]);

  // Helper function to get nested property values
  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((acc, part) => 
      acc && acc[part] !== undefined ? acc[part] : '', obj);
  };

  const handleHeaderClick = (column: TableColumn<T>) => {
    if (column.sortable === false) return;

    setSort((prevSort) => ({
      sortKey: column.key,
      direction: column.key === prevSort.sortKey ? (prevSort.direction === "asc" ? "desc" : "asc") : "asc",
    }));
  };

  const getSorted = (arrayToSort: T[]): T[] => {
    if (!sort.sortKey) return arrayToSort;

    return [...arrayToSort].sort((a, b) => {
      const aValue = getNestedValue(a, sort.sortKey);
      const bValue = getNestedValue(b, sort.sortKey);

      const aStr = typeof aValue === "string" ? aValue.toLowerCase() : aValue;
      const bStr = typeof bValue === "string" ? bValue.toLowerCase() : bValue;

      if (aStr === bStr) return 0;

      if (sort.direction === "asc") {
        return aStr > bStr ? 1 : -1;
      } else {
        return aStr < bStr ? 1 : -1;
      }
    });
  };

  const sortedData = getSorted(filteredData);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const renderCell = (column: TableColumn<T>, item: T) => {
    if (column.render) return column.render(item);

    if (column.key === "actions") {
      return (
        <div className="flex items-center gap-2">
          {onEdit && (
            <button
              onClick={() => onEdit(item)}
              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
              title="Edit"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(item.id)}
              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      );
    }

    return <span className="text-gray-600">{String(getNestedValue(item, column.key))}</span>;
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column, index) => (
              <th
                key={index}
                onClick={() => column.sortable !== false && handleHeaderClick(column)}
                className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                  column.sortable !== false ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <div className="flex items-center gap-1">
                  {column.header}
                  {column.sortable !== false && (
                    <ArrowUp
                      className={`h-4 w-4 transition-transform ${
                        column.key === sort.sortKey
                          ? sort.direction === "desc"
                            ? "rotate-180 text-gray-800"
                            : "text-gray-800"
                          : "text-gray-400"
                      }`}
                    />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-8 text-center text-gray-500 text-sm bg-gray-50">
                {searchTerm ? `No results found for "${searchTerm}"` : "No data available"}
              </td>
            </tr>
          ) : (
            sortedData.map((item, rowIndex) => (
              <tr
                key={item.id}
                className={`hover:bg-gray-50 transition-colors ${
                  rowIndex === sortedData.length - 1 ? "last:border-b-0" : ""
                }`}
              >
                {columns.map((column, colIndex) => (
                  <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm">
                    {renderCell(column, item)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}