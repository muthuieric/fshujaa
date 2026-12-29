export const mainAdminEmails = () => (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((email) => email.trim()).filter(Boolean);
