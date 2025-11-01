import fs from "fs/promises";
import path from "path";

import ReactMarkdown from "react-markdown";

async function loadPrivacyDocument(): Promise<string> {
  const filePath = path.join(process.cwd(), "docs", "privacy.md");
  return fs.readFile(filePath, "utf-8");
}

export default async function PrivacyPage() {
  const content = await loadPrivacyDocument();

  return (
    <section className="prose" aria-labelledby="privacy-heading">
      <h1 id="privacy-heading">Privacy Policy</h1>
      <ReactMarkdown>{content}</ReactMarkdown>
    </section>
  );
}
