"use client";

import Link from "next/link";
import { useState } from "react";
import { savePushSubscription, unwatchProduct, watchProduct, type BrowserSubscription } from "@/lib/alert-actions";

const VAPID_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

const buttonClass =
  "rounded-[6px] border border-line bg-card px-[18px] py-3 font-semibold hover:border-mute disabled:opacity-60";

/** The browser wants the public key as bytes, not the text form. */
function keyBytes(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

/**
 * Makes sure this device can get notifications (asking the first time), the same way as the
 * Wishlist page's switch. Returns a message to show when it can't.
 */
async function readyThisDevice(): Promise<string | null> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    return /iPhone|iPad|iPod/.test(navigator.userAgent)
      ? "On iPhone, first add Cometcart to your Home Screen (Share, then Add to Home Screen) and open it from there."
      : "This browser can’t show notifications. Try Chrome, Safari or Firefox.";
  }
  if (Notification.permission === "denied")
    return "Notifications are blocked for Cometcart. Allow them in your browser or phone settings, then try again.";
  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  if (await registration.pushManager.getSubscription()) return null;
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "Allow notifications to get price-drop alerts.";
  const ready = await navigator.serviceWorker.ready;
  const sub = await ready.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_KEY!) });
  const saved = await savePushSubscription(sub.toJSON() as BrowserSubscription);
  if ("error" in saved) {
    await sub.unsubscribe();
    return saved.error;
  }
  return null;
}

/** "🔔 Alert me if the price drops" on a product page: alerts for any product, saved or not. */
export function PriceWatchButton({ productId, signedIn, watching }: { productId: string; signedIn: boolean; watching: boolean }) {
  const [on, setOn] = useState(watching);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // Notifications aren't set up for this copy of the site (e.g. previews).
  if (!VAPID_KEY) return null;

  if (!signedIn)
    return (
      <Link href={`/sign-in?next=${encodeURIComponent(`/product/${productId}`)}`} className={`${buttonClass} text-center`}>
        🔔 Alert me if the price drops
      </Link>
    );

  async function toggle() {
    setBusy(true);
    setMessage("");
    try {
      if (on) {
        const result = await unwatchProduct(productId);
        if ("error" in result) setMessage(result.error);
        else setOn(false);
        return;
      }
      const problem = await readyThisDevice();
      if (problem) {
        setMessage(problem);
        return;
      }
      const result = await watchProduct(productId);
      if ("error" in result) setMessage(result.error);
      else {
        setOn(true);
        setMessage("Done. You’ll get a notification if this gets cheaper.");
      }
    } catch {
      setMessage("Couldn’t switch price alerts on in this browser. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={on} className={buttonClass}>
        {busy ? "One moment…" : on ? "🔔 Price alerts on" : "🔔 Alert me if the price drops"}
      </button>
      {message && (
        <p role="status" className="basis-full text-sm text-mute">
          {message}
        </p>
      )}
    </>
  );
}
