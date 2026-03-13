const { Client, LocalAuth } = require("whatsapp-web.js")
const qrcode = require("qrcode-terminal")

const decideTool = require("./ai-agent")
const createEvent = require("./tools/createEvent")
const checkToday = require("./tools/checkToday")
const checkWeek = require("./tools/checkWeek")
const deleteEvent = require("./tools/deleteEvent")
const startReminder = require("./scheduler")

const chrono = require("chrono-node")

function parseDateTime(text) {

    let normalized = text.toLowerCase()

    normalized = normalized
        .replaceAll("hari ini", "today")
        .replaceAll("besok", "tomorrow")
        .replaceAll("lusa", "day after tomorrow")
        .replaceAll("minggu depan", "next week")
        .replaceAll("senin", "monday")
        .replaceAll("selasa", "tuesday")
        .replaceAll("rabu", "wednesday")
        .replaceAll("kamis", "thursday")
        .replaceAll("jumat", "friday")
        .replaceAll("sabtu", "saturday")
        .replaceAll("minggu", "sunday")

    const date = chrono.parseDate(normalized, new Date(), { forwardDate: true })

    if (!date) return null

    const yyyy = date.getFullYear()
    const mm = String(date.getMonth() + 1).padStart(2, "0")
    const dd = String(date.getDate()).padStart(2, "0")

    const hh = String(date.getHours()).padStart(2, "0")
    const min = String(date.getMinutes()).padStart(2, "0")

    return {
        date: `${yyyy}-${mm}-${dd}`,
        time: `${hh}:${min}`
    }
}

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-accelerated-2d-canvas",
            "--no-first-run",
            "--no-zygote",
            "--disable-gpu"
        ]
    }
})

client.on("qr", qr => {
    console.log("Scan QR ini")
    qrcode.generate(qr, { small: true })
})

client.on("ready", () => {
    console.log("Bot siap")
    startReminder(client)
})

client.on("message_create", async msg => {

    try {

        if (!msg.body) return

        if (!msg.body.startsWith("@ai")) return

        const text = msg.body.replace("@ai", "").trim()

        console.log("User:", text)

        const ai = await decideTool(text)

        console.log("AI RAW:", ai)

        let data

        try {
            data = JSON.parse(ai)
        } catch {
            msg.reply("Saya tidak mengerti.")
            return
        }

        const parsed = parseDateTime(text)


        if (parsed) {
            data.date = parsed.date
            if (!data.time) data.time = parsed.time
        }

        // jika time masih kosong → default 09:00
        if (!data.time || data.time === "") {
            data.time = "09:00"
        }

        if (data.tool === "chat") {
            msg.reply(data.response)
            return
        }

        if (data.tool === "help") {

            msg.reply(`Saya bisa membantu:

@ai buat jadwal besok jam 3 meeting
@ai jadwal hari ini
@ai agenda minggu ini
@ai hapus jadwal meeting`)

            return
        }

        if (data.tool === "create_event") {

            await createEvent(
                data.title,
                data.date,
                data.time,
                data.description
            )

            let reply = `Jadwal berhasil dibuat

📌 ${data.title}
📅 ${data.date}
🕒 ${data.time}`

            if (data.description) {
                reply += `

📝 ${data.description}`
            }

            msg.reply(reply)
            return
        }

        if (data.tool === "check_today") {

            const events = await checkToday()

            if (!events.length) {
                msg.reply("Tidak ada agenda hari ini")
                return
            }

            let reply = "Agenda hari ini\n\n"

            events.forEach(e => {

                const start = new Date(e.start.dateTime)

                const time = start.toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                })

                reply += `🕒 ${time} — ${e.summary}`

                if (e.description) {
                    reply += `\n📝 ${e.description}`
                }

                reply += ``
            })

            msg.reply(reply)
            return
        }

        if (data.tool === "check_week") {

            const events = await checkWeek()

            if (!events.length) {
                msg.reply("Tidak ada agenda minggu ini")
                return
            }

            let reply = "Agenda minggu ini\n\n"

            events.forEach(e => {

                const start = new Date(e.start.dateTime)

                const time = start.toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                })

                reply += `🕒 ${time} — ${e.summary}`

                if (e.description) {
                    reply += `\n📝 ${e.description}`
                }

                reply += ``

            })

            msg.reply(reply)
            return
        }

        if (data.tool === "delete_event") {

            const ok = await deleteEvent(data.title)

            if (ok) {
                msg.reply("Event berhasil dihapus")
            } else {
                msg.reply("Event tidak ditemukan")
            }

            return
        }

    }
    catch (err) {

        console.error("BOT ERROR:", err)

        msg.reply("AI error")

    }

})

client.initialize()