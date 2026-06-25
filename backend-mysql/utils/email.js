const { Settings } = require('../models');

async function sendVerificationCode(email, code) {
  const apiKeySetting   = await Settings.findOne({ where: { key: 'resendApiKey' } });
  const fromEmailSetting = await Settings.findOne({ where: { key: 'resendFromEmail' } });

  const apiKey   = apiKeySetting   ? apiKeySetting.value   : process.env.RESEND_API_KEY;
  const fromEmail = fromEmailSetting ? fromEmailSetting.value : (process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev');

  if (!apiKey) {
    console.error('❌ Resend API Key is not set');
    throw new Error('Email service is not configured. Please contact admin.');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      from: fromEmail,
      to: email,
      subject: 'Reset Password Verification Code',
      html: `
        <div style="font-family:'Inter',-apple-system,sans-serif;max-width:500px;margin:auto;padding:30px;border:1px solid #e2e8f0;border-radius:16px;background:#fff;">
          <h2 style="font-size:1.4rem;font-weight:800;color:#0f172a;margin-top:0;">Winnerson Reset Password</h2>
          <p style="color:#475569;">Use the verification code below to reset your password:</p>
          <div style="font-size:2.2rem;font-weight:900;letter-spacing:6px;text-align:center;padding:20px;background:#faf9f6;border-radius:12px;color:#FF6B35;border:2px dashed #e2e8f0;font-family:monospace;">
            ${code}
          </div>
          <p style="font-size:0.8rem;color:#94a3b8;margin-top:24px;">This code expires in 10 minutes.</p>
          <hr style="border:0;border-top:1px solid #f1f5f9;margin:24px 0;" />
          <p style="font-size:0.75rem;color:#94a3b8;text-align:center;">Powered by Winnerson Group</p>
        </div>
      `
    })
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to send verification email');
  return data;
}

module.exports = { sendVerificationCode };
