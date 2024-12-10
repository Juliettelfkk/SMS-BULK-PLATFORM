import Image from "next/image";
export interface TableSearchProps {
  onSearch?: (term: string) => void;
}

export default function TableSearch({onSearch}: TableSearchProps) {
  return (
  <div className="w-full md:w-auto flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300  px-2 ">
    <Image src="/images/search.png" alt="search" width={14} height={14} className="" />
    <input type="text" placeholder="Search" className="w-[200px] p-2 bg-transparent outline-none" />
  </div>
  );
}