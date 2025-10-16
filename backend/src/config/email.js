import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT == 465, // true for port 465, false for others
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});


// Verify SMTP configuration on startup
transporter.verify((error, success) => {
    if (error) {
        console.error('SMTP configuration error:', error.message);
    } else {
        console.log('SMTP server is ready to send emails');
    }
});

export const sendOtpEmail = async ({ to, subject, text, html }) => {
    try {
        // Validate email address format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
            throw new Error('Invaled email address');
        }

        const info = await transporter.sendMail({
            from: `"JS Food Hub" <${process.env.SMTP_USER}>`,
            to,
            subject,
            text,
            html,
        });

        console.log(`Email sent to ${to}: Message ID ${info.messageId}`);
        return {success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Email sending error:', error.message);
        throw new Error(`Failed to send email: ${error.message}`);
    }
};