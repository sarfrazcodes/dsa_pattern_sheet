#!/usr/bin/env node
/**
 * Reusable Technical SEO & Crawlability Audit Script for GrabDSA.
 * Audits every URL in /sitemap.xml against a running server (local or deployed) for:
 * - HTTP status & redirects
 * - TTFB (ms)
 * - Robots.txt & X-Robots-Tag / meta robots directives
 * - Initial SSR HTML content availability (text length, <h1>, loading-shell detection)
 * - Canonical URL correctness
 * - Internal incoming links & BFS crawl depth from /
 * - Orphan detection (0 incoming links from crawled HTML)
 *
 * Usage:
 *   BASE_URL=http://127.0.0.1:3113 node scripts/seo-technical-audit.mjs [--json out.json]
 */

import fs from "node:fs";

const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:3113").replace(/\/+$/, "");
const args = process.argv.slice(2);
const jsonFlagIdx = args.indexOf("--json");
const jsonOutPath = jsonFlagIdx >= 0 ? args[jsonFlagIdx + 1] : null;

function extractTag(html, regex) {
  const m = html.match(regex);
  return m ? m[1].trim() : null;
}

function normalizeUrlPath(rawHref, baseUrl) {
  try {
    const resolved = new URL(rawHref, baseUrl);
    if (resolved.origin !== new URL(baseUrl).origin) return null;
    // Strip hash & normalize trailing slash
    const cleanPath = resolved.pathname === "/" ? "/" : resolved.pathname.replace(/\/+$/, "");
    return cleanPath;
  } catch {
    return null;
  }
}

function extractInternalLinks(html, baseUrl) {
  const links = new Set();
  const anchorRegex = /<a\b[^>]*href=["']([^"'#][^"']*)["'][^>]*>/gi;
  let match;
  while ((match = anchorRegex.exec(html)) !== null) {
    const path = normalizeUrlPath(match[1], baseUrl);
    if (path && !path.startsWith("/_next/") && !path.startsWith("/api/")) {
      links.add(path);
    }
  }
  return Array.from(links);
}

function stripHtmlToTextLength(html) {
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  return body
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim().length;
}

async function fetchTimed(url) {
  const start = performance.now();
  const res = await fetch(url, { redirect: "manual" });
  const body = await res.text();
  const ttfbMs = Math.round(performance.now() - start);
  return {
    status: res.status,
    location: res.headers.get("location"),
    xRobotsTag: res.headers.get("x-robots-tag"),
    cacheControl: res.headers.get("cache-control"),
    ttfbMs,
    body,
  };
}

