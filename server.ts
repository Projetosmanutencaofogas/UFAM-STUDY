import express from "express";
import { createServer as createViteServer } from "vite";
import { google } from "googleapis";
import session from "express-session";
import cookieParser from "cookie-parser";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());
  
  app.use(session({
    secret: process.env.SESSION_SECRET || 'super-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: true,
      sameSite: 'none',
      httpOnly: true,
    }
  }));

  const getRedirectUri = (req: express.Request) => {
    // Determine the origin from the request or use the APP_URL
    let origin = process.env.APP_URL;
    if (!origin) {
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      const protocol = req.headers['x-forwarded-proto'] || 'https';
      origin = `${protocol}://${host}`;
    }
    // Remove trailing slash if present
    origin = origin.replace(/\/$/, '');
    return `${origin}/api/auth/callback`;
  };

  const getOAuth2Client = (redirectUri: string) => {
    return new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );
  };

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/auth/url", (req, res) => {
    try {
      if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        return res.status(400).json({ error: "Credenciais do Google OAuth não configuradas. Por favor, adicione GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET nas variáveis de ambiente (Secrets)." });
      }

      const redirectUri = getRedirectUri(req);
      const oauth2Client = getOAuth2Client(redirectUri);

      const scopes = [
        'https://www.googleapis.com/auth/calendar.events'
      ];

      const url = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: scopes,
        prompt: 'consent'
      });

      res.json({ url });
    } catch (error) {
      console.error("Error generating auth URL:", error);
      res.status(500).json({ error: "Failed to generate auth URL" });
    }
  });

  app.get("/api/auth/callback", async (req, res) => {
    try {
      const { code } = req.query;
      if (!code || typeof code !== 'string') {
        return res.status(400).send("Missing authorization code");
      }

      const redirectUri = getRedirectUri(req);
      const oauth2Client = getOAuth2Client(redirectUri);
      
      const { tokens } = await oauth2Client.getToken(code);
      
      // Store tokens in session
      (req.session as any).tokens = tokens;

      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Autenticação concluída. Esta janela será fechada automaticamente.</p>
          </body>
        </html>
      `);
    } catch (error) {
      console.error("OAuth callback error:", error);
      res.status(500).send("Authentication failed");
    }
  });

  app.get("/api/auth/status", (req, res) => {
    const tokens = (req.session as any).tokens;
    res.json({ authenticated: !!tokens });
  });

  app.post("/api/calendar/sync", async (req, res) => {
    try {
      const tokens = (req.session as any).tokens;
      if (!tokens) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { schedule } = req.body;
      if (!schedule || !Array.isArray(schedule)) {
        return res.status(400).json({ error: "Invalid schedule data" });
      }

      const oauth2Client = new google.auth.OAuth2();
      oauth2Client.setCredentials(tokens);

      const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

      // Create events for the next 7 days based on the schedule
      const today = new Date();
      let eventsCreated = 0;

      for (let i = 0; i < 7; i++) {
        const currentDate = new Date(today);
        currentDate.setDate(today.getDate() + i);
        const dayOfWeek = currentDate.getDay();

        const daySchedule = schedule.filter(s => s.days.includes(dayOfWeek));

        for (const item of daySchedule) {
          const [startH, startM] = item.start.split(':').map(Number);
          const [endH, endM] = item.end.split(':').map(Number);

          const startTime = new Date(currentDate);
          startTime.setHours(startH, startM, 0, 0);

          const endTime = new Date(currentDate);
          endTime.setHours(endH, endM, 0, 0);

          await calendar.events.insert({
            calendarId: 'primary',
            requestBody: {
              summary: item.title,
              description: item.desc,
              start: {
                dateTime: startTime.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              },
              end: {
                dateTime: endTime.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              },
            },
          });
          eventsCreated++;
        }
      }

      res.json({ success: true, eventsCreated });
    } catch (error) {
      console.error("Error syncing to calendar:", error);
      res.status(500).json({ error: "Failed to sync to calendar" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static('dist'));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
