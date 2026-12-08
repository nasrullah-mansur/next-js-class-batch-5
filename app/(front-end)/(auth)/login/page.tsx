
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"
import { Controller, useForm } from "react-hook-form"

import { z } from "zod"

import {
    Eye,
    EyeOff,
    Lock,
    Mail,
    User,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { authClient } from "@/lib/auth-client"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"

// Login schema
const loginSchema = z.object({
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    remember: z.boolean(),
})

// Signup schema
const signupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    }
)

type LoginValues = z.infer<typeof loginSchema>
type SignupValues = z.infer<typeof signupSchema>

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [activeTab, setActiveTab] = useState("login")

    const router = useRouter();

    const supabase = createClient();

    // Login form
    const loginForm = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
            remember: false,
        },
    })

    // Signup form
    const signupForm = useForm<SignupValues>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    })

    // Login submit handler
    async function onLogin(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()

        const isValid = await loginForm.trigger()

        if (!isValid) return

        const loginUserFormData = loginForm.getValues()

        try {

            const { data, error } = await supabase.auth.signInWithPassword({
                email: loginUserFormData.email,
                password: loginUserFormData.password,
            })

            if (error) {
                toast.success(error?.message)
            }

            else {
                toast.success("Login successfully");
                loginForm.reset();
                router.push('/back-end');
            }



        } catch (error) {
            console.error("Login Error:", error)

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            )
        }
    }

    // Signup submit handler
    async function onSignup(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()

        const isValid = await signupForm.trigger()

        if (!isValid) return

        const signUpFormData = signupForm.getValues()

        try {

            // const { data, error } = await supabase.auth.signUp({
            //     email: signUpFormData.email,
            //     password: signUpFormData.password,
            // })


            // if (data.user) {
            //     setActiveTab("login")
            //     toast.success("Signup successfully")
            //     signupForm.reset();
            // }

            // else {
            //     toast.error("Signup fail")
            // }


            const { data, error } = await authClient.signUp.email({
                email: signUpFormData.email,
                password: signUpFormData.password,
                name: "Nasrullah Mansur",
                // image, // User image URL (optional)
                callbackURL: "/back-end" // A URL to redirect to after the user verifies their email (optional)
            }, {
                onRequest: (ctx) => {
                    //show loading
                },
                onSuccess: (ctx) => {
                    //redirect to the dashboard or sign in page
                },
                onError: (ctx) => {
                    // display the error message
                    alert(ctx.error.message);
                    console.log(ctx);

                },
            });



        } catch (error) {
            console.error("Signup Error:", error)


        }
    }


    useEffect(() => {


        async function getUser() {
            const { data } = await supabase.auth.getClaims()

            const user = data?.claims

            if (user) {
                router.push('/back-end');
            }
        }

        getUser();



    }, [supabase.auth])

    return (
        <div className="min-h-screen grid lg:grid-cols-1 justify-center">

            {/* Authentication Section */}
            <div className="flex mx-auto items-center justify-center p-5 sm:p-10">
                <div className="w-full max-w-md">

                    <div className="mb-8 lg:hidden">
                        <Link href="/" className="text-2xl font-bold">
                            YourBrand.
                        </Link>
                    </div>

                    <Card className="border-0 shadow-none sm:border sm:shadow-sm">

                        <CardHeader className="space-y-2">
                            <CardTitle className="text-3xl font-bold">
                                Get started
                            </CardTitle>

                            <CardDescription>
                                Sign in to your account or create a new one.
                            </CardDescription>
                        </CardHeader>

                        <CardContent>

                            <Tabs value={activeTab}
                                onValueChange={setActiveTab} className="w-full">

                                <TabsList className="grid w-full grid-cols-2 mb-6">
                                    <TabsTrigger value="login">
                                        Login
                                    </TabsTrigger>

                                    <TabsTrigger value="signup">
                                        Sign up
                                    </TabsTrigger>
                                </TabsList>

                                {/* LOGIN FORM */}
                                <TabsContent value="login">

                                    <form
                                        onSubmit={onLogin}
                                        className="space-y-5"
                                        noValidate
                                    >
                                        <FieldGroup>

                                            {/* Email */}
                                            <Controller
                                                name="email"
                                                control={loginForm.control}
                                                render={({ field, fieldState }) => (
                                                    <Field data-invalid={fieldState.invalid}>

                                                        <FieldLabel htmlFor="login-email">
                                                            Email address
                                                        </FieldLabel>

                                                        <div className="relative">
                                                            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                                                            <Input
                                                                {...field}
                                                                id="login-email"
                                                                type="email"
                                                                placeholder="name@example.com"
                                                                className="pl-10"
                                                                aria-invalid={fieldState.invalid}
                                                                autoComplete="email"
                                                            />
                                                        </div>

                                                        {fieldState.invalid && (
                                                            <FieldError errors={[fieldState.error]} />
                                                        )}

                                                    </Field>
                                                )}
                                            />

                                            {/* Password */}
                                            <Controller
                                                name="password"
                                                control={loginForm.control}
                                                render={({ field, fieldState }) => (
                                                    <Field data-invalid={fieldState.invalid}>

                                                        <div className="flex justify-between items-center">
                                                            <FieldLabel htmlFor="login-password">
                                                                Password
                                                            </FieldLabel>

                                                            <Link
                                                                href="/forgot-password"
                                                                className="text-sm text-primary hover:underline"
                                                            >
                                                                Forgot password?
                                                            </Link>
                                                        </div>

                                                        <div className="relative">
                                                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                                                            <Input
                                                                {...field}
                                                                id="login-password"
                                                                type={showPassword ? "text" : "password"}
                                                                placeholder="Enter your password"
                                                                className="pl-10 pr-10"
                                                                aria-invalid={fieldState.invalid}
                                                                autoComplete="current-password"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() => setShowPassword(!showPassword)}
                                                                className="absolute right-3 top-3 text-muted-foreground"
                                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                            >
                                                                {showPassword
                                                                    ? <EyeOff className="h-4 w-4" />
                                                                    : <Eye className="h-4 w-4" />}
                                                            </button>
                                                        </div>

                                                        {fieldState.invalid && (
                                                            <FieldError errors={[fieldState.error]} />
                                                        )}

                                                    </Field>
                                                )}
                                            />

                                            {/* Remember Me */}
                                            <Controller
                                                name="remember"
                                                control={loginForm.control}
                                                render={({ field }) => (
                                                    <Field orientation="horizontal">

                                                        <Checkbox
                                                            id="remember"
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                        />

                                                        <FieldLabel
                                                            htmlFor="remember"
                                                            className="font-normal cursor-pointer"
                                                        >
                                                            Remember me
                                                        </FieldLabel>

                                                    </Field>
                                                )}
                                            />

                                        </FieldGroup>

                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={
                                                loginForm.formState.isSubmitting
                                            }
                                        >
                                            {loginForm.formState.isSubmitting
                                                ? "Signing in..."
                                                : "Sign in"}
                                        </Button>

                                    </form>

                                </TabsContent>

                                {/* SIGNUP FORM */}
                                <TabsContent value="signup">

                                    <form
                                        onSubmit={onSignup}
                                        className="space-y-4"
                                        noValidate
                                    >
                                        <FieldGroup>

                                            {/* Name */}
                                            <Controller
                                                name="name"
                                                control={signupForm.control}
                                                render={({ field, fieldState }) => (
                                                    <Field data-invalid={fieldState.invalid}>

                                                        <FieldLabel htmlFor="signup-name">
                                                            Full name
                                                        </FieldLabel>

                                                        <div className="relative">
                                                            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                                                            <Input
                                                                {...field}
                                                                id="signup-name"
                                                                placeholder="John Doe"
                                                                className="pl-10"
                                                                aria-invalid={fieldState.invalid}
                                                                autoComplete="name"
                                                            />
                                                        </div>

                                                        {fieldState.invalid && (
                                                            <FieldError errors={[fieldState.error]} />
                                                        )}

                                                    </Field>
                                                )}
                                            />

                                            {/* Email */}
                                            <Controller
                                                name="email"
                                                control={signupForm.control}
                                                render={({ field, fieldState }) => (
                                                    <Field data-invalid={fieldState.invalid}>

                                                        <FieldLabel htmlFor="signup-email">
                                                            Email address
                                                        </FieldLabel>

                                                        <div className="relative">
                                                            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                                                            <Input
                                                                {...field}
                                                                id="signup-email"
                                                                type="email"
                                                                placeholder="name@example.com"
                                                                className="pl-10"
                                                                aria-invalid={fieldState.invalid}
                                                                autoComplete="email"
                                                            />
                                                        </div>

                                                        {fieldState.invalid && (
                                                            <FieldError errors={[fieldState.error]} />
                                                        )}

                                                    </Field>
                                                )}
                                            />

                                            {/* Password */}
                                            <Controller
                                                name="password"
                                                control={signupForm.control}
                                                render={({ field, fieldState }) => (
                                                    <Field data-invalid={fieldState.invalid}>

                                                        <FieldLabel htmlFor="signup-password">
                                                            Password
                                                        </FieldLabel>

                                                        <div className="relative">
                                                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                                                            <Input
                                                                {...field}
                                                                id="signup-password"
                                                                type={showPassword ? "text" : "password"}
                                                                placeholder="Create password"
                                                                className="pl-10 pr-10"
                                                                aria-invalid={fieldState.invalid}
                                                                autoComplete="new-password"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() => setShowPassword(!showPassword)}
                                                                className="absolute right-3 top-3 text-muted-foreground"
                                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                            >
                                                                {showPassword
                                                                    ? <EyeOff className="h-4 w-4" />
                                                                    : <Eye className="h-4 w-4" />}
                                                            </button>
                                                        </div>

                                                        {fieldState.invalid && (
                                                            <FieldError errors={[fieldState.error]} />
                                                        )}

                                                    </Field>
                                                )}
                                            />

                                            {/* Confirm Password */}
                                            <Controller
                                                name="confirmPassword"
                                                control={signupForm.control}
                                                render={({ field, fieldState }) => (
                                                    <Field data-invalid={fieldState.invalid}>

                                                        <FieldLabel htmlFor="confirm-password">
                                                            Confirm password
                                                        </FieldLabel>

                                                        <div className="relative">
                                                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                                                            <Input
                                                                {...field}
                                                                id="confirm-password"
                                                                type={showConfirmPassword ? "text" : "password"}
                                                                placeholder="Confirm password"
                                                                className="pl-10 pr-10"
                                                                aria-invalid={fieldState.invalid}
                                                                autoComplete="new-password"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                                className="absolute right-3 top-3 text-muted-foreground"
                                                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                                            >
                                                                {showConfirmPassword
                                                                    ? <EyeOff className="h-4 w-4" />
                                                                    : <Eye className="h-4 w-4" />}
                                                            </button>
                                                        </div>

                                                        {fieldState.invalid && (
                                                            <FieldError errors={[fieldState.error]} />
                                                        )}

                                                    </Field>
                                                )}
                                            />

                                        </FieldGroup>

                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={
                                                signupForm.formState.isSubmitting
                                            }
                                        >
                                            {signupForm.formState.isSubmitting
                                                ? "Creating account..."
                                                : "Create account"}
                                        </Button>

                                    </form>

                                </TabsContent>

                            </Tabs>

                            {/* Divider */}
                            <div className="relative my-6">
                                <Separator />

                                <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-background px-2 text-xs text-muted-foreground">
                                    OR CONTINUE WITH
                                </span>
                            </div>

                            {/* Terms */}
                            <FieldDescription className="mt-6 text-center">
                                By continuing, you agree to our{" "}
                                <Link href="/terms" className="underline">
                                    Terms of Service
                                </Link>{" "}
                                and{" "}
                                <Link href="/privacy" className="underline">
                                    Privacy Policy
                                </Link>.
                            </FieldDescription>

                        </CardContent>
                    </Card>

                </div>
            </div>
        </div>
    )
}
