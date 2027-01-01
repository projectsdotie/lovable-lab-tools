import React from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  ProjectAccess,
  ProjectAccessFormData,
} from "@/types/projectAccess";

interface ProjectShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accessList: ProjectAccess[];
  formData: ProjectAccessFormData;
  loading: boolean;
  onFormChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAccessLevelChange: (value: string) => void;
  onAddAccess: (e: React.FormEvent) => void;
  onRemoveAccess: (accessId: string) => void;
}

export function ProjectShareDialog({
  open,
  onOpenChange,
  accessList,
  formData,
  loading,
  onFormChange,
  onAccessLevelChange,
  onAddAccess,
  onRemoveAccess,
}: ProjectShareDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Project</DialogTitle>
          <DialogDescription>
            Give other users access to your project
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <form onSubmit={onAddAccess} className="space-y-3">
            <div className="grid gap-2">
              <label htmlFor="share-email" className="text-sm font-medium">
                Email Address *
              </label>
              <Input
                id="share-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={onFormChange}
                placeholder="Enter user email"
                required
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="access_level" className="text-sm font-medium">
                Access Level
              </label>
              <Select
                value={formData.access_level}
                onValueChange={onAccessLevelChange}
              >
                <SelectTrigger id="access_level">
                  <SelectValue placeholder="Select access level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="view">View</SelectItem>
                  <SelectItem value="edit">Edit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add User"}
            </Button>
          </form>

          <div className="space-y-2">
            <h4 className="text-sm font-medium">Current Access</h4>
            {loading ? (
              <div className="text-sm">Loading...</div>
            ) : accessList.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                No users have access yet
              </div>
            ) : (
              <div className="space-y-2">
                {accessList.map((access) => (
                  <div
                    key={access.id}
                    className="flex items-center justify-between p-2 border rounded-md"
                  >
                    <div>
                      <div className="text-sm">
                        {access.profiles?.username || access.user_id}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {access.access_level} access
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemoveAccess(access.id)}
                      className="h-8 w-8 p-0"
                      aria-label={`Remove access for ${access.profiles?.username || access.user_id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
