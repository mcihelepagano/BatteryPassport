import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect } from "react";

export default function QrScanner({ onScan }) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 5, qrbox: 200 },
      false
    );

    scanner.render(
      (decoded) => {
        const id = decoded.trim();
        if (id.startsWith("BAT-")) {
          onScan(id);
        }
      },
      (err) => {}
    );

    return () => scanner.clear();
  }, []);

  return (
    <div>
      <div id="qr-reader" style={{ width: "100%" }}></div>
    </div>
  );
}
