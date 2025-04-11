import type {Selection} from "@nextui-org/react";
import Image from "next/image";


import React from "react";
import {Dropdown, DropdownTrigger, DropdownItem, Button, DropdownMenu} from "@nextui-org/react";
import { SlidersHorizontalIcon } from "lucide-react";

export default function DropDownMenu() {
  const [selectedKeys, setSelectedKeys] = React.useState<Selection>(new Set(["text"]));

  const selectedValue = React.useMemo(
    () => Array.from(selectedKeys).join(", ").replace(/_/g, ""),
    [selectedKeys],
  );

  return (
    <Dropdown>
      <DropdownTrigger>
        <Button className="capitalize" variant="bordered">
        <SlidersHorizontalIcon className="w-6 h-6 text-black-600" />

        </Button>
      </DropdownTrigger>
      <DropdownMenu
        disallowEmptySelection
        aria-label="Single selection example"
        selectedKeys={selectedKeys}
        selectionMode="single"
        variant="flat"
        onSelectionChange={setSelectedKeys}
      >
        <DropdownItem key="text">Text</DropdownItem>
        <DropdownItem key="number">Number</DropdownItem>
        <DropdownItem key="date">Date</DropdownItem>
        <DropdownItem key="single_date">Single Date</DropdownItem>
        <DropdownItem key="iteration">Iteration</DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}