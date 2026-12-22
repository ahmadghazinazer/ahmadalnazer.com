# Google Calendar booking

How to connect (or reconnect) the booking function to a Google Calendar.

The portfolio uses a Netlify Function for live bookings. A static upload of dist alone supports only the meeting request form. Local Vite previews do not submit forms.

1. Enable the [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com) in your Google Cloud project. Configure Google Auth Platform for your own account and create a [Desktop app OAuth client](https://console.cloud.google.com/auth/clients). Download its JSON outside the website folder. If the app is in testing, add your account as a test user. External testing tokens may expire after seven days.
2. From Website run the command below with the downloaded file path. Open the printed URL, sign in to the account whose primary calendar you want to use, and review the requested permissions. The helper requests free/busy information and permission to manage events on calendars you own. It saves the credentials in a private file in your home directory.

   ```sh
   node scripts/connect-calendar.mjs "/path/to/client.json"
   ```

3. In Netlify, add the three values from ~/.portfolio-calendar.env as production-only secrets. Keep GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN out of source control, chat, public assets and VITE_ variables. Remove the private file after securely storing the values.
4. The schedule in shared/schedule.js is Sunday through Thursday, 6–8 pm Amman time. The final slot starts at 7:30 pm.

5. Deploy the Website project through a Netlify build using netlify.toml and Node 22. Enable Netlify Forms detection for the existing contact form. Verify /api/calendar returns slots and test a booking with an address you control before promoting the link. Confirm receipt of the invitation and the Meet link. Google Meet creation depends on account support.

Only the primary calendar blocks availability. Slots are 30 minutes, with 24 hours of notice and a two-week window. Visitors see their own local time. The function rechecks conflicts and requests a private event with attendee notifications. Cancel or edit bookings in Google Calendar. Keep in mind that public visitors can enter an email without verifying ownership. Monitor for unwanted invitations and remove GOOGLE_REFRESH_TOKEN and redeploy to disable automatic booking.

References include Google's [desktop authorization](https://developers.google.com/identity/protocols/oauth2/native-app), [free/busy query](https://developers.google.com/workspace/calendar/api/v3/reference/freebusy/query) and [event creation](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert) guides.
