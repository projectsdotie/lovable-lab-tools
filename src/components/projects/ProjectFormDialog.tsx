import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Project } from "@/types/projectAccess";
import type { Tool } from "@/services/projectService";

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  project: Partial<Project> | null;
  selectedTools: string[];
  tools: Tool[];
  toolsLoading: boolean;
  isSaving: boolean;
  saveError: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onToolToggle: (toolId: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  isEditing,
  project,
  selectedTools,
  tools,
  toolsLoading,
  isSaving,
  saveError,
  onChange,
  onToolToggle,
  onSubmit,
  onClose,
}: ProjectFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Project" : "Add New Project"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your project details below."
              : "Fill in the details for your new project."}
          </DialogDescription>
        </DialogHeader>

        {saveError && (
          <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
            {saveError}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium">
                Project Name *
              </label>
              <Input
                id="name"
                name="name"
                value={project?.name || ""}
                onChange={onChange}
                placeholder="Enter project name"
                required
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="description" className="text-sm font-medium">
                Description *
              </label>
              <Textarea
                id="description"
                name="description"
                value={project?.description || ""}
                onChange={onChange}
                placeholder="Enter project description"
                rows={3}
                required
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="url" className="text-sm font-medium">
                Project URL
              </label>
              <Input
                id="url"
                name="url"
                value={project?.url || ""}
                onChange={onChange}
                placeholder="Enter project URL"
              />
            </div>

            <div className="grid gap-2">
              <span className="text-sm font-medium">Tools Used</span>
              <div className="grid grid-cols-2 gap-2">
                {toolsLoading ? (
                  <div className="text-sm text-muted-foreground">Loading tools...</div>
                ) : (
                  tools.map((tool) => (
                    <div key={tool.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tool-${tool.id}`}
                        checked={selectedTools.includes(tool.id)}
                        onCheckedChange={() => onToolToggle(tool.id)}
                      />
                      <label
                        htmlFor={`tool-${tool.id}`}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {tool.name}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving || !project?.name || !project?.description}
            >
              {isSaving ? "Saving..." : isEditing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
