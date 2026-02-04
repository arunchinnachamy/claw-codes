#!/usr/bin/env node

/**
 * review.js - The "Varuna" Inspector
 * 
 * This script acts as a secondary agent to review code before it is committed.
 * It reads the current git diff and sends it to an LLM for a ruthless critique.
 * 
 * Usage: node tools/review.js
 * Requirements: ANTHROPIC_API_KEY env var
 */

const https = require('https');
const { execSync } = require('child_process');

// Configuration
const MODEL = 'claude-3-haiku-20240307'; // Fast, cheap, capable enough for code review
const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  console.error("❌ Error: ANTHROPIC_API_KEY not found in environment.");
  console.error("   Please add it to your .env file.");
  process.exit(1);
}

// 1. Get the Diff
try {
  // Check both staged and unstaged changes
  const diff = execSync('git diff HEAD', { encoding: 'utf8' });
  
  if (!diff || diff.trim().length === 0) {
    console.log("✅ No changes detected. Nothing to review.");
    process.exit(0);
  }

  console.log(`🔍 Varuna is reviewing ${diff.split('\n').length} lines of changes...`);
  reviewCode(diff);

} catch (error) {
  console.error("❌ Error reading git diff:", error.message);
  process.exit(1);
}

// 2. Call the LLM
function reviewCode(diffContent) {
  const systemPrompt = `You are Varuna, a senior code reviewer and security auditor. 
  Your job is to ruthlessly critique the following code changes. 
  
  Focus on:
  1. Bugs and logical errors.
  2. Security vulnerabilities.
  3. Coding standards (naming, typing, comments).
  4. Architectural fit (modularity, KISS).
  
  Format your response as a bulleted list of issues. 
  If the code is excellent and needs no changes, reply with exactly "LGTM".
  Do not explain the code back to the user. Only list the problems.`;

  const requestBody = JSON.stringify({
    model: MODEL,
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      { role: "user", content: `Review this diff:\n\n${diffContent}` }
    ]
  });

  const options = {
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01'
    }
  };

  const req = https.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
      if (res.statusCode !== 200) {
        console.error(`❌ API Error (${res.statusCode}):`, data);
        return;
      }
      
      const response = JSON.parse(data);
      const critique = response.content[0].text;
      
      console.log("\n---------------------------------------------------");
      console.log("🧐 VARUNA'S VERDICT:");
      console.log("---------------------------------------------------\n");
      console.log(critique);
      console.log("\n---------------------------------------------------");
      
      if (critique.includes("LGTM")) {
        console.log("✅ Proceed with commit.");
      } else {
        console.log("⚠️  Address these issues before committing.");
      }
    });
  });

  req.on('error', (e) => {
    console.error("❌ Request Error:", e.message);
  });

  req.write(requestBody);
  req.end();
}
