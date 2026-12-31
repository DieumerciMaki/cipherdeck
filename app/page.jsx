"use client";

import { useEffect, useRef, useState } from "react";
import icons from "../assets/icons.mjs";
import { tools, transform } from "../tools.mjs";
import { bytes } from "../codec.mjs";
import { draw } from "../wave.mjs";
import { reference } from "../reference.mjs";

const groupNames = { 0: "Encoding", 3: "Security", 4: "Utilities" };
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");
const stats = (value) => Array.from(value).length + " chars · " + bytes(value).length + " bytes";
const browsers = ["Chrome", "Firefox", "Safari"];

function Icon({ name }) {
  return <svg width="17" height="17" aria-hidden="true" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
    strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: icons[name] }} />;
}

export default function Workspace() {
  const [current, setCurrent] = useState(0);
  const [drafts, setDrafts] = useState(() => tools.map((tool) => ({ text: tool[3], mode: 0 })));
  const [urlSafe, setUrlSafe] = useState(false);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");
  const [menu, setMenu] = useState(false);
  const [guide, setGuide] = useState(false);
  const [term, setTerm] = useState("");
  const [platform, setPlatform] = useState("desktop");
  const dialog = useRef(null);
  const searchInput = useRef(null);
  const input = useRef(null);
  const output = useRef(null);
  const canvas = useRef(null);
  const [name, glyph, description, example, ...labels] = tools[current];
  const modes = current === 0 ? labels.slice(0, 2) : labels;
  const { text, mode } = drafts[current];
  const group = Object.entries(groupNames).filter(([i]) => Number(i) <= current).at(-1)[1];
  const outputValue = result?.draft === drafts[current] && result?.urlSafe === urlSafe ? result.value : "";
  const errorMessage = result?.draft === drafts[current] && result?.urlSafe === urlSafe ? result.error : "";

  function saveDraft(changes, index = current) {
    setDrafts((previous) => previous.map((draft, i) => i === index ? { ...draft, ...changes } : draft));
    setStatus("");
  }

  function select(index) {
    setCurrent(index);
    setStatus("");
    setMenu(false);
    const hash = "#" + slug(tools[index][0]);
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  }

  function openSearch(referenceMode) {
    setMenu(false);
    setGuide(referenceMode);
    setTerm("");
    if (!dialog.current.open) dialog.current.showModal();
    searchInput.current.focus();
  }

  useEffect(() => {
    function onHash() {
      const index = tools.findIndex(([title]) => "#" + slug(title) === window.location.hash);
      setCurrent(Math.max(index, 0));
      setStatus("");
    }
    function onKeyboard(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch(false);
      }
      if (event.key === "Escape") setMenu(false);
    }
    const target = canvas.current;
    const observer = new ResizeObserver(() => draw(target));
    observer.observe(target);
    onHash();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    document.addEventListener("keydown", onKeyboard);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
      document.removeEventListener("keydown", onKeyboard);
    };
  }, []);

  useEffect(() => { document.title = name + " · Cipherdeck"; }, [name]);
  const activeDraft = drafts[current];
  useEffect(() => {
    let active = true;
    transform(current, activeDraft.text, activeDraft.mode, urlSafe)
      .then((value) => { if (active) setResult({ draft: activeDraft, urlSafe, value }); })
      .catch((error) => { if (active) setResult({ draft: activeDraft, urlSafe, value: "", error: error.message }); });
    return () => { active = false; };
  }, [activeDraft, current, urlSafe]);

  async function loadExample() {
    const reversible = [0, 1, 2, 6].includes(current);
    const sample = mode && reversible ? await transform(current, example, 0, urlSafe) : example;
    saveDraft({ text: sample });
  }

  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([outputValue], { type: "text/plain" }));
    link.download = "cipherdeck-" + slug(name) + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  const match = term.trim().toLowerCase();
  const results = guide
    ? reference.filter(([label]) => label.toLowerCase().includes(match)).slice(0, 60)
    : tools.map(([label, symbol], index) => ({ label, symbol, index }))
      .filter(({ label }) => label.toLowerCase().includes(match));

  return <>
    <aside className={menu ? "drawer-open" : undefined}>
      <strong className="logo">Cipherdeck</strong>
      <button id="search" onClick={() => openSearch(false)}><Icon name="search" />Search tools<kbd>Ctrl K</kbd></button>
      <nav aria-label="Developer tools">{tools.map(([label, symbol], i) => <div key={label}>
        {groupNames[i] && <b>{groupNames[i]}</b>}
        <button className={current === i ? "active" : undefined} aria-current={current === i ? "page" : undefined}
          onClick={() => select(i)}><Icon name={i === 4 ? "file-json" : symbol} />{label}</button>
      </div>)}</nav>
      <div className="bottom"><button id="guide" onClick={() => openSearch(true)}><Icon name="book-open" />Browser reference</button></div>
    </aside>
    <button id="shade" className={menu ? "drawer-open" : undefined} aria-label="Dismiss navigation" onClick={() => setMenu(false)} />
    <main>
      <header><button id="menu" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="menu" /></button>
        <Icon name="square-terminal" />Tools<Icon name="chevron-right" /><span id="crumb">{name}</span><small><em />Local processing</small>
      </header>
      <article>
        <section className="hero"><canvas ref={canvas} aria-hidden="true" /><div id="tag">{group}</div><h1>{name}</h1><p>{description}</p></section>
        <div id="bar"><div id="modes">{modes.map((label, index) =>
          <button key={label} className={mode === index ? "active" : undefined} aria-pressed={mode === index}
            onClick={() => saveDraft({ mode: index })}>{label}</button>)}</div>
          {current === 0 && <label><input type="checkbox" id="safe" checked={urlSafe} onChange={(event) => setUrlSafe(event.target.checked)} />URL-safe</label>}
        </div>
        <div className="panels">
          <section>
            <div className="head"><Icon name={glyph} />Input
              <button id="paste" onClick={async () => {
                try { saveDraft({ text: await navigator.clipboard.readText() }); }
                catch { input.current.focus(); setStatus("Paste with Ctrl+V or ⌘V"); }
              }}><Icon name="clipboard" />Paste</button>
              <button id="clear" aria-label="Clear input" onClick={() => { saveDraft({ text: "" }); input.current.focus(); }}><Icon name="trash-2" /></button>
            </div>
            <textarea id="input" aria-label="Input" spellCheck={false} ref={input} value={text}
              onChange={(event) => saveDraft({ text: event.target.value })} placeholder="Enter your text here…" />
            <footer id="left">{stats(text)}</footer>
          </section>
          {current !== 3 && current !== 5 && <button id="swap" aria-label="Swap input and output" disabled={!outputValue}
            onClick={() => saveDraft({ text: outputValue, mode: 1 - mode })}><Icon name="arrow-left-right" /></button>}
          <section>
            <div className="head"><Icon name="code-xml" />Output
              <button id="copy" disabled={!outputValue} onClick={async () => {
                try { await navigator.clipboard.writeText(outputValue); setStatus("Copied to clipboard"); }
                catch { output.current.select(); setStatus("Copy with Ctrl+C or ⌘C"); }
              }}><Icon name="copy" />Copy</button>
              <button id="save" disabled={!outputValue} aria-label="Download output" onClick={download}><Icon name="download" /></button>
            </div>
            <textarea id="output" aria-label="Output" readOnly ref={output} value={outputValue} placeholder="Your result will appear here…" />
            <footer id="right" aria-live="polite">{errorMessage || status || stats(outputValue)}</footer>
          </section>
        </div>
        <div className="actions"><button id="run" onClick={() => { saveDraft({}); output.current.focus(); output.current.select(); }}>{modes[mode]}<Icon name="arrow-right" /></button>
          <button id="example" onClick={loadExample}>Load example</button><span><Icon name="lock-keyhole" />Your data stays in your browser</span>
        </div>
      </article>
    </main>
    <dialog ref={dialog} aria-label={guide ? "Browser compatibility" : "Search tools"}>
      <div className="head"><Icon name="search" /><input ref={searchInput} type="search" aria-label="Search" id="query" value={term}
        onChange={(event) => setTerm(event.target.value)} onKeyDown={(event) => {
          if (event.key === "Enter") dialog.current.querySelector("#results > a, #results > button")?.click();
        }} placeholder={guide ? "Find a browser feature" : "Find a tool"} />
        <button id="close" aria-label="Close" onClick={() => dialog.current.close()}><Icon name="x" /></button>
      </div>
      {guide && <div className="notice">
        <label>Platform <select value={platform} onChange={(event) => setPlatform(event.target.value)}><option value="desktop">Desktop</option><option value="mobile">Mobile</option></select></label>
        <p>MDN data 8.1.14. Search to narrow the results. Open a feature for details.</p>
      </div>}
      <div id="results">
        {!results.length && "No matches"}
        {guide ? results.map(([label, url, ...versions]) => <a key={label} href={url} target="_blank" rel="noopener">
          {label} ↗<span>{browsers.map((browser, i) =>
            browser + " " + (versions[i + (platform === "mobile" ? 3 : 0)] || "check MDN")).join(" · ")}</span>
        </a>) : results.map(({ label, symbol, index }) => <button key={label} onClick={() => {
          dialog.current.close(); select(index);
        }}><Icon name={symbol} />{label}</button>)}
      </div>
    </dialog>
  </>;
}
