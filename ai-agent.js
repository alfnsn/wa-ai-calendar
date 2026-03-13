const askAI = require("./services/groq")
const dayjs = require("dayjs")

async function decideTool(message){

 const today = dayjs().format("YYYY-MM-DD")
 const prompt = `
Hari ini tanggal ${today}

User message:
"${message}"

Tugas kamu adalah menentukan tindakan yang harus dilakukan bot kalender WhatsApp.

Aturan penting:
- Jangan menghitung tanggal kalender sendiri.
- Jika user menyebutkan waktu seperti "besok", "senin depan", "minggu depan", dll, biarkan backend yang menentukan tanggal.
- Jadi jika tanggal tidak jelas atau berbentuk bahasa natural, isi "date" dengan "".

Ekstrak informasi berikut jika ada:
- title (judul event)
- description (lokasi, ruangan, catatan, atau link meeting)

Jika ada kata seperti:
"di", "ruangan", "lab", "adv", "zoom", "meet", "link"
maka masukkan ke description.

Aturan judul:
- Jika berkaitan dengan kuliah → gunakan format:
  "Kelas [Nama Mata Kuliah]"
- Jika meeting → gunakan:
  "Meeting [Topik]"
- Jika belajar → gunakan:
  "Belajar [Topik]"

Contoh:

User:
buat jadwal besok jam 3 kelas machine learning

Output:
{
 "tool":"create_event",
 "title":"Kelas Machine Learning",
 "date":"",
 "time":"15:00",
 "description":""
}

User:
besok jam 7 meeting tim ai zoom https://zoom.us/123

Output:
{
 "tool":"create_event",
 "title":"Meeting Tim AI",
 "date":"",
 "time":"19:00",
 "description":"Zoom https://zoom.us/123"
}

User:
rabu minggu depan jam 10 pagi saya ada kelas startup di adv4

Output:
{
 "tool":"create_event",
 "title":"Kelas Startup",
 "date":"",
 "time":"10:00",
 "description":"ADV4"
}

Tools:

create_event
{
 "tool":"create_event",
 "title":"",
 "date":"",
 "time":"",
 "description":""
}

check_today

check_week

delete_event
{
 "title":""
}

chat
{
 "response":""
}

help

Jawab hanya JSON tanpa teks tambahan.
`

 const res = await askAI(prompt)

 return res.replace(/```json|```/g,"").trim()
}

module.exports = decideTool