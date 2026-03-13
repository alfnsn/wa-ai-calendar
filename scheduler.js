const cron = require("node-cron")
const checkToday = require("./tools/checkToday")

function startReminder(client) {

    cron.schedule("* * * * *", async () => {

        try {

            const events = await checkToday()
            const now = new Date()

            const chatId = client.info.wid._serialized

            events.forEach(async e => {

                if (!e.start.dateTime) return

                const start = new Date(e.start.dateTime)
                const diff = (start - now) / 60000

                if (diff <= 15 && diff > 14) {

                    try {

                        let message = `⏰ Pengingat

15 menit lagi:
📌 ${e.summary}`

                        if (e.description) {
                            message += `\n📝 ${e.description}`
                        }

                        await client.sendMessage(chatId, message)

                    } catch (err) {
                        console.log("Reminder error:", err.message)
                    }

                }

            })

        } catch (err) {
            console.log("Scheduler error:", err.message)
        }

    })

}

module.exports = startReminder