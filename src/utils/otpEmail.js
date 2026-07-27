export function getOtpHtml(otp) {
  return `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>OTP Verification</title>
  </head>
  <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
    <div style="max-width:480px;margin:40px auto;background:#fff;padding:28px;border-radius:8px;box-shadow:0 0 10px rgba(0,0,0,0.08);text-align:center;">
      <h2 style="margin:0 0 12px;color:#111;">Your OTP Code</h2>
      <p style="margin:0 0 18px;color:#555;">Use this code to verify your email address.</p>
      <p style="margin:0 0 18px;font-size:28px;font-weight:700;letter-spacing:6px;color:#111;">${otp}</p>
      <p style="margin:0;color:#777;font-size:13px;">If you did not request this, you can ignore this email.</p>
    </div>
  </body>
</html>
`;
}
