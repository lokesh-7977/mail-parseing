/**
 * One-time script to obtain a Gmail OAuth2 refresh token.
 *
 * Usage:
 *   npm run gmail:token
 *
 * Prerequisites:
 *   - GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET set in .env
 *   - http://localhost:3001 added as an Authorized Redirect URI in Google Cloud Console
 */

import '../src/config/env';
import { env } from '../src/config/env';
import { google } from 'googleapis';
import * as http from 'http';

const REDIRECT_URI = 'http://localhost:3001';
const PORT = 3001;

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify',
];

const oauth2Client = new google.auth.OAuth2(
  env.GMAIL_CLIENT_ID,
  env.GMAIL_CLIENT_SECRET,
  REDIRECT_URI
);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent',
});

// Spin up a local server to capture the redirect automatically
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error) {
    res.writeHead(400, { 'Content-Type': 'text/html' });
    res.end(`<h2>Error: ${error}</h2><p>You can close this tab.</p>`);
    server.close();
    process.exit(1);
  }

  if (!code) {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Waiting for Google callback…');
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<h2>Success!</h2><p>You can close this tab and check your terminal.</p>');
  server.close();

  try {
    const { tokens } = await oauth2Client.getToken(code);

    console.log('\n──────────────────────────────────────────────');
    console.log('Add this to your .env file:\n');
    console.log(`GMAIL_REFRESH_TOKEN="${tokens.refresh_token}"`);
    console.log('\nAlso update GMAIL_REDIRECT_URI:');
    console.log(`GMAIL_REDIRECT_URI="${REDIRECT_URI}"`);
    console.log('──────────────────────────────────────────────\n');
  } catch (err) {
    console.error('Failed to exchange code for tokens:', err);
    process.exit(1);
  }
});

server.listen(PORT, () => {
  console.log('\n──────────────────────────────────────────────');
  console.log('Open this URL in your browser:\n');
  console.log(authUrl);
  console.log('\n──────────────────────────────────────────────');
  console.log('Waiting for Google to redirect back…\n');
});
