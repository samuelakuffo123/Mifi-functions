import { useEffect, useMemo, useState } from "react";
import { Send, Delete, Trash2, Save, Clock, AlertTriangle, Info } from "lucide-react";
import { PageHeader, Panel, StatusBadge, EmptyState } from "../components/ui";
import type { OperatorProfile, SavedCommand, USSDResponse } from "@shared/types";

const KEYS = ["1","2","3","4","5","6","7","8","9","*","0","#"];

type HistoryItem = { id: string; code: string; response: string; createdAt: string; deviceId?: string; status?: string };

export default function Ussd() {
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<USSDResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [saved, setSaved] = useState<SavedCommand[]>([]);
  const [operators, setOperators] = useState<OperatorProfile[]>([]);
  const [saveLabel, setSaveLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmDanger, setConfirmDanger] = useState<string | null>(null);

  const load = async () => {
    try {
      const [h, s, ops] = await Promise.all([
        window.mifi.ussd.history(50),
        window.mifi.ussd.listSaved(),
        window.mifi.operators.list()
      ]);
      setHistory(h);
      setSaved(s);
      setOperators(ops);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  useEffect(() => { void load(); }, []);

  const append = (ch: string) => setCode((v) => (v + ch).slice(0, 64));
  const backspace = () => setCode((v) => v.slice(0, -1));
  const clear = () => { setCode(""); setConfirmDanger(null); };

  const looksSensitive = useMemo(() => {
    // Heuristic: purchase/transfer-like flows often include multiple * segments beyond simple balance checks.
    const starCount = (code.match(/\*/g) || []).length;
    return starCount >= 3 || /transfer|buy|purchase/i.test(code);
  }, [code]);

  const doSend = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    if (looksSensitive && confirmDanger !== trimmed) {
      setConfirmDanger(trimmed);
      return;
    }
    setConfirmDanger(null);
    setSending(true);
    setError(null);
    try {
      const res = await window.mifi.ussd.send({ code: trimmed });
      setResponse(res);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };

  const onSave = async () => {
    if (!saveLabel.trim() || !code.trim()) return;
    try {
      await window.mifi.ussd.saveCommand({ label: saveLabel.trim(), code: code.trim() });
      setSaveLabel("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const onDeleteSaved = async (id: string) => {
    await window.mifi.ussd.deleteSaved(id);
    await load();
  };

  return (
    <div>
      <PageHeader
        title="USSD Keypad"
        description="Enter and send USSD codes through a supported, connected MiFi device. MiFi Connect does not simulate operator responses."
      />

      {error && <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-800 text-sm">{error}</div>}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Panel className="p-5 xl:col-span-1">
          <h2 className="text-base font-semibold mb-3">Keypad</h2>

          <label className="label" htmlFor="ussd-input">USSD code</label>
          <div className="flex gap-2 mb-3">
            <input
              id="ussd-input"
              className="input font-mono text-base"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. *138#"
              maxLength={64}
              autoComplete="off"
            />
            <button className="btn" onClick={backspace} aria-label="Backspace"><Delete className="w-4 h-4" /></button>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-3">
            {KEYS.map((k) => (
              <button key={k} className="btn justify-center py-3 text-lg font-medium" onClick={() => append(k)} aria-label={`Key ${k}`}>
                {k}
              </button>
            ))}
          </div>

          <div className="flex gap-2 mb-4">
            <button className="btn flex-1 justify-center" onClick={clear}>Clear</button>
            <button className="btn btn-primary flex-1 justify-center" onClick={doSend} disabled={sending || !code.trim()}>
              <Send className="w-4 h-4" />{sending ? "Sending..." : "Send"}
            </button>
          </div>

          {confirmDanger === code.trim() && code.trim() && (
            <div className="mb-4 p-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-sm">
              <div className="flex gap-2 items-start">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <div className="font-medium">Confirm before sending</div>
                  <p className="mt-1 text-xs">This code may trigger a purchase, transfer, or account change. Only continue if you trust the code and have a supported device connected.</p>
                  <div className="mt-2 flex gap-2">
                    <button className="btn btn-primary text-xs" onClick={doSend}>Send anyway</button>
                    <button className="btn text-xs" onClick={() => setConfirmDanger(null)}>Cancel</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-[var(--border)] pt-4">
            <label className="label" htmlFor="save-label">Save current code</label>
            <div className="flex gap-2">
              <input id="save-label" className="input" placeholder="Label (e.g. MTN balance)" value={saveLabel} onChange={(e) => setSaveLabel(e.target.value)} maxLength={80} />
              <button className="btn" onClick={onSave} disabled={!saveLabel.trim() || !code.trim()}><Save className="w-4 h-4" /></button>
            </div>
          </div>
        </Panel>

        <Panel className="p-5 xl:col-span-2">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h2 className="text-base font-semibold">Session response</h2>
            {response && (
              <StatusBadge status={response.success ? "success" : "warning"} label={response.success ? "Response received" : (response.errorCode ?? "Not sent")} />
            )}
          </div>

          {!response && (
            <div className="p-4 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--muted)]">
              No USSD session yet. Enter a code and press Send. The app will only send it through a verified device adapter.
            </div>
          )}

          {response && (
            <div className={`p-4 rounded-lg border text-sm ${response.success ? "bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-200" : "bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-200"}`}>
              <div className="font-medium mb-1">{response.success ? "USSD response" : "Action not completed"}</div>
              <p className="whitespace-pre-wrap">{response.message}</p>
              {response.raw && <pre className="mt-3 text-xs whitespace-pre-wrap opacity-80">{response.raw}</pre>}
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><Clock className="w-4 h-4" />Recent commands</h3>
              {history.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No USSD history yet.</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-auto pr-1">
                  {history.map((h) => (
                    <button key={h.id} className="w-full text-left p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)]" onClick={() => setCode(h.code)}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm">{h.code}</span>
                        <span className="text-xs text-[var(--muted)]">{new Date(h.createdAt).toLocaleString()}</span>
                      </div>
                      <div className="text-xs text-[var(--muted)] mt-1 line-clamp-2">{h.response}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Saved commands</h3>
              {saved.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No saved commands. Save a code you use often.</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-auto pr-1">
                  {saved.map((s) => (
                    <div key={s.id} className="flex items-center gap-2 p-3 rounded-lg border border-[var(--border)]">
                      <button className="flex-1 text-left" onClick={() => setCode(s.code)}>
                        <div className="text-sm font-medium">{s.label}</div>
                        <div className="text-xs font-mono text-[var(--muted)]">{s.code}</div>
                      </button>
                      <button className="btn text-xs px-2" onClick={() => onDeleteSaved(s.id)} aria-label={`Delete ${s.label}`}><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Panel>
      </div>

      <Panel className="p-5 mt-6">
        <div className="flex items-start gap-2 mb-3">
          <Info className="w-4 h-4 mt-0.5 text-[var(--muted)]" />
          <div>
            <h2 className="text-base font-semibold">Operator presets (Ghana)</h2>
            <p className="text-sm text-[var(--muted)]">Presets are provided for convenience and are <strong>not auto-verified</strong>. USSD menus change; confirm with your operator before relying on a code.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {operators.map((op) => (
            <div key={op.id} className="border border-[var(--border)] rounded-lg p-4">
              <div className="font-medium text-sm mb-2">{op.name}</div>
              <div className="space-y-2">
                {op.presets.map((p) => (
                  <button key={p.id} className="w-full text-left p-2 rounded border border-[var(--border)] hover:bg-[var(--surface-2)]" onClick={() => setCode(p.code)}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm">{p.label}</span>
                      <span className="font-mono text-xs text-[var(--muted)]">{p.code}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <StatusBadge status={p.verified ? "supported" : "untested"} label={p.verified ? "Verified" : "Unverified preset"} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
