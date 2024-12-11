import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { TableColumn } from '@/types/types';

// Generic type for table columns TableColumn

// Table component props interface
interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (id: number) => void;
}

export default function Table<T extends { id: number }>({ 
  columns = [], 
  data = [], 
  loading = false, 
  onEdit, 
  onDelete 
}: TableProps<T>): React.ReactElement {
  console.log("Columns:", columns);
  console.log("Data:", data);


  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const renderCell = (column: TableColumn<T>, item: T) => {
    // If the column has a custom render function, use it
    if (column.render) {
      return column.render(item);
    }

    // Default rendering based on column key
    switch (column.key) {
      case 'actions':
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

      default:
        return <span className="text-gray-600">{String(item[column.key as keyof T])}</span>;
    }
  };

  return (
    
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column, index) => (
              <th 
                key={index} 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {!data || data.length === 0 ? (
            <tr>
              <td 
                colSpan={columns.length} 
                className="px-6 py-8 text-center text-gray-500 text-sm bg-gray-50"
              >
                No data available
              </td>
            </tr>
          ) : (
            data.map((item, rowIndex) => (
              <tr 
                key={item.id} 
                className={`hover:bg-gray-50 transition-colors ${
                  rowIndex === data.length - 1 ? 'last:border-b-0' : ''
                }`}
              >
                {columns.map((column, colIndex) => (
                  <td 
                    key={colIndex} 
                    className="px-6 py-4 whitespace-nowrap text-sm"
                  >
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