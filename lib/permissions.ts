export const roles = ["ADMIN", "INSTRUCTOR", "STUDENT"] as const;
export type Role = (typeof roles)[number];

export const roleNames: Record<Role, string> = { ADMIN: "Admin", INSTRUCTOR: "Instructor", STUDENT: "Student" };

/** Who may do what. Students need nothing here: learning is open to everyone who signs in. */
export const permissions = {
  "courses:teach": ["ADMIN", "INSTRUCTOR"],
  "courses:publish-without-review": ["ADMIN"],
  "users:manage": ["ADMIN"],
  "approvals:manage": ["ADMIN"],
  "posts:moderate": ["ADMIN"],
  "paths:manage": ["ADMIN"],
  "reports:view": ["ADMIN"],
  "log:view": ["ADMIN"],
  "payments:manage": ["ADMIN"],
  "messages:manage": ["ADMIN"],
  "consents:manage": ["ADMIN"],
  "errors:view": ["ADMIN"],
} satisfies Record<string, Role[]>;

export type Permission = keyof typeof permissions;

export const can = (role: Role | null, permission: Permission) => !!role && (permissions[permission] as Role[]).includes(role);
