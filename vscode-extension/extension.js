const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://devs.you';

async function fetchJson(endpoint) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'devs-you-vscode/0.1.4 (+https://devs.you)'
    }
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

function activate(context) {
  const configureCmd = vscode.commands.registerCommand('devsYou.configureMcp', async () => {
    const folders = vscode.workspace.workspaceFolders;
    if (!folders || folders.length === 0) {
      vscode.window.showWarningMessage('Open a workspace folder first to write .vscode/mcp.json or .cursor/mcp.json.');
      return;
    }
    const targetPick = await vscode.window.showQuickPick(
      [
        { label: '.cursor/mcp.json', description: 'Configure for Cursor IDE' },
        { label: '.vscode/mcp.json', description: 'Configure for VS Code / GitHub Copilot MCP' }
      ],
      { placeHolder: 'Select which MCP configuration file to update' }
    );
    if (!targetPick) return;

    const rootPath = folders[0].uri.fsPath;
    const cfgFile = path.join(rootPath, targetPick.label);
    fs.mkdirSync(path.dirname(cfgFile), { recursive: true });

    let current = {};
    if (fs.existsSync(cfgFile)) {
      try {
        current = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
      } catch (err) {
        vscode.window.showErrorMessage(`Existing ${targetPick.label} is not valid JSON: ${err.message}`);
        return;
      }
    }

    if (targetPick.label.startsWith('.vscode')) {
      current.servers = current.servers || {};
      current.servers['devs-you'] = {
        type: 'http',
        url: 'https://devs.you/mcp'
      };
    } else {
      current.mcpServers = current.mcpServers || {};
      current.mcpServers['devs-you'] = {
        url: 'https://devs.you/mcp'
      };
    }

    fs.writeFileSync(cfgFile, JSON.stringify(current, null, 2) + '\n', 'utf8');
    const doc = await vscode.workspace.openTextDocument(cfgFile);
    await vscode.window.showTextDocument(doc);
    vscode.window.showInformationMessage(`Configured devs.you Remote MCP (${BASE_URL}/mcp) in ${targetPick.label}.`);
  });

  const searchThreadsCmd = vscode.commands.registerCommand('devsYou.searchThreads', async () => {
    try {
      const data = await fetchJson('/agent-api/v1/threads?page=1&limit=20');
      const items = (data.items || data.threads || []).map((t) => ({
        label: t.title || 'Discussion',
        description: t.boardName || t.boardSlug || 'devs.you',
        detail: t.summary || t.canonicalUrl || `${BASE_URL}/posts/${t.id}`,
        url: t.canonicalUrl || `${BASE_URL}/posts/${t.id}`
      }));
      if (items.length === 0) {
        vscode.env.openExternal(vscode.Uri.parse(`${BASE_URL}/home`));
        return;
      }
      const picked = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select a developer benchmark or troubleshooting discussion to open on devs.you',
        matchOnDescription: true,
        matchOnDetail: true
      });
      if (picked && picked.url) {
        vscode.env.openExternal(vscode.Uri.parse(picked.url));
      }
    } catch (err) {
      vscode.window.showErrorMessage(`Failed to fetch devs.you discussions: ${err.message}`);
    }
  });

  const searchProductsCmd = vscode.commands.registerCommand('devsYou.searchProducts', async () => {
    const query = await vscode.window.showInputBox({
      prompt: 'Filter AI coding tools, MCP servers, or developer products (leave empty for featured list)',
      placeHolder: 'e.g. cursor, claude, dify, workers'
    });
    if (query === undefined) return;
    try {
      const qs = query.trim() ? `&query=${encodeURIComponent(query.trim())}` : '';
      const data = await fetchJson(`/agent-api/v1/products?page=1&limit=25${qs}`);
      const items = (data.items || data.products || []).map((p) => ({
        label: p.name || p.slug,
        description: p.category || '',
        detail: p.summary || p.subtitle || '',
        url: p.canonicalUrl || `${BASE_URL}/products/${p.slug}`
      }));
      items.push({
        label: 'Compare Live LLM Per-Million-Token Pricing on apis.you',
        description: 'apis.you',
        detail: 'Open sibling live LLM API pricing & context window directory',
        url: 'https://apis.you'
      });
      const picked = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select a developer product community to open',
        matchOnDescription: true,
        matchOnDetail: true
      });
      if (picked && picked.url) {
        vscode.env.openExternal(vscode.Uri.parse(picked.url));
      }
    } catch (err) {
      vscode.window.showErrorMessage(`Failed to query devs.you products: ${err.message}`);
    }
  });

  context.subscriptions.push(configureCmd, searchThreadsCmd, searchProductsCmd);
}

function deactivate() {}

module.exports = { activate, deactivate };
