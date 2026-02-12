import { useAuthContext } from "@/providers/AuthProvider";
import { hasPermission } from "@/lib/utils/permissions";

export function usePermissions() {
  const { permissions } = useAuthContext();

  return {
    has: (permission: string) => hasPermission(permissions, permission)
  };
}
