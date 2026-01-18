const transporter = require('../config/email');

async function sendBulkReminders(students, formTitle, formURL, deadline) {
    for (const student of students) {
        try {
            await transporter.sendMail({
                from: process.env.GMAIL_USER,
                to: student.email,
                subject: `Reminder: Submission for ${formTitle}`,
                html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto;">
            <h2>Assignment Reminder</h2>
            <p>Hello ${student.full_name},</p>
            <p>This is a reminder to submit your assignment for <strong>${formTitle}</strong>.</p>
            <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleString()}</p>
            <p style="margin-top: 20px;">
              <a href="${formURL}" style="background-color: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; rounded: 5px;">Submit Now</a>
            </p>
            <p style="margin-top: 20px; font-size: 0.8em; color: #666;">
              If you have already submitted, please ignore this email.
            </p>
          </div>
        `,
            });
        } catch (error) {
            console.error(`Failed to send email to ${student.email}:`, error);
        }
    }
}

async function sendFormLink(student, formTitle, formURL, deadline) {
    try {
        await transporter.sendMail({
            from: process.env.GMAIL_USER,
            to: student.email,
            subject: `New Assignment: ${formTitle}`,
            html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto;">
          <h2>New Assignment Assigned</h2>
          <p>Hello ${student.full_name},</p>
          <p>You have a new assignment: <strong>${formTitle}</strong>.</p>
          <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleString()}</p>
          <p style="margin-top: 20px;">
            <a href="${formURL}" style="background-color: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; rounded: 5px;">View Form</a>
          </p>
        </div>
      `,
        });
    } catch (error) {
        console.error(`Failed to send email to ${student.email}:`, error);
        throw error;
    }
}

module.exports = {
    sendBulkReminders,
    sendFormLink
};
