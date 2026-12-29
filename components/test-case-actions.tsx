"use client";

import { useEffect, useRef, useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EditTestCaseDialog } from "@/components/edit-test-case-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TestCase } from "@/types/test-case";

// The "..." menu of one test case row
export function TestCaseActions({
  testCase,
  onDelete,
}: {
  testCase: TestCase;
  onDelete: () => void;
}) {
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const deleteConfirmed = useRef(false);

  // When a deleted row goes away, its "..." button goes with it,
  // so move keyboard focus to "New test case"
  useEffect(() => {
    return () => {
      if (!deleteConfirmed.current) return;

      requestAnimationFrame(() => {
        if (document.activeElement === document.body) {
          document.getElementById("new-test-case")?.focus();
        }
      });
    };
  }, []);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={triggerRef}
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`More actions for ${testCase.title}`}
            />
          }
        >
          <MoreHorizontal aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setDialog("edit")}>
            <Pencil aria-hidden="true" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Outside the menu, so they stay open when the menu closes */}
      <EditTestCaseDialog
        testCase={testCase}
        open={dialog === "edit"}
        onOpenChange={(open) => setDialog(open ? "edit" : null)}
        finalFocus={triggerRef}
      />
      <ConfirmDelete
        title="Delete this test case?"
        description={`"${testCase.title}" will be deleted. You can't undo this.`}
        onConfirm={() => {
          deleteConfirmed.current = true;
          onDelete();
        }}
        open={dialog === "delete"}
        onOpenChange={(open) => setDialog(open ? "delete" : null)}
        finalFocus={triggerRef}
      />
    </>
  );
}
