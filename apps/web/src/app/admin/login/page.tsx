import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl">Admin sign in</h1>
        <p className="mt-2 text-muted">Manage leads, case studies, articles and site details.</p>
        <LoginForm />
      </div>
    </main>
  );
}
