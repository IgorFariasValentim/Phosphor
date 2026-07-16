import { Resend } from "resend";

export async function sendConfirmEmail(email: string, token: string, siteUrl: string) {
  const apiKey = import.meta.env.RESEND_API_KEY;
  const from = import.meta.env.NEWSLETTER_FROM ?? "Phosphor <newsletter@phosphor.blog>";

  if (!apiKey) {
    throw new Error("RESEND_API_KEY não configurada. Veja .env.example.");
  }

  const resend = new Resend(apiKey);
  const confirmUrl = `${siteUrl.replace(/\/$/, "")}/api/confirm?token=${encodeURIComponent(token)}`;

  await resend.emails.send({
    from,
    to: email,
    subject: "Confirma sua assinatura do Phosphor",
    html: `
      <div style="background:#090C0A;color:#F3F3EE;font-family:Inter,sans-serif;padding:40px 24px;">
        <p style="font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#6EF7A5;">phosphor</p>
        <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:400;margin:12px 0 16px;">
          Confirma sua assinatura
        </h1>
        <p style="font-size:15px;line-height:1.6;color:#c7c9c4;">
          Clica no botão abaixo pra confirmar seu email e começar a receber os
          ensaios e tutoriais do Phosphor.
        </p>
        <a href="${confirmUrl}"
          style="display:inline-block;margin-top:24px;background:#6EF7A5;color:#090C0A;
          text-decoration:none;padding:12px 28px;border-radius:999px;font-weight:500;font-size:14px;">
          Confirmar email
        </a>
        <p style="font-size:12px;color:#7a7f79;margin-top:32px;">
          Se você não pediu isso, pode ignorar este email com segurança.
        </p>
      </div>
    `,
  });
}
