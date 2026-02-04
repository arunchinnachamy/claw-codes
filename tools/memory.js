#!/usr/bin/env node

/**
 * memory.js - The "Elephant" Memory
 * 
 * Allows the agent to persist context, decisions, and todos across sessions.
 * Writes to .claude/memory.md
 * 
 * Usage:
 *   node tools/memory.js read
 *   node tools/memory.js add "We decided to use PostgreSQL because..."
 */

const fs = require('fs');
const path = require('path');

const MEMORY_DIR = '.claude';
const MEMORY_FILE = path.join(MEMORY_DIR, 'memory.md');

// Ensure directory exists
if (!fs.existsSync(MEMORY_DIR)) {
  fs.mkdirSync(MEMORY_DIR, { recursive: true });
}

// Ensure file exists
if (!fs.existsSync(MEMORY_FILE)) {
  fs.writeFileSync(MEMORY_FILE, "# Project Memory\n\n");
}

const action = process.argv[2];
const payload = process.argv.slice(3).join(' ');

if (action === 'read') {
  const content = fs.readFileSync(MEMORY_FILE, 'utf8');
  console.log(content || "(Memory is empty)");
} else if (action === 'add') {
  if (!payload) {
    console.error("❌ Error: No text provided to remember.");
    process.exit(1);
  }
  const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const entry = `- [${timestamp}] ${payload}\n`;
  fs.appendFileSync(MEMORY_FILE, entry);
  console.log("✅ Memory updated.");
} else {
  console.log("Usage: node tools/memory.js [read|add] <text>");
}
