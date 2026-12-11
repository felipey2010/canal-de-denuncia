import "server-only";

type CredentialsEmail = {
  name: string;
  email: string;
  temporaryPassword: string;
  reset: boolean;
};

export async function sendCredentialsEmail(input: CredentialsEmail) {
  const subject = input.reset ? "Sua senha administrativa foi redefinida" : "Seu acesso ao Voz Segura";
  const action = input.reset ? "redefinida" : "criada";
  const html = `<p>Olá, ${escapeHtml(input.name)}.</p>
    <p>Sua conta administrativa foi ${action}. Use a senha temporária abaixo:</p>
    <p style="font-size:20px;font-weight:700;letter-spacing:2px">${escapeHtml(input.temporaryPassword)}</p>
    <p>Ao entrar, será obrigatório cadastrar uma nova senha. Não compartilhe esta credencial.</p>`;
  const from = process.env.SMTP_FROM;
  if (!from) throw new Error("SMTP_FROM não está configurado.");

  if (process.env.RESEND_API_KEY) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [input.email], subject, html }),
    });
    if (!response.ok) throw new Error("Falha ao enviar e-mail pelo Resend.");
    return;
  }

  if (process.env.BREVO_API_KEY) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: parseSender(from),
        to: [{ email: input.email, name: input.name }],
        subject,
        htmlContent: html,
      }),
    });
    if (!response.ok) throw new Error("Falha ao enviar e-mail pelo Brevo.");
    return;
  }

  throw new Error("Nenhum provedor de e-mail está configurado.");
}

export async function sendOuvidoriaResponseEmail(input: {
  name: string;
  email: string;
  protocol: string;
  subject: string;
  response: string;
}) {
  const html = `<p>Olá, ${escapeHtml(input.name)}.</p>
    <p>A Ouvidoria registrou uma resposta para a manifestação <strong>${escapeHtml(input.protocol)}</strong>, sobre “${escapeHtml(input.subject)}”.</p>
    <div style="padding:16px;background:#f3f6fa;border-radius:8px;white-space:pre-wrap">${escapeHtml(input.response)}</div>
    <p>Esta é uma comunicação institucional. Guarde o protocolo para referência.</p>`;
  await sendEmail({ to: input.email, name: input.name, subject: `Resposta da Ouvidoria — ${input.protocol}`, html });
}

export async function sendNewComplaintEmail(input: {
  name: string;
  email: string;
  protocol: string;
  category: string;
  createdAt: Date;
  href?: string;
}) {
  const date = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Manaus",
  }).format(input.createdAt);
  const action = input.href
    ? `<p><a href="${escapeHtml(input.href)}" style="display:inline-block;padding:12px 18px;border-radius:8px;background:#123c69;color:#fff;text-decoration:none;font-weight:700">Ver denúncia</a></p>`
    : "";

  await sendEmail({
    to: input.email,
    name: input.name,
    subject: `Nova denúncia recebida — ${input.protocol}`,
    html: `<p>Olá, ${escapeHtml(input.name)}.</p>
      <p>Uma nova denúncia foi registrada no Voz Segura.</p>
      <p><strong>Protocolo:</strong> ${escapeHtml(input.protocol)}<br>
      <strong>Categoria:</strong> ${escapeHtml(input.category)}<br>
      <strong>Recebida em:</strong> ${escapeHtml(date)}</p>
      ${action}
      <p>Acesse o painel administrativo para realizar a triagem.</p>`,
  });
}

async function sendEmail(input: { to: string; name: string; subject: string; html: string }) {
  const from = process.env.SMTP_FROM;
  if (!from) throw new Error("SMTP_FROM não está configurado.");

  if (process.env.RESEND_API_KEY) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [input.to], subject: input.subject, html: input.html }),
    });
    if (!response.ok) throw new Error("Falha ao enviar e-mail pelo Resend.");
    return;
  }

  if (process.env.BREVO_API_KEY) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: parseSender(from),
        to: [{ email: input.to, name: input.name }],
        subject: input.subject,
        htmlContent: input.html,
      }),
    });
    if (!response.ok) throw new Error("Falha ao enviar e-mail pelo Brevo.");
    return;
  }

  throw new Error("Nenhum provedor de e-mail está configurado.");
}

function parseSender(value: string) {
  const match = value.match(/^(.*?)\s*<(.+)>$/);
  return match ? { name: match[1].trim(), email: match[2].trim() } : { email: value };
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>'"]/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]!,
  );
}
