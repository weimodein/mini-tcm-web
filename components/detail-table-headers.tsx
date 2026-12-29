import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Shared by the real tables and their skeleton, so column widths always match

export function TestCasesTableHeader() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Title</TableHead>
        <TableHead className="w-32">Status</TableHead>
        <TableHead className="w-56 text-right">Actions</TableHead>
      </TableRow>
    </TableHeader>
  );
}

export function RunsTableHeader() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead className="w-[15%]">Run</TableHead>
        <TableHead className="w-[20%]">Result</TableHead>
        <TableHead className="w-[15%]">Passed</TableHead>
        <TableHead className="w-[15%]">Failed</TableHead>
        <TableHead className="w-[35%]">Finished</TableHead>
      </TableRow>
    </TableHeader>
  );
}
