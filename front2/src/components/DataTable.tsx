"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ChevronsUpDownIcon, Eye, Pencil, Trash2 } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TableColumn } from "@/types/types";
import { FilterCondition } from './Filtration';

interface TableProps<T extends { id?: number }> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (id: number) => void;
  searchTerm?: string;
  loadingRowCount?: number;
  filters?: FilterCondition[];
  handleView?: (item: T) => void;
  actionColumnTitle?: string;
  deleteTooltip?: string;
  hideEditButton?: boolean;
}

export default function DataTable<T extends { id?: number }>({
  columns = [],
  data = [],
  loading = false,
  onEdit,
  onDelete,
  searchTerm = "",
  loadingRowCount = 5,
  filters = [],
  handleView,
  actionColumnTitle = "Actions",
  deleteTooltip = "Delete",
  hideEditButton = false
}: TableProps<T>): React.ReactElement {

  const [tableData, setTableData] = useState<T[]>([]);
  const [sort, setSort] = useState<{ sortKey: string; direction: "asc" | "desc" }>({
    sortKey: "",
    direction: "asc",
  });

  useEffect(() => {
    setTableData(data);
  }, [data]);

  // Helper function to get the column accessor key (works with both key and accessorKey)
  const getColumnKey = (column: any): string => {
    return column.key || column.accessorKey || "";
  };

  // Fixed getNestedValue function with better error handling
  const getNestedValue = (obj: any, path: string | undefined): any => {
    if (!path) return '';
    
    try {
      return path.split('.').reduce((acc, part) =>
        acc && acc[part] !== undefined ? acc[part] : '', obj);
    } catch (error) {
      console.error(`Error accessing path: ${path}`, error);
      return '';
    }
  };

  const filteredData = useMemo(() => {
    let processedData = tableData;

    // Apply search filter
    if (searchTerm) {
      processedData = processedData.filter((item) =>
        columns.some((column) => {
          const columnKey = getColumnKey(column);
          if (columnKey === "actions") return false;
          
          const value = String(getNestedValue(item, columnKey)).toLowerCase();
          return value.includes(searchTerm.toLowerCase());
        })
      );
    }

    // Apply custom filters
    if (filters && filters.length > 0) {
      processedData = processedData.filter(item => {
        return filters.every(filter => {
          const value = getNestedValue(item, filter.column);

          if (value === undefined || value === null) {
            return false;
          }

          const stringValue = String(value).toLowerCase();
          const filterValue = filter.value.toLowerCase();

          switch (filter.operator) {
            case 'includes':
              if (Array.isArray(value)) {
                return value.some((v: any) => 
                  String(v.name || v).toLowerCase().includes(filterValue)
                );
              }
              return stringValue.includes(filterValue);

            case 'not includes':
              if (Array.isArray(value)) {
                return !value.some((v: any) => 
                  String(v.name || v).toLowerCase().includes(filterValue)
                );
              }
              return !stringValue.includes(filterValue);

            case 'equals':
              return stringValue === filterValue;

            case 'starts with':
              return stringValue.startsWith(filterValue);

            case 'ends with':
              return stringValue.endsWith(filterValue);

            case 'greater than':
              const numValue = Number(value);
              const numFilterValue = Number(filterValue);
              return !isNaN(numValue) && !isNaN(numFilterValue) &&
                numValue > numFilterValue;

            case 'less than':
              const lessNumValue = Number(value);
              const lessNumFilterValue = Number(filterValue);
              return !isNaN(lessNumValue) && !isNaN(lessNumFilterValue) &&
                lessNumValue < lessNumFilterValue;

            case 'between':
              if (filter.endValue) {
                if (filter.column.includes('date') || filter.column.includes('created_at')) {
                  const startDate = new Date(filter.value);
                  const endDate = new Date(filter.endValue);
                  const compareDate = new Date(value);
                  return compareDate >= startDate && compareDate <= endDate;
                } else {
                  const numValue = Number(value);
                  const startValue = Number(filter.value);
                  const endValue = Number(filter.endValue);
                  return !isNaN(numValue) && !isNaN(startValue) && !isNaN(endValue) &&
                    numValue >= startValue && numValue <= endValue;
                }
              }
              return false;

            case 'after':
              return new Date(value) > new Date(filterValue);

            case 'before':
              return new Date(value) < new Date(filterValue);

            default:
              return true;
          }
        });
      });
    }

    return processedData;
  }, [tableData, searchTerm, columns, filters]);

  const sortedData = useMemo(() => {
    if (sort.sortKey) {
      return [...filteredData].sort((a, b) => {
        const aValue = getNestedValue(a, sort.sortKey);
        const bValue = getNestedValue(b, sort.sortKey);

        const aStr = typeof aValue === "string" ? aValue.toLowerCase() : aValue;
        const bStr = typeof bValue === "string" ? bValue.toLowerCase() : bValue;

        if (aStr === bStr) return 0;
        return sort.direction === "asc" ? (aStr > bStr ? 1 : -1) : (aStr < bStr ? 1 : -1);
      });
    }

    return filteredData;
  }, [filteredData, sort.sortKey, sort.direction]);

  const handleHeaderClick = (column: TableColumn<T>) => {
    if (column.sortable === false) return;

    const columnKey = getColumnKey(column);
    setSort((prevSort) => ({
      sortKey: columnKey,
      direction:
        columnKey === prevSort.sortKey
          ? prevSort.direction === "asc"
            ? "desc"
            : "asc"
          : "asc",
    }));
  };

  const handleDelete = (id: number) => {
    if (onDelete) {
      onDelete(id);
    }
  };

  // Check if we have actions to show
  const hasActions = onEdit || onDelete || handleView;
  
  // Create action buttons
  const renderActionButtons = (item: T) => {
    if (!hasActions) return null;
    
    return (
      <div className="flex items-center gap-2">
        {!hideEditButton && onEdit && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(item)}
            title="Edit"
            className="text-blue-600 hover:bg-blue-50"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
        {onDelete && item.id !== undefined && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleDelete(item.id || 0)}
            title={deleteTooltip}
            className="text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
        {handleView && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleView(item)}
            title="View details"
            className="text-blue-600 hover:bg-blue-50"
          >
            <Eye className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  };

  const renderCell = (column: TableColumn<T>, item: T) => {
    // Use custom cell renderer if provided
    if (column.cell) {
      return column.cell({ row: { original: item } });
    }
    
    // Use render function if provided
    if (column.render) {
      return column.render(item);
    }

    const columnKey = getColumnKey(column);
    
    // Handle action column
    if (columnKey === "actions") {
      return renderActionButtons(item);
    }

    // Regular cell with data
    return <span>{String(getNestedValue(item, columnKey))}</span>;
  };

  const getNoDataMessage = () => {
    if (searchTerm && filteredData.length === 0) {
      return `No results found for "${searchTerm}"`;
    }
    if (filters && filters.length > 0 && filteredData.length === 0) {
      return "No results match the applied filters";
    }
    if (data.length === 0) {
      return "No data available";
    }
    return "";
  };

  // Add actions column if needed and not already present
  const tableColumns = useMemo(() => {
    if (!hasActions) return columns;
    
    // Check if we already have an actions column
    const hasActionsColumn = columns.some(col => 
      getColumnKey(col) === "actions" || 
      (col.header && col.header.toLowerCase() === "actions")
    );
    
    if (hasActionsColumn) return columns;
    
    // Add actions column
    return [
      ...columns,
      {
        header: actionColumnTitle,
        accessorKey: "actions",
        sortable: false,
      } as TableColumn<T>,
    ];
  }, [columns, hasActions, actionColumnTitle]);

  if (loading) {
    return (
      <Table>
        <TableHeader className="bg-primary/5">
          <TableRow>
            {tableColumns.map((column, index) => (
              <TableHead key={index} className="text-primary">
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(loadingRowCount)].map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {tableColumns.map((_, colIndex) => (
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
          {tableColumns.map((column, index) => (
            <TableHead
              key={index}
              onClick={() => handleHeaderClick(column)}
              className={`${column.sortable !== false ? "cursor-pointer" : "cursor-default"
                } text-primary font-bold`}
            >
              <div className="flex items-center gap-1">
                {column.header}
                {column.sortable !== false && (
                  <ChevronsUpDownIcon
                    className={`h-4 w-4 transition-transform ${getColumnKey(column) === sort.sortKey
                        ? sort.direction === "desc"
                          ? "text-primary"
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
            <TableCell colSpan={tableColumns.length} className="h-24 text-center">
              {getNoDataMessage()}
            </TableCell>
          </TableRow>
        ) : (
          sortedData.map((item) => (
            <TableRow key={item.id}>
              {tableColumns.map((column, colIndex) => (
                <TableCell key={colIndex}>{renderCell(column, item)}</TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}