import nodemailer from 'nodemailer';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EnquiryEmailPayload {
  enquiryCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  companyName?: string;
  category: string;
  itemName?: string;
  message: string;
  submittedAt: string;
}

export interface EmailDeliveryResult {
  status: 'sent' | 'not_configured' | 'failed';
  notice: string;
  provider?: 'resend' | 'smtp';
}

export function getEmailConfigStatus() {
  const to = (process.env['BUSINESS_EMAIL_TO'] || '').trim();
  const from = (process.env['BUSINESS_EMAIL_FROM'] || '').trim();
  const hasResend = Boolean((process.env['RESEND_API_KEY'] || '').trim());
  const hasSmtp = Boolean(
    (process.env['SMTP_HOST'] || '').trim() &&
      (process.env['SMTP_USER'] || '').trim() &&
      (process.env['SMTP_PASS'] || '').trim(),
  );

  const configured = Boolean(to && from && (hasResend || hasSmtp));
  const provider = hasResend ? 'resend' : hasSmtp ? 'smtp' : 'none';
  return {
    configured,
    provider,
    hasRecipient: Boolean(to),
    hasSender: Boolean(from),
  };
}

function buildAdminEmailText(payload: EnquiryEmailPayload): string {
  return [
    `New EVERDRINK Enquiry Received`,
    `==================================`,
    `Enquiry ID: ${payload.enquiryCode}`,
    `Submission Date: ${payload.submittedAt}`,
    `Category: ${payload.category}`,
    `Product / Service: ${payload.itemName || 'General'}`,
    `Customer Name: ${payload.customerName}`,
    `Customer Email: ${payload.customerEmail}`,
    `Customer Phone: ${payload.customerPhone || 'Not provided'}`,
    payload.companyName ? `Company / Organization: ${payload.companyName}` : null,
    ``,
    `Message:`,
    payload.message,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}

function buildAdminEmailHtml(payload: EnquiryEmailPayload): string {
  return `
    <div style="font-family: Arial, sans-serif; color: #0A1F44; max-width: 640px; margin: 0 auto; border: 1px solid #DCE3EC; border-radius: 8px; overflow: hidden;">
      <div style="background: #0A1F44; color: #FFFFFF; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px; letter-spacing: 0.04em;">EVERDRINK — New Enquiry</h2>
        <p style="margin: 6px 0 0; font-size: 13px; color: #C8D3E0;">Reference ID: ${escapeHtml(payload.enquiryCode)}</p>
      </div>
      <div style="padding: 24px; background: #FFFFFF;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #5B6B82; width: 170px;">Enquiry ID</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(payload.enquiryCode)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5B6B82;">Submission Date</td><td style="padding: 8px 0;">${escapeHtml(payload.submittedAt)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5B6B82;">Enquiry Category</td><td style="padding: 8px 0;">${escapeHtml(payload.category)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5B6B82;">Product / Service</td><td style="padding: 8px 0;">${escapeHtml(payload.itemName || 'General')}</td></tr>
          <tr><td style="padding: 8px 0; color: #5B6B82;">Customer Name</td><td style="padding: 8px 0;">${escapeHtml(payload.customerName)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5B6B82;">Customer Email</td><td style="padding: 8px 0;">${escapeHtml(payload.customerEmail)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5B6B82;">Phone Number</td><td style="padding: 8px 0;">${escapeHtml(payload.customerPhone || 'Not provided')}</td></tr>
          ${
            payload.companyName
              ? `<tr><td style="padding: 8px 0; color: #5B6B82;">Company</td><td style="padding: 8px 0;">${escapeHtml(payload.companyName)}</td></tr>`
              : ''
          }
        </table>
        <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #E2E8F0;">
          <p style="margin: 0 0 8px; font-size: 13px; color: #5B6B82; font-weight: 600;">Customer Message</p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(payload.message)}</p>
        </div>
      </div>
    </div>
  `;
}

const CUSTOMER_CONFIRMATION_TEXT = [
  'Thank you for contacting EverDrink.',
  '',
  'We have successfully received your enquiry. Our team will review your request and get back to you.',
  '',
  'Thank you for choosing EverDrink.',
  '',
  'PURE BY NATURE. PREMIUM BY CHOICE.',
].join('\n');

function buildCustomerConfirmationHtml(payload: EnquiryEmailPayload): string {
  return `
    <div style="font-family: Arial, sans-serif; color: #0A1F44; max-width: 600px; margin: 0 auto; border: 1px solid #DCE3EC; border-radius: 8px; overflow: hidden;">
      <div style="background: #0A1F44; color: #FFFFFF; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px; letter-spacing: 0.04em;">EverDrink</h2>
      </div>
      <div style="padding: 24px; background: #FFFFFF; font-size: 14px; line-height: 1.7;">
        <p style="margin: 0 0 12px;">Thank you for contacting EverDrink.</p>
        <p style="margin: 0 0 12px;">We have successfully received your enquiry. Our team will review your request and get back to you.</p>
        <p style="margin: 0 0 18px; color: #5B6B82; font-size: 13px;">Reference ID: <strong>${escapeHtml(payload.enquiryCode)}</strong> · Category: ${escapeHtml(payload.category)}</p>
        <p style="margin: 0 0 12px;">Thank you for choosing EverDrink.</p>
        <p style="margin: 16px 0 0; font-weight: 700; letter-spacing: 0.05em; color: #0A1F44;">PURE BY NATURE. PREMIUM BY CHOICE.</p>
      </div>
    </div>
  `;
}

async function sendViaResend(params: {
  apiKey: string;
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      reply_to: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Resend delivery error (${response.status}): ${errText.slice(0, 200)}`);
  }
}

export async function dispatchEnquiryEmails(payload: EnquiryEmailPayload): Promise<EmailDeliveryResult> {
  const businessTo = (process.env['BUSINESS_EMAIL_TO'] || '').trim();
  const businessFrom = (process.env['BUSINESS_EMAIL_FROM'] || '').trim();
  const resendApiKey = (process.env['RESEND_API_KEY'] || '').trim();
  const smtpHost = (process.env['SMTP_HOST'] || '').trim();
  const smtpPort = Number(process.env['SMTP_PORT'] || '587');
  const smtpUser = (process.env['SMTP_USER'] || '').trim();
  const smtpPass = (process.env['SMTP_PASS'] || '').trim();

  if (!businessTo || !businessFrom || (!resendApiKey && (!smtpHost || !smtpUser || !smtpPass))) {
    return {
      status: 'not_configured',
      notice:
        'Saved in database. Outbound business email requires verified @everdrink.in credentials (BUSINESS_EMAIL_TO, BUSINESS_EMAIL_FROM, and RESEND_API_KEY or SMTP settings) in environment secrets.',
    };
  }

  const adminSubject = `[${payload.enquiryCode}] ${payload.category} — ${payload.customerName}`;
  const customerSubject = `Thank you for contacting EverDrink (${payload.enquiryCode})`;

  try {
    if (resendApiKey) {
      await sendViaResend({
        apiKey: resendApiKey,
        from: businessFrom,
        to: businessTo,
        replyTo: payload.customerEmail,
        subject: adminSubject,
        text: buildAdminEmailText(payload),
        html: buildAdminEmailHtml(payload),
      });

      await sendViaResend({
        apiKey: resendApiKey,
        from: businessFrom,
        to: payload.customerEmail,
        replyTo: businessTo,
        subject: customerSubject,
        text: `${CUSTOMER_CONFIRMATION_TEXT}\n\nReference ID: ${payload.enquiryCode}`,
        html: buildCustomerConfirmationHtml(payload),
      });

      return {
        status: 'sent',
        provider: 'resend',
        notice: 'Delivered to official business inbox and confirmation emailed to customer.',
      };
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(smtpPort) ? smtpPort : 587,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: businessFrom,
      to: businessTo,
      replyTo: payload.customerEmail,
      subject: adminSubject,
      text: buildAdminEmailText(payload),
      html: buildAdminEmailHtml(payload),
    });

    await transporter.sendMail({
      from: businessFrom,
      to: payload.customerEmail,
      replyTo: businessTo,
      subject: customerSubject,
      text: `${CUSTOMER_CONFIRMATION_TEXT}\n\nReference ID: ${payload.enquiryCode}`,
      html: buildCustomerConfirmationHtml(payload),
    });

    return {
      status: 'sent',
      provider: 'smtp',
      notice: 'Delivered via SMTP to official business inbox and confirmation emailed to customer.',
    };
  } catch (err) {
    console.error('Business email dispatch failed:', err);
    return {
      status: 'failed',
      notice:
        'Saved in database, but email delivery failed. Please verify mailbox credentials and sender domain verification.',
    };
  }
}
