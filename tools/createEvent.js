const calendar = require("../services/calendar")

async function createEvent(title, date, time, description) {

    const startDateTime = `${date}T${time}:00+07:00`
    const endDateTime = `${date}T${time}:00+07:00`

    const start = new Date(startDateTime)
    const end = new Date(start.getTime() + 60 * 60 * 1000)

    const res = await calendar.events.insert({
        calendarId: "alfianssantika@gmail.com",
        requestBody: {
            summary: title,
            description: description || "",
            start: {
                dateTime: start.toISOString(),
                timeZone: "Asia/Jakarta"
            },
            end: {
                dateTime: end.toISOString(),
                timeZone: "Asia/Jakarta"
            },
            reminders: {
                useDefault: false,
                overrides: [
                    { method: "popup", minutes: 15 }
                ]
            }
        }
    })

    return res.data
}

module.exports = createEvent