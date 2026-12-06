
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, RotateCcw, Send } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";

import { Input } from "@/components/ui/input";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupText,
    InputGroupTextarea,
} from "@/components/ui/input-group";
import { toast } from "react-toastify";

// Validation schema
const formSchema = z.object({
    to: z
        .string()
        .trim()
        .min(1, "Recipient email is required.")
        .email("Please enter a valid email address."),

    subject: z
        .string()
        .trim()
        .min(3, "Subject must be at least 3 characters.")
        .max(150, "Subject cannot exceed 150 characters."),

    message: z
        .string()
        .trim()
        .min(10, "Message must be at least 10 characters.")
        .max(5000, "Message cannot exceed 5000 characters."),
});

type EmailFormValues = z.infer<typeof formSchema>;

const FORM_ID = "send-email-form";

export default function Email() {
    const [loading, setLoading] = useState(false);

    const form = useForm<EmailFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            to: "",
            subject: "",
            message: "",
        },
    });

    async function onSubmit(data: EmailFormValues) {
        try {
            setLoading(true);

            const res = await fetch("/api/email", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await res.json();

            if (!result.status) {
                throw new Error(result.message || "Failed to send email.");
            }

            toast.success("Email sent successfully!");

            form.reset();
        } catch (error) {
            toast.error("Failed to send email");
        } finally {
            setLoading(false);
        }
    }

    function handleReset() {
        form.reset();
    }

    return (
        <div className="min-h-screen bg-muted/40 px-4 py-10">
            <Card className="mx-auto w-full max-w-2xl shadow-sm">

                <CardHeader>
                    <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10">
                        <Mail className="size-6 text-primary" />
                    </div>

                    <CardTitle className="text-2xl">
                        Send an Email
                    </CardTitle>

                    <CardDescription>
                        Compose and send an email directly from your application.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form
                        id={FORM_ID}
                        onSubmit={form.handleSubmit(onSubmit)}
                    >
                        <FieldGroup>

                            {/* Recipient Email */}
                            <Controller
                                name="to"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="email-to">
                                            Recipient Email
                                        </FieldLabel>

                                        <Input
                                            {...field}
                                            id="email-to"
                                            type="email"
                                            placeholder="example@gmail.com"
                                            autoComplete="email"
                                            aria-invalid={fieldState.invalid}
                                            disabled={loading}
                                        />

                                        <FieldDescription>
                                            Enter the email address of the recipient.
                                        </FieldDescription>

                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />

                            {/* Subject */}
                            <Controller
                                name="subject"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="email-subject">
                                            Subject
                                        </FieldLabel>

                                        <Input
                                            {...field}
                                            id="email-subject"
                                            placeholder="Enter email subject"
                                            aria-invalid={fieldState.invalid}
                                            disabled={loading}
                                        />

                                        <FieldDescription>
                                            {field.value.length}/150 characters
                                        </FieldDescription>

                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />

                            {/* Message */}
                            <Controller
                                name="message"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="email-message">
                                            Message
                                        </FieldLabel>

                                        <InputGroup>
                                            <InputGroupTextarea
                                                {...field}
                                                id="email-message"
                                                placeholder="Write your email message here..."
                                                rows={8}
                                                className="min-h-48 resize-y"
                                                aria-invalid={fieldState.invalid}
                                                disabled={loading}
                                            />

                                            <InputGroupAddon align="block-end">
                                                <InputGroupText className="tabular-nums">
                                                    {field.value.length}/5000 characters
                                                </InputGroupText>
                                            </InputGroupAddon>
                                        </InputGroup>

                                        <FieldDescription>
                                            Write the content of your email.
                                        </FieldDescription>

                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />

                        </FieldGroup>
                    </form>
                </CardContent>

                <CardFooter>
                    <Field orientation="horizontal">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleReset}
                            disabled={loading}
                            className="flex-1"
                        >
                            <RotateCcw className="mr-2 size-4" />
                            Reset
                        </Button>

                        <Button
                            type="submit"
                            form={FORM_ID}
                            disabled={loading}
                            className="flex-1"
                        >
                            {loading ? (
                                <>
                                    <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="mr-2 size-4" />
                                    Send Email
                                </>
                            )}
                        </Button>
                    </Field>
                </CardFooter>

            </Card>
        </div>
    );
}
