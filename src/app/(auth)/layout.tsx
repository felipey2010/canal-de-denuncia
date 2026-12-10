import { AuthProvider } from "@/contexts/auth-context";
import { getCurrentAdmin, REFRESH_COOKIE } from "@/lib/auth";
import { cookies } from "next/headers";

export const instant = false;

async function AuthLayout({ children }: LayoutProps<"/">) {
  const [admin, cookieStore] = await Promise.all([getCurrentAdmin(), cookies()]);
  const initialUser = admin
    ? {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        mustChangePassword: admin.mustChangePassword,
      }
    : null;

  return (
    <AuthProvider initialUser={initialUser} canRefresh={cookieStore.has(REFRESH_COOKIE)}>
      {children}
    </AuthProvider>
  );
}

export default AuthLayout;
