import { supabase } from "@/integrations/supabase/client";
import { Project } from "@/types/projectAccess";

export interface Tool {
  id: string;
  name: string;
  type: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectWithTools extends Project {
  tools: string[];
}

async function requireAuthenticatedUserId(): Promise<string> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user?.id) {
    throw new Error("You must be signed in to perform this action.");
  }
  return userData.user.id;
}

export const fetchTools = async (): Promise<Tool[]> => {
  const { data, error } = await supabase.from("tools").select("*").order("name");

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
};

export const getProjectTools = async (projectId: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from("projects")
    .select("tools")
    .eq("id", projectId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return Array.isArray(data.tools) ? data.tools.map(String) : [];
};

export const updateProjectTools = async (
  projectId: string,
  toolIds: string[]
): Promise<void> => {
  const userId = await requireAuthenticatedUserId();

  const { error } = await supabase
    .from("projects")
    .update({ tools: toolIds, updated_at: new Date().toISOString() })
    .eq("id", projectId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
};

export const getProjectById = async (
  projectId: string
): Promise<ProjectWithTools | null> => {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }
    throw new Error(error.message);
  }

  return {
    ...data,
    tools: Array.isArray(data.tools) ? data.tools.map(String) : [],
  };
};

export const saveProject = async (project: Partial<Project>): Promise<Project> => {
  if (!project.name?.trim()) {
    throw new Error("Project title is required");
  }

  if (!project.description?.trim()) {
    throw new Error("Project description is required");
  }

  const userId = await requireAuthenticatedUserId();

  if (project.id) {
    const updateData = {
      name: project.name.trim(),
      description: project.description.trim(),
      url: project.url ?? null,
      tools: project.tools ?? [],
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("projects")
      .update(updateData)
      .eq("id", project.id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      ...data,
      tools: Array.isArray(data.tools) ? data.tools.map(String) : [],
    };
  }

  const insertData = {
    name: project.name.trim(),
    description: project.description.trim(),
    url: project.url || null,
    tools: project.tools || [],
    user_id: userId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("projects")
    .insert(insertData)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    ...data,
    tools: Array.isArray(data.tools) ? data.tools.map(String) : [],
  };
};

export const deleteProject = async (projectId: string): Promise<void> => {
  const userId = await requireAuthenticatedUserId();

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
};

export const deleteAllOwnedProjects = async (): Promise<void> => {
  const userId = await requireAuthenticatedUserId();

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
};

export const fetchUserProjects = async (): Promise<Project[]> => {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return [];
  }

  const userId = userData.user.id;

  const { data: ownedProjects, error: ownedError } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (ownedError) {
    throw new Error(ownedError.message);
  }

  const { data: sharedAccessData, error: sharedError } = await supabase
    .from("project_access")
    .select(
      `
      id,
      access_level,
      projects:project_id (*)
    `
    )
    .eq("user_id", userId);

  if (sharedError) {
    throw new Error(sharedError.message);
  }

  const processedOwnedProjects = ownedProjects.map((project) => ({
    ...project,
    tools: Array.isArray(project.tools) ? project.tools.map(String) : [],
    is_shared: false,
  }));

  const sharedProjects = sharedAccessData
    .filter((access) => access.projects)
    .map((access) => ({
      ...access.projects,
      tools: Array.isArray(access.projects.tools)
        ? access.projects.tools.map(String)
        : [],
      is_shared: true,
      access_level: access.access_level,
    }));

  return [...processedOwnedProjects, ...sharedProjects];
};

/** Compile user account, projects, and local notes for GDPR Article 15 export. */
export const exportUserData = async () => {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("You must be signed in to export your data.");
  }

  const projects = await fetchUserProjects();

  let localNotes: unknown[] = [];
  try {
    const raw = localStorage.getItem("lovable-lab-notes");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) localNotes = parsed;
    }
  } catch {
    localNotes = [];
  }

  return {
    exportedAt: new Date().toISOString(),
    account: {
      id: userData.user.id,
      email: userData.user.email,
      createdAt: userData.user.created_at,
      lastSignInAt: userData.user.last_sign_in_at,
    },
    projects,
    localNotes,
  };
};
