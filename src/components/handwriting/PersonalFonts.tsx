"use client";

import { useState, type FormEvent } from "react";
import { cloudEnabled, type PersonalProfile, type usePersonalProfiles } from "@/lib/handwriting/usePersonalProfiles";
import { MAX_FONT_BYTES, prepareProfile } from "@/lib/handwriting/fonts";

interface Props {
  store: ReturnType<typeof usePersonalProfiles>;
  fontId: string;
  futureFontId: string | null;
  onUseForFuture: (entry: PersonalProfile | null) => Promise<void>;
  onSelect: (id: string) => void;
  onCreate?: (privately: boolean) => void;
}

export function PersonalFonts({ store, fontId, futureFontId, onUseForFuture, onSelect, onCreate }: Props) {
  const [name, setName] = useState("");
  const [file, setFile] = useState<File>();
  const [consent, setConsent] = useState(false);
  const [privately, setPrivately] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);

  async function run(operation: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try { await operation(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Something went wrong. Try again."); }
    finally { setBusy(false); }
  }

  function importFont(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || !consent) return;
    const form = event.currentTarget;
    void run(async () => {
      if (file.size > MAX_FONT_BYTES) throw new Error("Choose a TTF or OTF font under 5 MB.");
      const { profile } = await prepareProfile(name, await file.arrayBuffer());
      await store.save(profile, privately && Boolean(store.user));
      onSelect(profile.id);
      form.reset();
      setFile(undefined);
      setName("");
      setMessage("Personal font saved.");
    });
  }

  return (
    <section className="nx-personal">
      <h3>Handwriting library</h3>
      <p className="nx-hint">{store.libraryAvailable ? "Saved fonts are kept in the handwriting database. Choose which one to use for future answers."
        : store.libraryReady ? "Sign in to a configured private font account to save on this deployment."
          : "Loading your handwriting library..."}</p>
      {store.profiles.length > 0 && <ul className="nx-profile-list">
        {store.profiles.map((entry) => {
          const { id, name } = entry.profile;
          return <li key={id}>
            <button className="nx-profile-select" type="button" aria-pressed={fontId === id} onClick={() => onSelect(id)}>
              {name}<small>{futureFontId === id ? "Active for future answers" :
                entry.source === "cloud" ? "Private account" : entry.source === "database" ? "Saved in database" : "Browser copy"}</small>
            </button>
            {confirmId === id ? <div className="nx-actions">
              <button type="button" className="nx-secondary" disabled={busy} onClick={() => void run(async () => {
                if (futureFontId === id) await onUseForFuture(null);
                await store.remove(entry);
                if (fontId === id) onSelect("caveat");
                setConfirmId("");
                setMessage("Personal font deleted.");
              })}>Confirm delete</button>
              <button type="button" className="nx-secondary" onClick={() => setConfirmId("")}>Cancel</button>
            </div> : <div className="nx-actions nx-profile-actions">
              <button type="button" className="nx-secondary" aria-label={futureFontId === id ? `Stop using ${name} for future answers` : `Use ${name} for future answers`}
                disabled={busy || !store.libraryReady} onClick={() => void run(async () => {
                  await onUseForFuture(futureFontId === id ? null : entry);
                  setMessage(futureFontId === id ? "Personal handwriting turned off for future answers." : "Your handwriting is active for new answers.");
                })}>{futureFontId === id ? "Turn off" : "Use for future answers"}</button>
              <button type="button" className="nx-secondary" aria-label={`Delete ${name}`} disabled={busy} onClick={() => setConfirmId(id)}>Delete</button>
            </div>}
          </li>;
        })}
      </ul>}
      {store.user && <label className="nx-check"><input type="checkbox" checked={privately} onChange={(event) => setPrivately(event.target.checked)} />Save new fonts to my private account</label>}
      {onCreate && <button type="button" className="nx-primary" onClick={() => onCreate(privately && Boolean(store.user))}>Create from handwriting</button>}
      <details>
        <summary>Import a TTF or OTF</summary>
        <form className="nx-form" onSubmit={importFont}>
          <label>Profile name<input type="text" value={name} maxLength={80} onChange={(event) => setName(event.target.value)} required /></label>
          <label>Font file<input type="file" accept=".otf,.ttf,font/otf,font/ttf" onChange={(event) => {
            const next = event.target.files?.[0];
            setFile(next);
            if (next && !name) setName(next.name.replace(/\.(ttf|otf)$/i, "").slice(0, 80));
          }} required /></label>
          <label className="nx-check"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />I consent to processing this font and have permission to use it.</label>
          <button className="nx-secondary" disabled={busy || !consent || !file} type="submit">Import personal font</button>
        </form>
      </details>
      {cloudEnabled && <details>
        <summary>Private font account</summary>
        {store.user ? <div className="nx-form">
          <p>{store.user.email}</p>
          <button type="button" className="nx-secondary" disabled={busy} onClick={() => void run(async () => {
            const { handwritingCloud } = await import("@/lib/handwriting/cloudProfiles");
            const { error } = await handwritingCloud().auth.signOut({ scope: "local" });
            if (error) throw error;
            setCodeSent(false);
            setMessage("Signed out of private font storage.");
          })}>Sign out</button>
        </div> : <form className="nx-form" onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            const { handwritingCloud } = await import("@/lib/handwriting/cloudProfiles");
            const auth = handwritingCloud().auth;
            if (!codeSent) {
              const { error } = await auth.signInWithOtp({ email: email.trim() });
              if (error) throw error;
              setCodeSent(true);
              setMessage("Check your email for the sign-in code.");
            } else {
              const { error } = await auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
              if (error) throw error;
              setCode("");
              setCodeSent(false);
              setMessage("Signed in to private font storage.");
            }
          });
        }}>
          <label>Email<input type="email" autoComplete="email" value={email} readOnly={codeSent} onChange={(event) => setEmail(event.target.value)} required /></label>
          {codeSent && <label>Sign-in code<input type="text" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} required /></label>}
          <div className="nx-actions">
            <button className="nx-secondary" type="submit" disabled={busy}>{codeSent ? "Verify code" : "Send sign-in code"}</button>
            {codeSent && <button className="nx-secondary" type="button" onClick={() => { setCodeSent(false); setCode(""); }}>Change email</button>}
          </div>
        </form>}
      </details>}
      {store.fontLoading && <p role="status">Loading personal font...</p>}
      {(message || store.fontError || store.error) && <p role="status">{message || store.fontError || store.error}</p>}
    </section>
  );
}