async function main() {
  // 1. Check robots.txt
  const robotsRes = await fetchTimed(`${BASE_URL}/robots.txt`);
  const hasSitemapRef = /Sitemap:\s*\S+\/sitemap\.xml/i.test(robotsRes.body);

  // 2. Fetch sitemap.xml
  const sitemapRes = await fetchTimed(`${BASE_URL}/sitemap.xml`);
  if (sitemapRes.status !== 200) {
    console.error(`FATAL: /sitemap.xml returned HTTP ${sitemapRes.status}`);
    process.exit(1);
  }

  const locMatches = [...sitemapRes.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const lastmodMatches = [...sitemapRes.body.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) =>
    m[1].trim()
  );
  const uniqueLastmods = new Set(lastmodMatches).size;

  const sitemapPaths = locMatches.map((loc) => {
    const u = new URL(loc);
    return u.pathname === "/" ? "/" : u.pathname.replace(/\/+$/, "");
  });
  const duplicateCount = sitemapPaths.length - new Set(sitemapPaths).size;

  // 3. Audit every sitemap URL + compute link graph
  const inboundCount = new Map(sitemapPaths.map((p) => [p, 0]));
  const outboundByPath = new Map();
  const results = [];

  for (const path of sitemapPaths) {
    const res = await fetchTimed(`${BASE_URL}${path}`);
    const title = extractTag(res.body, /<title>([^<]*)<\/title>/i);
    const metaRobots = extractTag(
      res.body,
      /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i
    );
    const canonicalRaw =
      extractTag(res.body, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i) ??
      extractTag(res.body, /<link[^>]+href=["']([^"']*)["'][^>]+rel=["']canonical["']/i);
    let canonicalPath = null;
    let canonicalHost = null;
    if (canonicalRaw) {
      try {
        const cu = new URL(canonicalRaw, BASE_URL);
        canonicalHost = cu.origin;
        canonicalPath = cu.pathname === "/" ? "/" : cu.pathname.replace(/\/+$/, "");
      } catch {
        canonicalPath = null;
      }
    }
    const h1 = extractTag(res.body, /<h1[^>]*>([\s\S]*?)<\/h1>/i)?.replace(/<[^>]+>/g, "").trim() ?? null;
    const textLength = stripHtmlToTextLength(res.body);
    const hasLoadingOnlyShell =
      /Loading company practice library\.\.\.|Loading question bank\.\.\.|Loading pattern recognition/i.test(
        res.body
      );
    const internalLinks = extractInternalLinks(res.body, BASE_URL);
    outboundByPath.set(path, internalLinks);

    for (const target of internalLinks) {
      if (target !== path && inboundCount.has(target)) {
        inboundCount.set(target, (inboundCount.get(target) ?? 0) + 1);
      }
    }

    const isNoindex =
      /noindex/i.test(res.xRobotsTag ?? "") || /noindex/i.test(metaRobots ?? "");
    const canonicalOk = canonicalPath === path;
    const isLocalhostCanonical = Boolean(canonicalHost && /localhost|127\.0\.0\.1/i.test(canonicalHost));
    const eligible =
      res.status === 200 &&
      !isNoindex &&
      canonicalOk &&
      Boolean(title) &&
      Boolean(h1) &&
      textLength >= 180;

    results.push({
      path,
      status: res.status,
      location: res.location,
      ttfbMs: res.ttfbMs,
      title,
      h1,
      textLength,
      canonicalRaw,
      canonicalOk,
      isLocalhostCanonical,
      isNoindex,
      hasLoadingOnlyShell,
      internalLinksCount: internalLinks.length,
      eligible,
    });
  }

  // 4. BFS crawl depth from "/"
  const depthMap = new Map([["/", 0]]);
  const queue = ["/"];
  while (queue.length > 0) {
    const curr = queue.shift();
    const d = depthMap.get(curr);
    for (const next of outboundByPath.get(curr) ?? []) {
      if (!depthMap.has(next)) {
        depthMap.set(next, d + 1);
        queue.push(next);
      }
    }
  }

  for (const r of results) {
    r.inboundLinks = inboundCount.get(r.path) ?? 0;
    r.crawlDepth = depthMap.has(r.path) ? depthMap.get(r.path) : null;
    r.isOrphan = r.path !== "/" && r.inboundLinks === 0;
    r.isReachableFromHome = r.crawlDepth !== null;
  }

  const total = results.length;
  const http200Count = results.filter((r) => r.status === 200).length;
  const orphanPages = results.filter((r) => r.isOrphan);
  const unreachablePages = results.filter((r) => !r.isReachableFromHome);
  const canonicalFailures = results.filter((r) => !r.canonicalOk);
  const missingH1 = results.filter((r) => !r.h1);
  const loadingShells = results.filter((r) => r.hasLoadingOnlyShell);
  const eligibleCount = results.filter((r) => r.eligible).length;
  const ttfbs = results.map((r) => r.ttfbMs).sort((a, b) => a - b);
  const avgTtfbMs = Math.round(ttfbs.reduce((s, x) => s + x, 0) / Math.max(1, ttfbs.length));
  const p95TtfbMs = ttfbs[Math.min(ttfbs.length - 1, Math.floor(ttfbs.length * 0.95))] ?? 0;
  const maxDepth = Math.max(0, ...results.map((r) => r.crawlDepth ?? 0));

  const summary = {
    baseUrl: BASE_URL,
    robotsStatus: robotsRes.status,
    robotsReferencesSitemap: hasSitemapRef,
    sitemapStatus: sitemapRes.status,
    sitemapUrlCount: total,
    sitemapDuplicates: duplicateCount,
    uniqueLastmodCount: uniqueLastmods,
    http200Count,
    eligibleIndexableCount: eligibleCount,
    orphanCount: orphanPages.length,
    unreachableFromHomeCount: unreachablePages.length,
    canonicalFailureCount: canonicalFailures.length,
    missingH1Count: missingH1.length,
    loadingShellCount: loadingShells.length,
    avgTtfbMs,
    p95TtfbMs,
    maxCrawlDepth: maxDepth,
    orphanSample: orphanPages.slice(0, 15).map((r) => r.path),
    loadingShellSample: loadingShells.slice(0, 15).map((r) => r.path),
    missingH1Sample: missingH1.slice(0, 15).map((r) => r.path),
    canonicalFailureSample: canonicalFailures.slice(0, 15).map((r) => ({
      path: r.path,
      canonical: r.canonicalRaw,
    })),
  };

  console.log("=== TECHNICAL SEO AUDIT SUMMARY ===");
  console.log(JSON.stringify(summary, null, 2));

  if (jsonOutPath) {
    fs.writeFileSync(jsonOutPath, JSON.stringify({ summary, results }, null, 2));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
