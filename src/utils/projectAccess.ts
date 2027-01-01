import { supabase } from "@/integrations/supabase/client";
import type { AccessLevel } from "@/types/projectAccess";

/**
 * Add or update a user's access to a project.
 */
export const addProjectAccess = async (
  projectId: string,
  userEmail: string,
  accessLevel: AccessLevel
) => {
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session?.user?.id) {
    throw new Error("You must be signed in to manage project access.");
  }

  const { data: userData, error: userError } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", userEmail.trim())
    .single();

  if (userError || !userData?.id) {
    throw new Error("Unable to grant access. Please verify the address and try again.");
  }

  const targetUserId = userData.id;

  const { data: existingAccess, error: checkError } = await supabase
    .from("project_access")
    .select("id")
    .eq("project_id", projectId)
    .eq("user_id", targetUserId);

  if (checkError) throw checkError;

  if (existingAccess && existingAccess.length > 0) {
    const { error } = await supabase
      .from("project_access")
      .update({
        access_level: accessLevel,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingAccess[0].id);

    if (error) throw error;
    return { updated: true, added: false };
  }

  const { error } = await supabase.from("project_access").insert({
    project_id: projectId,
    user_id: targetUserId,
    access_level: accessLevel,
  });

  if (error) throw error;
  return { updated: false, added: true };
};

/**
 * Remove a user's access to a project.
 */
export const removeProjectAccess = async (accessId: string) => {
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session?.user?.id) {
    throw new Error("You must be signed in to remove project access.");
  }

  const { error } = await supabase
    .from("project_access")
    .delete()
    .eq("id", accessId);

  if (error) throw error;
  return true;
};

/**
 * Get all users who have access to a project.
 */
export const getProjectAccess = async (projectId: string) => {
  const { data, error } = await supabase.rpc("get_project_access", {
    p_project_id: projectId,
  });

  if (error) {
    throw error;
  }

  return data.map((item) => ({
    ...item,
    profiles: { username: item.username },
  }));
};
