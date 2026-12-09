import { Resend } from "resend";
import {
    RESEND_API_KEY,
    CONTACT_FROM_EMAIL,
    CONTACT_TO_EMAIL,
} from "astro:env/server";

export const prerender = false;

const validationResponse = (errors) =>
    new Response(JSON.stringify({ errors }), {
        status: 422,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
        },
    });

export async function POST({ request, redirect }) {
    let formData;
    try {
        formData = await request.formData();
    } catch {
        return validationResponse({
            _form: "Please check your details and try submitting again.",
        });
    }

    const honeypot = formData.get("website");
    if (
        honeypot !== null &&
        (typeof honeypot !== "string" || honeypot.trim() !== "")
    ) {
        return validationResponse({
            _form: "Your submission could not be validated. Please try again.",
        });
    }

    const getField = (field) => {
        const value = formData.get(field);
        return typeof value === "string" ? value.trim() : "";
    };

    const name = getField("name");
    const email = getField("email");
    const subject = getField("subject");
    const message = getField("message");
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const errors = {};
    if (!name) {
        errors.name = "Please enter your name.";
    } else if (name.length > 100) {
        errors.name = "Your name must be 100 characters or fewer.";
    }

    if (!email) {
        errors.email = "Please enter your email address.";
    } else if (!emailLooksValid || email.length > 254) {
        errors.email = "Please enter a valid email address.";
    }

    if (!subject) {
        errors.subject = "Please enter a subject.";
    } else if (subject.length > 150 || /[\r\n]/.test(subject)) {
        errors.subject = "Please enter a subject of 150 characters or fewer.";
    }

    if (!message) {
        errors.message = "Please enter a message.";
    } else if (message.length > 2000) {
        errors.message = "Your message must be 2000 characters or fewer.";
    }

    if (Object.keys(errors).length > 0) {
        return validationResponse(errors);
    }

    const missingConfiguration = [
        ["RESEND_API_KEY", RESEND_API_KEY],
        ["CONTACT_FROM_EMAIL", CONTACT_FROM_EMAIL],
        ["CONTACT_TO_EMAIL", CONTACT_TO_EMAIL],
    ]
        .filter(([, value]) => !value)
        .map(([name]) => name);

    if (missingConfiguration.length > 0) {
        console.error(
            "Missing contact email configuration:",
            missingConfiguration.join(", "),
        );
        return redirect("/error", 303);
    }

    try {
        const resend = new Resend(RESEND_API_KEY);
        const { data, error } = await resend.emails.send({
            from: `Website Contact <${CONTACT_FROM_EMAIL}>`,
            to: CONTACT_TO_EMAIL,
            replyTo: email,
            subject: `Portfolio contact: ${subject}`,
            text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
        });

        if (error) {
            console.error("Resend rejected the contact email:", {
                name: typeof error.name === "string" ? error.name : "Unknown",
                statusCode: Number.isInteger(error.statusCode)
                    ? error.statusCode
                    : undefined,
            });
            return redirect("/error", 303);
        }

        if (!data?.id) {
            console.error("Resend did not confirm acceptance of the contact email.");
            return redirect("/error", 303);
        }
    } catch (error) {
        console.error(
            "Contact email request failed:",
            error instanceof Error ? error.name : "Unknown error",
        );
        return redirect("/error", 303);
    }

    return redirect("/thank-you", 303);
}