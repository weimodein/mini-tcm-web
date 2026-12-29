"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { SubmitEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createTestCase, ValidationError } from "@/lib/api";

export function NewTestCaseDialog({ componentId }: { componentId: number }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (values: {
      title: string;
      steps: string[];
      expected_result: string;
    }) => createTestCase(componentId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["test-cases", componentId] });
      queryClient.invalidateQueries({ queryKey: ["components"] });
      setOpen(false);
      toast.success("Test case created");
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

    const values = {
      title: String(formData.get("title")),
      steps: String(formData.get("steps"))
        .split("\n")
        .map((step) => step.trim())
        .filter((step) => step !== ""),
      expected_result: String(formData.get("expected_result")),
    };

    mutation.mutate(values);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        mutation.reset();
      }}
    >
      <DialogTrigger id="new-test-case" render={<Button></Button>}>
        <Plus data-icon="inline-start" aria-hidden="true" />
        New test case
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New test case</DialogTitle>
          <DialogDescription>Add a test case to a component.</DialogDescription>
        </DialogHeader>
        {/* <p>The form goes here.</p> */}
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
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={mutation.isPending}>
              Create
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
