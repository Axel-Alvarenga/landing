import { getAuthUser } from "./auth";

export async function verifyAdmin(req: Request) {
  const adminUserId = process.env.ADMIN_USER_ID;
  if (!adminUserId) return null;

  const user = await getAuthUser(req);
  if (!user || user.id !== adminUserId) {
    return null;
  }

  return user;
}