#!/usr/bin/env python3
"""
preview_readme.py — High-Fidelity Local GitHub Markdown Live Previewer

Features:
- Exact GitHub Dark/Light Theme styling (github-markdown-css)
- Exact GitHub Repository 980px Content Pane Ratio & Device Viewport Switcher
- Live Auto-Reload with Scroll Position Retention on file edits
- Full Mermaid.js diagram rendering (Flowcharts, State Machines, ERDs)
- Syntax highlighting via Highlight.js
- KaTeX math formula rendering (e.g. keyframe sampling math)
- GitHub-style alert callouts ([!NOTE], [!IMPORTANT], etc.)
- Resolves all local static assets (docs/assets/*, LICENSE, etc.)
- Zero external Python pip dependencies (uses built-in http.server)

Usage:
    python preview_readme.py
    python preview_readme.py --port 3333 --file README.md
"""

import os
import sys
import json
import time
import argparse
import webbrowser
from pathlib import Path
from http.server import HTTPServer, SimpleHTTPRequestHandler

ROOT_DIR = Path(__file__).resolve().parent

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Eden — GitHub README Live Preview</title>
  
  <!-- GitHub Markdown CSS -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.5.1/github-markdown-dark.min.css" id="markdown-theme">
  
  <!-- Highlight.js for Syntax Highlighting -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css" id="hljs-theme">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>

  <!-- Marked.js for GFM Parsing -->
  <script src="https://cdn.jsdelivr.net/npm/marked@12.0.1/marked.min.js"></script>

  <!-- Mermaid.js for Diagrams -->
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.0/dist/mermaid.min.js"></script>

  <!-- KaTeX for Math Equations -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"></script>

  <style>
    :root {
      --bg-color: #0d1117;
      --header-bg: #161b22;
      --border-color: #30363d;
      --text-color: #c9d1d9;
      --accent-color: #00c2ff;
    }
    
    [data-theme="light"] {
      --bg-color: #ffffff;
      --header-bg: #f6f8fa;
      --border-color: #d0d7de;
      --text-color: #1f2328;
      --accent-color: #0969da;
    }

    body {
      margin: 0;
      padding: 0;
      background-color: var(--bg-color);
      color: var(--text-color);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      transition: background-color 0.2s ease;
    }

    /* Top Navigation Toolbar */
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 24px;
      background: var(--header-bg);
      border-bottom: 1px solid var(--border-color);
      backdrop-filter: blur(8px);
      box-shadow: 0 1px 3px rgba(0,0,0,0.12);
    }

    .toolbar-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .toolbar-title {
      font-size: 14px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .toolbar-badge {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 12px;
      background: rgba(0, 194, 255, 0.15);
      color: var(--accent-color);
      border: 1px solid rgba(0, 194, 255, 0.3);
      font-family: monospace;
    }

    .toolbar-status {
      font-size: 12px;
      color: #8b949e;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #238636;
      display: inline-block;
      box-shadow: 0 0 8px #238636;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { opacity: 0.6; }
      50% { opacity: 1; }
      100% { opacity: 0.6; }
    }

    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .btn {
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 500;
      border-radius: 6px;
      cursor: pointer;
      border: 1px solid var(--border-color);
      background: var(--header-bg);
      color: var(--text-color);
      transition: all 0.15s ease;
    }

    .btn:hover {
      background: rgba(110, 118, 129, 0.1);
      border-color: #8b949e;
    }

    /* Container for Markdown Content - Exact GitHub Proportions */
    .preview-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 16px 64px;
      transition: all 0.2s ease;
    }

    .repo-file-card {
      width: 100%;
      max-width: 980px; /* GitHub's exact repo content pane width */
      border: 1px solid var(--border-color);
      border-radius: 6px;
      background: var(--bg-color);
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.12);
      transition: max-width 0.25s ease;
    }

    /* GitHub File Header Bar */
    .repo-file-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 16px;
      background: var(--header-bg);
      border-bottom: 1px solid var(--border-color);
      font-size: 13px;
      color: var(--text-color);
      font-weight: 600;
    }

    .repo-file-info {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .repo-file-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #8b949e;
    }

    .markdown-body {
      box-sizing: border-box;
      min-width: 200px;
      padding: 40px;
      background-color: var(--bg-color) !important;
    }

    /* Ensure Images Maintain Perfect Aspect Ratio & Scaling on GitHub */
    .markdown-body img {
      max-width: 100%;
      height: auto;
      box-sizing: border-box;
      border-radius: 6px;
    }

    .markdown-body table {
      width: 100%;
      table-layout: fixed;
    }

    .markdown-body table td img {
      width: 100% !important;
      height: auto !important;
      object-fit: cover;
    }

    /* Viewport Switcher Controls */
    .viewport-btn-group {
      display: flex;
      align-items: center;
      background: rgba(110, 118, 129, 0.15);
      border-radius: 6px;
      padding: 2px;
      border: 1px solid var(--border-color);
    }

    .vp-btn {
      padding: 4px 8px;
      font-size: 11px;
      border: none;
      background: transparent;
      color: #8b949e;
      cursor: pointer;
      border-radius: 4px;
      font-weight: 500;
      transition: all 0.15s ease;
    }

    .vp-btn.active {
      background: var(--accent-color);
      color: #ffffff;
    }

    /* Mermaid Diagrams Styling */
    .mermaid {
      display: flex;
      justify-content: center;
      margin: 24px 0;
      background: rgba(22, 27, 34, 0.6);
      padding: 20px;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      overflow-x: auto;
    }

    /* GitHub Alerts Styling */
    .markdown-alert {
      padding: 12px 16px;
      margin-bottom: 16px;
      border-left: 4px solid;
      border-radius: 6px;
      background-color: rgba(22, 27, 34, 0.5);
    }
    .markdown-alert.markdown-alert-note { border-color: #1f6feb; }
    .markdown-alert.markdown-alert-tip { border-color: #238636; }
    .markdown-alert.markdown-alert-important { border-color: #8957e5; }
    .markdown-alert.markdown-alert-warning { border-color: #d29922; }
    .markdown-alert.markdown-alert-caution { border-color: #f85149; }

    .markdown-alert-title {
      font-weight: 600;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
  </style>
</head>
<body>

  <!-- Sticky Top Navigation -->
  <header class="toolbar">
    <div class="toolbar-left">
      <div class="toolbar-title">
        🌿 <span>Eden</span>
        <span class="toolbar-badge">GITHUB LIVE PREVIEW</span>
      </div>
      <div class="toolbar-status">
        <span class="status-dot"></span>
        <span id="sync-status">Watching README.md (Live Sync)...</span>
      </div>
    </div>
    <div class="toolbar-right">
      <!-- Responsive GitHub Viewport Ratios -->
      <div class="viewport-btn-group">
        <button class="vp-btn" id="vp-mobile" onclick="setViewport('mobile')" title="Mobile (480px)">📱 Mobile</button>
        <button class="vp-btn" id="vp-tablet" onclick="setViewport('tablet')" title="Tablet (768px)">📟 Tablet</button>
        <button class="vp-btn active" id="vp-desktop" onclick="setViewport('desktop')" title="GitHub Default (980px)">💻 GitHub (980px)</button>
        <button class="vp-btn" id="vp-wide" onclick="setViewport('wide')" title="Full Desktop (1200px)">🖥️ Wide</button>
      </div>

      <button class="btn" onclick="toggleTheme()" id="theme-btn">☀️ Light Mode</button>
      <button class="btn" onclick="triggerManualReload()">🔄 Refresh</button>
    </div>
  </header>

  <!-- GitHub Repo Container -->
  <div class="preview-wrapper">
    <div class="repo-file-card" id="file-card">
      <div class="repo-file-header">
        <div class="repo-file-info">
          <span>📖</span>
          <span>README.md</span>
        </div>
        <div class="repo-file-actions">
          <span id="file-metrics">Markdown · GitHub Repo Container</span>
        </div>
      </div>
      <article class="markdown-body" id="content">
        <div style="text-align: center; padding: 40px; color: #8b949e;">
          Loading README.md...
        </div>
      </article>
    </div>
  </div>

  <script>
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif'
    });

    let currentMtime = 0;
    let isDark = true;

    // Viewport Width Switching Handler
    function setViewport(mode) {
      const card = document.getElementById('file-card');
      const buttons = document.querySelectorAll('.vp-btn');
      buttons.forEach(b => b.classList.remove('active'));

      if (mode === 'mobile') {
        card.style.maxWidth = '480px';
        document.getElementById('vp-mobile').classList.add('active');
      } else if (mode === 'tablet') {
        card.style.maxWidth = '768px';
        document.getElementById('vp-tablet').classList.add('active');
      } else if (mode === 'desktop') {
        card.style.maxWidth = '980px';
        document.getElementById('vp-desktop').classList.add('active');
      } else if (mode === 'wide') {
        card.style.maxWidth = '1200px';
        document.getElementById('vp-wide').classList.add('active');
      }
    }

    // Theme Toggle Handler
    function toggleTheme() {
      isDark = !isDark;
      const html = document.documentElement;
      const themeBtn = document.getElementById('theme-btn');
      const mdTheme = document.getElementById('markdown-theme');
      const hljsTheme = document.getElementById('hljs-theme');

      if (isDark) {
        html.setAttribute('data-theme', 'dark');
        themeBtn.innerText = '☀️ Light Mode';
        mdTheme.href = 'https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.5.1/github-markdown-dark.min.css';
        hljsTheme.href = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css';
        mermaid.initialize({ theme: 'dark' });
      } else {
        html.setAttribute('data-theme', 'light');
        themeBtn.innerText = '🌙 Dark Mode';
        mdTheme.href = 'https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.5.1/github-markdown-light.min.css';
        hljsTheme.href = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css';
        mermaid.initialize({ theme: 'default' });
      }
      renderMarkdown(lastMarkdownText);
    }

    let lastMarkdownText = '';

    // Transform GitHub Blockquote Alerts (> [!NOTE], > [!WARNING], etc.)
    function parseGitHubAlerts(markdown) {
      return markdown.replace(/^>\\s*\\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\\]\\s*\\n((?:>.*\\n?)*)/gim, function(match, type, content) {
        const cleanContent = content.replace(/^>\\s?/gm, '');
        const lowerType = type.toLowerCase();
        return `<div class="markdown-alert markdown-alert-${lowerType}">
          <div class="markdown-alert-title">${type}</div>
          <div>${cleanContent}</div>
        </div>\\n`;
      });
    }

    async function renderMarkdown(markdownText) {
      lastMarkdownText = markdownText;
      const contentDiv = document.getElementById('content');
      
      // Retain scroll position
      const scrollY = window.scrollY;

      // Parse custom alert blocks
      const processedMarkdown = parseGitHubAlerts(markdownText);

      // Configure marked parser
      marked.setOptions({
        gfm: true,
        breaks: false,
        highlight: function(code, lang) {
          if (lang === 'mermaid') {
            return `<div class="mermaid">${code}</div>`;
          }
          if (lang && hljs.getLanguage(lang)) {
            try {
              return hljs.highlight(code, { language: lang }).value;
            } catch (__) {}
          }
          return hljs.highlightAuto(code).value;
        }
      });

      // Render Markdown to HTML
      contentDiv.innerHTML = marked.parse(processedMarkdown);

      // Update line count metric
      const lines = markdownText.split('\\n').length;
      document.getElementById('file-metrics').innerText = `${lines} lines · Markdown · GitHub 980px Ratio`;

      // Render Mermaid Diagrams
      try {
        await mermaid.run({
          nodes: document.querySelectorAll('.mermaid')
        });
      } catch (err) {
        console.warn('Mermaid rendering error:', err);
      }

      // Render Math / KaTeX
      try {
        renderMathInElement(contentDiv, {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false}
          ],
          throwOnError: false
        });
      } catch (err) {
        console.warn('KaTeX rendering error:', err);
      }

      // Restore scroll position
      window.scrollTo(0, scrollY);
    }

    async function fetchReadme() {
      try {
        const res = await fetch('/__api/readme');
        if (!res.ok) return;
        const data = await res.json();
        
        if (data.mtime !== currentMtime) {
          currentMtime = data.mtime;
          document.getElementById('sync-status').innerText = `Synced at ${new Date().toLocaleTimeString()} (Live)`;
          await renderMarkdown(data.content);
        }
      } catch (e) {
        document.getElementById('sync-status').innerText = 'Reconnecting to local server...';
      }
    }

    function triggerManualReload() {
      currentMtime = 0;
      fetchReadme();
    }

    // Poll for changes every 800ms
    fetchReadme();
    setInterval(fetchReadme, 800);
  </script>
</body>
</html>
"""

class ReadmePreviewHandler(SimpleHTTPRequestHandler):
    target_file = "README.md"

    def do_GET(self):
        if self.path == "/" or self.path == "/index.html":
            self.send_response(200)
            self.send_header("Content-type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(HTML_TEMPLATE.encode("utf-8"))
            return

        if self.path == "/__api/readme":
            readme_path = ROOT_DIR / self.target_file
            if not readme_path.exists():
                self.send_response(404)
                self.end_headers()
                return

            mtime = readme_path.stat().st_mtime
            content = readme_path.read_text(encoding="utf-8", errors="replace")

            self.send_response(200)
            self.send_header("Content-type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            response = json.dumps({"mtime": mtime, "content": content})
            self.wfile.write(response.encode("utf-8"))
            return

        # Serve static assets (docs/assets/*, LICENSE, images)
        return super().do_GET()

    def translate_path(self, path):
        # Override to ensure static files are served relative to repo root
        rel_path = path.lstrip("/")
        return str(ROOT_DIR / rel_path)

    def log_message(self, format, *args):
        # Silence routine polling logs to keep terminal clean
        if "/__api/readme" in (args[0] if args else ""):
            return
        super().log_message(format, *args)


def main():
    parser = argparse.ArgumentParser(description="Live GitHub README Previewer")
    parser.add_argument("--port", type=int, default=3333, help="Port to run preview server on (default: 3333)")
    parser.add_argument("--file", type=str, default="README.md", help="Markdown file to preview (default: README.md)")
    parser.add_argument("--no-browser", action="store_true", help="Don't open browser automatically")
    args = parser.parse_args()

    ReadmePreviewHandler.target_file = args.file

    server_address = ("", args.port)
    try:
        httpd = HTTPServer(server_address, ReadmePreviewHandler)
    except OSError as e:
        print(f"[ERROR] Port {args.port} is in use. Try: python preview_readme.py --port {args.port + 1}")
        sys.exit(1)

    url = f"http://localhost:{args.port}"
    print("\n" + "═" * 70)
    print(f"  🌿 EDEN — GITHUB README LIVE PREVIEW SERVER")
    print("═" * 70)
    print(f"  ➜  Preview URL:       {url}")
    print(f"  ➜  Target File:       {args.file}")
    print(f"  ➜  Auto Live-Reload:  ACTIVE (poll every 800ms)")
    print(f"  ➜  GitHub Viewport:   980px (Exact GitHub Repository Ratio)")
    print(f"  ➜  Mermaid & KaTeX:   SUPPORTED")
    print("═" * 70)
    print("  [INFO] Press Ctrl+C to stop the preview server.\n")

    if not args.no_browser:
        webbrowser.open(url)

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[INFO] Preview server stopped.")
        httpd.server_close()


if __name__ == "__main__":
    main()
