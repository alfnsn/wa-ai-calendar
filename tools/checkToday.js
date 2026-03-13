const calendar = require("../services/calendar")
const dayjs = require("dayjs")

async function checkToday(){

 const start = dayjs().startOf("day").toISOString()
 const end = dayjs().endOf("day").toISOString()

 const res = await calendar.events.list({
  calendarId:"alfianssantika@gmail.com",
  timeMin:start,
  timeMax:end,
  singleEvents:true,
  orderBy:"startTime"
 })

 return res.data.items || []
}

module.exports = checkToday