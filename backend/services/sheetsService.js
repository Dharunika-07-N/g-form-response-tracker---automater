const sheets = require('../config/googleSheets');

async function createSheetForForm(formId, title, questions) {
    try {
        // Create a new spreadsheet
        const resource = {
            properties: {
                title: `FacultyTrack - ${title}`,
            },
        };

        const spreadsheet = await sheets.spreadsheets.create({
            resource,
            fields: 'spreadsheetId,spreadsheetUrl',
        });

        const spreadsheetId = spreadsheet.data.spreadsheetId;
        const spreadsheetUrl = spreadsheet.data.spreadsheetUrl;

        // Set headers
        const headers = ['Timestamp', 'Register No', 'Student Name', 'Student Email', ...questions.map(q => q.text)];

        await sheets.spreadsheets.values.update({
            spreadsheetId,
            range: 'Sheet1!A1',
            valueInputOption: 'RAW',
            resource: {
                values: [headers],
            },
        });

        return { sheetId: spreadsheetId, sheetUrl: spreadsheetUrl };
    } catch (error) {
        console.error('Error creating Google Sheet:', error);
        throw error;
    }
}

async function syncResponseToSheet(sheetId, responseData) {
    try {
        const { timestamp, registerNo, studentName, studentEmail, answers } = responseData;
        const values = [
            [new Date(timestamp).toLocaleString(), registerNo, studentName, studentEmail, ...answers]
        ];

        await sheets.spreadsheets.values.append({
            spreadsheetId: sheetId,
            range: 'Sheet1!A:A',
            valueInputOption: 'USER_ENTERED',
            resource: {
                values,
            },
        });
    } catch (error) {
        console.error('Error syncing to Google Sheet:', error);
        throw error;
    }
}

module.exports = {
    createSheetForForm,
    syncResponseToSheet
};
