// ارتباط سمت سرور با REST API سفارشی وردپرس
const WP_BASE = (
  process.env.WP_API_URL ||
  process.env.NEXT_PUBLIC_WP_URL ||
  "http://localhost:8081/backshop"
).replace(/\/+$/, "");

const REST_BASE =
  process.env.WP_REST_URL || `${WP_BASE}/wp-json/danehland/v1`;

export async function wpRest(path, { method = "GET", body, token, revalidate } = {}) {
  try {
    const response = await fetch(`${REST_BASE}${path}`, {
      method,
      ...(revalidate ? { next: { revalidate } } : { cache: "no-store" }),
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "X-Daneh-Token": token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    // پاسخ REST ممکن است با هشدار PHP شروع شود؛ از اولین { یا [ به بعد JSON است
    const text = await response.text();
    const start = text.search(/[{\[]/);
    let data = {};
    if (start >= 0) {
      try {
        data = JSON.parse(text.slice(start));
      } catch {
        data = {};
      }
    }

    return { ok: response.ok, status: response.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      data: { message: "ارتباط با وردپرس برقرار نشد." },
    };
  }
}

export function wpErrorMessage(result) {
  return result?.data?.message || "خطایی رخ داد. دوباره تلاش کنید.";
}
