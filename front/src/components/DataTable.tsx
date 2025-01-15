"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ChevronsUpDownIcon, Pencil, Trash2 } from "lucide-react";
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

interface TableProps<T extends { id?: number }> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (id: number) => void;
  searchTerm?: string;
  loadingRowCount?: number;
}

export default function DataTable<T extends {  id?: number  }>({
  columns = [],
  data = [],
  loading = false,
  onEdit,
  onDelete,
  searchTerm = "",
  loadingRowCount = 5,
}: TableProps<T>): React.ReactElement {
  
  const [tableData, setTableData] = useState<T[]>([]); // Persisted data
  const [sort, setSort] = useState<{ sortKey: string; direction: "asc" | "desc" }>({
    sortKey: "",
    direction: "asc",
  });

  // Populate the tableData on initial load
  useEffect(() => {
    if (data.length > 0) setTableData(data);
  }, [data]);

  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((acc, part) => 
      acc && acc[part] !== undefined ? acc[part] : '', obj);
  };

  const filteredData = useMemo(() => {
    if (!searchTerm) return tableData;

    return tableData.filter((item) =>
      columns.some((column) => {
        const value =
          column.key === "actions"
            ? ""
            : String(getNestedValue(item, column.key)).toLowerCase();
        return value.includes(searchTerm.toLowerCase());
      })
    );
  }, [tableData, searchTerm, columns]);

  const sortedData = useMemo(() => {
    if (!sort.sortKey) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = getNestedValue(a, sort.sortKey);
      const bValue = getNestedValue(b, sort.sortKey);

      const aStr = typeof aValue === "string" ? aValue.toLowerCase() : aValue;
      const bStr = typeof bValue === "string" ? bValue.toLowerCase() : bValue;

      if (aStr === bStr) return 0;

      return sort.direction === "asc" ? (aStr > bStr ? 1 : -1) : (aStr < bStr ? 1 : -1);
    });
  }, [filteredData, sort]);

  const handleHeaderClick = (column: TableColumn<T>) => {
    if (column.sortable === false) return;

    setSort((prevSort) => ({
      sortKey: column.key,
      direction:
        column.key === prevSort.sortKey
          ? prevSort.direction === "asc"
            ? "desc"
            : "asc"
          : "asc",
    }));
  };

  const handleDelete = (id: number) => {
    if (onDelete) {
      onDelete(id); // Execute external logic
    }
    setTableData((prevData) => prevData.filter((item) => item.id !== id)); // Update client cache
  };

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
              onClick={() => handleDelete(item.id ?? 0)}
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
              onClick={() => handleHeaderClick(column)}
              className={`${
                column.sortable !== false ? "cursor-pointer" : "cursor-default"
              } text-primary font-bold`}
            >
              <div className="flex items-center gap-1">
                {column.header}
                {column.sortable !== false && (
                  <ChevronsUpDownIcon
                    className={`h-4 w-4 transition-transform ${
                      column.key === sort.sortKey
                        ? sort.direction === "desc"
                          ? " text-primary"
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
                <TableCell key={colIndex}>{renderCell(column, item)}</TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
