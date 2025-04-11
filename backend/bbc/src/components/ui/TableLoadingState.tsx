import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { TableColumn } from "@/types/types";




const TableLoadingState = ({ tableColumns , loadingRowCount = 10 } : { tableColumns: TableColumn<any>[], loadingRowCount?: number }) => {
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
          <TableRow key={rowIndex} className="animate-pulse">
            {tableColumns.map((column, colIndex) => (
              <TableCell key={colIndex}>
                <div className={`h-4 rounded bg-gray-200 ${column.width ? column.width : 'w-full'}`}></div>
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default TableLoadingState;