"use client";

import { useState } from "react";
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
import { createComponent, ValidationError } from "@/lib/api";

export function NewComponentDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: createComponent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["components"] });
      setOpen(false);
      toast.success("Component created");
    },
    onError: (error) => {
      if (!(error instanceof ValidationError)) {
        toast.error("Couldn't save. Please try again.");
      }
    },
  });
  const errors: Record<string, string[]> =
    mutation.error instanceof ValidationError ? mutation.error.errors : {};

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const values = {
      name: String(formData.get("name")),
      route: String(formData.get("route")),
      description: String(formData.get("description")),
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
      <DialogTrigger render={<Button></Button>}>New component</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New component</DialogTitle>
          <DialogDescription>
            Add a component to your test case manager.
          </DialogDescription>
        </DialogHeader>
        {/* <p>The form goes here.</p> */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Name
            </label>
            <Input id="name" name="name" />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="route" className="text-sm font-medium">
              Route
            </label>
            <Input id="route" name="route" />
            {errors.route && (
              <p className="text-sm text-destructive">{errors.route[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Textarea id="description" name="description" />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description[0]}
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
