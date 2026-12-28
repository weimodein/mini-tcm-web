"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getComponents, getComponent } from "@/lib/api";

// const components: Component[] = [
//   {
//     id: 1,
//     name: "login",
//     route: "/login",
//     description: "Where users enter their email and password.",
//     created_at: "2026-12-28T05:00:00.000000Z",
//     updated_at: "2026-12-28T05:00:00.000000Z",
//     test_cases_count: 4,
//   },
//   {
//     id: 2,
//     name: "register",
//     route: "/register",
//     description: "Where new users create an account.",
//     created_at: "2026-12-28T05:00:00.000000Z",
//     updated_at: "2026-12-28T05:00:00.000000Z",
//     test_cases_count: 4,
//   },
//   {
//     id: 3,
//     name: "logout",
//     route: "/logout",
//     description: "Ends the user's session.",
//     created_at: "2026-12-28T05:00:00.000000Z",
//     updated_at: "2026-12-28T05:00:00.000000Z",
//     test_cases_count: 3,
//   },
//   {
//     id: 4,
//     name: "dashboard",
//     route: "/dashboard",
//     description: "Shows an overview after logging in.",
//     created_at: "2026-12-28T05:00:00.000000Z",
//     updated_at: "2026-12-28T05:00:00.000000Z",
//     test_cases_count: 6,
//   },
//   {
//     id: 5,
//     name: "profile",
//     route: "/profile",
//     description: "Where users view and edit their details.",
//     created_at: "2026-12-28T05:00:00.000000Z",
//     updated_at: "2026-12-28T05:00:00.000000Z",
//     test_cases_count: 6,
//   },
// ];

export default function ComponentsPage() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["components"],
    queryFn: getComponents,
  });

  if (isPending) return <p className="p-6">Loading...</p>;

  if (isError) return <p className="p-6">Something went wrong.</p>;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Components</h1>
        <p className="text-sm text-muted-foreground">
          The parts of your app that have test cases.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Route</TableHead>
              <TableHead className="text-right">Test cases</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((component) => (
              <TableRow key={component.id}>
                <TableCell className="font-medium">{component.name}</TableCell>
                <TableCell className="font-mono text-muted-foreground">
                  {component.route}
                </TableCell>
                <TableCell className="text-right">
                  {component.test_cases_count ?? 0}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
