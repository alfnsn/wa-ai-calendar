const calendar = require("../services/calendar")

async function deleteEvent(title){

 const res = await calendar.events.list({
  calendarId:"alfianssantika@gmail.com",
  q:title
 })

 const event = res.data.items[0]

 if(!event) return false

 await calendar.events.delete({
  calendarId:"alfianssantika@gmail.com",
  eventId:event.id
 })

 return true
}

module.exports = deleteEvent