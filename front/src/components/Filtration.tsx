import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableColumn } from "@/types/types";
import { Input } from "./ui/Input";
export interface FilterCondition {
  column: string;
  operator: string;
  value: string;
  values?: string[];
  endValue?: string;
}

interface FiltrationProps<T> {
  columns: TableColumn<T>[];
  onFilterChange: (filters: FilterCondition[]) => void;
}

export function Filtration<T>({ columns, onFilterChange }: FiltrationProps<T>) {
  const [activeFilters, setActiveFilters] = useState<FilterCondition[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const operators = {
    text: ["contains", "equals", "starts with", "ends with"],
    number: ["equals", "greater than", "less than"],
    date: ["equals", "after", "before", "between"],
    select: ["equals", "not equals"],
    list: ["includes", "not includes"],
  };

  const getColumnType = (column: TableColumn<T>) => {
    if (column.type) return column.type;
    if (column.key.includes("date") || column.key.includes("created_at"))
      return "date";
    if (column.key.includes("count") || column.key.includes("id"))
      return "number";
    return "text";
  };

  const applyFilters = () => {
    console.log("Applying filters:", activeFilters);
    onFilterChange(activeFilters);
    setIsOpen(false);
  };

  const addFilter = () => {
    const firstFilterableColumn = columns.find(
      (col) => col.sortable !== false && col.key !== "actions"
    );
    if (firstFilterableColumn) {
      const columnType = getColumnType(firstFilterableColumn);
      const defaultOperator =
        operators[columnType as keyof typeof operators][0];
      const isListFilter = columnType === "list";

      setActiveFilters([
        ...activeFilters,
        {
          column: firstFilterableColumn.key,
          operator: isListFilter ? "includes" : defaultOperator,
          value: "",
          values: isListFilter ? [] : undefined,
          endValue:
            columnType === "date" && defaultOperator === "between"
              ? ""
              : undefined,
        },
      ]);
    }
  };

  const updateFilter = (
    index: number,
    field: keyof FilterCondition,
    value: string | string[]
  ) => {
    const newFilters = [...activeFilters];
    newFilters[index] = { ...newFilters[index], [field]: value };

    if (field === "operator" && value !== "between") {
      newFilters[index].endValue = undefined;
    }

    setActiveFilters(newFilters);
  };

  const removeFilter = (index: number) => {
    setActiveFilters(activeFilters.filter((_, i) => i !== index));
  };

  const clearAllFilters = () => {
    setActiveFilters([]);
  };

  // useEffect(() => {
  //   onFilterChange(activeFilters);
  // }, [activeFilters, onFilterChange]);

  const handleDateChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
    field: "value" | "endValue"
  ) => {
    e.stopPropagation();
    updateFilter(index, field, e.target.value);
  };

  const getFilterInput = (filter: FilterCondition, index: number) => {
    const column = columns.find((col) => col.key === filter.column);
    const type = column ? getColumnType(column) : "text";
    switch (type) {
      case "date":
        return (
          <div
            className="flex flex-col gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="date"
              value={filter.value}
              onChange={(e) => handleDateChange(e, index, "value")}
              className="w-full p-2 rounded-md border border-input bg-white"
              onClick={(e) => e.stopPropagation()}
            />
            {filter.operator === "between" && (
              <input
                type="date"
                value={filter.endValue || ""}
                onChange={(e) => handleDateChange(e, index, "endValue")}
                className="w-full p-2 rounded-md border border-input bg-white"
                min={filter.value}
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>
        );
      case "number":
        return (
          <div className="flex flex-col gap-2">
            <Input
              type="number"
              value={filter.value}
              onChange={(e) => updateFilter(index, "value", e.target.value)}
              className="w-full"
              placeholder="Start value..."
            />
            {filter.operator === "between" && (
              <Input
                type="number"
                value={filter.endValue || ""}
                onChange={(e) =>
                  updateFilter(index, "endValue", e.target.value)
                }
                className="w-full"
                placeholder="End value..."
                min={filter.value}
              />
            )}
          </div>
        );
      case "list":
        return (
          <select
            multiple
            value={["manage_users"]}
            onChange={(e) => {
              const selectedValues = Array.from(
                e.target.selectedOptions,
                (option) => option.value
              );
              console.log("filter", filter);
              updateFilter(index, "values", selectedValues);
            }}
            className="w-full p-2 rounded-md border border-input"
          >
            {column?.options?.map((option) => (
              <option key={option.id} value={option.name}>
                {option.name}
              </option>
            ))}
          </select>
        );
      default:
        return (
          <Input
            type="text"
            value={filter.value}
            onChange={(e) => updateFilter(index, "value", e.target.value)}
            className="w-full"
            placeholder="Filter value..."
          />
        );
    }
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
          <SlidersHorizontal className="h-4 w-4 text-black" />
          {activeFilters.length > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2  h-5 w-5 flex items-center justify-center p-0"
            >
              {activeFilters.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="bg-white w-[250px] dropdown-scroll"
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <DropdownMenuLabel>Filters</DropdownMenuLabel>
            {activeFilters.length > 0 && (
              <Button
                size="sm"
                onClick={clearAllFilters}
                className="h-8 px-2 text-xs text-white bg-red-300 hover:bg-red-200 transition-colors"
              >
                Clear all
              </Button>
            )}
          </div>

          <DropdownMenuSeparator />

          {activeFilters.map((filter, index) => (
            <div key={index} className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between gap-2 mb-2">
                <select
                  value={filter.column}
                  onChange={(e) =>
                    updateFilter(index, "column", e.target.value)
                  }
                  className="flex-1 p-2 rounded-md  text-sm border "
                >
                  {columns
                    .filter(
                      (col) => col.sortable !== false && col.key !== "actions"
                    )
                    .map((column) => (
                      <option key={column.key} value={column.key}>
                        {column.header}
                      </option>
                    ))}
                </select>

                <Button
                  size="sm"
                  onClick={() => removeFilter(index)}
                  className="p-1 min-w-0 bg-blue-100"
                >
                  <X className="h-4 w-4 text-black" />
                </Button>
              </div>

              <select
                value={filter.operator}
                onChange={(e) =>
                  updateFilter(index, "operator", e.target.value)
                }
                className="w-full p-2 mb-2 rounded-md border text-sm"
              >
                {operators[
                  getColumnType(
                    columns.find((col) => col.key === filter.column)!
                  ) as keyof typeof operators
                ].map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>

              {getFilterInput(filter, index)}
            </div>
          ))}

          <Button
            onClick={addFilter}
            className="w-full mt-2 bg-red-100 hover:bg-red-200 text-black"
          >
            Add Filter
          </Button>

          <Button
            onClick={applyFilters}
            className="w-full mt-2 bg-red-100 hover:bg-red-200 text-black"
          >
            Apply Filters
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default Filtration;
