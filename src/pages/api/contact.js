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

const htmlEntities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};

const escapeHtml = (value) =>
    value.replace(/[&<>"']/g, (character) => htmlEntities[character]);

const createContactEmailHtml = ({ name, email, message }) => {
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, "<br>");

    return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#fefce8;font-family:Inter,Arial,sans-serif;color:#0f172a;line-height:1.6;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">A new message was sent through your portfolio contact form.</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fefce8;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #fecaca;border-radius:20px;overflow:hidden;box-shadow:0 12px 30px rgba(127,29,29,0.10);">
            <tr>
              <td style="background-color:#facc15;border-bottom:4px solid #b91c1c;padding:24px 32px;">
                <div style="font-size:20px;font-weight:800;letter-spacing:1px;color:#450a0a;">MILES G. YULO</div>
                <div style="margin-top:4px;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#7f1d1d;">Portfolio contact message</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <div style="margin-bottom:8px;font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#b91c1c;">Let's connect</div>
                <h1 style="margin:0 0 10px;font-size:28px;line-height:1.25;color:#0f172a;">You received a new message</h1>
                <p style="margin:0 0 24px;color:#475569;">Someone reached out through the contact form on your portfolio.</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="padding:14px 16px;background-color:#fefce8;border:1px solid #fde68a;border-radius:12px;">
                      <div style="font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#7f1d1d;">Name</div>
                      <div style="margin-top:4px;font-size:16px;font-weight:700;color:#0f172a;">${safeName}</div>
                    </td>
                  </tr>
                  <tr><td height="12" style="height:12px;font-size:0;line-height:0;">&nbsp;</td></tr>
                  <tr>
                    <td style="padding:14px 16px;background-color:#fefce8;border:1px solid #fde68a;border-radius:12px;">
                      <div style="font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#7f1d1d;">Email</div>
                      <div style="margin-top:4px;font-size:16px;font-weight:700;overflow-wrap:anywhere;">
                        <a href="mailto:${safeEmail}" style="color:#b91c1c;text-decoration:underline;">${safeEmail}</a>
                      </div>
                    </td>
                  </tr>
                  <tr><td height="20" style="height:20px;font-size:0;line-height:0;">&nbsp;</td></tr>
                  <tr>
                    <td style="padding:18px 20px;background-color:#fff7f7;border-left:4px solid #b91c1c;border-radius:8px;">
                      <div style="margin-bottom:8px;font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#7f1d1d;">Message</div>
                      <div style="font-size:15px;color:#1e293b;overflow-wrap:anywhere;">${safeMessage}</div>
                    </td>
                  </tr>
                </table>
                <p style="margin:24px 0 0;font-size:13px;color:#64748b;">Reply to this email to respond directly to ${safeName}.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background-color:#facc15;text-align:center;color:#450a0a;">
                <div style="font-weight:800;">Miles G. Yulo</div>
                <div style="font-size:13px;">Computer Studies Student</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};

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
            subject: "New portfolio contact message",
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
            html: createContactEmailHtml({ name, email, message }),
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