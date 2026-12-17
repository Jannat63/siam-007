import { PasswordForm } from "@/components/admin/PasswordForm";

export default function AccountPage() {
  return (
    <div>
      <h1 className="text-3xl">Account</h1>
      <p className="mt-3 max-w-xl text-muted">Change the password you use to sign in to this admin area.</p>
      <PasswordForm />
    </div>
  );
}
