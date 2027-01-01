import React, { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { PlusCircle, Pencil, Trash2, ExternalLink, Users, Share2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";
import { ProjectFormDialog } from "@/components/projects/ProjectFormDialog";
import { ProjectShareDialog } from "@/components/projects/ProjectShareDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useTools } from "@/hooks/useTools";
import { useProjects } from "@/hooks/useProjects";
import { deleteProject, getProjectTools } from "@/services/projectService";
import {
  addProjectAccess,
  getProjectAccess,
  removeProjectAccess,
} from "@/utils/projectAccess";
import type {
  AccessLevel,
  Project,
  ProjectAccess,
  ProjectAccessFormData,
} from "@/types/projectAccess";

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

const Projects = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProject, setCurrentProject] = useState<Partial<Project> | null>(null);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  const { tools, isLoading: toolsLoading } = useTools();
  const { projects, isLoading, saveProject, isSaving, saveError } = useProjects();

  const [isSharingDialogOpen, setIsSharingDialogOpen] = useState(false);
  const [projectAccessList, setProjectAccessList] = useState<ProjectAccess[]>([]);
  const [accessFormData, setAccessFormData] = useState<ProjectAccessFormData>({
    email: "",
    access_level: "view",
  });
  const [loadingAccess, setLoadingAccess] = useState(false);
  const [selectedProjectForSharing, setSelectedProjectForSharing] =
    useState<Project | null>(null);

  const toolNameById = useMemo(
    () => new Map(tools.map((t) => [t.id, t.name])),
    [tools]
  );

  const getToolNames = (toolIds: string[]): string => {
    if (!toolIds || toolIds.length === 0) return "No tools";
    return toolIds.map((id) => toolNameById.get(id) ?? "Unknown").join(", ");
  };

  const handleOpenDialog = async (project?: Project) => {
    if (project) {
      setCurrentProject(project);
      try {
        const toolsArray = await getProjectTools(project.id);
        setSelectedTools(toolsArray);
      } catch {
        setSelectedTools([]);
      }
      setIsEditing(true);
    } else {
      setCurrentProject({ name: "", description: "", url: "" });
      setSelectedTools([]);
      setIsEditing(false);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setCurrentProject(null);
    setSelectedTools([]);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (currentProject) {
      setCurrentProject({
        ...currentProject,
        [e.target.name]: e.target.value,
      });
    }
  };

  const handleToolToggle = (toolId: string) => {
    setSelectedTools((prev) =>
      prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProject?.name) {
      toast({ title: "Project name is required", variant: "destructive" });
      return;
    }
    if (!currentProject?.description) {
      toast({ title: "Project description is required", variant: "destructive" });
      return;
    }

    saveProject({ ...currentProject, tools: selectedTools });
    handleCloseDialog();
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProject(id);
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast({
        title: "Project deleted",
        description: "Your project has been deleted successfully.",
      });
    } catch (error: unknown) {
      toast({
        title: "Error deleting project",
        description: getErrorMessage(error, "Could not delete project."),
        variant: "destructive",
      });
    }
  };

  const handleOpenProject = (project: Project) => {
    try {
      localStorage.setItem("currentProject", JSON.stringify(project));
      toast({
        title: "Project loaded",
        description: `Loading ${project.name} in the dashboard.`,
      });
      navigate("/");
    } catch {
      toast({
        title: "Error loading project",
        description: "Could not load project data.",
        variant: "destructive",
      });
    }
  };

  const fetchProjectAccess = async (projectId: string) => {
    setLoadingAccess(true);
    try {
      const accessList = await getProjectAccess(projectId);
      setProjectAccessList(accessList);
    } catch (error: unknown) {
      toast({
        title: "Error fetching access list",
        description: getErrorMessage(error, "Unable to fetch access list."),
        variant: "destructive",
      });
    } finally {
      setLoadingAccess(false);
    }
  };

  const openSharingDialog = async (project: Project) => {
    if (project.user_id !== user?.id) {
      toast({
        title: "Cannot share project",
        description: "You can only share projects that you own.",
        variant: "destructive",
      });
      return;
    }
    setSelectedProjectForSharing(project);
    setAccessFormData({ email: "", access_level: "view" });
    setIsSharingDialogOpen(true);
    await fetchProjectAccess(project.id);
  };

  const handleAddAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessFormData.email || !selectedProjectForSharing) {
      toast({
        title: "Missing information",
        description: "Please provide a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setLoadingAccess(true);
    try {
      const result = await addProjectAccess(
        selectedProjectForSharing.id,
        accessFormData.email,
        accessFormData.access_level
      );
      toast({
        title: result.updated ? "Access updated" : "Access granted",
        description: result.updated
          ? `Updated access for ${accessFormData.email}.`
          : `${accessFormData.email} now has ${accessFormData.access_level} access to this project.`,
      });
      setAccessFormData({ email: "", access_level: "view" });
      await fetchProjectAccess(selectedProjectForSharing.id);
    } catch (error: unknown) {
      toast({
        title: "Error granting access",
        description: getErrorMessage(error, "Unable to grant access."),
        variant: "destructive",
      });
    } finally {
      setLoadingAccess(false);
    }
  };

  const handleRemoveAccess = async (accessId: string) => {
    if (!selectedProjectForSharing) return;
    try {
      await removeProjectAccess(accessId);
      toast({
        title: "Access removed",
        description: "The user's access has been removed.",
      });
      await fetchProjectAccess(selectedProjectForSharing.id);
    } catch (error: unknown) {
      toast({
        title: "Error removing access",
        description: getErrorMessage(error, "Unable to remove access."),
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">Loading...</div>
    );
  }
  if (!user) {
    return <Navigate to="/auth" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background antialiased">
      <Header />
      <main id="main-content" className="flex-1 container mx-auto p-6 max-w-7xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">My Projects</h1>
          <Button onClick={() => handleOpenDialog()} className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Add Project
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="bg-muted/50 rounded-lg p-12 text-center">
            <h3 className="text-xl font-medium mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-6">
              Start by creating your first project
            </p>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Create Project
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card
                key={project.id}
                className={`overflow-hidden ${
                  project.is_shared ? "border-primary/20 bg-primary/5" : ""
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-xl">{project.name}</CardTitle>
                    {project.is_shared && (
                      <Badge variant="outline" className="ml-2 flex items-center gap-1">
                        <Share2 className="h-3 w-3" />
                        Shared - {project.access_level}
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="line-clamp-3">
                    {project.description || "No description"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {project.url && (
                    <div className="text-sm text-muted-foreground truncate">
                      <span className="font-medium">URL:</span> {project.url}
                    </div>
                  )}
                  <div className="text-sm text-muted-foreground mt-2">
                    <span className="font-medium">Created:</span>{" "}
                    {new Date(project.created_at).toLocaleDateString()}
                  </div>
                  {project.tools && project.tools.length > 0 && (
                    <div className="text-sm text-muted-foreground mt-2">
                      <span className="font-medium">Tools:</span>{" "}
                      {getToolNames(project.tools)}
                    </div>
                  )}
                </CardContent>
                <CardFooter className="border-t pt-4 flex justify-between">
                  <div className="flex gap-2">
                    {!project.is_shared && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenDialog(project)}
                          aria-label={`Edit ${project.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openSharingDialog(project)}
                          aria-label={`Share ${project.name}`}
                        >
                          <Users className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-destructive"
                              aria-label={`Delete ${project.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete project?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete &ldquo;{project.name}
                                &rdquo; and its sharing permissions.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(project.id)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenProject(project)}
                  >
                    <ExternalLink className="h-4 w-4 mr-1" /> Open
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        <ProjectFormDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          isEditing={isEditing}
          project={currentProject}
          selectedTools={selectedTools}
          tools={tools}
          toolsLoading={toolsLoading}
          isSaving={isSaving}
          saveError={saveError}
          onChange={handleChange}
          onToolToggle={handleToolToggle}
          onSubmit={handleSubmit}
          onClose={handleCloseDialog}
        />

        <ProjectShareDialog
          open={isSharingDialogOpen}
          onOpenChange={setIsSharingDialogOpen}
          accessList={projectAccessList}
          formData={accessFormData}
          loading={loadingAccess}
          onFormChange={(e) =>
            setAccessFormData({ ...accessFormData, [e.target.name]: e.target.value })
          }
          onAccessLevelChange={(value) =>
            setAccessFormData({ ...accessFormData, access_level: value as AccessLevel })
          }
          onAddAccess={handleAddAccess}
          onRemoveAccess={handleRemoveAccess}
        />
      </main>
    </div>
  );
};

export default Projects;
