"use client";

import { RefObject, SubmitEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateTestCase, ValidationError } from "@/lib/api";
import type { TestCase } from "@/types/test-case";

export function EditTestCaseDialog({
  testCase,
  open,
  onOpenChange,
  finalFocus,
}: {
  testCase: TestCase;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalFocus: RefObject<HTMLButtonElement | null>;
}) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (values: {
      title: string;
      steps: string[];
      expected_result: string;
    }) => updateTestCase(testCase.id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["test-cases", testCase.component_id],
      });
      onOpenChange(false);
      toast.success("Test case updated");
    },
    onError: (error) => {
      if (!(error instanceof ValidationError)) {
        toast.error("Couldn't save. Please try again.");
      }
    },
  });
  const errors: Record<string, string[]> =
    mutation.error instanceof ValidationError ? mutation.error.errors : {};
  const stepsError = Object.entries(errors).find(([field]) =>
    field.startsWith("steps"),
  )?.[1][0];

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    mutation.mutate({
      title: String(formData.get("title")),
      steps: String(formData.get("steps"))
        .split("\n")
        .map((step) => step.trim())
        .filter((step) => step !== ""),
      expected_result: String(formData.get("expected_result")),
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      // Clear old errors once it has closed, however it was closed
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) mutation.reset();
      }}
    >
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>Edit test case</DialogTitle>
          <DialogDescription>
            Change the details of this test case.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Title
            </label>
            <Input
              id="title"
              name="title"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : undefined}
              defaultValue={testCase.title}
            />
            {errors.title && (
              <p id="title-error" className="text-sm text-destructive">
                {errors.title[0]}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="steps" className="text-sm font-medium">
              Steps (one per line)
            </label>
            <Textarea
              id="steps"
              name="steps"
              aria-invalid={Boolean(stepsError)}
              aria-describedby={stepsError ? "steps-error" : undefined}
              defaultValue={testCase.steps.join("\n")}
            />
            {stepsError && (
              <p id="steps-error" className="text-sm text-destructive">
                {stepsError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="expected_result" className="text-sm font-medium">
              Expected Result
            </label>
            <Textarea
              id="expected_result"
              name="expected_result"
              aria-invalid={Boolean(errors.expected_result)}
              aria-describedby={
                errors.expected_result ? "expected_result-error" : undefined
              }
              defaultValue={testCase.expected_result}
            />
            {errors.expected_result && (
              <p
                id="expected_result-error"
                className="text-sm text-destructive"
              >
                {errors.expected_result[0]}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={mutation.isPending}>
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
