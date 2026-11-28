// Servidor de salas de Elemental Front: cada sala reparte la presencia de cada jugador a los demas.
import { DurableObject } from "cloudflare:workers";

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (req.headers.get("Upgrade") !== "websocket") return new Response("solo websocket", { status: 426 });
    const peer = (url.searchParams.get("peer") || "").slice(0, 24);
    const cap = Math.min(3, Math.max(2, +url.searchParams.get("cap") || 3));
    if (!peer) return new Response("falta peer", { status: 400 });
    const abiertos = this.ctx.getWebSockets().filter(w => (w.deserializeAttachment() || {}).peer !== peer);
    const pair = new WebSocketPair();
    const [cli, srv] = Object.values(pair);
    this.ctx.acceptWebSocket(srv);
    if (abiertos.length >= cap) {
      srv.serializeAttachment({ peer, full: 1 });
      srv.send(JSON.stringify({ full: 1 }));
      srv.close(4001, "sala llena");
      return new Response(null, { status: 101, webSocket: cli });
    }
    // si el mismo jugador vuelve a entrar, se cierra su conexion vieja
    for (const w of this.ctx.getWebSockets()) {
      const a = w.deserializeAttachment() || {};
      if (a.peer === peer && w !== srv) { try { w.close(4000, "reconexion"); } catch (e) {} }
    }
    srv.serializeAttachment({ peer, p: null });
    for (const w of abiertos) {
      const a = w.deserializeAttachment() || {};
      if (a.p) srv.send(JSON.stringify({ peer: a.peer, p: a.p }));
    }
    return new Response(null, { status: 101, webSocket: cli });
  }
  async webSocketMessage(ws, msg) {
    let m;
    try { m = JSON.parse(msg); } catch (e) { return; }
    const a = ws.deserializeAttachment() || {};
    if (!a.peer || a.full) return;
    if (m && m.p && typeof m.p === "object") {
      a.p = m.p;
      ws.serializeAttachment(a);
      const out = JSON.stringify({ peer: a.peer, p: m.p });
      for (const w of this.ctx.getWebSockets()) if (w !== ws) { try { w.send(out); } catch (e) {} }
    }
  }
  async webSocketClose(ws) { this.salio(ws); }
  async webSocketError(ws) { this.salio(ws); }
  salio(ws) {
    const a = ws.deserializeAttachment() || {};
    if (!a.peer || a.full) return;
    const out = JSON.stringify({ peer: a.peer, gone: 1 });
    for (const w of this.ctx.getWebSockets()) if (w !== ws) { try { w.send(out); } catch (e) {} }
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/sala\/([a-z0-9]{1,24})$/);
    if (!m) return new Response("Elemental Front", { headers: { "content-type": "text/plain; charset=utf-8" } });
    const id = env.SALA.idFromName(m[1]);
    return env.SALA.get(id).fetch(req);
  }
};
