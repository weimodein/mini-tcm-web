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

export function NewComponentDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button></Button>}>New component</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New component</DialogTitle>
          <DialogDescription>
            Add a component to you test case manager.
          </DialogDescription>
        </DialogHeader>
        <p>The form goes here.</p>
      </DialogContent>
    </Dialog>
  );
}
