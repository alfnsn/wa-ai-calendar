const calendar = require("../services/calendar")
const dayjs = require("dayjs")

async function checkWeek(){

 const start = dayjs().startOf("week").toISOString()
 const end = dayjs().endOf("week").toISOString()

 const res = await calendar.events.list({
  calendarId:"alfianssantika@gmail.com",
  timeMin:start,
  timeMax:end,
  singleEvents:true,
  orderBy:"startTime"
 })

 return res.data.items || []
}

module.exports = checkWeek