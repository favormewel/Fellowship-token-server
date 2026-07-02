# Words Of Wisdom — Live Fellowship Token Server

This is the small server that lets your Blogger "Live Fellowship" page
connect people into a real-time voice/video call, powered by LiveKit.

It does ONE job: safely hand out short-lived access tokens. Your real
LiveKit API secret lives only here, as environment variables — never
in the Blogger page, never in a browser, never in chat.

## 1. Rotate your LiveKit keys (if you haven't already)

If you ever pasted your API secret anywhere insecure (chat, email, etc.),
go to your LiveKit Cloud project → Settings → API Keys → regenerate.
Use the NEW key/secret below.

## 2. Deploy to Render (free tier)

1. Go to https://render.com and sign in (GitHub login is easiest).
2. Push this folder to a new GitHub repo (or use Render's "Deploy without Git"
   option if offered — otherwise create a repo named e.g. `fellowship-token-server`
   and push these files to it).
3. In Render: New → Web Service → connect your repo.
4. Settings:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. Under "Environment," add these three variables:
   - `LIVEKIT_URL` = `wss://glorious-fellowship-2n3zec2f.livekit.cloud`
   - `LIVEKIT_API_KEY` = (your rotated API key)
   - `LIVEKIT_API_SECRET` = (your rotated API secret)
6. Click "Create Web Service." Render will build and deploy it.
7. Once live, Render gives you a URL like:
   `https://fellowship-token-server.onrender.com`

Test it works by visiting that URL in a browser — you should see:
"Words Of Wisdom Live Fellowship token server is running."

## 3. What's next

Once this is deployed and you give me the Render URL, I'll build the
frontend call page (join screen, video grid, mute/camera buttons) that
calls `POST https://your-render-url.onrender.com/token` to get a token,
then connects to LiveKit and joins the `live-fellowship` room — all
embedded directly in your Blogger `live-fellowship.html` page, no
redirect, no new tab.

## Notes

- Free Render web services "spin down" after periods of inactivity and
  take ~30-50 seconds to wake up on the next request. For a scheduled
  fellowship time, this is a minor delay the first person to join might
  notice — nothing breaks, it just takes a moment to wake up.
- The room name is fixed as `live-fellowship` — everyone who requests a
  token joins the same recurring room, matching your one ongoing
  fellowship meeting.
