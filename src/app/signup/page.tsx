import { AuthForm } from "@/components/auth/AuthForm";
import { signupAction } from "@/app/actions";

export default function SignUpPage() {
  return <AuthForm isSignUp={true} action={signupAction} />;
}
