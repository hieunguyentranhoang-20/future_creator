#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToFile } from '@react-pdf/renderer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const parseArgs = (argv) => {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const key = argv[index];
    if (!key.startsWith('--')) continue;
    const name = key.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith('--')) {
      options[name] = true;
    } else {
      options[name] = next;
      index += 1;
    }
  }
  return options;
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  const templateId = args.template;
  const inputPath = args.input;
  const outputPath = args.output;
  const paper = args.paper || 'A4';

  if (!templateId || !inputPath || !outputPath) {
    console.error('Usage: render-template --template <id> --input <resume.json> --output <file.pdf> [--paper <A4|Letter>]');
    process.exit(1);
  }

  const resumeRaw = fs.readFileSync(inputPath, 'utf-8');
  const resume = JSON.parse(resumeRaw);

  const distEntry = path.resolve(projectRoot, 'packages/ui/dist/templates/index.js');
  const templatesModule = await import(distEntry);
  const templateRenderers =
    templatesModule.templateRenderers ??
    templatesModule.default?.templateRenderers;

  if (!templateRenderers) {
    console.error('Template registry not found in dist build.');
    process.exit(1);
  }

  const Template = templateRenderers[templateId];
  if (!Template) {
    console.error(`Template "${templateId}" not found.`);
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const element = React.createElement(Template, { resume, paper });
  await renderToFile(element, outputPath);
};

main().catch((error) => {
  console.error(error?.stack ?? error?.message ?? error);
  process.exit(1);
});
