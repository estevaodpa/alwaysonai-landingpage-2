"use client";

// Atribuição de tráfego pago, capturada UMA vez na entrada do visitante.
// Depois disso, as UTMs ficam em sessionStorage e não se perdem se a URL mudar.
// O visitor_id é o mesmo para o botão flutuante e para o diagnóstico — é o que
// evita registros duplicados no n8n/Sheets (upsert por lead_id).

const UTM_KEY = "alwayson_utm";
const VISITOR_KEY = "alwayson_visitor_id";

type Ordem = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  fbclid: string;
  gclid: string;
  query_completa: string;
};

function makeVisitorId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().slice(0, 10);
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Chamado no carregamento do client: guarda UTMs e visitor_id uma vez por sessão. */
export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    if (!sessionStorage.getItem(UTM_KEY)) {
      sessionStorage.setItem(UTM_KEY, window.location.search || "");
    }
    if (!sessionStorage.getItem(VISITOR_KEY)) {
      sessionStorage.setItem(VISITOR_KEY, makeVisitorId());
    }
  } catch {
    // sessionStorage bloqueado: segue sem atribuição, sem quebrar o site.
  }
}

/** UTMs capturadas na entrada (não na URL atual). */
export function getStoredUtmParams(): Ordem {
  let query = "";
  try {
    query = sessionStorage.getItem(UTM_KEY) ?? "";
  } catch {
    query = typeof window !== "undefined" ? window.location.search : "";
  }
  const p = new URLSearchParams(query);
  return {
    utm_source: p.get("utm_source") ?? "",
    utm_medium: p.get("utm_medium") ?? "",
    utm_campaign: p.get("utm_campaign") ?? "",
    utm_content: p.get("utm_content") ?? "",
    utm_term: p.get("utm_term") ?? "",
    fbclid: p.get("fbclid") ?? "",
    gclid: p.get("gclid") ?? "",
    query_completa: query,
  };
}

/** visitor_id estável da sessão (mesmo para flutuante e diagnóstico). */
export function getVisitorId(): string {
  if (typeof window === "undefined") return makeVisitorId();
  try {
    let id = sessionStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = makeVisitorId();
      sessionStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return makeVisitorId();
  }
}
