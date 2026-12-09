"use client";

import { ArrowDown, ArrowRight, Check, ChevronRight, ClipboardCheck, FileText, Layers, ShieldCheck } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { checks, roles, type ReviewRole } from "@/lib/vendor-review";
import { documents, getExcerpt, sampleFindings, statuses, type Citation, type DocumentId } from "@/lib/vendor-sample";

const sourceIds = Object.keys(documents) as DocumentId[];
const dispositions = ["Pending review", "Request more evidence", "Escalate for review", "Record exception", "Approve"] as const;

export function VendorReviewApp({ liveReview }: { liveReview?: ReactNode }) {
  const [roleId, setRoleId] = useState<ReviewRole["id"]>("procurement");
  const [hasReport, setHasReport] = useState(false);
  const [decisions, setDecisions] = useState<Partial<Record<ReviewRole["id"], typeof dispositions[number]>>>({});
  const role = roles.find((item) => item.id === roleId) ?? roles[0];
  const reportRef = useRef<HTMLElement>(null);
  const disposition = decisions[roleId] ?? dispositions[0];

  function openReport() {
    setHasReport(true);
    requestAnimationFrame(() => reportRef.current?.focus());
  }

  return (
    <div className="vr-app">
      <header className="vr-bar">
        <div className="vr-shell vr-bar-inner">
          <a className="vr-brand" href="/"><span className="vr-mark"><Layers size={17} /></span> Vendor Evidence Review</a>
          <a className="vr-nav" href="#evidence">Evidence packet <ArrowDown size={13} /></a>
        </div>
      </header>
      <main className="vr-shell vr-main">
        <section className="vr-hero">
          <div className="vr-kicker"><ShieldCheck size={15} /> Third-party risk review</div>
          <h1>Review a vendor’s<br className="vr-desktop-break" /> evidence packet.</h1>
          <p>Compare contract commitments with operating evidence. See what conflicts, what’s missing, and what to ask for before onboarding.</p>
        </section>

        <div className="vr-workspace">
          <section className="vr-panel vr-review" aria-labelledby="role-title">
            <h2 id="role-title">Your review lens</h2>
            <div className="vr-roles" role="group" aria-label="Reviewer role">
              {roles.map((item) => (
                <button key={item.id} type="button" className="vr-role" aria-pressed={roleId === item.id} onClick={() => setRoleId(item.id)}>{item.label}</button>
              ))}
            </div>
            <p className="vr-role-description">{role.description}</p>
            <ul className="vr-checks">
              {role.checks.map((id) => (
                <li key={id}>
                  <span className="vr-check-icon"><Check size={14} /></span>
                  <div><strong>{checks[id].title}</strong><p>{checks[id].question}</p></div>
                </li>
              ))}
            </ul>
          </section>

          <section className="vr-panel vr-packet" id="evidence" aria-labelledby="packet-title">
            <div className="vr-packet-heading">
              <div><h2 id="packet-title">Meridian Cloud</h2><p>Fictional vendor · 3 source documents</p></div>
              <span className="vr-sample-label">Sample packet</span>
            </div>
            <ul className="vr-documents">
              {sourceIds.map((id) => (
                <li key={id}>
                  <SourceDialog documentId={id} trigger={(
                    <button className="vr-document" type="button">
                      <span className="vr-file-icon"><FileText size={17} /></span>
                      <span><strong>{documents[id].name}</strong><small>{documents[id].version}</small></span>
                      <ChevronRight size={16} className="vr-chevron" />
                    </button>
                  )} />
                </li>
              ))}
            </ul>
            <button className="vr-primary" type="button" onClick={openReport}>{hasReport ? "Go to sample review" : "Open sample review"}<ArrowRight size={17} /></button>
            <p className="vr-caption">Prewritten findings from the sample documents.</p>
          </section>
        </div>

        {hasReport && (
          <section ref={reportRef} tabIndex={-1} className="vr-report" aria-labelledby="report-title">
            <div className="vr-report-header">
              <div><p className="vr-kicker">Prewritten sample · {role.label}</p><h2 id="report-title">Meridian Cloud findings</h2></div>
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
                    <header><h3>{checks[id].title}</h3><span data-status={item.status} className="vr-finding-status">{statuses[item.status].label}</span></header>
                    <p className="vr-finding-summary">{item.finding}</p>
                    <dl className="vr-finding-details">
                      <div><dt>Evidence gap</dt><dd>{item.gap}</dd></div>
                      <div><dt>Follow-up · {item.owner}</dt><dd>{item.followUp}</dd></div>
                    </dl>
                    <div className="vr-citations">
                      {item.citations.map((citation) => (
                        <SourceDialog key={`${citation.document}-${citation.excerpt}`} documentId={citation.document} citation={citation} trigger={(
                          <button className="vr-citation" type="button"><FileText size={14} />{documents[citation.document].format} · {getExcerpt(citation).section}<ChevronRight size={13} /></button>
                        )} />
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="vr-panel vr-disposition">
              <div className="vr-file-icon"><ClipboardCheck size={20} /></div>
              <div><label htmlFor="disposition">Human disposition</label><p>Record this review’s outcome. The choice lasts until you reload the page.</p></div>
              <select id="disposition" value={disposition} onChange={(event) => {
                const decision = dispositions.find((value) => value === event.target.value);
                if (decision) setDecisions({ ...decisions, [roleId]: decision });
              }}>
                {dispositions.map((value) => <option key={value}>{value}</option>)}
              </select>
            </div>
          </section>
        )}

        {liveReview}
      </main>
      <footer className="vr-shell vr-footer">
        <span>Vendor Evidence Review</span>
        <a href="https://github.com/Nainish-Rai/contract-review-agent" target="_blank" rel="noreferrer">Adapted from Nainish Rai’s Contract Review Agent · MIT</a>
      </footer>
    </div>
  );
}

function SourceDialog({ documentId, citation, trigger }: { documentId: DocumentId; citation?: Citation; trigger: ReactNode }) {
  const document = documents[documentId];
  const excerpts = citation ? [getExcerpt(citation)] : Object.values(document.excerpts);
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="vr-source-dialog">
        <DialogHeader>
          <DialogTitle>{document.name}</DialogTitle>
          <DialogDescription>Meridian Cloud · {document.version} · Fictional source</DialogDescription>
        </DialogHeader>
        {excerpts.map((excerpt) => (
          <figure key={excerpt.section}>
            <figcaption>{excerpt.section}</figcaption>
            <blockquote>{excerpt.text}</blockquote>
          </figure>
        ))}
      </DialogContent>
    </Dialog>
  );
}
