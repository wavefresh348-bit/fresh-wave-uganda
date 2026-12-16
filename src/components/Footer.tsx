import { CONTACTS } from "@/lib/utils";

export default function Footer() {
  return (
    <footer className="bg-green-800 text-white py-6 mt-12">
      <div className="max-w-6xl mx-auto px-4 text-center space-y-1">
        <p className="font-semibold">{CONTACTS.brand}</p>
        <p className="text-sm">
          WhatsApp: {CONTACTS.whatsapp} · Calls: {CONTACTS.phone}
        </p>
        <p className="text-sm">{CONTACTS.email}</p>
        <p className="text-xs text-green-200 mt-2">
          © 2026 Fresh Wave Uganda. All rights reserved.
        </p>
      </div>
    </footer>
  );
}