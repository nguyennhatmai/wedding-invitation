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
