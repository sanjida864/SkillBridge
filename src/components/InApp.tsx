"use client";
import { useEffect, useState } from "react";

/** Messenger, Facebook and Instagram browsers often cannot pick files. */
export default function InApp() {
  const [inApp, setInApp] = useState(false);
  useEffect(() => setInApp(/FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(navigator.userAgent)), []);
  return inApp ? <p role="alert" className="card !border-amber-500 !bg-amber-50 font-semibold">ফোনে CV upload করতে ⋯ চেপে “Open in Chrome” বেছে নিন, তারপর আবার login করুন।</p> : null;
}
