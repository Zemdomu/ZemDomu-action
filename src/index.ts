import * as core from "./runner";
import * as fs from "fs";
import * as path from "path";
import {
  diagnosticsToSarif,
  ProjectLinter,
  type SemanticPageConfiguration,
  type ZemDomuDiagnostic,
} from "zemdomu";
import { discoverFiles, parseGlobPatterns } from "./file-discovery";

const DOCS_BASE_URL = "https://zemdomu.dev/docs/";
const SARIF_FILE_NAME = "zemdomu.sarif";

function docsUrlForRule(rule: string): string {
  return `${DOCS_BASE_URL}${encodeURIComponent(rule)}`;
}

function annotationMessage(diagnostic: ZemDomuDiagnostic): string {
  const lines = [diagnostic.message];
  if (diagnostic.page) lines.push(`Page: ${diagnostic.page}`);
  if (diagnostic.componentPath?.length) {
    lines.push(`Component path: ${diagnostic.componentPath.join(" -> ")}`);
  }
  for (const related of diagnostic.relatedLocations ?? []) {
    const location = `${related.source.file}:${related.source.line + 1}:${related.source.column + 1}`;
    lines.push(
      `Related: ${location}${related.message ? ` - ${related.message}` : ""}`
    );
  }
  if (diagnostic.suggestion) {
    lines.push(`Suggestion: ${diagnostic.suggestion.message}`);
  }
  lines.push(`(${diagnostic.code}) See ${docsUrlForRule(diagnostic.rule)}`);
  return lines.join("\n");
}

function annotationProperties(
  diagnostic: ZemDomuDiagnostic
): core.AnnotationProperties {
  return {
    file: diagnostic.source.file,
    startLine: diagnostic.source.line + 1,
    startColumn: diagnostic.source.column + 1,
    title: `${diagnostic.code}: ${diagnostic.rule}`,
  };
}

function emitAnnotation(diagnostic: ZemDomuDiagnostic): void {
  const message = annotationMessage(diagnostic);
  const properties = annotationProperties(diagnostic);
  if (diagnostic.severity === "warning") {
    core.warning(message, properties);
  } else if (diagnostic.severity === "info") {
    core.notice(message, properties);
  } else {
    core.error(message, properties);
  }
}

function writeSarif(diagnostics: readonly ZemDomuDiagnostic[]): void {
  const outputDirectory = process.env.RUNNER_TEMP?.trim() || process.cwd();
  const sarifPath = path.resolve(outputDirectory, SARIF_FILE_NAME);
  fs.writeFileSync(
    sarifPath,
    `${JSON.stringify(diagnosticsToSarif(diagnostics), null, 2)}\n`,
    "utf8"
  );
  core.setOutput("sarif", sarifPath);
  core.info(`Wrote SARIF report to ${sarifPath}`);
}

function configuredPages(input: string, root: string): SemanticPageConfiguration[] {
  if (!input) return [];
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch {
    throw new Error("pages must be a JSON array of { route, entryFile } objects");
  }
  if (!Array.isArray(value)) {
    throw new Error("pages must be a JSON array of { route, entryFile } objects");
  }
  const realRoot = fs.realpathSync(root);
  const routes = new Set<string>();
  return value.map((page: unknown) => {
    if (!page || typeof page !== "object" || !("route" in page) || !("entryFile" in page)
      || typeof page.route !== "string" || !page.route.startsWith("/")
      || typeof page.entryFile !== "string" || !/\.(?:jsx|tsx|vue)$/i.test(page.entryFile)) {
      throw new Error("Each pages entry needs a route starting with / and a workspace-relative JSX, TSX, or Vue entryFile");
    }
    if (routes.has(page.route)) throw new Error(`Duplicate configured route: ${page.route}`);
    routes.add(page.route);
    const source = page.entryFile.replace(/\\/g, "/");
    const error = `Page ${page.route} needs an existing entryFile inside the workspace`;
    if (path.posix.isAbsolute(source) || path.win32.isAbsolute(source) || /^[A-Za-z]:/.test(source)) {
      throw new Error(error);
    }
    const entryFile = path.resolve(root, source);
    const relative = path.relative(root, entryFile);
    if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
      throw new Error(error);
    }
    try {
      const realFile = fs.realpathSync(entryFile);
      const fromRoot = path.relative(realRoot, realFile);
      if (fromRoot === ".." || fromRoot.startsWith(`..${path.sep}`) || path.isAbsolute(fromRoot)
        || !fs.statSync(realFile).isFile()) throw new Error(error);
    } catch {
      throw new Error(error);
    }
    return { route: page.route, entryFile };
  });
}

async function run(): Promise<void> {
  try {
    const patternsInput = core.getInput("files") || "**/*.{html,jsx,tsx,vue}";
    const patterns = parseGlobPatterns(patternsInput);

    const crossInput = core.getInput("crossComponentAnalysis");
    let cross = false;
    if (crossInput) {
      const normalized = crossInput.trim().toLowerCase();
      if (normalized === "true") {
        cross = true;
      } else if (normalized !== "false") {
        throw new Error('crossComponentAnalysis must be "true" or "false"');
      }
    }
    const depthInput = core.getInput("crossComponentDepth");
    let depth = 3;
    if (depthInput) {
      const parsedDepth = Number(depthInput);
      if (!/^\d+$/.test(depthInput) || !Number.isSafeInteger(parsedDepth)) {
        throw new Error("crossComponentDepth must be a non-negative safe integer");
      }
      depth = parsedDepth;
    }
    const pages = configuredPages(core.getInput("pages"), process.cwd());
    if (pages.length && !cross) throw new Error('Configured pages require crossComponentAnalysis: "true"');
    const files = [...new Set([...(await discoverFiles(patterns)), ...pages.map((page) => page.entryFile)])];
    const linter = new ProjectLinter({
      pages,
      crossComponentAnalysis: cross,
      crossComponentDepth: depth,
    });
    const diagnostics = (
      await linter.lintPageDiagnostics(files)
    ).filter(
      (diagnostic) =>
        !(
          diagnostic.rule === "parseError" &&
          diagnostic.source.file.toLowerCase().endsWith(".html")
        )
    );
    writeSarif(diagnostics);

    let hasIssues = false;
    for (const diagnostic of diagnostics) {
      emitAnnotation(diagnostic);
      hasIssues = true;
    }
    if (hasIssues) {
      core.setFailed("Semantic-HTML linting found issues; see annotations above.");
    }
  } catch (err) {
    core.setFailed((err as Error).message);
  }
}

run();
