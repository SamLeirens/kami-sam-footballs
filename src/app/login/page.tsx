import Link from "next/link";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="font-display text-5xl leading-none font-extrabold tracking-wider">KAMI FC</h1>
          <p className="text-sm text-muted">Admin login</p>
        </div>
        <div className="card">
          <LoginForm />
        </div>
        <p className="text-center text-sm">
          <Link href="/matches" className="text-muted hover:text-fg">← Back to matches</Link>
        </p>
      </div>
    </main>
  );
}
