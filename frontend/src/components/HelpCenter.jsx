import React, { useEffect, useState } from "react";
import { FileUp, HelpCircle, MessageCircle, Newspaper, Send } from "lucide-react";

export function HelpCenter({ onAction }) {
  const [notices, setNotices] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [chatMessage, setChatMessage] = useState("Where is my order?");
  const [documentFile, setDocumentFile] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploadedFileId, setUploadedFileId] = useState("");
  const [uploadedAvatarId, setUploadedAvatarId] = useState("");
  const [messageTemplate, setMessageTemplate] = useState("");
  const [chatReply, setChatReply] = useState("");
  const [templatePreview, setTemplatePreview] = useState("");
  const [ticketNote, setTicketNote] = useState("");

  useEffect(() => {
    let mounted = true;
    async function loadHelp() {
      const [noticeResult, faqResult, pageResult, capabilityResult] = await Promise.all([
        onAction("/api/v1/notices"),
        onAction("/api/v1/faqs"),
        onAction("/api/v1/content/pages/home"),
        onAction("/api/v1/system/capabilities"),
      ]);
      if (!mounted) {
        return;
      }
      setNotices(noticeResult?.data?.data?.notices ?? []);
      setFaqs(faqResult?.data?.data?.faqs ?? []);
      if (pageResult?.ok && capabilityResult?.ok) {
        // The activity toast already reflects these background reads.
      }
    }
    loadHelp();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="help-layout">
      <div className="help-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Help center</span>
            <h2>Notices</h2>
          </div>
          <Newspaper size={22} />
        </div>
        <div className="notice-list">
          {notices.map((notice) => (
            <button key={notice.id} onClick={() => onAction(`/api/v1/notices/${notice.id}`)} type="button">
              <strong>{notice.title}</strong>
              <span>{notice.published ? "Published" : "Draft"}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="help-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Questions</span>
            <h2>FAQ and chatbot</h2>
          </div>
          <HelpCircle size={22} />
        </div>
        <div className="faq-list">
          {faqs.map((faq) => (
            <article key={faq.id}>
              <strong>{faq.question}</strong>
              <span>{faq.category}</span>
            </article>
          ))}
        </div>
        <form
          className="support-composer"
          onSubmit={(event) => {
            event.preventDefault();
            onAction("/api/v1/support/chatbot/message", {
              method: "POST",
              body: { message: chatMessage },
            }).then((result) => setChatReply(result?.data?.data?.reply ?? ""));
          }}
        >
          <textarea value={chatMessage} onChange={(event) => setChatMessage(event.target.value)} />
          <button type="submit">
            <MessageCircle size={17} />
            Ask assistant
          </button>
        </form>
        {chatReply && <p className="help-result">{chatReply}</p>}
        <form
          className="content-preview"
          onSubmit={(event) => {
            event.preventDefault();
            onAction("/api/v1/content/templates/preview", {
              method: "POST",
              body: { template: messageTemplate },
            }).then((result) => {
              const data = result?.data?.data;
              setTemplatePreview(data?.rendered ?? data?.preview ?? JSON.stringify(data ?? {}));
            });
          }}
        >
          <label>
            Message
            <textarea value={messageTemplate} onChange={(event) => setMessageTemplate(event.target.value)} />
          </label>
          <button type="submit">Preview message</button>
        </form>
        {templatePreview && <p className="help-result">{templatePreview}</p>}
      </div>

      <div className="help-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Attachments</span>
            <h2>Upload documents</h2>
          </div>
          <FileUp size={22} />
        </div>
        <form
          className="upload-form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!documentFile) {
              return;
            }
            const result = await onAction("/api/v1/files/upload", { method: "POST", file: documentFile });
            const fileId = result?.data?.data?.fileId;
            if (fileId) {
              setUploadedFileId(fileId);
            }
          }}
        >
          <label>
            Support document
            <input onChange={(event) => setDocumentFile(event.target.files?.[0] ?? null)} type="file" />
          </label>
          <button disabled={!documentFile} type="submit">
            <FileUp size={17} />
            Upload invoice
          </button>
        </form>
        <form
          className="upload-form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!avatarFile) {
              return;
            }
            const result = await onAction("/api/v1/images/profile", { method: "POST", file: avatarFile });
            const imageId = result?.data?.data?.imageId;
            if (imageId) {
              setUploadedAvatarId(imageId);
            }
          }}
        >
          <label>
            Profile image
            <input accept="image/*,.txt,.svg" onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)} type="file" />
          </label>
          <button disabled={!avatarFile} type="submit">
            <FileUp size={17} />
            Upload avatar
          </button>
        </form>
        {uploadedFileId && (
          <div className="settings-actions">
            <button onClick={() => onAction(`/api/v1/files/${uploadedFileId}`)} type="button">
              <FileUp size={17} />
              Open attachment
            </button>
            <button onClick={() => onAction(`/api/v1/files/${uploadedFileId}`, { method: "DELETE" })} type="button">
              <FileUp size={17} />
              Remove attachment
            </button>
          </div>
        )}
        {(uploadedFileId || uploadedAvatarId) && (
          <p className="upload-status">
            {uploadedFileId && <span>File: {uploadedFileId}</span>}
            {uploadedAvatarId && <span>Avatar: {uploadedAvatarId}</span>}
          </p>
        )}
        <form
          className="support-composer"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            onAction("/api/v1/support/tickets/t1001/messages", {
              method: "POST",
              body: { message: form.get("message") },
            }).then((result) => {
              const message = result?.data?.data?.message?.message ?? form.get("message");
              setTicketNote(String(message));
            });
          }}
        >
          <textarea name="message" defaultValue="I attached the requested document." />
          <button type="submit">
            <Send size={17} />
            Add ticket note
          </button>
        </form>
        {ticketNote && <p className="help-result">Ticket note: {ticketNote}</p>}
      </div>
    </section>
  );
}
