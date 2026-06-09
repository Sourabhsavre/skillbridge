import { SignIn } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-dark-bg text-text-primary flex flex-col justify-center items-center relative overflow-hidden px-4">
      {/* Glow elements */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[160px] pointer-events-none -z-10" />

      {/* Brand header */}
      <div className="mb-8 flex flex-col items-center">
        <Link href="/" className="flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-heading font-black text-xl text-black shadow-lg shadow-accent/10">
            SB
          </div>
          <span className="font-heading font-bold text-2xl tracking-tight text-white">
            Skill<span className="text-accent">Bridge</span>
          </span>
        </Link>
        <p className="text-text-secondary text-sm flex items-center gap-1">
          <Sparkles className="w-4 h-4 text-accent animate-pulse" /> Seekho, Banao, Kamao
        </p>
      </div>

      {/* Sign In Component */}
      <SignIn
        forceRedirectUrl="/dashboard-redirect"
        signUpUrl="/sign-up"
        appearance={{
          baseTheme: dark,
          variables: {
            colorPrimary: "#00E676",
            colorBackground: "#14141F",
            colorInputBackground: "#0A0A0F",
            colorInputText: "#F5F5F7",
            colorText: "#F5F5F7",
            colorTextSecondary: "#8E8E93",
          },
          elements: {
            card: "border border-white/5 shadow-2xl rounded-3xl",
            headerTitle: "font-heading font-bold text-xl text-white",
            headerSubtitle: "text-text-secondary text-sm",
            socialButtonsBlockButton: "border border-white/10 hover:bg-white/5 text-white bg-white/5 transition-all",
            formButtonPrimary: "bg-accent hover:bg-accent/90 text-black font-bold normal-case py-3 rounded-xl transition-all shadow-lg hover:shadow-accent/20",
            footerActionLink: "text-accent hover:text-accent/80",
            formFieldInput: "bg-dark-bg border-white/10 text-white rounded-xl focus:border-accent transition-all",
          }
        }}
      />
    </div>
  );
}

