"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface BluetoothDevice {
  id: string;
  name?: string;
}

interface NavigatorWithBluetooth extends Navigator {
  bluetooth: {
    requestDevice(options?: { acceptAllDevices?: boolean; optionalServices?: string[] }): Promise<BluetoothDevice>;
  };
}

export default function NewDeviceModal({ onClose }: { onClose: () => void }) {
  const [protocol, setProtocol] = useState("WIFI");
  const [name, setName] = useState("");
  const [city, setCity] = useState("São Paulo");
  const [scanStatus, setScanStatus] = useState<"IDLE" | "SCANNING" | "DETECTED">("IDLE");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleScan = async () => {
    setScanStatus("SCANNING");

    if (protocol === "BLUETOOTH") {
      try {
        const nav = navigator as unknown as NavigatorWithBluetooth;
        const device = await nav.bluetooth.requestDevice({ acceptAllDevices: true });
        setName(device.name || "Dispositivo Bluetooth");
        setScanStatus("DETECTED");
      } catch {
        alert("Varredura Bluetooth cancelada.");
        setScanStatus("IDLE");
      }
    } else {
      // Para WiFi/Zigbee: simula detecção automática
      setTimeout(() => {
        setName(`Estação ${protocol} - ${city}`);
        setScanStatus("DETECTED");
      }, 1500);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, protocol, city }),
    });

    setLoading(false);
    if (res.ok) {
      router.refresh();
      onClose();
    } else {
      alert("Erro ao cadastrar estação.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ background: "#000000aa" }}>
      <div
        className="w-full max-w-md rounded-2xl p-6 shadow-2xl"
        style={{ background: "#0f1c2e", border: "1px solid #1e3050" }}
      >
        <h2 className="font-display font-bold text-xl mb-5 flex items-center gap-2" style={{ color: "#e2e8f0" }}>
          <span>📡</span> Nova Estação de Monitoramento
        </h2>

        {scanStatus === "IDLE" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider mb-1.5" style={{ color: "#4a6080" }}>
                Cidade / Local da Obra
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ex: São Paulo, Campinas..."
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{
                  background: "#142035",
                  border: "1px solid #1e3050",
                  color: "#e2e8f0",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider mb-1.5" style={{ color: "#4a6080" }}>
                Protocolo de Comunicação
              </label>
              <select
                value={protocol}
                onChange={(e) => setProtocol(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                style={{ background: "#142035", border: "1px solid #1e3050", color: "#e2e8f0" }}
              >
                <option value="WIFI">Wi-Fi (ESP-32 / Arduino)</option>
                <option value="ZIGBEE">Zigbee (Rede Mesh)</option>
                <option value="BLUETOOTH">Bluetooth (Pareamento)</option>
              </select>
            </div>

            <button
              onClick={handleScan}
              className="w-full py-3 rounded-lg font-display font-bold uppercase tracking-wider text-sm transition-all"
              style={{ background: "#f59e0b", color: "#08111e" }}
            >
              Detectar Estação
            </button>
          </div>
        )}

        {scanStatus === "SCANNING" && (
          <div className="py-10 flex flex-col items-center gap-4">
            <div
              className="w-14 h-14 rounded-full border-4 border-t-transparent animate-spin"
              style={{ borderColor: "#1e3050", borderTopColor: "#f59e0b" }}
            />
            <p className="font-display font-bold" style={{ color: "#f59e0b" }}>
              Procurando sinal {protocol}...
            </p>
            <p className="text-xs text-center" style={{ color: "#4a6080" }}>
              Certifique-se de que o dispositivo está ligado e próximo
            </p>
          </div>
        )}

        {scanStatus === "DETECTED" && (
          <form onSubmit={handleSave} className="space-y-4">
            <div
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm"
              style={{ background: "#10b98115", border: "1px solid #10b98130", color: "#10b981" }}
            >
              <span>✅</span>
              <span className="font-display font-bold">Dispositivo detectado com sucesso!</span>
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider mb-1.5" style={{ color: "#4a6080" }}>
                Nome da Estação
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Sensor Térreo - Bloco A"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                style={{ background: "#142035", border: "1px solid #1e3050", color: "#e2e8f0" }}
              />
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider mb-1.5" style={{ color: "#4a6080" }}>
                Cidade
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                style={{ background: "#142035", border: "1px solid #1e3050", color: "#e2e8f0" }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-display font-bold uppercase tracking-wider text-sm transition-all"
              style={{ background: "#f59e0b", color: "#08111e", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Registrando..." : "Integrar ao Sistema"}
            </button>
          </form>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full py-2 text-sm transition-all"
          style={{ color: "#4a6080" }}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
