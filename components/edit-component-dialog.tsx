"use client";

import { SubmitEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateComponent, ValidationError } from "@/lib/api";
import type { Component } from "@/types/component";

export function EditComponentDialog({ component }: { component: Component }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (values: {
      name: string;
      route: string;
      description: string;
    }) => updateComponent(component.id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["components"] });
      setOpen(false);
      toast.success("Component updated");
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

    mutation.mutate({
      name: String(formData.get("name")),
      route: String(formData.get("route")),
      description: String(formData.get("description")),
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        mutation.reset();
      }}
    >
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        Edit
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit component</DialogTitle>
          <DialogDescription>
            Change the details of this component.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Name
            </label>
            <Input id="name" name="name" defaultValue={component.name} />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="route" className="text-sm font-medium">
              Route
            </label>
            <Input id="route" name="route" defaultValue={component.route} />
            {errors.route && (
              <p className="text-sm text-destructive">{errors.route[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              id="description"
              name="description"
              defaultValue={component.description}
            />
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
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
