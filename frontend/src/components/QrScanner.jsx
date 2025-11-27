import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect, useRef } from "react";

const extractBatteryId = (text) => {
  if (!text) return null;
  const match = String(text).match(/BAT-[A-Za-z0-9]+/i);
  return match ? match[0].toUpperCase() : null;
};

export default function QrScanner({ onScan }) {
  const scannerRef = useRef(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (mountedRef.current) return undefined;
    mountedRef.current = true;

    const container = document.getElementById("qr-reader");
    if (container) container.innerHTML = "";

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 5, qrbox: { width: 240, height: 240 } },
      false
    );
    scannerRef.current = scanner;

    scanner.render(
      (decoded) => {
        const id = extractBatteryId(decoded);
        if (id) onScan(id);
      },
      () => {
        // ignore decode errors; scanner will retry
      }
    );

    return () => {
      const el = document.getElementById("qr-reader");
      if (scannerRef.current) {
          scannerRef.current.clear().catch(() => {});
      }
      if (el) el.innerHTML = "";
      scannerRef.current = null;
      mountedRef.current = false;
    };
  }, [onScan]);

  return (
    <div>
      <div id="qr-reader" style={{ width: "100%" }}></div>
    </div>
  );
}
