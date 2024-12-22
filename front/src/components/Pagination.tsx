import { Dispatch, SetStateAction } from "react";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  setLoading 


}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  setLoading: Dispatch<SetStateAction<boolean>>
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="p-4 flex items-center justify-between text-gray-500">
      <button 
        disabled={currentPage === 1}
        onClick={
            () => {
            onPageChange(currentPage - 1);
            setLoading(true);
          } 
        }
        className="py-2 px-4 rounded-md bg-red-50 text-xs font-semibold 
          disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-100 
          transition-colors text-red-600"
      >
        Previous
      </button>

      <div className="flex items-center gap-2 text-sm">
        {pages.map(page => (
          <button
            key={page}
            onClick={() => { onPageChange(page); setLoading(true);}}
            className={`px-3 py-1 rounded-md transition-colors ${
              currentPage === page
                ? 'bg-red-600 text-white'
                : 'hover:bg-red-50 text-gray-600'
            }`}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        disabled={currentPage === totalPages}
        onClick={() => {onPageChange(currentPage + 1); setLoading(true);}}
        className="py-2 px-4 rounded-md bg-red-50 text-xs font-semibold 
          disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-100 
          transition-colors text-red-600"
      >
        Next
      </button>
    </div>
  );
}
