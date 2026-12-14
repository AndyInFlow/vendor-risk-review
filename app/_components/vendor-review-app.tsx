"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { ArrowRight, ChevronRight, ClipboardCheck, FileText, FolderOpen, ListChecks, ShieldCheck } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { checks, roles, type ReviewRole } from "@/lib/vendor-review";
import { documents, getExcerpt, sampleFindings, statuses, type Citation, type DocumentId } from "@/lib/vendor-sample";

const sourceIds = Object.keys(documents) as DocumentId[];
const dispositions = ["Pending review", "Request more evidence", "Escalate for review", "Record exception", "Approve"] as const;
const statusColors = { conflict: "red", missing: "orange", limited: "blue" } as const;

export function VendorReviewApp({ liveReview }: { liveReview?: ReactNode }) {
  const [roleId, setRoleId] = useState<ReviewRole["id"]>("procurement");
  const [hasReport, setHasReport] = useState(false);
  const [decisions, setDecisions] = useState<Partial<Record<ReviewRole["id"], typeof dispositions[number]>>>({});
  const [source, setSource] = useState<{ documentId: DocumentId; citation?: Citation }>();
  const role = roles.find((item) => item.id === roleId) ?? roles[0];
  const reportRef = useRef<HTMLHeadingElement>(null);
  const disposition = decisions[roleId] ?? dispositions[0];

  function openReport() {
    setHasReport(true);
    requestAnimationFrame(() => reportRef.current?.focus());
  }

  return (
    <div className="vr-app">
      <header className="vr-bar">
        <div className="vr-shell vr-bar-inner">
          <a className="vr-brand" href="/">
            <span className="vr-mark"><ShieldCheck size={19} aria-hidden="true" /></span>
            Vendor Evidence Review
          </a>
          <nav className="vr-nav" aria-label="Review sections">
            <a href="#checklist">Checklist</a>
            <a href="#evidence">Evidence</a>
            {hasReport && <a href="#findings">Findings</a>}
            {liveReview && <a href="#local-review">Local review</a>}
          </nav>
        </div>
      </header>

      <main className="vr-shell vr-main">
        <section className="vr-case" aria-labelledby="case-title">
          <div className="vr-case-content">
            <div className="vr-case-label"><span /> Sample review</div>
            <h1 id="case-title">Meridian Cloud</h1>
            <p>Review a fictional cloud vendor before onboarding. Compare its contract terms with its security and privacy documentation.</p>
          </div>
          <div className="vr-case-art" aria-hidden="true">
            <div />
            <div />
            <div />
            <ShieldCheck size={54} strokeWidth={1.25} />
          </div>
        </section>

        <div className="vr-workspace">
          <section className="vr-panel" id="checklist" aria-labelledby="role-title">
            <header className="vr-panel-heading">
              <span className="vr-panel-icon"><ListChecks size={19} aria-hidden="true" /></span>
              <div><h2 id="role-title">Review checklist</h2><p>Choose a reviewer role.</p></div>
            </header>
            <div className="vr-roles" role="group" aria-label="Reviewer role">
              {roles.map((item) => (
                <Button key={item.id} label={item.label} size="sm" variant="ghost" className="vr-role"
                  aria-pressed={roleId === item.id} onClick={() => setRoleId(item.id)} />
              ))}
            </div>
            <ul className="vr-checks" aria-label={`${role.label} checks`}>
              {role.checks.map((id) => (
                <li key={id}>
                  <span className="vr-check-icon" aria-hidden="true" />
                  <div><strong>{checks[id].title}</strong><p>{checks[id].question}</p></div>
                </li>
              ))}
            </ul>
          </section>

          <section className="vr-panel vr-packet" id="evidence" aria-labelledby="packet-title">
            <header className="vr-panel-heading">
              <span className="vr-panel-icon"><FolderOpen size={19} aria-hidden="true" /></span>
              <div><h2 id="packet-title">Evidence packet</h2><p>{sourceIds.length} sample documents</p></div>
            </header>
            <ul className="vr-documents">
              {sourceIds.map((id) => (
                <li key={id}>
                  <button className="vr-document" type="button" aria-haspopup="dialog" onClick={() => setSource({ documentId: id })}>
                    <FileText size={18} aria-hidden="true" />
                    <span><strong>{documents[id].name}</strong><small>{documents[id].version}</small></span>
                    <ChevronRight size={16} className="vr-chevron" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="vr-packet-action">
              <Button variant="primary" size="lg" className="vr-primary" onClick={openReport}
                label={hasReport ? "Go to findings" : "View sample findings"}
                endContent={<ArrowRight size={16} aria-hidden="true" />} />
              <p className="vr-caption">Findings are prewritten for this demo.</p>
            </div>
          </section>
        </div>

        {hasReport && (
          <section className="vr-report" id="findings" aria-labelledby="report-title">
            <div className="vr-report-header">
              <div>
                <p className="vr-caption">{role.label}</p>
                <h2 id="report-title" ref={reportRef} tabIndex={-1}>Sample findings</h2>
              </div>
              <div className="vr-metrics" aria-label="Finding totals">
                {Object.entries(statuses).map(([status, copy]) => {
                  const count = role.checks.filter((id) => sampleFindings[id].status === status).length;
                  return <div key={status} data-status={status}><strong>{count}</strong><span>{copy.plural}</span></div>;
                })}
              </div>
            </div>
            <div className="vr-findings">
              {role.checks.map((id) => {
                const item = sampleFindings[id];
                return (
                  <article key={id} className="vr-panel vr-finding">
                    <header><h3>{checks[id].title}</h3><Badge variant={statusColors[item.status]} label={statuses[item.status].label} /></header>
                    <p className="vr-finding-summary">{item.finding}</p>
                    <dl className="vr-finding-details">
                      <div><dt>What’s missing</dt><dd>{item.gap}</dd></div>
                      <div><dt>Follow up · {item.owner}</dt><dd>{item.followUp}</dd></div>
                    </dl>
                    <div className="vr-citations">
                      {item.citations.map((citation) => (
                        <Button key={`${citation.document}-${citation.excerpt}`} type="button" variant="secondary" size="sm"
                          className="vr-citation" aria-haspopup="dialog"
                          icon={<FileText size={14} aria-hidden="true" />}
                          label={`${documents[citation.document].format} · ${getExcerpt(citation).section}`}
                          onClick={() => setSource({ documentId: citation.document, citation })} />
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="vr-panel vr-disposition">
              <span className="vr-panel-icon"><ClipboardCheck size={19} aria-hidden="true" /></span>
              <div><label htmlFor="disposition">Decision</label><p>Your choice resets when you reload the page.</p></div>
              <select id="disposition" value={disposition} onChange={(event) => {
                const decision = dispositions.find((value) => value === event.target.value);
                if (decision) setDecisions((current) => ({ ...current, [roleId]: decision }));
              }}>
                {dispositions.map((value) => <option key={value}>{value}</option>)}
              </select>
            </div>
          </section>
        )}

        {liveReview}
      </main>
      <footer className="vr-shell vr-footer">
        <a href="https://github.com/Nainish-Rai/contract-review-agent" target="_blank" rel="noreferrer">Based on Nainish Rai’s Contract Review Agent</a>
        <a href="https://github.com/meta/astryx" target="_blank" rel="noreferrer">Design system by Astryx</a>
      </footer>

      <SourceDialog source={source} close={() => setSource(undefined)} />
    </div>
  );
}

function SourceDialog({ source, close }: {
  source?: { documentId: DocumentId; citation?: Citation };
  close: () => void;
}) {
  const document = source ? documents[source.documentId] : undefined;
  const excerpts = source?.citation ? [getExcerpt(source.citation)] : Object.values(document?.excerpts ?? {});

  return (
    <Dialog isOpen={Boolean(document)} onOpenChange={close} className="vr-source-dialog" width={580}>
      {document && (
        <>
          <DialogHeader title={document.name} subtitle={document.version} onOpenChange={close} />
          <div className="vr-source-excerpts">
            {excerpts.map((excerpt) => (
              <figure key={excerpt.section}>
                <figcaption>{excerpt.section}</figcaption>
                <blockquote>{excerpt.text}</blockquote>
              </figure>
            ))}
          </div>
        </>
      )}
    </Dialog>
  );
}
