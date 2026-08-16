const nodemailer = require('nodemailer');

/**
 * Creates a reusable Gmail transporter using an App Password.
 * Set EMAIL_FROM and EMAIL_APP_PASSWORD in your .env file.
 */
function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_FROM,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });
}

/**
 * Sends an OTP email to the given college email address.
 * @param {string} toEmail   - recipient e.g. student@mitsgwalior.in
 * @param {string} otpCode   - the 4-digit OTP string
 * @param {string} userName  - student's name for personalisation
 */
async function sendOtpEmail(toEmail, otpCode, userName = 'Student') {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Campus Market" <${process.env.EMAIL_FROM}>`,
    to: toEmail,
    subject: `${otpCode} — Your Campus Market Verification Code`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background:#f5f2eb;font-family:'Segoe UI',Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2eb;padding:40px 20px;">
          <tr>
            <td align="center">
              <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

                <!-- Header -->
                <tr>
                  <td style="background:linear-gradient(135deg,#4A6B4D,#2c422f);padding:32px 40px;text-align:center;">
                    <p style="margin:0;color:rgba(255,255,255,0.7);font-size:13px;letter-spacing:2px;text-transform:uppercase;">Campus Market</p>
                    <h1 style="margin:8px 0 0;color:#ffffff;font-size:24px;font-weight:700;">Verify Your Email</h1>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:40px;">
                    <p style="margin:0 0 8px;color:#4a4a3d;font-size:15px;">Hi <strong>${userName}</strong>,</p>
                    <p style="margin:0 0 28px;color:#6b6b5a;font-size:14px;line-height:1.6;">
                      Use the code below to verify your college email address. This code expires in <strong>10 minutes</strong>.
                    </p>

                    <!-- OTP Box -->
                    <div style="background:#f5f2eb;border:2px dashed #4A6B4D;border-radius:12px;padding:28px;text-align:center;margin-bottom:28px;">
                      <p style="margin:0 0 8px;color:#6b6b5a;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Your OTP Code</p>
                      <span style="font-size:48px;font-weight:800;letter-spacing:12px;color:#4A6B4D;font-family:'Courier New',monospace;">${otpCode}</span>
                    </div>

                    <p style="margin:0 0 4px;color:#6b6b5a;font-size:13px;">Sent to: <strong style="color:#4a4a3d;">${toEmail}</strong></p>
                    <p style="margin:0;color:#6b6b5a;font-size:13px;">
                      If you didn't request this, you can safely ignore this email.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#f9f8f4;border-top:1px solid #e8e4d8;padding:20px 40px;text-align:center;">
                    <p style="margin:0;color:#a0a090;font-size:12px;">
                      Campus Market · Non-profit · Zero commission · Students only
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
}

module.exports = { sendOtpEmail };
