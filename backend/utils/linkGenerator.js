const crypto = require('crypto');

function generateUniqueFormLink() {
    // Generate short, URL-safe unique ID
    return crypto.randomBytes(8).toString('base64url');
    // Example: "Xy7kP9mQ2w"
}

function buildFormURL(uniqueLinkId) {
    const baseURL = process.env.FRONTEND_URL || 'http://localhost:5173';
    return `${baseURL}/form/${uniqueLinkId}`;
}

function buildWhatsAppLink(formURL, formTitle, deadline) {
    const message = encodeURIComponent(
        `📝 *${formTitle}*\n\n` +
        `Please submit your assignment before: ${deadline}\n\n` +
        `Link: ${formURL}\n\n` +
        `⚠️ Late submissions will not be accepted.`
    );

    return `https://wa.me/?text=${message}`;
}

module.exports = {
    generateUniqueFormLink,
    buildFormURL,
    buildWhatsAppLink
};
