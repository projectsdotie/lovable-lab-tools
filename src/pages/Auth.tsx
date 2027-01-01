import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Eye, EyeOff, User, Lock } from "lucide-react";

const authSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(12, { message: "Password must be at least 12 characters" }),
});

type AuthFormValues = z.infer<typeof authSchema>;

const Auth = () => {
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, signUp, resetPassword, user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: AuthFormValues) => {
    if (mode === "signup" && !acceptedTerms) {
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "login") {
        await signIn(values.email, values.password);
        navigate("/");
      } else if (mode === "signup") {
        await signUp(values.email, values.password);
      }
    } catch {
      // Handled via AuthContext toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = form.getValues("email").trim();
    const parsed = z.string().email().safeParse(email);
    if (!parsed.success) {
      form.setError("email", { message: "Please enter a valid email address" });
      return;
    }
    setIsSubmitting(true);
    try {
      await resetPassword(email);
      setMode("login");
    } catch {
      // Handled via AuthContext toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (nextMode: "login" | "signup" | "reset") => {
    setMode(nextMode);
    setAcceptedTerms(false);
    form.clearErrors();
  };

  return (
    <main
      id="main-content"
      className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background p-4"
    >
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">
            {mode === "login"
              ? "Login"
              : mode === "signup"
                ? "Sign Up"
                : "Reset Password"}
          </CardTitle>
          <CardDescription>
            {mode === "login"
              ? "Enter your credentials to access your account"
              : mode === "signup"
                ? "Create a new account to get started"
                : "Enter your email address to receive a password reset link"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {mode === "reset" ? (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="reset-email" className="text-sm font-medium">
                  Email
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="you@example.com"
                    className="pl-10"
                    value={form.watch("email")}
                    onChange={(e) => form.setValue("email", e.target.value)}
                  />
                </div>
                {form.formState.errors.email?.message && (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Send Reset Link"}
              </Button>
            </form>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="you@example.com"
                            className="pl-10"
                            autoComplete="email"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Minimum 12 characters"
                            className="pl-10 pr-10"
                            autoComplete={
                              mode === "login" ? "current-password" : "new-password"
                            }
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {mode === "signup" && (
                  <div className="flex items-start space-x-2 pt-1">
                    <Checkbox
                      id="terms-consent"
                      checked={acceptedTerms}
                      onCheckedChange={(checked) => setAcceptedTerms(checked === true)}
                    />
                    <label
                      htmlFor="terms-consent"
                      className="text-xs text-muted-foreground leading-relaxed"
                    >
                      I agree to the{" "}
                      <Link to="/terms" className="underline hover:text-foreground">
                        Terms of Use
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy" className="underline hover:text-foreground">
                        Privacy Policy
                      </Link>
                      .
                    </label>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || (mode === "signup" && !acceptedTerms)}
                >
                  {isSubmitting
                    ? "Please wait..."
                    : mode === "login"
                      ? "Login"
                      : "Sign Up"}
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          {mode === "login" && (
            <>
              <Button
                variant="link"
                onClick={() => switchMode("reset")}
                className="p-0 h-auto text-xs text-muted-foreground"
              >
                Forgot your password?
              </Button>
              <Button
                variant="link"
                onClick={() => switchMode("signup")}
                className="p-0 h-auto"
              >
                Don&apos;t have an account? Sign up
              </Button>
            </>
          )}
          {mode === "signup" && (
            <Button
              variant="link"
              onClick={() => switchMode("login")}
              className="p-0 h-auto"
            >
              Already have an account? Login
            </Button>
          )}
          {mode === "reset" && (
            <Button
              variant="link"
              onClick={() => switchMode("login")}
              className="p-0 h-auto"
            >
              Back to login
            </Button>
          )}
        </CardFooter>
      </Card>
    </main>
  );
};

export default Auth;
