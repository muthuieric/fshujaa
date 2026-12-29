import type { StaffRole } from "@prisma/client";

export type Role = "OWNER" | StaffRole;

/** Who may do what in the admin area. This is the only place permissions are defined. */
const permissions = {
  "approvals:manage": ["OWNER", "ADMIN", "REVIEWER"],
  "posts:moderate": ["OWNER", "ADMIN", "MODERATOR"],
  "paths:manage": ["OWNER", "ADMIN"],
  "reports:view": ["OWNER", "ADMIN"],
  "log:view": ["OWNER", "ADMIN"],
  "team:manage": ["OWNER"],
  // Teach without applying, and publish own courses without a review
  "courses:teach": ["OWNER", "ADMIN"],
} satisfies Record<string, Role[]>;

export type Permission = keyof typeof permissions;

export const can = (role: Role | null, permission: Permission) => !!role && (permissions[permission] as Role[]).includes(role);

export const roleNames: Record<Role, string> = { OWNER: "Owner", ADMIN: "Admin", REVIEWER: "Reviewer", MODERATOR: "Moderator" };

export const roleDescriptions: Record<StaffRole, string> = {
  ADMIN: "Everything except managing the team",
  REVIEWER: "Approves instructors and courses",
  MODERATOR: "Deals with reported posts",
};
