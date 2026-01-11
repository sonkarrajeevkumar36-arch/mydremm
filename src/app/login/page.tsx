import { AuthForm } from "@/components/auth/AuthForm";
import { loginAction } from "@/app/actions";

export default function LoginPage() {
  return <AuthForm isSignUp={false} action={loginAction} />;
}
