/*
 * Stand-in for EmailJS's REST API, started by playwright.config.ts as a
 * second webServer. The contact server action is pointed here through
 * EMAILJS_ENDPOINT, so the e2e suite runs the real send path with no network
 * and no mail.
 *
 *   POST /api/v1.0/email/send   records the JSON body; 400s if the message
 *                               contains "[fail]", to exercise error handling
 *   GET  /__requests            every recorded body, as JSON
 *   GET  /__health              readiness probe for Playwright
 *
 * Tests run in parallel against one instance, so they find their own request
 * by a unique token in the message rather than reading "the last one".
 */
import { createServer } from "node:http";

const port = Number(process.env.MOCK_EMAILJS_PORT ?? 3101);
const received = [];

const send = (res, status, body, type = "text/plain") => {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
};

createServer((req, res) => {
  if (req.method === "GET" && req.url === "/__health") return send(res, 200, "ok");
  if (req.method === "GET" && req.url === "/__requests") {
    return send(res, 200, JSON.stringify(received), "application/json");
  }
  if (req.method === "POST" && req.url === "/api/v1.0/email/send") {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return send(res, 400, "Invalid JSON");
      }
      received.push(body);
      if (String(body?.template_params?.message ?? "").includes("[fail]")) {
        return send(res, 400, "Mock failure requested");
      }
      send(res, 200, "OK");
    });
    return;
  }
  send(res, 404, "Not found");
}).listen(port, "127.0.0.1", () => console.log(`mock EmailJS listening on ${port}`));
