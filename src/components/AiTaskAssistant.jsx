import { useState } from "react";

const BACKEND_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:3000";

function AiTaskAssistant({ onApplyDraft }) {
  const [token, setToken] = useState(
    () => localStorage.getItem("ai_access_token") || ""
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiNotice, setAiNotice] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setAiError("");
    setIsLoggingIn(true);
    try {
      const response = await fetch(`${BACKEND_BASE_URL}/ai/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Gagal login ke backend.");
      }

      localStorage.setItem("ai_access_token", result.access_token);
      setToken(result.access_token);
      setAiNotice("Sesi aktif! Sekarang kamu bisa membuat draf tugas dengan AI.");
    } catch (error) {
      setAiError(error.message || "Gagal menghubungi server backend.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ai_access_token");
    setToken("");
    setAiNotice("");
    setAiError("");
  };

  const handleGenerateDraft = async (e) => {
    e.preventDefault();
    setAiError("");
    setAiNotice("");

    if (prompt.trim().length < 5) {
      setAiError("Tuliskan deskripsi tugas minimal 5 karakter.");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch(`${BACKEND_BASE_URL}/ai/parse-task`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ prompt }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg = Array.isArray(result.message)
          ? result.message.join(", ")
          : result.message || `Gagal memproses permintaan AI (HTTP ${response.status}).`;
        throw new Error(msg);
      }

      // HUMAN-IN-THE-LOOP: hanya mengisi form sebagai draf, TIDAK langsung simpan ke database
      onApplyDraft({ ...result.data, _draftTimestamp: Date.now() });
      setAiNotice(
        result.data?.usedFallback
          ? "Draf diisi dengan nilai cadangan aman (fallback). Periksa dan ubah form sebelum menekan tombol simpan."
          : "Draf berhasil diisikan ke form di bawah. Periksa kembali lalu klik tombol simpan untuk menyimpan."
      );
    } catch (error) {
      setAiError(
        error.message || "Terjadi gangguan saat menghubungi backend AI."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="ai-assistant-card">
      <div className="ai-header">
        <div>
          <h3>Asisten AI Pembuat Draf Tugas (Groq)</h3>
          <p className="ai-subtitle">
            Masukkan teks bebas; AI hanya mengisi <strong>draf form</strong> agar kamu bisa memeriksa sebelum menyimpan.
          </p>
        </div>
        {token && (
          <button type="button" className="btn-ai-logout" onClick={handleLogout}>
            Keluar Sesi
          </button>
        )}
      </div>

      {!token ? (
        <form onSubmit={handleLogin} className="ai-login-form">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
          />
          <button type="submit" className="btn-ai" disabled={isLoggingIn}>
            {isLoggingIn ? "Masuk..." : "Aktifkan Sesi AI"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleGenerateDraft} className="ai-form">
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='Contoh: "Besok deadline laporan praktikum PPW bab 13 integrasi AI, kumpul PDF dan link GitHub di LMS"'
            disabled={isGenerating}
          />
          <button type="submit" className="btn-ai" disabled={isGenerating}>
            {isGenerating ? "Memproses dengan Groq AI..." : "Buat Draf ke Form"}
          </button>
        </form>
      )}

      {aiError && <div className="ai-alert error">{aiError}</div>}
      {aiNotice && <div className="ai-alert info">{aiNotice}</div>}
    </section>
  );
}

export default AiTaskAssistant;