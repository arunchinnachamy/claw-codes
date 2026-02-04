#!/usr/bin/env node

/**
 * search.js - The "Saraswati" Research Skill
 * 
 * Performs a web search using the Tavily API.
 * Useful for finding documentation, fixing errors, or researching libraries.
 * 
 * Usage: node tools/search.js "query string"
 * Requirements: TAVILY_API_KEY env var
 */

const https = require('https');

const API_KEY = process.env.TAVILY_API_KEY;
const QUERY = process.argv.slice(2).join(' ');

if (!API_KEY) {
  console.error("❌ Error: TAVILY_API_KEY not found in environment.");
  process.exit(1);
}

if (!QUERY) {
  console.error("❌ Error: No query provided.");
  console.log("Usage: node tools/search.js \"query\"");
  process.exit(1);
}

const requestBody = JSON.stringify({
  api_key: API_KEY,
  query: QUERY,
  search_depth: "basic",
  include_answer: true,
  max_results: 5
});

const options = {
  hostname: 'api.tavily.com',
  path: '/search',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(requestBody)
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

    try {
      const response = JSON.parse(data);
      console.log(`\n🔍 Search Results for: "${QUERY}"\n`);
      
      if (response.answer) {
        console.log(`💡 ANSWER: ${response.answer}\n`);
      }

      response.results.forEach((result, i) => {
        console.log(`${i+1}. ${result.title}`);
        console.log(`   ${result.url}`);
        console.log(`   ${result.content.substring(0, 200)}...\n`);
      });

    } catch (e) {
      console.error("❌ Failed to parse response:", e.message);
    }
  });
});

req.on('error', (e) => {
  console.error("❌ Request Error:", e.message);
});

req.write(requestBody);
req.end();
