"use client" ;

import React, { useState, useEffect } from "react";
import { ArrowUp, Pencil, Trash2, Loader2 } from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "./ui/skeleton";
import { TableColumn } from "@/types/types";

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (id: number) => void;
  searchTerm?: string;
  loadingRowCount?: number;
}

export default function ShadcnTable<T extends { id: number }>({
  columns = [],
  data = [],
  loading = false,
  onEdit,
  onDelete,
  searchTerm = '',
  loadingRowCount = 5,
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

  const renderCell = (column: TableColumn<T>, item: T) => {
    if (column.render) return column.render(item);

    if (column.key === "actions") {
      return (
        <div className="flex items-center gap-2">
          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(item)}
              className="text-blue-600 hover:bg-blue-50"
            >
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(item.id)}
              className="text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      );
    }

    return <span>{String(getNestedValue(item, column.key))}</span>;
  };

  // Render loading state
  if (loading) {
    return (
      <Table>
        <TableHeader className="bg-primary/5">
          <TableRow>
            {columns.map((column, index) => (
              <TableHead key={index} className="text-primary">
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(loadingRowCount)].map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {columns.map((_, colIndex) => (
                <TableCell key={colIndex}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  return (
    <Table>
      <TableHeader className="bg-primary/5">
        <TableRow>
          {columns.map((column, index) => (
            <TableHead 
              key={index}
              onClick={() => column.sortable !== false && handleHeaderClick(column)}
              className={`
                ${column.sortable !== false ? "cursor-pointer" : "cursor-default"}
                text-primary font-bold
              `}
            >
              <div className="flex items-center gap-1">
                {column.header}
                {column.sortable !== false && (
                  <ArrowUp
                    className={`h-4 w-4 transition-transform ${
                      column.key === sort.sortKey
                        ? sort.direction === "desc"
                          ? "rotate-180 text-primary"
                          : "text-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                )}
              </div>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedData.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length} className="h-24 text-center">
              {searchTerm ? `No results found for "${searchTerm}"` : "No data available"}
            </TableCell>
          </TableRow>
        ) : (
          sortedData.map((item) => (
            <TableRow key={item.id}>
              {columns.map((column, colIndex) => (
                <TableCell key={colIndex}>
                  {renderCell(column, item)}
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}