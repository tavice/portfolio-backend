const nodemailer = require('nodemailer');

// Gmail address + app password. MY_EMAIL / MY_PASSWORD are the names older
// versions of this backend used, so accept either.
const EMAIL_USER = process.env.EMAIL_USER || process.env.MY_EMAIL;
const EMAIL_PASS = process.env.EMAIL_PASS || process.env.MY_PASSWORD;

if (!EMAIL_USER || !EMAIL_PASS) {
  console.warn(
    'Contact form disabled: set EMAIL_USER and EMAIL_PASS (Gmail address and app password).'
  );
}

// Create a transporter using Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS
  }
});

// Escape user-supplied text before embedding it in the HTML email body
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

// Strip CR/LF so user input can't inject extra email headers
const singleLine = (value) => String(value).replace(/[\r\n]+/g, ' ').trim();

const sendEmail = async (name, email, subject, message) => {
  try {
    const mailOptions = {
      from: EMAIL_USER,
      to: 'thomasavice.ta@gmail.com', // Your email address
      replyTo: singleLine(email),
      subject: `Portfolio Contact: ${singleLine(subject)}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message)}</p>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

module.exports = {
  sendEmail
};
