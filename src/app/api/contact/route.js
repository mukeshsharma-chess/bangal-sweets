import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

export async function POST(request) {
  try {
    const body = await request.json();
    const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
    const mobile = typeof body.mobile === "string" ? body.mobile.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!firstName || !lastName || !mobile || !message) {
      return NextResponse.json({ message: "Please complete your name, mobile number, and message." }, { status: 400 });
    }
    if (firstName.length > 80 || lastName.length > 80 || mobile.length > 32 || message.length > 5000) {
      return NextResponse.json({ message: "One or more fields exceed the allowed length." }, { status: 400 });
    }
    if (email && (email.length > 254 || !emailPattern.test(email))) {
      return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
    }

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE, SMTP_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
    const from = SMTP_FROM_EMAIL || SMTP_USER;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !from || !CONTACT_TO_EMAIL) {
      return NextResponse.json({ message: "Contact email is not configured yet. Please contact the shop by phone." }, { status: 503 });
    }

    const port = Number(SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: SMTP_SECURE ? SMTP_SECURE.toLowerCase() === "true" : port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    const fullName = `${firstName} ${lastName}`;
    await transporter.sendMail({
      from: `Bhavana Sweets & Namakeen <${from}>`,
      to: CONTACT_TO_EMAIL,
      ...(email ? { replyTo: { name: fullName, address: email } } : {}),
      subject: `Website contact from ${fullName}`,
      text: [
        "New contact form submission",
        `Name: ${fullName}`,
        `Mobile: ${mobile}`,
        email ? `Email: ${email}` : "Email: Not provided",
        "",
        "Message:",
        message,
      ].join("\n"),
    });

    if (email) {
      const safeName = escapeHtml(firstName);
      await transporter.sendMail({
        from: `Bhavana Sweets & Namakeen <${from}>`,
        to: { name: fullName, address: email },
        subject: "We’ve received your enquiry | Bhavana Sweets & Namakeen",
        text: [
          `Dear ${firstName},`,
          "",
          "Thank you for connecting with Bhavana Sweets & Namakeen. We have received your enquiry and our team will reach out to you soon.",
          "",
          "If your enquiry is urgent, call us on +91 90041 21413.",
          "",
          "Warm regards,",
          "Bhavana Sweets & Namakeen",
          "Nerul, Navi Mumbai",
        ].join("\n"),
        html: `<!doctype html><html><body style="margin:0;padding:28px;background:#f7f3eb;font-family:Arial,sans-serif;color:#3c3025"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fffdf8;border:1px solid #e8dfd1"><tr><td style="padding:26px 30px;background:#3f5138;color:#fffdf8"><table role="presentation" cellspacing="0" cellpadding="0"><tr><td style="width:42px;height:42px;border-radius:50%;background:#a5281d;color:#fffdf8;text-align:center;vertical-align:middle;font-family:Georgia,serif;font-size:27px;font-style:italic">B</td><td style="padding-left:12px"><strong style="font-size:18px;letter-spacing:1.5px">BHAVANA</strong><br><span style="font-size:10px;letter-spacing:2px">SWEETS &amp; NAMAKEEN</span></td></tr></table></td></tr><tr><td style="padding:34px 30px 22px"><p style="margin:0 0 18px;font-size:17px">Dear ${safeName},</p><h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:27px;font-weight:normal;color:#a5281d">Thank you for reaching out</h1><p style="margin:0 0 16px;font-size:15px;line-height:1.7">Thanks for connecting with Bhavana Sweets &amp; Namakeen. We’ve received your enquiry, and our team will get back to you soon.</p><p style="margin:0;font-size:14px;line-height:1.7;color:#625647">If your enquiry is urgent, call us at <a href="tel:+919004121413" style="color:#a5281d">+91 90041 21413</a>.</p><p style="margin:28px 0 0;font-size:14px;line-height:1.7">Warm regards,<br><strong>Bhavana Sweets &amp; Namakeen</strong><br><span style="color:#82776b">Nerul, Navi Mumbai</span></p></td></tr><tr><td style="padding:15px 30px;border-top:1px solid #e8dfd1;color:#82776b;font-size:11px">Good things are made to be shared.</td></tr></table></td></tr></table></body></html>`,
      }).catch((confirmationError) => {
        console.error("Unable to send contact confirmation email:", { code: confirmationError.code, message: confirmationError.message });
      });
    }

    return NextResponse.json({ success: true, message: "Thank you for contacting Bhavana. Your enquiry has been sent, and we’ll reach out soon." });
  } catch (error) {
    console.error("Unable to send contact form email:", { code: error.code, responseCode: error.responseCode, message: error.message });
    if (error.code === "EAUTH" || Number(error.responseCode) === 535) {
      return NextResponse.json({ message: "Gmail rejected the SMTP login. Use a Google app password in SMTP_PASS, then restart the app." }, { status: 503 });
    }
    if (["ECONNECTION", "ETIMEDOUT", "ESOCKET"].includes(error.code)) {
      return NextResponse.json({ message: "Could not connect to the email server. Check SMTP_HOST, SMTP_PORT, and SMTP_SECURE." }, { status: 503 });
    }
    if (error.code === "EENVELOPE") {
      return NextResponse.json({ message: "The email sender or seller recipient address was rejected. Check SMTP_FROM_EMAIL and CONTACT_TO_EMAIL." }, { status: 503 });
    }
    return NextResponse.json({ message: "We could not send your message right now. Please try again or call the shop." }, { status: 502 });
  }
}
