# RSVP → Google Sheet

1. Create a new Google Sheet (e.g. "Mai & Quang RSVPs").
2. In the sheet: **Extensions → Apps Script**. Delete the sample code, paste [Code.gs](Code.gs), save.
3. **Deploy → New deployment** → type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Authorize when asked (Google warns it's an unverified app; it's your own script: Advanced → Go to project).
5. Copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`) into
   [`public/js/config.js`](../public/js/config.js):

   ```js
   window.RSVP_ENDPOINT = 'https://script.google.com/macros/s/XXXX/exec';
   ```
6. Commit and push; GitHub Pages redeploys automatically.

Responses appear in the **RSVPs** tab with the guest's side (bride/groom) and audience (friends/parents).

If you edit `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.


## Updated form and deployment
The website pre-fills the editable guest name from `?to=`, hides party size when declining, and accepts an optional message (up to 1000 characters). Side (`v=b/g`) and audience (`a=p` for parents, otherwise friends) are saved automatically.

The spreadsheet stays private; only the Apps Script web-app endpoint is public. Keep the endpoint in config.js; do not add spreadsheet credentials or service-account keys to the site.

The RSVP sheet columns are Created at, Name, Attendance, Guests, Side, Audience, ID, Message. Existing rows are preserved, ID remains in column 7, and Message is added in column 8. Repeated requests with the same ID are acknowledged without adding a second row. Editing form values creates a new submission ID; this is retry protection, not guest identity matching.

After updating Code.gs, deploy a **New version** of the web app and test with a real submission from the published website. Confirm a row appears, including side, audience and message. Test both attendance choices and VI/EN. Browser requests use text/plain and require a readable JSON response containing `{"ok":true}`; never use no-cors or show success without this acknowledgement. A timeout preserves inputs and reuses the request ID when retried unchanged.

Until RSVP_ENDPOINT is configured, the form explains that RSVP is not connected and asks the guest to contact Mai or Quang. Publishing this PR alone does not connect a Google account or create a Sheet.
