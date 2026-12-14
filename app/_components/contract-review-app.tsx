"use client";

import { Button } from "@astryxdesign/core/Button";
import { FileUp } from "lucide-react";
import { useEveAgent } from "eve/react";
import { useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { checks, maxFiles, maxUploadBytes, maxUploadLabel, roles, type ReviewRole } from "@/lib/vendor-review";

const upload = z.object({
  documents: z.array(z.object({
    fileName: z.string(),
    extractedText: z.string(),
    truncated: z.boolean(),
  })).min(1).max(maxFiles),
});

type ReviewedPacket = {
  number: number;
  role: ReviewRole["label"];
  documents: z.infer<typeof upload>["documents"];
};

export function ContractReviewApp() {
  const agent = useEveAgent();
  const [roleId, setRoleId] = useState<ReviewRole["id"]>("procurement");
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState("");
  const [packet, setPacket] = useState<ReviewedPacket | null>(null);
  const packetNumber = useRef(0);
  const busy = uploading || agent.status === "submitted" || agent.status === "streaming";

  async function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    agent.reset();
    setProblem("");
    setPacket(null);
    const form = new FormData(event.currentTarget);
    const files = form.getAll("evidence").filter((item): item is File => item instanceof File && item.name !== "");
    if (files.length === 0) {
      setProblem("Choose at least one PDF or DOCX file.");
      return;
    }
    if (files.length > maxFiles || files.reduce((sum, item) => sum + item.size, 0) > maxUploadBytes) {
      setProblem(`Choose up to ${maxFiles} files, with a limit of ${maxUploadLabel}.`);
      return;
    }
    const role = roles.find((item) => item.id === roleId) ?? roles[0];
    setUploading(true);
    try {
      const response = await fetch("/api/review", { method: "POST", body: form });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const error = z.object({ message: z.string() }).safeParse(payload);
        throw new Error(error.success ? error.data.message : "Could not read the uploaded files.");
      }
      const { documents } = upload.parse(payload);
      packetNumber.current += 1;
      setPacket({ number: packetNumber.current, role: role.label, documents });
      const checklist = role.checks.map((id) => `- ${checks[id].title}: ${checks[id].question}`).join("\n");
      await agent.send({
        message: `Review the attached evidence packet for ${role.label}. Use this checklist:\n${checklist}`,
        clientContext: {
          documents: documents.map((document, index) => ({
            sourceId: `D${index + 1}`,
            name: document.fileName,
            extractedText: document.extractedText,
            truncated: document.truncated,
          })),
        },
      });
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Could not start the document review.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="vr-panel vr-live" id="local-review" aria-labelledby="live-title">
      <header className="vr-panel-heading">
        <span className="vr-panel-icon"><FileUp size={19} aria-hidden="true" /></span>
        <div>
          <h2 id="live-title">Review your own documents</h2>
          <p>Local mode sends text from your files to Anthropic Claude for review.</p>
        </div>
      </header>
      <form onSubmit={review}>
        <label>Reviewer role
          <select value={roleId} disabled={busy} onChange={(event) => {
            const role = roles.find((item) => item.id === event.target.value);
            if (role) setRoleId(role.id);
          }}>
            {roles.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label>Evidence files
          <input name="evidence" type="file" accept=".pdf,.docx" multiple disabled={busy} aria-describedby="upload-limits" />
        </label>
        <p className="vr-caption" id="upload-limits">PDF or DOCX. Up to {maxFiles} files, {maxUploadLabel}.</p>
        <Button className="vr-primary" variant="primary" size="lg" type="submit" isDisabled={busy}
          label={busy ? "Reviewing documents…" : "Review documents"} />
      </form>
      {problem && <p role="alert">{problem}</p>}
      {packet && (
        <section aria-labelledby="live-packet-title">
          <h3 className="vr-live-packet-title" id="live-packet-title">{packet.role} review · Packet {packet.number}</h3>
          <p className="vr-caption vr-live-files">{packet.documents.map((document) => document.fileName).join(", ")}</p>
          <details className="vr-live-sources"><summary>Read text from the files</summary>
            {packet.documents.map((document, index) => (
              <details key={index}><summary>D{index + 1} · {document.fileName}{document.truncated && " · Partial text"}</summary>
                <pre>{document.extractedText}</pre>
              </details>
            ))}
          </details>
          {agent.error && !problem && <p role="alert">The review failed. Check the local server and Anthropic settings.</p>}
          <div className="vr-live-output" aria-live="polite">
            {agent.data.messages.filter((message) => message.role === "assistant").map((message) => (
              <div key={message.id}>
                {message.parts.map((part, index) => part.type === "text" ? <p key={index}>{part.text}</p> : null)}
              </div>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
